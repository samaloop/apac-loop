"use client";

import jsQR from "jsqr";
import { useCallback, useEffect, useRef, useState } from "react";

type Ticket = {
  id: string;
  code: string;
  name: string;
  email: string;
  company: string;
  category: string;
  dietary: string | null;
  accessibility: string | null;
  additional: string | null;
  checkedInAt: string | null;
};
type Stats = { checkedIn: number; total: number };
type Result = {
  status: "checked_in" | "already" | "not_paid" | "not_found" | "undone" | "error";
  ticket?: Ticket;
  code?: string;
  message?: string;
};

const KEY_STORAGE = "apac-checkin-key";
// The same QR seen again within this time is ignored (the camera sees it many times a second).
const SAME_CODE_COOLDOWN_MS = 4000;
// A successful check-in clears itself so the next person can step up.
const SUCCESS_AUTO_CLEAR_MS = 2500;

const STYLES: Record<Result["status"], { box: string; title: string }> = {
  checked_in: { box: "bg-[#0f7a3a] text-white", title: "Checked in ✓" },
  already: { box: "bg-(--brand-yellow) text-(--brand-ink)", title: "Already checked in" },
  not_paid: { box: "bg-[#c22f2f] text-white", title: "Payment not completed" },
  not_found: { box: "bg-[#c22f2f] text-white", title: "Ticket not found" },
  undone: { box: "bg-white text-(--brand-ink)", title: "Check-in undone" },
  error: { box: "bg-[#c22f2f] text-white", title: "Something went wrong" },
};

async function postCheckin(body: object, accessKey: string) {
  const response = await fetch("/api/checkin", {
    method: "POST",
    headers: { "content-type": "application/json", "x-checkin-key": accessKey },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  return { status: response.status, data };
}

const timeOf = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Makassar" });

export default function CheckinScanner() {
  const [key, setKey] = useState<string | null>(null);
  const [keyInput, setKeyInput] = useState("");
  const [keyError, setKeyError] = useState("");
  const [stats, setStats] = useState<Stats | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Ticket[] | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const frameRef = useRef<number>(0);
  const pausedRef = useRef(false);
  const lastCodeRef = useRef<{ code: string; at: number }>({ code: "", at: 0 });
  const clearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const call = useCallback(
    async (body: object, accessKey = key) => {
      const { status, data } = await postCheckin(body, accessKey ?? "");
      if (status === 401) {
        localStorage.removeItem(KEY_STORAGE);
        setKey(null);
        throw new Error("unauthorized");
      }
      if (status !== 200) throw new Error(data.error ?? "Request failed");
      return data;
    },
    [key]
  );

  // Restore the saved access key on this phone.
  useEffect(() => {
    const saved = localStorage.getItem(KEY_STORAGE);
    if (!saved) return;
    postCheckin({ action: "stats" }, saved)
      .then(({ status, data }) => {
        if (status === 200) {
          setKey(saved);
          setStats(data as Stats);
        } else {
          localStorage.removeItem(KEY_STORAGE);
        }
      })
      .catch(() => {});
  }, []);

  async function unlock(event: React.FormEvent) {
    event.preventDefault();
    setKeyError("");
    try {
      const data: Stats = await call({ action: "stats" }, keyInput.trim());
      localStorage.setItem(KEY_STORAGE, keyInput.trim());
      setKey(keyInput.trim());
      setStats(data);
    } catch {
      setKeyError("That access code is not valid.");
    }
  }

  function showResult(next: Result) {
    setResult(next);
    if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    if (navigator.vibrate) navigator.vibrate(next.status === "checked_in" ? 80 : [200, 100, 200]);
    if (next.status === "checked_in") {
      clearTimerRef.current = setTimeout(() => {
        setResult(null);
        pausedRef.current = false;
      }, SUCCESS_AUTO_CLEAR_MS);
    }
  }

  function scanNext() {
    if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    setResult(null);
    pausedRef.current = false;
  }

  const submit = useCallback(
    async (body: object) => {
      pausedRef.current = true;
      setBusy(true);
      try {
        const data = await call(body);
        if (data.stats) setStats(data.stats);
        showResult(data as Result);
      } catch (error) {
        if ((error as Error).message !== "unauthorized") {
          showResult({ status: "error", message: (error as Error).message });
        }
      } finally {
        setBusy(false);
      }
    },
    [call]
  );
  const submitRef = useRef(submit);
  useEffect(() => {
    submitRef.current = submit;
  }, [submit]);

  async function startCamera() {
    setCameraError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOn(true);
    } catch {
      setCameraError(
        "The camera could not be opened. Allow camera access for this site in your browser settings, then try again."
      );
    }
  }

  function stopCamera() {
    cancelAnimationFrame(frameRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraOn(false);
  }

  // Attach the stream once the <video> is on screen, and stop it on leave.
  // Then read frames, look for a QR code and check it in.
  useEffect(() => {
    if (!cameraOn || !videoRef.current || !streamRef.current) return;
    const video = videoRef.current;
    video.srcObject = streamRef.current;
    video.play().catch(() => {});

    const loop = () => {
      const canvas = canvasRef.current;
      if (canvas && video.readyState >= 2 && !pausedRef.current) {
        const scale = Math.min(1, 640 / video.videoWidth);
        const width = Math.round(video.videoWidth * scale);
        const height = Math.round(video.videoHeight * scale);
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d", { willReadFrequently: true });
        if (context) {
          context.drawImage(video, 0, 0, width, height);
          const found = jsQR(context.getImageData(0, 0, width, height).data, width, height, {
            inversionAttempts: "dontInvert",
          });
          const code = found?.data.trim();
          const now = Date.now();
          const last = lastCodeRef.current;
          if (code && !(code === last.code && now - last.at < SAME_CODE_COOLDOWN_MS)) {
            lastCodeRef.current = { code, at: now };
            submitRef.current({ action: "scan", code });
          }
        }
      }
      frameRef.current = requestAnimationFrame(loop);
    };
    frameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameRef.current);
  }, [cameraOn]);

  useEffect(() => () => streamRef.current?.getTracks().forEach((track) => track.stop()), []);

  async function search(event: React.FormEvent) {
    event.preventDefault();
    const text = query.trim();
    if (!text) return;
    setBusy(true);
    try {
      // A full ticket code checks in straight away; anything else is a search.
      const data = await call({ action: "search", query: text });
      const found = data.results as Ticket[];
      const exact = found.find((ticket) => ticket.code.toLowerCase() === text.toLowerCase());
      if (exact) {
        setResults(null);
        setQuery("");
        await submit({ action: "checkin", ticketId: exact.id });
      } else {
        setResults(found);
      }
    } catch (error) {
      if ((error as Error).message !== "unauthorized") showResult({ status: "error", message: (error as Error).message });
    } finally {
      setBusy(false);
    }
  }

  if (!key) {
    return (
      // Full-screen, over the site navbar and footer.
      <main className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-y-auto bg-(--brand-blue) px-6 text-white">
        <form onSubmit={unlock} className="flex w-full max-w-sm flex-col gap-4">
          <h1 className="text-3xl font-bold">Check-in desk</h1>
          <p className="text-white/85">Enter the check-in access code. It is saved on this phone.</p>
          <input
            type="password"
            value={keyInput}
            onChange={(event) => setKeyInput(event.target.value)}
            autoComplete="off"
            className="h-14 rounded-none border-0 bg-white px-4 text-lg text-(--brand-ink) outline-none"
            aria-label="Access code"
          />
          {keyError && <p className="font-bold text-(--brand-yellow)">{keyError}</p>}
          <button className="h-14 rounded-full bg-(--brand-yellow) text-lg font-bold uppercase text-(--brand-ink)">
            Open scanner
          </button>
        </form>
      </main>
    );
  }

  const style = result ? STYLES[result.status] : null;

  return (
    <main className="fixed inset-0 z-[100] flex flex-col overflow-y-auto bg-(--brand-night) text-white">
      <header className="flex items-center justify-between px-4 py-3">
        <p className="text-lg font-bold">APAC Bali 2027 · Check-in</p>
        {stats && (
          <p className="text-right text-sm">
            <span className="text-2xl font-bold text-(--brand-yellow)">{stats.checkedIn}</span> / {stats.total}
            <br />
            <span className="text-white/70">checked in</span>
          </p>
        )}
      </header>

      <section className="relative aspect-square w-full overflow-hidden bg-black">
        {cameraOn ? (
          <>
            <video ref={videoRef} playsInline muted className="h-full w-full object-cover" />
            <div aria-hidden className="pointer-events-none absolute inset-[15%] rounded-2xl border-4 border-(--brand-yellow)/80" />
          </>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
            <button
              onClick={startCamera}
              className="h-16 w-full max-w-xs rounded-full bg-(--brand-yellow) text-lg font-bold uppercase text-(--brand-ink)"
            >
              Start camera
            </button>
            {cameraError && <p className="text-sm text-white/85">{cameraError}</p>}
          </div>
        )}
        <canvas ref={canvasRef} className="hidden" />

        {result && style && (
          <div className={`absolute inset-0 flex flex-col justify-between gap-4 p-5 ${style.box}`}>
            <div className="flex flex-col gap-2">
              <p className="text-3xl font-extrabold">{style.title}</p>
              {result.status === "already" && result.ticket?.checkedInAt && (
                <p className="text-lg font-bold">at {timeOf(result.ticket.checkedInAt)}</p>
              )}
              {result.ticket ? (
                <>
                  <p className="text-2xl font-bold leading-tight">{result.ticket.name}</p>
                  <p className="text-base">{result.ticket.category}</p>
                  {result.ticket.company && <p className="text-sm opacity-85">{result.ticket.company}</p>}
                  {[
                    ["Dietary", result.ticket.dietary],
                    ["Accessibility", result.ticket.accessibility],
                    ["Notes", result.ticket.additional],
                  ]
                    .filter(([, value]) => value && value !== "No" && value !== "No Dietary Restrictions")
                    .map(([label, value]) => (
                      <p key={label} className="text-sm">
                        <span className="font-bold">{label}:</span> {value}
                      </p>
                    ))}
                </>
              ) : (
                <p className="text-base">
                  {result.status === "not_found"
                    ? "This QR code is not a conference ticket. Try searching by name or email below."
                    : result.message}
                </p>
              )}
              {result.status === "not_paid" && (
                <p className="text-sm">Ask the participant to contact info@apacconference2027.com.</p>
              )}
            </div>
            <div className="flex gap-3">
              {result.status === "checked_in" && result.ticket && (
                <button
                  onClick={() => submit({ action: "undo", ticketId: result.ticket!.id })}
                  className="h-12 flex-1 rounded-full border-2 border-current text-sm font-bold uppercase"
                >
                  Undo
                </button>
              )}
              <button onClick={scanNext} className="h-12 flex-[2] rounded-full bg-black/25 text-base font-bold uppercase">
                Scan next
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="flex flex-col gap-3 px-4 py-4">
        <form onSubmit={search} className="flex gap-2">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ticket code, name or email"
            autoComplete="off"
            className="h-12 min-w-0 flex-1 bg-white px-3 text-base text-(--brand-ink) outline-none"
          />
          <button disabled={busy} className="h-12 shrink-0 rounded-full bg-(--brand-yellow) px-5 font-bold text-(--brand-ink)">
            Find
          </button>
        </form>
        {results && results.length === 0 && <p className="text-sm text-white/80">No paid tickets match that search.</p>}
        {results?.map((ticket) => (
          <div key={ticket.id} className="flex items-center justify-between gap-3 border-b border-white/15 py-2">
            <div className="min-w-0">
              <p className="truncate font-bold">{ticket.name}</p>
              <p className="truncate text-xs text-white/70">
                {ticket.email} · {ticket.code}
              </p>
              {ticket.checkedInAt && (
                <p className="text-xs font-bold text-(--brand-yellow)">Checked in at {timeOf(ticket.checkedInAt)}</p>
              )}
            </div>
            <button
              onClick={() => {
                setResults(null);
                setQuery("");
                submit({ action: "checkin", ticketId: ticket.id });
              }}
              className="h-10 shrink-0 rounded-full bg-white px-4 text-sm font-bold text-(--brand-ink)"
            >
              Check in
            </button>
          </div>
        ))}
        <div className="mt-2 flex justify-between text-xs text-white/60">
          {cameraOn ? (
            <button onClick={stopCamera} className="underline">
              Stop camera
            </button>
          ) : (
            <span />
          )}
          <button
            onClick={() => {
              stopCamera();
              localStorage.removeItem(KEY_STORAGE);
              setKey(null);
            }}
            className="underline"
          >
            Sign out of this phone
          </button>
        </div>
      </section>
    </main>
  );
}

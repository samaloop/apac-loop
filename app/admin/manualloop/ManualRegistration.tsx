"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import ParticipantsList from "./ParticipantsList";
import ImportRegistrations from "./ImportRegistrations";
import { countries, DEFAULT_DIAL_COUNTRY } from "@/app/data/countries";
import {
  DIETARY_NEEDS_DETAILS,
  DIETARY_OPTIONS,
  dietaryText,
  toggleDietaryOption,
  type DietaryOption,
} from "@/app/data/dietary";
import { currentTier, formatSGD, orderSubtotalSGD, pricingTiers, ticketCategoryLabel, tierDateRange } from "@/app/data/pricing";

// The admin password is kept for this browser tab only.
const KEY_STORAGE = "apac-admin-key";

type Participant = {
  firstName: string;
  lastName: string;
  email: string;
  phoneCountry: string;
  phone: string;
  country: string;
  company: string;
  emergencyName: string;
  emergencyPhoneCountry: string;
  emergencyPhone: string;
  memberId: string;
  jobTitle: string;
  dietaryOptions: DietaryOption[];
  dietaryDetails: string;
  accessibilityNeeded: "" | "no" | "yes";
  accessibility: string;
  additional: string;
};

type Saved = {
  receiptNumber: string;
  tickets: { name: string; email: string; code: string }[];
  emailsSent: number;
  emailsFailed: number;
  emailRequested: boolean;
};

const METHODS = [
  { value: "bank_transfer", label: "Bank transfer" },
  { value: "cash", label: "Cash" },
  { value: "other", label: "Other" },
];

function emptyParticipant(): Participant {
  return {
    firstName: "",
    lastName: "",
    email: "",
    phoneCountry: DEFAULT_DIAL_COUNTRY,
    phone: "",
    country: "",
    company: "",
    emergencyName: "",
    emergencyPhoneCountry: DEFAULT_DIAL_COUNTRY,
    emergencyPhone: "",
    memberId: "",
    jobTitle: "",
    dietaryOptions: [],
    dietaryDetails: "",
    accessibilityNeeded: "",
    accessibility: "",
    additional: "",
  };
}

// Today in Bali, as YYYY-MM-DD for the date field.
function baliToday(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Makassar" });
}

const dial = (code: string) => countries.find((c) => c.code === code)?.dial ?? "";
const digits = (value: string) => value.replace(/\D/g, "").length;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// What's still missing for one participant (same rules as the registration form).
function missingFor(p: Participant, isMember: boolean): string[] {
  const missing: string[] = [];
  if (!p.firstName.trim()) missing.push("first name");
  if (!p.lastName.trim()) missing.push("last name");
  if (!EMAIL_PATTERN.test(p.email.trim())) missing.push("email");
  if (digits(p.phone) < 6) missing.push("phone");
  if (!p.country) missing.push("country");
  if (!p.company.trim()) missing.push("organisation");
  if (!p.emergencyName.trim()) missing.push("emergency contact name");
  if (digits(p.emergencyPhone) < 6) missing.push("emergency contact phone");
  if (isMember && !p.memberId.trim()) missing.push("APAC member ID");
  if (p.dietaryOptions.length === 0) missing.push("dietary requirements");
  if (p.dietaryOptions.some((o) => DIETARY_NEEDS_DETAILS.includes(o)) && !p.dietaryDetails.trim()) {
    missing.push("dietary details");
  }
  if (!p.accessibilityNeeded) missing.push("accessibility answer");
  if (p.accessibilityNeeded === "yes" && !p.accessibility.trim()) missing.push("accessibility details");
  return missing;
}

const boxClass = "h-11 border border-(--brand-blue) bg-white px-3 text-base text-(--brand-ink) outline-none focus:border-2";
const fieldClass = `${boxClass} w-full`;
const labelText = "text-sm font-bold";

function Field({ label, children, wide = false }: { label: string; children: ReactNode; wide?: boolean }) {
  return (
    <label className={`flex flex-col gap-1.5 ${wide ? "sm:col-span-2" : ""}`}>
      <span className={labelText}>{label}</span>
      {children}
    </label>
  );
}

function PhoneField({
  label,
  country,
  number,
  onCountry,
  onNumber,
}: {
  label: string;
  country: string;
  number: string;
  onCountry: (value: string) => void;
  onNumber: (value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className={labelText}>{label}</span>
      <div className="flex gap-2">
        <select
          value={country}
          onChange={(e) => onCountry(e.target.value)}
          aria-label={`${label} dialling code`}
          className={`${boxClass} w-28 shrink-0 px-2`}
        >
          {countries.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code} +{c.dial}
            </option>
          ))}
        </select>
        <input
          type="tel"
          inputMode="tel"
          value={number}
          onChange={(e) => onNumber(e.target.value)}
          aria-label={`${label} number`}
          className={`${boxClass} min-w-0 flex-1`}
        />
      </div>
    </div>
  );
}

async function post(body: object, key: string) {
  const response = await fetch("/api/admin/manual-orders", {
    method: "POST",
    headers: { "content-type": "application/json", "x-admin-secret": key },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  return { status: response.status, data };
}

export default function ManualRegistration() {
  const [key, setKey] = useState<string | null>(null);
  const [keyInput, setKeyInput] = useState("");
  const [keyError, setKeyError] = useState("");

  const [tierId, setTierId] = useState(() => currentTier().id);
  const [isMember, setIsMember] = useState(false);
  const [people, setPeople] = useState<Participant[]>([emptyParticipant()]);
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState<"IDR" | "SGD">("IDR");
  const [paidOn, setPaidOn] = useState(baliToday);
  const [method, setMethod] = useState("bank_transfer");
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");
  const [groupLabel, setGroupLabel] = useState("");
  const [sendEmail, setSendEmail] = useState(true);
  const [freeConfirmed, setFreeConfirmed] = useState(false);
  // New for every registration, so a double click can't save it twice.
  const [requestId, setRequestId] = useState(() => crypto.randomUUID());

  const [showErrors, setShowErrors] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<Saved | null>(null);
  const [view, setView] = useState<"add" | "import" | "list">("add");

  const lock = useCallback(() => {
    sessionStorage.removeItem(KEY_STORAGE);
    setKey(null);
  }, []);

  // Restore the password saved in this tab.
  useEffect(() => {
    const stored = sessionStorage.getItem(KEY_STORAGE);
    if (!stored) return;
    post({ check: true }, stored)
      .then(({ status }) => {
        if (status === 200) setKey(stored);
        else sessionStorage.removeItem(KEY_STORAGE);
      })
      .catch(() => {});
  }, []);

  async function unlock(event: React.FormEvent) {
    event.preventDefault();
    setKeyError("");
    const candidate = keyInput.trim();
    const { status } = await post({ check: true }, candidate).catch(() => ({ status: 0 }));
    if (status === 200) {
      sessionStorage.setItem(KEY_STORAGE, candidate);
      setKey(candidate);
    } else {
      setKeyError(status === 429 ? "Too many tries. Wait a minute and try again." : "That admin password is not valid.");
    }
  }

  function update(index: number, changes: Partial<Participant>) {
    setPeople((current) => current.map((p, i) => (i === index ? { ...p, ...changes } : p)));
  }

  const tickets = people.map((p) => ({
    name: `${p.firstName.trim()} ${p.lastName.trim()}`.trim(),
    email: p.email.trim(),
    phone: `+${dial(p.phoneCountry)} ${p.phone.trim()}`,
    country: p.country,
    company: p.company.trim(),
    emergencyContactName: p.emergencyName.trim(),
    emergencyContactPhone: `+${dial(p.emergencyPhoneCountry)} ${p.emergencyPhone.trim()}`,
    jobTitle: p.jobTitle.trim(),
    dietary: dietaryText(p.dietaryOptions, p.dietaryDetails),
    accessibility:
      p.accessibilityNeeded === "yes" ? `Yes: ${p.accessibility.trim()}` : p.accessibilityNeeded === "no" ? "No" : "",
    additional: p.additional.trim(),
    ticketType: tierId,
    isMember,
    memberId: isMember ? p.memberId.trim() : "",
  }));

  const category = ticketCategoryLabel(tierId, isMember, people.length);
  const listPriceSGD = orderSubtotalSGD(tickets);
  const amountNumber = amount.trim() === "" ? NaN : Number(amount.replace(/,/g, ""));
  const amountValid = Number.isFinite(amountNumber) && amountNumber >= 0;
  const isFree = amountValid && amountNumber === 0;
  const missing = people.map((p) => missingFor(p, isMember));
  const formValid = missing.every((m) => m.length === 0) && amountValid && (!isFree || freeConfirmed) && Boolean(paidOn);

  async function save() {
    setError("");
    if (!formValid) {
      setShowErrors(true);
      setError("Some details are missing. They are listed in red below.");
      return;
    }
    setSaving(true);
    try {
      const { status, data } = await post(
        {
          requestId,
          tickets,
          amount: amountNumber,
          currency,
          paidOn,
          method,
          reference,
          note,
          groupLabel,
          sendEmail,
        },
        key ?? ""
      );
      if (status === 401) {
        lock();
        return;
      }
      if (status !== 200) {
        setError(data.error ?? "Saving failed. Please try again.");
        return;
      }
      setSaved({ ...(data as Omit<Saved, "emailRequested">), emailRequested: sendEmail });
      window.scrollTo({ top: 0 });
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  function startNew() {
    setPeople([emptyParticipant()]);
    setAmount("");
    setReference("");
    setNote("");
    setGroupLabel("");
    setFreeConfirmed(false);
    setSendEmail(true);
    setShowErrors(false);
    setError("");
    setSaved(null);
    setRequestId(crypto.randomUUID());
  }

  // ---- Screens ------------------------------------------------------------

  if (!key) {
    return (
      <main className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-y-auto bg-(--brand-blue) px-6 text-white">
        <form onSubmit={unlock} className="flex w-full max-w-sm flex-col gap-4">
          <h1 className="text-3xl font-bold">Manual registration</h1>
          <p className="text-white/85">Enter the admin password. It is kept until you close this tab.</p>
          <input
            type="password"
            autoComplete="current-password"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            aria-label="Admin password"
            className="h-14 border-0 bg-white px-4 text-lg text-(--brand-ink) outline-none"
          />
          {keyError && <p className="font-bold text-(--brand-yellow)">{keyError}</p>}
          <button className="h-14 rounded-full bg-(--brand-yellow) text-lg font-bold uppercase text-(--brand-ink)">
            Open
          </button>
        </form>
      </main>
    );
  }

  const shell = (children: ReactNode) => (
    <main className="fixed inset-0 z-[100] overflow-y-auto bg-(--brand-cream) text-(--brand-ink)">
      <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 bg-(--brand-blue) px-6 py-3 text-white">
        <p className="font-bold">APAC Bali 2027 · Admin</p>
        <nav aria-label="Admin" className="flex items-center gap-2 text-sm font-bold">
          {(
            [
              ["add", "Add registration"],
              ["import", "Upload from Excel"],
              ["list", "Participants"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setView(value)}
              aria-current={view === value ? "page" : undefined}
              className={`rounded-full px-4 py-1.5 ${view === value ? "bg-(--brand-yellow) text-(--brand-ink)" : "hover:bg-white/15"}`}
            >
              {label}
            </button>
          ))}
          <button type="button" onClick={lock} className="ml-2 font-normal underline">
            Lock
          </button>
        </nav>
      </header>
      <div className={`mx-auto flex w-full flex-col gap-8 px-6 py-8 ${view === "add" ? "max-w-3xl" : "max-w-5xl"}`}>{children}</div>
    </main>
  );

  if (view === "list") {
    return shell(<ParticipantsList adminKey={key} onUnauthorized={lock} />);
  }
  if (view === "import") {
    return shell(<ImportRegistrations adminKey={key} onUnauthorized={lock} />);
  }

  if (saved) {
    return shell(
      <section className="flex flex-col gap-5 border-2 border-(--brand-blue) bg-white p-6">
        <h1 className="text-2xl font-bold">Saved ✓</h1>
        <p>
          Receipt number <span className="font-mono font-bold">{saved.receiptNumber}</span>. The tickets are paid and can be
          checked in.
        </p>
        <ul className="flex flex-col gap-2">
          {saved.tickets.map((t) => (
            <li key={t.code} className="border-l-4 border-(--brand-teal) bg-(--brand-tint) px-4 py-2">
              <p className="font-bold">{t.name}</p>
              <p className="text-sm">{t.email}</p>
              <p className="font-mono text-xs break-all">{t.code}</p>
            </li>
          ))}
        </ul>
        {saved.emailRequested ? (
          saved.emailsFailed > 0 ? (
            <p className="font-bold text-[#c22f2f]">
              {saved.emailsFailed} ticket email{saved.emailsFailed > 1 ? "s" : ""} could not be sent. The tickets are saved;
              send the QR code to {saved.emailsFailed > 1 ? "these people" : "this person"} another way.
            </p>
          ) : (
            <p>Ticket emails sent: {saved.emailsSent}.</p>
          )
        ) : (
          <p>No ticket emails were sent.</p>
        )}
        <button
          type="button"
          onClick={startNew}
          className="h-12 self-start rounded-full bg-(--brand-yellow) px-8 font-bold uppercase"
        >
          Add another registration
        </button>
      </section>
    );
  }

  return shell(
    <>
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold">Add a manual registration</h1>
        <p>For tickets paid outside the website, such as a bank transfer. They are saved as paid.</p>
      </div>

      <section className="flex flex-col gap-4 border-2 border-(--brand-blue) bg-white p-5">
        <h2 className="text-xl font-bold">1. Ticket</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Sale period">
            <select value={tierId} onChange={(e) => setTierId(e.target.value)} className={fieldClass}>
              {pricingTiers.map((tier) => (
                <option key={tier.id} value={tier.id}>
                  {tier.name} ({tierDateRange(tier)})
                </option>
              ))}
            </select>
          </Field>
          <Field label="Ticket type">
            <select
              value={isMember ? "member" : "general"}
              onChange={(e) => setIsMember(e.target.value === "member")}
              className={fieldClass}
            >
              <option value="general">Non-Member</option>
              <option value="member">APAC Member</option>
            </select>
          </Field>
          <Field label="Group / Remarks (optional)" wide>
            <input
              value={groupLabel}
              maxLength={100}
              onChange={(e) => setGroupLabel(e.target.value)}
              placeholder="e.g. G10-A, G3-PT Maju"
              className={fieldClass}
            />
          </Field>
        </div>
        <p className="text-sm">
          Ticket category: <span className="font-bold">{category}</span> · List price {formatSGD(listPriceSGD)} for{" "}
          {people.length} participant{people.length > 1 ? "s" : ""}.
        </p>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-bold">2. Participants</h2>
        {people.map((p, index) => {
          const gaps = missing[index];
          const needsDietaryDetails = p.dietaryOptions.some((o) => DIETARY_NEEDS_DETAILS.includes(o));
          return (
            <fieldset key={index} className="flex min-w-0 flex-col gap-4 border-2 border-(--brand-blue) bg-white p-5">
              <div className="flex items-center justify-between gap-4">
                <legend className="text-lg font-bold">Participant {index + 1}</legend>
                {people.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setPeople((current) => current.filter((_, i) => i !== index))}
                    className="text-sm font-bold underline"
                  >
                    Remove
                  </button>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="First name *">
                  <input value={p.firstName} onChange={(e) => update(index, { firstName: e.target.value })} className={fieldClass} />
                </Field>
                <Field label="Last name *">
                  <input value={p.lastName} onChange={(e) => update(index, { lastName: e.target.value })} className={fieldClass} />
                </Field>
                <Field label="Email address * (the ticket is sent here)">
                  <input type="email" value={p.email} onChange={(e) => update(index, { email: e.target.value })} className={fieldClass} />
                </Field>
                <PhoneField
                  label="WhatsApp / phone *"
                  country={p.phoneCountry}
                  number={p.phone}
                  onCountry={(v) => update(index, { phoneCountry: v })}
                  onNumber={(v) => update(index, { phone: v })}
                />
                <Field label="Country / region *">
                  <select value={p.country} onChange={(e) => update(index, { country: e.target.value })} className={fieldClass}>
                    <option value="" disabled>
                      Select a country or region
                    </option>
                    {countries.map((c) => (
                      <option key={c.code} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Organisation *">
                  <input value={p.company} onChange={(e) => update(index, { company: e.target.value })} className={fieldClass} />
                </Field>
                <Field label="Emergency contact name *">
                  <input
                    value={p.emergencyName}
                    onChange={(e) => update(index, { emergencyName: e.target.value })}
                    className={fieldClass}
                  />
                </Field>
                <PhoneField
                  label="Emergency contact phone *"
                  country={p.emergencyPhoneCountry}
                  number={p.emergencyPhone}
                  onCountry={(v) => update(index, { emergencyPhoneCountry: v })}
                  onNumber={(v) => update(index, { emergencyPhone: v })}
                />
                {isMember && (
                  <Field label="APAC member ID *">
                    <input value={p.memberId} onChange={(e) => update(index, { memberId: e.target.value })} className={fieldClass} />
                  </Field>
                )}
                <Field label="Job title / professional role (optional)">
                  <input value={p.jobTitle} onChange={(e) => update(index, { jobTitle: e.target.value })} className={fieldClass} />
                </Field>
              </div>

              <div className="flex flex-col gap-2">
                <span className={labelText}>Dietary requirements *</span>
                <div className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
                  {DIETARY_OPTIONS.map((option) => (
                    <label key={option} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={p.dietaryOptions.includes(option)}
                        onChange={() => update(index, { dietaryOptions: toggleDietaryOption(p.dietaryOptions, option) })}
                        className="h-5 w-5 accent-(--brand-blue)"
                      />
                      {option === "Other" ? "Other (please specify)" : option}
                    </label>
                  ))}
                </div>
                {needsDietaryDetails && (
                  <Field label="Dietary details *">
                    <input
                      value={p.dietaryDetails}
                      maxLength={300}
                      onChange={(e) => update(index, { dietaryDetails: e.target.value })}
                      className={fieldClass}
                    />
                  </Field>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <span className={labelText}>Accessibility requirements or special assistance? *</span>
                <div className="flex gap-8">
                  {(["no", "yes"] as const).map((value) => (
                    <label key={value} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`accessibility-${index}`}
                        checked={p.accessibilityNeeded === value}
                        onChange={() => update(index, { accessibilityNeeded: value })}
                        className="h-5 w-5 accent-(--brand-blue)"
                      />
                      {value === "no" ? "No" : "Yes (please specify)"}
                    </label>
                  ))}
                </div>
                {p.accessibilityNeeded === "yes" && (
                  <Field label="Accessibility details *">
                    <input
                      value={p.accessibility}
                      maxLength={300}
                      onChange={(e) => update(index, { accessibility: e.target.value })}
                      className={fieldClass}
                    />
                  </Field>
                )}
              </div>

              <Field label="Anything else we should know? (optional)">
                <textarea
                  value={p.additional}
                  maxLength={500}
                  rows={2}
                  onChange={(e) => update(index, { additional: e.target.value })}
                  className="w-full border border-(--brand-blue) bg-white px-3 py-2 outline-none focus:border-2"
                />
              </Field>

              {showErrors && gaps.length > 0 && (
                <p className="text-sm font-bold text-[#c22f2f]">Missing: {gaps.join(", ")}.</p>
              )}
            </fieldset>
          );
        })}
        <button
          type="button"
          onClick={() => setPeople((current) => [...current, emptyParticipant()])}
          className="h-11 self-start rounded-full border-2 border-(--brand-blue) px-6 font-bold"
        >
          + Add another participant
        </button>
      </section>

      <section className="flex flex-col gap-4 border-2 border-(--brand-blue) bg-white p-5">
        <h2 className="text-xl font-bold">3. Payment received</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <span className={labelText}>Amount paid * (total for all participants)</span>
            <div className="flex gap-2">
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as "IDR" | "SGD")}
                aria-label="Currency"
                className={`${boxClass} w-24 shrink-0`}
              >
                <option value="IDR">IDR</option>
                <option value="SGD">SGD</option>
              </select>
              <input
                inputMode="decimal"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setFreeConfirmed(false);
                }}
                placeholder={currency === "IDR" ? "e.g. 8437100" : "e.g. 595"}
                aria-label="Amount"
                className={`${boxClass} min-w-0 flex-1`}
              />
            </div>
            {amount.trim() !== "" && !amountValid && <span className="text-sm font-bold text-[#c22f2f]">Numbers only.</span>}
            {showErrors && amount.trim() === "" && <span className="text-sm font-bold text-[#c22f2f]">Enter the amount paid.</span>}
          </div>
          <Field label="Payment date *">
            <input type="date" value={paidOn} max={baliToday()} onChange={(e) => setPaidOn(e.target.value)} className={fieldClass} />
          </Field>
          <Field label="Paid by *">
            <select value={method} onChange={(e) => setMethod(e.target.value)} className={fieldClass}>
              {METHODS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Transfer reference (optional)">
            <input value={reference} maxLength={300} onChange={(e) => setReference(e.target.value)} className={fieldClass} />
          </Field>
          <Field label="Note for the team (optional)" wide>
            <input
              value={note}
              maxLength={300}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. paid by the company, invoice number"
              className={fieldClass}
            />
          </Field>
        </div>
        {isFree && (
          <label className="flex items-start gap-3 bg-(--brand-yellow)/30 p-3">
            <input
              type="checkbox"
              checked={freeConfirmed}
              onChange={(e) => setFreeConfirmed(e.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 accent-(--brand-blue)"
            />
            <span>
              <span className="font-bold">This is a free (complimentary) ticket.</span> The email will say
              “Complimentary” instead of an amount.
            </span>
          </label>
        )}
        {showErrors && isFree && !freeConfirmed && (
          <p className="text-sm font-bold text-[#c22f2f]">Tick the box to confirm the free ticket.</p>
        )}
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            checked={sendEmail}
            onChange={(e) => setSendEmail(e.target.checked)}
            className="mt-0.5 h-5 w-5 shrink-0 accent-(--brand-blue)"
          />
          <span>
            Email each participant their ticket with the QR code and receipt
            {!sendEmail && <span className="font-bold"> (off: you will need to send it yourself)</span>}
          </span>
        </label>
      </section>

      {error && (
        <p role="alert" className="border-2 border-[#c22f2f] bg-white p-3 font-bold text-[#c22f2f]">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={save}
        disabled={saving}
        className="h-14 rounded-full bg-(--brand-yellow) px-10 text-lg font-bold uppercase disabled:opacity-60 sm:self-start"
      >
        {saving ? "Saving…" : `Save ${people.length} paid ticket${people.length > 1 ? "s" : ""}`}
      </button>
    </>
  );
}

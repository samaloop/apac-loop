"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

export type Participant = {
  name: string;
  email: string;
  phone: string;
  country: string;
  company: string;
  jobTitle: string | null;
  emergencyContact: string;
  dietary: string | null;
  accessibility: string | null;
  additional: string | null;
  category: string;
  memberId: string | null;
  ticketCode: string;
  checkedInAt: string | null;
  receiptNumber: string;
  registeredAt: string;
  paidAt: string | null;
  status: string;
  provider: string;
  method: string | null;
  orderAmount: number;
  currency: string;
  orderSize: number;
  reference: string;
  note: string | null;
  groupLabel: string | null;
  pricePending: boolean;
  priceEditable: boolean;
};

const PROVIDERS: Record<string, string> = { xendit: "Xendit", paypal: "PayPal", manual: "Manual" };

// "18 Dec 2026, 13:48" in Bali time.
function baliTime(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Makassar",
  });
}

function money(amount: number, currency: string, pending = false): string {
  if (pending) return "Price not set";
  if (amount === 0) return "Complimentary";
  const decimals = currency === "IDR" ? 0 : 2;
  return `${currency} ${amount.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
}

// Spreadsheet columns, in order.
const CSV_COLUMNS: [string, (p: Participant) => string | number | null][] = [
  ["Name", (p) => p.name],
  ["Email", (p) => p.email],
  ["Phone", (p) => p.phone],
  ["Country", (p) => p.country],
  ["Organisation", (p) => p.company],
  ["Job title", (p) => p.jobTitle],
  ["Ticket category", (p) => p.category],
  ["Group / Remarks", (p) => p.groupLabel],
  ["APAC member ID", (p) => p.memberId],
  ["Dietary", (p) => p.dietary],
  ["Accessibility", (p) => p.accessibility],
  ["Other notes", (p) => p.additional],
  ["Emergency contact", (p) => p.emergencyContact],
  ["Payment status", (p) => p.status],
  ["Paid via", (p) => PROVIDERS[p.provider] ?? p.provider],
  ["Payment method", (p) => p.method],
  ["Order amount", (p) => (p.pricePending ? "Price not set" : p.orderAmount)],
  ["Currency", (p) => p.currency],
  ["Tickets in order", (p) => p.orderSize],
  ["Receipt number", (p) => p.receiptNumber],
  ["Payment reference", (p) => p.reference],
  ["Team note", (p) => p.note],
  ["Registered (Bali time)", (p) => baliTime(p.registeredAt)],
  ["Paid (Bali time)", (p) => baliTime(p.paidAt)],
  ["Checked in (Bali time)", (p) => baliTime(p.checkedInAt)],
  ["Ticket code", (p) => p.ticketCode],
];

function downloadCsv(rows: Participant[]) {
  const cell = (value: string | number | null) => {
    const text = value === null || value === undefined ? "" : String(value);
    // Quote every cell; a leading = + - @ is neutralised so Excel doesn't run it as a formula.
    const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  const lines = [CSV_COLUMNS.map(([title]) => cell(title)).join(",")];
  for (const row of rows) lines.push(CSV_COLUMNS.map(([, get]) => cell(get(row))).join(","));
  // The BOM makes Excel read names with accents correctly.
  const blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `apac-participants-${new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Makassar" })}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function ParticipantsList({ adminKey, onUnauthorized }: { adminKey: string; onUnauthorized: () => void }) {
  const [rows, setRows] = useState<Participant[] | null>(null);
  const [truncated, setTruncated] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [includePending, setIncludePending] = useState(false);
  const [query, setQuery] = useState("");
  const [provider, setProvider] = useState("all");
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/participants", {
        method: "POST",
        headers: { "content-type": "application/json", "x-admin-secret": adminKey },
        body: JSON.stringify({ includePending }),
      });
      if (response.status === 401) {
        onUnauthorized();
        return;
      }
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error ?? "Could not load the list.");
        return;
      }
      setRows(data.participants);
      setTruncated(Boolean(data.truncated));
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, [adminKey, includePending, onUnauthorized]);

  useEffect(() => {
    // Loading the list is the point of this screen.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (rows ?? []).filter(
      (p) =>
        (provider === "all" || p.provider === provider) &&
        (!q || [p.name, p.email, p.company, p.country, p.ticketCode, p.receiptNumber, p.groupLabel].some((v) => v?.toLowerCase().includes(q)))
    );
  }, [rows, query, provider]);

  const paid = shown.filter((p) => p.status === "paid");
  const checkedIn = paid.filter((p) => p.checkedInAt).length;
  const noPrice = shown.filter((p) => p.pricePending).length;

  // After an edit: the group belongs to one ticket, the price to its whole order.
  function applyEdit(ticketCode: string, receiptNumber: string, changes: { groupLabel: string; price?: number; currency?: string }) {
    setRows((current) =>
      (current ?? []).map((p) => {
        let next = p;
        if (p.ticketCode === ticketCode) next = { ...next, groupLabel: changes.groupLabel || null };
        if (changes.price !== undefined && p.receiptNumber === receiptNumber) {
          next = { ...next, orderAmount: changes.price, currency: changes.currency ?? next.currency, pricePending: false };
        }
        return next;
      })
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Participants</h1>
          {rows && (
            <p>
              <span className="font-bold">{paid.length}</span> paid ticket{paid.length === 1 ? "" : "s"}
              {shown.length !== paid.length && <> · {shown.length - paid.length} pending</>} · {checkedIn} checked in
              {noPrice > 0 && <> · {noPrice} without a price</>}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={load}
            disabled={loading}
            className="h-11 rounded-full border-2 border-(--brand-blue) px-5 font-bold disabled:opacity-60"
          >
            {loading ? "Loading…" : "Refresh"}
          </button>
          <button
            type="button"
            onClick={() => downloadCsv(shown)}
            disabled={!shown.length}
            className="h-11 rounded-full bg-(--brand-yellow) px-5 font-bold disabled:opacity-60"
          >
            Download for Excel
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-2 border-(--brand-blue) bg-white p-4 sm:flex-row sm:items-center">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, email, organisation, group, code"
          aria-label="Search participants"
          className="h-11 min-w-0 flex-1 border border-(--brand-blue) px-3 outline-none focus:border-2"
        />
        <select
          value={provider}
          onChange={(e) => setProvider(e.target.value)}
          aria-label="Paid via"
          className="h-11 border border-(--brand-blue) bg-white px-3"
        >
          <option value="all">All payments</option>
          <option value="xendit">Xendit</option>
          <option value="paypal">PayPal</option>
          <option value="manual">Manual</option>
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={includePending}
            onChange={(e) => setIncludePending(e.target.checked)}
            className="h-5 w-5 accent-(--brand-blue)"
          />
          Include unpaid (pending)
        </label>
      </div>

      {error && (
        <p role="alert" className="border-2 border-[#c22f2f] bg-white p-3 font-bold text-[#c22f2f]">
          {error}
        </p>
      )}
      {truncated && <p className="text-sm font-bold">Showing the newest 2,000 orders only.</p>}
      {rows && shown.length === 0 && <p>No participants match.</p>}

      <ul className="flex flex-col gap-2">
        {shown.map((p) => {
          const isOpen = open === p.ticketCode;
          return (
            <li key={p.ticketCode} className="border border-(--brand-blue)/40 bg-white">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : p.ticketCode)}
                aria-expanded={isOpen}
                className="flex w-full flex-col gap-1 px-4 py-3 text-left sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <span className="min-w-0">
                  <span className="block font-bold">
                    {p.name}
                    {p.status !== "paid" && (
                      <span className="ml-2 bg-(--brand-yellow) px-2 py-0.5 text-xs font-bold uppercase">{p.status}</span>
                    )}
                    {p.checkedInAt && (
                      <span className="ml-2 bg-(--brand-teal) px-2 py-0.5 text-xs font-bold uppercase">Checked in</span>
                    )}
                    {p.groupLabel && (
                      <span className="ml-2 border border-(--brand-blue) px-2 py-0.5 text-xs font-bold">{p.groupLabel}</span>
                    )}
                    {p.pricePending && (
                      <span className="ml-2 bg-(--brand-yellow) px-2 py-0.5 text-xs font-bold uppercase">Price not set</span>
                    )}
                  </span>
                  <span className="block text-sm break-all">
                    {p.email} · {p.company} · {p.country}
                  </span>
                </span>
                <span className="shrink-0 text-sm sm:text-right">
                  <span className="block">{p.category}</span>
                  <span className="block text-(--brand-text)">
                    {PROVIDERS[p.provider] ?? p.provider} · {baliTime(p.paidAt ?? p.registeredAt)}
                  </span>
                </span>
              </button>
              {isOpen && (
                <dl className="grid gap-x-6 gap-y-2 border-t border-(--brand-blue)/20 px-4 py-3 text-sm sm:grid-cols-[max-content_1fr]">
                  {(
                    [
                      ["Phone", p.phone],
                      ["Job title", p.jobTitle],
                      ["APAC member ID", p.memberId],
                      ["Dietary", p.dietary],
                      ["Accessibility", p.accessibility],
                      ["Other notes", p.additional],
                      ["Emergency contact", p.emergencyContact],
                      [
                        "Order",
                        `${money(p.orderAmount, p.currency, p.pricePending)} for ${p.orderSize} ticket${p.orderSize > 1 ? "s" : ""}${p.method ? ` · ${p.method}` : ""}`,
                      ],
                      ["Group / Remarks", p.groupLabel],
                      ["Receipt number", p.receiptNumber],
                      ["Payment reference", p.reference],
                      ["Team note", p.note],
                      ["Checked in", baliTime(p.checkedInAt)],
                      ["Ticket code", p.ticketCode],
                    ] as const
                  )
                    .filter(([, value]) => value)
                    .map(([label, value]) => (
                      <div key={label} className="contents">
                        <dt className="font-bold">{label}</dt>
                        <dd className="break-all">{value}</dd>
                      </div>
                    ))}
                  <EditParticipant
                    key={`${p.ticketCode}-${p.groupLabel}-${p.orderAmount}-${p.currency}-${p.pricePending}`}
                    participant={p}
                    adminKey={adminKey}
                    onUnauthorized={onUnauthorized}
                    onSaved={(changes) => applyEdit(p.ticketCode, p.receiptNumber, changes)}
                  />
                </dl>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function EditParticipant({
  participant: p,
  adminKey,
  onUnauthorized,
  onSaved,
}: {
  participant: Participant;
  adminKey: string;
  onUnauthorized: () => void;
  onSaved: (changes: { groupLabel: string; price?: number; currency?: string }) => void;
}) {
  const [groupLabel, setGroupLabel] = useState(p.groupLabel ?? "");
  const [price, setPrice] = useState(p.pricePending ? "" : String(p.orderAmount));
  const [currency, setCurrency] = useState(p.currency === "SGD" ? "SGD" : "IDR");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const priceChanged =
    p.priceEditable && price.trim() !== "" && (p.pricePending || Number(price.replace(/,/g, "")) !== p.orderAmount || currency !== p.currency);
  const groupChanged = groupLabel.trim() !== (p.groupLabel ?? "");

  async function save() {
    setMessage("");
    const body: Record<string, unknown> = { ticketCode: p.ticketCode, groupLabel };
    let priceNumber: number | undefined;
    if (priceChanged) {
      priceNumber = Number(price.replace(/,/g, ""));
      if (!Number.isFinite(priceNumber) || priceNumber < 0) {
        setMessage("Enter the price as a number, e.g. 8432340.");
        return;
      }
      body.price = priceNumber;
      body.currency = currency;
    }
    setSaving(true);
    try {
      const response = await fetch("/api/admin/participants", {
        method: "PATCH",
        headers: { "content-type": "application/json", "x-admin-secret": adminKey },
        body: JSON.stringify(body),
      });
      if (response.status === 401) {
        onUnauthorized();
        return;
      }
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setMessage(data.error ?? "Saving failed.");
        return;
      }
      onSaved({ groupLabel: groupLabel.trim(), price: priceNumber, currency: priceNumber === undefined ? undefined : currency });
    } catch {
      setMessage("Could not reach the server. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="col-span-full mt-2 flex flex-col gap-3 border-t border-(--brand-blue)/20 pt-3">
      <p className="font-bold">Edit</p>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-xs font-bold">Group / Remarks</span>
          <input
            value={groupLabel}
            maxLength={100}
            onChange={(e) => setGroupLabel(e.target.value)}
            placeholder="e.g. G10-A"
            className="h-10 border border-(--brand-blue) bg-white px-3 outline-none focus:border-2"
          />
        </label>
        {p.priceEditable && (
          <div className="flex flex-col gap-1">
            <span className="text-xs font-bold">
              {p.orderSize > 1 ? `Order price (all ${p.orderSize} tickets)` : "Price"}
            </span>
            <div className="flex gap-2">
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                aria-label="Currency"
                className="h-10 w-20 border border-(--brand-blue) bg-white px-2"
              >
                <option value="IDR">IDR</option>
                <option value="SGD">SGD</option>
              </select>
              <input
                inputMode="decimal"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="Not set"
                aria-label="Price"
                className="h-10 w-36 border border-(--brand-blue) bg-white px-3 outline-none focus:border-2"
              />
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={save}
          disabled={saving || (!groupChanged && !priceChanged)}
          className="h-10 rounded-full bg-(--brand-yellow) px-5 font-bold disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save"}
        </button>
      </div>
      {p.priceEditable && (
        <p className="text-xs text-(--brand-text)">Changing the price doesn’t resend the ticket email.</p>
      )}
      {message && <p className="text-sm font-bold text-[#c22f2f]">{message}</p>}
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { excelDateText, readSpreadsheet } from "./spreadsheet";
import { currentTier, pricingTiers, tierDateRange } from "@/app/data/pricing";
import {
  FIELD_LABELS,
  IMPORT_BATCH_SIZE,
  matchColumns,
  normalEmail,
  parseCurrency,
  parsePrice,
  REQUIRED_FIELDS,
  type ImportCurrency,
  type ImportField,
  type ImportResult,
  type ImportRow,
} from "@/app/data/manual-import";

type Loaded = {
  fileName: string;
  columns: Partial<Record<ImportField, number>>;
  // Data rows with their spreadsheet row number.
  lines: { rowNumber: number; cells: string[] }[];
};

type PreviewRow = ImportRow & { problems: string[] };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const digits = (value: string) => value.replace(/\D/g, "").length;

function money(price: number | null, currency: string): string {
  if (price === null) return "Not set";
  if (price === 0) return "Complimentary";
  const decimals = currency === "IDR" ? 0 : 2;
  return `${currency} ${price.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
}

export default function ImportRegistrations({ adminKey, onUnauthorized }: { adminKey: string; onUnauthorized: () => void }) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [fileError, setFileError] = useState("");
  const [tierId, setTierId] = useState(() => currentTier().id);
  const [currency, setCurrency] = useState<ImportCurrency>("IDR");
  const [registered, setRegistered] = useState<Set<string> | null>(null);
  const [checkError, setCheckError] = useState("");
  const [skipped, setSkipped] = useState<Set<number>>(new Set());
  const [results, setResults] = useState<Map<number, ImportResult>>(new Map());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function call(body: object) {
    const response = await fetch("/api/admin/manual-import", {
      method: "POST",
      headers: { "content-type": "application/json", "x-admin-secret": adminKey },
      body: JSON.stringify(body),
    });
    if (response.status === 401) {
      onUnauthorized();
      throw new Error("unauthorized");
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");
    return data;
  }

  async function chooseFile(file: File | undefined) {
    setFileError("");
    setError("");
    setLoaded(null);
    setRegistered(null);
    setCheckError("");
    setSkipped(new Set());
    setResults(new Map());
    if (!file) return;
    let rows: string[][];
    try {
      rows = await readSpreadsheet(file);
    } catch (e) {
      setFileError(e instanceof Error ? e.message : "This file could not be read.");
      return;
    }
    const headerIndex = rows.findIndex((row) => row.some((cell) => cell.trim()));
    if (headerIndex < 0) {
      setFileError("This file is empty.");
      return;
    }
    const columns = matchColumns(rows[headerIndex]);
    const lines = rows
      .map((cells, index) => ({ rowNumber: index + 1, cells }))
      .slice(headerIndex + 1)
      .filter((line) => line.cells.some((cell) => cell?.trim()));
    setLoaded({ fileName: file.name, columns, lines });

    const missing = REQUIRED_FIELDS.filter((field) => columns[field] === undefined);
    if (missing.length || !lines.length || columns.email === undefined) return;
    try {
      const emails = lines.map((line) => line.cells[columns.email!] ?? "").filter(Boolean);
      const data = await call({ check: emails });
      setRegistered(new Set((data.registered as string[]).map(normalEmail)));
    } catch (e) {
      if (e instanceof Error && e.message !== "unauthorized") setCheckError(e.message);
    }
  }

  const missingColumns = loaded ? REQUIRED_FIELDS.filter((field) => loaded.columns[field] === undefined) : [];

  const preview: PreviewRow[] = useMemo(() => {
    if (!loaded) return [];
    const get = (cells: string[], field: ImportField) => {
      const index = loaded.columns[field];
      return index === undefined ? "" : (cells[index] ?? "").trim();
    };
    const seen = new Set<string>();
    return loaded.lines.map(({ rowNumber, cells }) => {
      const problems: string[] = [];
      const rowCurrencyText = get(cells, "currency");
      const rowCurrency = rowCurrencyText ? parseCurrency(rowCurrencyText) : currency;
      if (!rowCurrency) problems.push(`currency "${rowCurrencyText}" is not IDR or SGD`);
      const price = parsePrice(get(cells, "price"), rowCurrency ?? currency);
      if (price !== null && Number.isNaN(price)) problems.push(`price "${get(cells, "price")}" can't be read`);

      const row: ImportRow = {
        rowNumber,
        submittedAt: excelDateText(get(cells, "timestamp")),
        name: get(cells, "name"),
        email: get(cells, "email"),
        phone: get(cells, "phone"),
        country: get(cells, "country"),
        company: get(cells, "company"),
        emergencyContactName: get(cells, "emergencyName"),
        emergencyContactPhone: get(cells, "emergencyPhone"),
        jobTitle: get(cells, "jobTitle"),
        dietary: get(cells, "dietary"),
        accessibility: get(cells, "accessibility"),
        additional: get(cells, "additional"),
        proof: get(cells, "proof"),
        memberId: get(cells, "memberId"),
        group: get(cells, "group"),
        price,
        currency: rowCurrency ?? currency,
      };

      const missing: string[] = [];
      if (!row.name) missing.push("name");
      if (!EMAIL_PATTERN.test(row.email)) missing.push("valid email");
      if (digits(row.phone) < 6) missing.push("phone");
      if (!row.country) missing.push("country");
      if (!row.company) missing.push("organisation");
      if (!row.emergencyContactName) missing.push("emergency contact name");
      if (digits(row.emergencyContactPhone) < 7) missing.push("emergency contact phone");
      if (missing.length) problems.unshift(`missing ${missing.join(", ")}`);

      const email = normalEmail(row.email);
      if (email && registered?.has(email)) problems.push("already registered");
      else if (email && seen.has(email)) problems.push("same email as an earlier row");
      if (email) seen.add(email);
      return { ...row, problems };
    });
  }, [loaded, currency, registered]);

  const ready = preview.filter((row) => row.problems.length === 0 && !results.get(row.rowNumber));
  const toImport = ready.filter((row) => !skipped.has(row.rowNumber));
  const done = [...results.values()];
  const imported = done.filter((r) => r.ok);
  const emailFailed = imported.filter((r) => !r.emailSent).length;

  async function runImport() {
    setError("");
    setBusy(true);
    try {
      for (let i = 0; i < toImport.length; i += IMPORT_BATCH_SIZE) {
        const batch = toImport.slice(i, i + IMPORT_BATCH_SIZE).map((row) => {
          const { problems, ...rest } = row;
          void problems;
          return rest;
        });
        const data = await call({ rows: batch, ticketType: tierId });
        setResults((current) => {
          const next = new Map(current);
          for (const result of data.results as ImportResult[]) next.set(result.rowNumber, result);
          return next;
        });
      }
    } catch (e) {
      if (e instanceof Error && e.message !== "unauthorized") {
        setError(`${e.message} Rows marked “Imported” are saved; press Import again to continue with the rest.`);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold">Upload from Excel</h1>
        <p>
          Upload the Google Form responses (.xlsx or .csv). Each row is saved as a paid manual registration and the participant is
          emailed their ticket straight away.
        </p>
        <p className="text-sm">
          Add two columns to the sheet before uploading: <span className="font-bold">Group / Remarks</span> (e.g. G10-A, G3-PT Maju,
          or any note; leave blank for a single ticket) and <span className="font-bold">Price</span> (the amount this participant
          paid; leave blank to enter it later in Participants). Rows already registered are skipped, so uploading the same sheet
          again is safe.
        </p>
        <p className="text-sm">
          No Google Form sheet?{" "}
          <a href="/templates/manual-upload-template.xlsx" download className="font-bold underline">
            Download the Excel template
          </a>{" "}
          — required columns have red headers, and the second tab explains each column.
        </p>
      </div>

      <section className="flex flex-col gap-4 border-2 border-(--brand-blue) bg-white p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="flex flex-col gap-1.5 sm:col-span-3">
            <span className="text-sm font-bold">Spreadsheet file</span>
            <input
              type="file"
              accept=".xlsx,.csv"
              disabled={busy}
              onChange={(e) => chooseFile(e.target.files?.[0])}
              className="block w-full border border-(--brand-blue) bg-white p-2 file:mr-3 file:rounded-full file:border-0 file:bg-(--brand-yellow) file:px-4 file:py-1.5 file:font-bold"
            />
          </label>
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-sm font-bold">Sale period (shown on the ticket)</span>
            <select
              value={tierId}
              disabled={busy}
              onChange={(e) => setTierId(e.target.value)}
              className="h-11 border border-(--brand-blue) bg-white px-3"
            >
              {pricingTiers.map((tier) => (
                <option key={tier.id} value={tier.id}>
                  {tier.name} ({tierDateRange(tier)})
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-bold">Price currency</span>
            <select
              value={currency}
              disabled={busy}
              onChange={(e) => setCurrency(e.target.value as ImportCurrency)}
              className="h-11 border border-(--brand-blue) bg-white px-3"
            >
              <option value="IDR">IDR</option>
              <option value="SGD">SGD</option>
            </select>
          </label>
        </div>
        <p className="text-sm text-(--brand-text)">
          Tickets show “Non-Member”, or “APAC Member” when the sheet has an APAC member ID column filled in. A Currency column, if
          present, overrides the currency above for that row.
        </p>
      </section>

      {fileError && <p className="border-2 border-[#c22f2f] bg-white p-3 font-bold text-[#c22f2f]">{fileError}</p>}

      {loaded && (
        <section className="flex flex-col gap-4">
          <div className="border border-(--brand-blue)/40 bg-white p-4 text-sm">
            <p className="font-bold">{loaded.fileName}</p>
            <p>
              Columns found:{" "}
              {(Object.keys(FIELD_LABELS) as ImportField[])
                .filter((field) => loaded.columns[field] !== undefined)
                .map((field) => FIELD_LABELS[field])
                .join(", ") || "none"}
              .
            </p>
            {missingColumns.length > 0 && (
              <p className="mt-1 font-bold text-[#c22f2f]">
                Missing columns: {missingColumns.map((field) => FIELD_LABELS[field]).join(", ")}. Check the header row and upload
                again.
              </p>
            )}
            {missingColumns.length === 0 && loaded.columns.group === undefined && (
              <p className="mt-1 font-bold">No “Group / Remarks” column: rows will be imported without a group.</p>
            )}
            {missingColumns.length === 0 && loaded.columns.price === undefined && (
              <p className="mt-1 font-bold">No “Price” column: every price will be “Not set” until you enter it in Participants.</p>
            )}
          </div>

          {checkError && <p className="border-2 border-[#c22f2f] bg-white p-3 font-bold text-[#c22f2f]">{checkError}</p>}

          {missingColumns.length === 0 && (
            <>
              <div className="overflow-x-auto border-2 border-(--brand-blue) bg-white">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="bg-(--brand-tint)">
                    <tr>
                      <th className="px-3 py-2">Import</th>
                      <th className="px-3 py-2">Row</th>
                      <th className="min-w-56 px-3 py-2">Name / email</th>
                      <th className="min-w-32 px-3 py-2">Group / Remarks</th>
                      <th className="px-3 py-2">Price</th>
                      <th className="px-3 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {preview.map((row) => {
                      const result = results.get(row.rowNumber);
                      const isReady = row.problems.length === 0 && !result;
                      return (
                        <tr key={row.rowNumber} className="border-t border-(--brand-blue)/20 align-top">
                          <td className="px-3 py-2">
                            {isReady && (
                              <input
                                type="checkbox"
                                checked={!skipped.has(row.rowNumber)}
                                disabled={busy}
                                aria-label={`Import row ${row.rowNumber}`}
                                onChange={(e) =>
                                  setSkipped((current) => {
                                    const next = new Set(current);
                                    if (e.target.checked) next.delete(row.rowNumber);
                                    else next.add(row.rowNumber);
                                    return next;
                                  })
                                }
                                className="h-5 w-5 accent-(--brand-blue)"
                              />
                            )}
                          </td>
                          <td className="px-3 py-2">{row.rowNumber}</td>
                          <td className="px-3 py-2">
                            <span className="block font-bold">{row.name || "—"}</span>
                            <span className="block break-all">{row.email}</span>
                          </td>
                          <td className="px-3 py-2">{row.group}</td>
                          <td className="px-3 py-2 whitespace-nowrap">
                            {row.price !== null && Number.isNaN(row.price) ? "?" : money(row.price, row.currency)}
                          </td>
                          <td className="px-3 py-2">
                            {result ? (
                              result.ok ? (
                                <span className={result.emailSent ? "font-bold text-(--brand-blue)" : "font-bold text-[#c22f2f]"}>
                                  Imported · {result.emailSent ? "ticket emailed" : "email failed"}
                                </span>
                              ) : (
                                <span className="font-bold text-[#c22f2f]">{result.error}</span>
                              )
                            ) : row.problems.length ? (
                              <span className="font-bold text-[#c22f2f]">Not imported: {row.problems.join("; ")}</span>
                            ) : !registered && !checkError ? (
                              "Checking…"
                            ) : skipped.has(row.rowNumber) ? (
                              "Left out"
                            ) : (
                              "Ready"
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {done.length > 0 && (
                <p className="font-bold">
                  Imported {imported.length} of {done.length}.{" "}
                  {emailFailed > 0
                    ? `${emailFailed} ticket email${emailFailed > 1 ? "s" : ""} failed: those tickets are saved; send the QR code another way.`
                    : imported.length > 0
                      ? "All ticket emails sent."
                      : ""}
                </p>
              )}
              {error && (
                <p role="alert" className="border-2 border-[#c22f2f] bg-white p-3 font-bold text-[#c22f2f]">
                  {error}
                </p>
              )}
              <button
                type="button"
                onClick={runImport}
                disabled={busy || !registered || toImport.length === 0}
                className="h-14 rounded-full bg-(--brand-yellow) px-10 text-lg font-bold uppercase disabled:opacity-60 sm:self-start"
              >
                {busy
                  ? `Importing… ${done.length ? `(${imported.length} done)` : ""}`
                  : `Import ${toImport.length} and email ticket${toImport.length === 1 ? "" : "s"}`}
              </button>
            </>
          )}
        </section>
      )}
    </div>
  );
}

// Excel / CSV upload on /admin/manualloop: Google Form responses plus two
// columns the team adds, "Group / Remarks" and "Price". Shared by the upload
// screen (column matching, preview) and /api/admin/manual-import (checks).

export const IMPORT_CURRENCIES = ["IDR", "SGD"] as const;
export type ImportCurrency = (typeof IMPORT_CURRENCIES)[number];

// Rows sent to the server per request (each sends one ticket email).
export const IMPORT_BATCH_SIZE = 10;
export const MAX_GROUP_LABEL = 100;
export const MAX_PROOF_LENGTH = 500;

export type ImportField =
  | "timestamp"
  | "name"
  | "email"
  | "phone"
  | "country"
  | "company"
  | "emergencyName"
  | "emergencyPhone"
  | "jobTitle"
  | "dietary"
  | "accessibility"
  | "additional"
  | "proof"
  | "memberId"
  | "group"
  | "price"
  | "currency";

// In match order: a header goes to the first field that fits and is still
// free, so "Emergency contact phone" is taken before "WhatsApp / phone".
const MATCHERS: [ImportField, (header: string) => boolean][] = [
  ["timestamp", (h) => h.startsWith("timestamp")],
  ["emergencyName", (h) => h.includes("emergency") && h.includes("name")],
  ["emergencyPhone", (h) => h.includes("emergency") && (h.includes("phone") || h.includes("number"))],
  ["memberId", (h) => h.includes("member id")],
  ["name", (h) => h.includes("full name") || h === "name"],
  ["email", (h) => h.includes("email")],
  ["phone", (h) => h.includes("whatsapp") || h.includes("phone")],
  ["country", (h) => h.includes("country")],
  ["company", (h) => h.includes("organisation") || h.includes("organization") || h.includes("company")],
  ["jobTitle", (h) => h.includes("job title")],
  ["dietary", (h) => h.includes("dietary")],
  ["accessibility", (h) => h.includes("accessibility")],
  ["additional", (h) => h.includes("anything else")],
  ["proof", (h) => h.includes("proof of payment")],
  ["group", (h) => h.includes("group") || h.includes("remark")],
  ["price", (h) => h.includes("price") || h.includes("amount")],
  ["currency", (h) => h.includes("currency")],
];

export const REQUIRED_FIELDS: ImportField[] = ["name", "email", "phone", "country", "company", "emergencyName", "emergencyPhone"];

export const FIELD_LABELS: Record<ImportField, string> = {
  timestamp: "Timestamp",
  name: "Full Name",
  email: "Email address",
  phone: "WhatsApp / phone",
  country: "Country / region",
  company: "Organisation",
  emergencyName: "Emergency contact name",
  emergencyPhone: "Emergency contact phone",
  jobTitle: "Job title",
  dietary: "Dietary requirements",
  accessibility: "Accessibility",
  additional: "Anything else",
  proof: "Proof of payment",
  memberId: "APAC member ID",
  group: "Group / Remarks",
  price: "Price",
  currency: "Currency",
};

// Field → column index, from the header row.
export function matchColumns(headers: string[]): Partial<Record<ImportField, number>> {
  const map: Partial<Record<ImportField, number>> = {};
  headers.forEach((raw, index) => {
    const header = raw.toLowerCase().replace(/\s+/g, " ").trim();
    if (!header) return;
    const match = MATCHERS.find(([field, test]) => map[field] === undefined && test(header));
    if (match) map[match[0]] = index;
  });
  return map;
}

// "IDR", "Rp", "rupiah" → IDR; "SGD", "S$" → SGD; anything else → null.
export function parseCurrency(raw: string): ImportCurrency | null {
  const value = raw.trim().toLowerCase();
  if (!value) return null;
  if (["idr", "rp", "rp.", "rupiah"].includes(value)) return "IDR";
  if (["sgd", "s$", "sg$"].includes(value)) return "SGD";
  return null;
}

// The price as typed in the sheet: blank → null (to be entered later),
// "8432340", "8.432.340", "Rp 8,432,340", "595", "S$ 1,190.50".
// Returns NaN when it can't be read.
export function parsePrice(raw: string, currency: ImportCurrency): number | null {
  const text = raw.trim();
  if (!text) return null;
  const plain = text.replace(/^(rp\.?|idr|sgd|s\$)\s*/i, "").replace(/\s+/g, "");
  let value: number;
  if (/^\d+(\.\d+)?$/.test(plain)) {
    // A plain number (how Excel stores it). In IDR, "8.432" can only mean thousands
    // if it has exactly 3 decimals in groups, e.g. "8.432.340" (caught below).
    value = Number(plain);
    if (currency === "IDR" && /^\d{1,3}\.\d{3}$/.test(plain)) value = Number(plain.replace(".", ""));
  } else if (currency === "IDR" && /^\d{1,3}([.,]\d{3})+$/.test(plain)) {
    value = Number(plain.replace(/[.,]/g, ""));
  } else if (/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(plain)) {
    value = Number(plain.replace(/,/g, ""));
  } else {
    return NaN;
  }
  if (!Number.isFinite(value) || value < 0) return NaN;
  const rounded = currency === "IDR" ? Math.round(value) : Math.round(value * 100) / 100;
  if (Math.abs(rounded - value) > 0.005 && currency === "IDR") return NaN;
  return rounded;
}

// One row as sent to the server.
export type ImportRow = {
  // Row number in the spreadsheet (1 = header), for messages.
  rowNumber: number;
  submittedAt: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  company: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  jobTitle: string;
  dietary: string;
  accessibility: string;
  additional: string;
  proof: string;
  memberId: string;
  group: string;
  // null: no price yet.
  price: number | null;
  currency: ImportCurrency;
};

export type ImportResult = {
  rowNumber: number;
  ok: boolean;
  error?: string;
  ticketCode?: string;
  receiptNumber?: string;
  emailSent?: boolean;
};

export const normalEmail = (email: string) => email.trim().toLowerCase();

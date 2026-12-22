import { isAdminRequest, unauthorizedResponse } from "@/lib/admin-auth";
import { enforceRateLimit } from "@/lib/rate-limit";
import { getSupabaseServerClient } from "@/lib/supabase";
import { sendTicketEmail, receiptNumberFor } from "@/lib/email";
import { validateRegistrationFields } from "@/lib/validation";
import { getPricingTier, ticketCategoryLabel } from "@/app/data/pricing";
import { getSgdToIdrRate } from "@/lib/fx";
import {
  IMPORT_BATCH_SIZE,
  IMPORT_CURRENCIES,
  MAX_GROUP_LABEL,
  MAX_PROOF_LENGTH,
  normalEmail,
  type ImportResult,
  type ImportRow,
} from "@/app/data/manual-import";

// Admin-only (/admin/manualloop, "Upload from Excel"): Google Form responses
// saved as paid manual registrations, one order per row, ticket emailed at once.
// POST { check: string[] }                   → { registered: string[] } (emails already holding a paid ticket)
// POST { rows: ImportRow[], ticketType }     → { results: ImportResult[] }, at most IMPORT_BATCH_SIZE rows
// Needs supabase/migrations/20261221000000_manual_import.sql.

// Resend allows a few emails per second; keep well under it.
const EMAIL_GAP_MS = 600;
const MAX_CHECK = 2000;

const text = (value: unknown, max = 500) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Lower-cased emails that already have a paid ticket.
async function registeredEmails(): Promise<Set<string>> {
  const { data, error } = await getSupabaseServerClient()
    .from("tickets")
    .select("email, orders!tickets_order_id_fkey!inner(payment_status)")
    .eq("orders.payment_status", "paid")
    .limit(20000);
  if (error) throw error;
  return new Set((data ?? []).map((row) => normalEmail(String(row.email))));
}

function rowError(row: ImportRow, ticketType: string): string | null {
  const fieldError = validateRegistrationFields(
    {
      name: row.name,
      email: row.email,
      phone: row.phone,
      country: row.country,
      company: row.company,
      emergencyContactName: row.emergencyContactName,
      emergencyContactPhone: row.emergencyContactPhone,
      jobTitle: row.jobTitle,
      dietary: row.dietary,
      accessibility: row.accessibility,
      additional: row.additional,
      ticketType,
      isMember: Boolean(row.memberId),
      memberId: row.memberId,
    },
    true
  );
  if (fieldError) return fieldError;
  if (!IMPORT_CURRENCIES.includes(row.currency)) return "Currency must be IDR or SGD";
  if (row.price !== null) {
    if (typeof row.price !== "number" || !Number.isFinite(row.price) || row.price < 0 || row.price > 1_000_000_000) {
      return "The price can't be read";
    }
    if (row.currency === "IDR" && !Number.isInteger(row.price)) return "IDR prices have no decimals";
  }
  if (row.group.length > MAX_GROUP_LABEL) return `Group / Remarks must be ${MAX_GROUP_LABEL} characters or fewer`;
  return null;
}

// Trims and caps every text field; anything malformed becomes an error row.
function cleanRow(raw: Partial<ImportRow>): ImportRow {
  return {
    rowNumber: Number(raw.rowNumber) || 0,
    submittedAt: text(raw.submittedAt, 60),
    name: text(raw.name),
    email: text(raw.email),
    phone: text(raw.phone),
    country: text(raw.country),
    company: text(raw.company),
    emergencyContactName: text(raw.emergencyContactName),
    emergencyContactPhone: text(raw.emergencyContactPhone),
    jobTitle: text(raw.jobTitle),
    dietary: text(raw.dietary, 1000),
    accessibility: text(raw.accessibility, 1000),
    additional: text(raw.additional, 1000),
    proof: text(raw.proof, MAX_PROOF_LENGTH),
    memberId: text(raw.memberId),
    group: text(raw.group, 1000),
    price: raw.price === null ? null : typeof raw.price === "number" ? raw.price : NaN,
    currency: raw.currency as ImportRow["currency"],
  };
}

export async function POST(request: Request) {
  const limited = enforceRateLimit(request, "admin-import", 60, 60_000);
  if (limited) return limited;
  if (!isAdminRequest(request)) return unauthorizedResponse();

  let body: { check?: unknown; rows?: unknown; ticketType?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  // Preview: which of these emails are already registered.
  if (Array.isArray(body.check)) {
    try {
      const registered = await registeredEmails();
      const asked = body.check.slice(0, MAX_CHECK).map((email) => normalEmail(String(email)));
      return Response.json({ registered: asked.filter((email) => registered.has(email)) });
    } catch (error) {
      console.error("Failed to check registered emails", error);
      return Response.json({ error: "Could not check existing registrations. Please try again." }, { status: 500 });
    }
  }

  const ticketType = text(body.ticketType);
  if (!getPricingTier(ticketType)) return Response.json({ error: "Choose a sale period." }, { status: 400 });
  if (!Array.isArray(body.rows) || body.rows.length === 0) return Response.json({ error: "No rows to import." }, { status: 400 });
  if (body.rows.length > IMPORT_BATCH_SIZE) {
    return Response.json({ error: `Send at most ${IMPORT_BATCH_SIZE} rows at a time.` }, { status: 400 });
  }

  const supabase = getSupabaseServerClient();
  let registered: Set<string>;
  try {
    registered = await registeredEmails();
  } catch (error) {
    console.error("Failed to check registered emails", error);
    return Response.json({ error: "Could not check existing registrations. Nothing was saved." }, { status: 500 });
  }
  const { rate } = await getSgdToIdrRate();
  const results: ImportResult[] = [];
  let emailedBefore = false;

  for (const raw of body.rows as Partial<ImportRow>[]) {
    const row = cleanRow(raw ?? {});
    const error = rowError(row, ticketType);
    if (error) {
      results.push({ rowNumber: row.rowNumber, ok: false, error });
      continue;
    }
    const email = normalEmail(row.email);
    if (registered.has(email)) {
      results.push({ rowNumber: row.rowNumber, ok: false, error: "Already registered, skipped" });
      continue;
    }

    const isMember = Boolean(row.memberId);
    const paidAt = new Date().toISOString();
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        buyer_name: row.name,
        buyer_email: row.email,
        buyer_phone: row.phone,
        quantity: 1,
        amount: row.price ?? 0,
        currency: row.currency,
        payment_provider: "manual",
        payment_status: "paid",
        payment_reference: `import-${crypto.randomUUID()}`,
        fx_rate: rate,
        paid_at: paidAt,
        paid_amount: row.price,
        provider_payment_id: row.proof || null,
        admin_note: `Google Form upload${row.submittedAt ? ` · form sent ${row.submittedAt}` : ""}`,
        price_pending: row.price === null,
      })
      .select("id")
      .single();
    if (orderError || !order) {
      console.error("Failed to save imported order", orderError);
      const needsMigration = orderError?.code === "PGRST204" || orderError?.code === "42703";
      results.push({
        rowNumber: row.rowNumber,
        ok: false,
        error: needsMigration
          ? "The database needs a one-time update first (supabase/migrations/20261221000000_manual_import.sql)"
          : "Saving failed, not imported",
      });
      if (needsMigration) break;
      continue;
    }

    const { data: ticket, error: ticketError } = await supabase
      .from("tickets")
      .insert({
        order_id: order.id,
        full_name: row.name,
        email: row.email,
        phone: row.phone,
        country: row.country,
        company: row.company,
        emergency_contact_name: row.emergencyContactName,
        emergency_contact_phone: row.emergencyContactPhone,
        job_title: row.jobTitle || null,
        dietary_requirements: row.dietary || null,
        accessibility_requirements: row.accessibility || null,
        additional_requirements: row.additional || null,
        ticket_type: ticketType,
        is_member: isMember,
        member_id: isMember ? row.memberId : null,
        group_label: row.group || null,
      })
      .select("ticket_code")
      .single();
    if (ticketError || !ticket) {
      console.error("Failed to save imported ticket", ticketError);
      // Don't leave a paid order without a ticket behind.
      await supabase.from("orders").delete().eq("id", order.id);
      results.push({ rowNumber: row.rowNumber, ok: false, error: "Saving failed, not imported" });
      continue;
    }
    registered.add(email);

    const receiptNumber = receiptNumberFor(order.id);
    let emailSent = false;
    try {
      if (emailedBefore) await sleep(EMAIL_GAP_MS);
      emailedBefore = true;
      await sendTicketEmail({
        to: row.email,
        name: row.name,
        ticketCode: ticket.ticket_code,
        category: ticketCategoryLabel(ticketType, isMember, 1),
        receipt: {
          receiptNumber,
          paidAt,
          amount: row.price,
          currency: row.currency,
          fxRate: rate,
          quantity: 1,
          participants: [row.name],
        },
      });
      emailSent = true;
    } catch (emailError) {
      console.error(`Failed to send the ticket email for imported row ${row.rowNumber}`, order.id, String(emailError));
    }
    results.push({ rowNumber: row.rowNumber, ok: true, ticketCode: ticket.ticket_code, receiptNumber, emailSent });
  }

  return Response.json({ results });
}

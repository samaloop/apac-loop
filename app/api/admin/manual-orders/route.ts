import { isAdminRequest, unauthorizedResponse } from "@/lib/admin-auth";
import { enforceRateLimit } from "@/lib/rate-limit";
import { getSupabaseServerClient } from "@/lib/supabase";
import { sendAdminNotification, sendTicketEmail, receiptNumberFor } from "@/lib/email";
import { validateRegistrationFields, type RegistrationFields } from "@/lib/validation";
import { currentTier } from "@/app/data/pricing";
import { getSgdToIdrRate } from "@/lib/fx";

// Admin-only (/admin/manualloop): saves tickets paid outside the website, e.g. by
// bank transfer or cash, as a paid order with the amount the team received.
// POST { check: true }   only checks the admin password
// POST { requestId, tickets, category, amount, currency, paidOn, method, reference?, note?, groupLabel?, sendEmail }
// `category` is the ticket category typed by the team (manual deals don't follow
// the price list); the sale period stored is the one on the payment date.
// Needs supabase/migrations/20261218000000_orders_manual.sql.

const MAX_TICKETS = 50;
const CURRENCIES = ["IDR", "SGD"] as const;
const METHODS = ["bank_transfer", "cash", "other"] as const;
const MAX_TEXT = 300;

type ManualOrderBody = {
  check?: boolean;
  requestId?: unknown;
  tickets?: RegistrationFields[];
  category?: unknown;
  amount?: unknown;
  currency?: unknown;
  paidOn?: unknown;
  method?: unknown;
  reference?: unknown;
  note?: unknown;
  groupLabel?: unknown;
  sendEmail?: unknown;
};

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
// The sale period on sale on the payment day (kept for reports; not shown).
const saleTierOn = (paidOn: string) => currentTier(new Date(`${paidOn}T12:00:00+08:00`)).id;

function validate(body: ManualOrderBody): string | null {
  if (!/^[0-9a-f-]{36}$/.test(text(body.requestId))) return "Invalid request. Reload the page and try again.";
  const tickets = body.tickets;
  if (!Array.isArray(tickets) || tickets.length === 0) return "Add at least one participant.";
  if (tickets.length > MAX_TICKETS) return `A maximum of ${MAX_TICKETS} participants can be added at once.`;
  if (!text(body.category)) return "Enter the ticket category.";
  if (text(body.category).length > 100) return "The ticket category must be 100 characters or fewer.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text(body.paidOn)) || Number.isNaN(Date.parse(text(body.paidOn)))) {
    return "Enter the payment date.";
  }
  const ticketType = saleTierOn(text(body.paidOn));
  for (let i = 0; i < tickets.length; i++) {
    const error = validateRegistrationFields({ ...tickets[i], ticketType }, true);
    if (error) return `Participant ${i + 1}: ${error}`;
  }
  const amount = Number(body.amount);
  if (typeof body.amount !== "number" || !Number.isFinite(amount) || amount < 0) return "Enter the amount paid.";
  if (!CURRENCIES.includes(body.currency as (typeof CURRENCIES)[number])) return "Choose IDR or SGD.";
  if (body.currency === "IDR" && !Number.isInteger(amount)) return "IDR amounts have no decimals.";
  if (Math.round(amount * 100) !== amount * 100) return "Use at most 2 decimals.";
  if (amount > 1_000_000_000) return "That amount is too large.";
  if (!METHODS.includes(body.method as (typeof METHODS)[number])) return "Choose how it was paid.";
  if (text(body.reference).length > MAX_TEXT || text(body.note).length > MAX_TEXT) {
    return `Reference and note must be ${MAX_TEXT} characters or fewer.`;
  }
  if (text(body.groupLabel).length > 100) return "Group / Remarks must be 100 characters or fewer.";
  return null;
}

export async function POST(request: Request) {
  const limited = enforceRateLimit(request, "admin-manual", 30, 60_000);
  if (limited) return limited;
  if (!isAdminRequest(request)) return unauthorizedResponse();

  let body: ManualOrderBody;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  if (body.check) return Response.json({ ok: true });

  const error = validate(body);
  if (error) return Response.json({ error }, { status: 400 });

  const tickets = body.tickets as Required<RegistrationFields>[];
  const buyer = tickets[0];
  const amount = Number(body.amount);
  const currency = body.currency as string;
  // One id per form submission, so a double click or retry can't save twice.
  const reference = `manual-${text(body.requestId)}`;
  // Noon in Bali on the payment day, so the date never shifts across time zones.
  const paidAt = new Date(`${text(body.paidOn)}T12:00:00+08:00`).toISOString();
  const supabase = getSupabaseServerClient();

  const { data: existing } = await supabase
    .from("orders")
    .select("id")
    .eq("payment_reference", reference)
    .limit(1);
  if (existing?.length) {
    return Response.json({ error: "This registration was already saved." }, { status: 409 });
  }

  const { rate } = await getSgdToIdrRate();
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      buyer_name: buyer.name.trim(),
      buyer_email: buyer.email.trim(),
      buyer_phone: buyer.phone.trim(),
      quantity: tickets.length,
      amount,
      currency,
      payment_provider: "manual",
      payment_status: "paid",
      payment_reference: reference,
      fx_rate: rate,
      paid_at: paidAt,
      paid_amount: amount,
      payment_method: body.method as string,
      provider_payment_id: text(body.reference) || null,
      admin_note: text(body.note) || null,
    })
    .select("id")
    .single();

  if (orderError || !order) {
    console.error("Failed to save manual order", orderError);
    // 22P02: the database doesn't know "manual" yet (migration not run).
    const message =
      orderError?.code === "22P02" || orderError?.code === "PGRST204"
        ? "The database needs a one-time update before manual registrations can be saved (supabase/migrations/20261218000000_orders_manual.sql)."
        : "Saving failed. Nothing was saved, so you can try again.";
    return Response.json({ error: message }, { status: 500 });
  }

  const memberIdFor = (ticket: Required<RegistrationFields>) => ticket.memberId?.trim() || null;
  const { data: inserted, error: ticketsError } = await supabase
    .from("tickets")
    .insert(
      tickets.map((ticket) => ({
        order_id: order.id,
        full_name: ticket.name.trim(),
        email: ticket.email.trim(),
        phone: ticket.phone.trim(),
        country: ticket.country.trim(),
        company: ticket.company.trim(),
        emergency_contact_name: ticket.emergencyContactName.trim(),
        emergency_contact_phone: ticket.emergencyContactPhone.trim(),
        job_title: ticket.jobTitle?.trim() || null,
        dietary_requirements: ticket.dietary?.trim() || null,
        accessibility_requirements: ticket.accessibility?.trim() || null,
        additional_requirements: ticket.additional?.trim() || null,
        ticket_type: saleTierOn(text(body.paidOn)),
        ticket_category: text(body.category),
        is_member: Boolean(ticket.memberId?.trim()),
        member_id: memberIdFor(ticket),
        group_label: text(body.groupLabel) || null,
      }))
    )
    .select("ticket_code, email, full_name, ticket_type, is_member");

  if (ticketsError || !inserted) {
    console.error("Failed to save manual tickets", ticketsError);
    // Don't leave a paid order without tickets behind.
    await supabase.from("orders").delete().eq("id", order.id);
    return Response.json({ error: "Saving the participants failed. Nothing was saved, so you can try again." }, { status: 500 });
  }

  let emailsSent = 0;
  let emailsFailed = 0;
  if (body.sendEmail === true) {
    const receipt = {
      receiptNumber: receiptNumberFor(order.id),
      paidAt,
      amount,
      currency,
      fxRate: rate,
      quantity: inserted.length,
      participants: inserted.map((ticket) => ticket.full_name),
    };
    const results = await Promise.allSettled(
      inserted.map((ticket) =>
        sendTicketEmail({
          to: ticket.email,
          name: ticket.full_name,
          ticketCode: ticket.ticket_code,
          category: text(body.category),
          receipt,
        })
      )
    );
    emailsSent = results.filter((result) => result.status === "fulfilled").length;
    emailsFailed = results.length - emailsSent;
    if (emailsFailed > 0) {
      console.error(
        `Failed to send ${emailsFailed} of ${results.length} ticket emails for manual order`,
        order.id,
        results.filter((r) => r.status === "rejected").map((r) => String((r as PromiseRejectedResult).reason))
      );
    }
  }

  await sendAdminNotification({
    order: {
      provider: "manual",
      amount,
      currency,
      paymentReference: text(body.reference) || reference,
      quantity: inserted.length,
      note: text(body.note) || null,
    },
    attendees: tickets.map((ticket, index) => ({
      name: ticket.name.trim(),
      email: ticket.email.trim(),
      phone: ticket.phone.trim(),
      country: ticket.country.trim(),
      company: ticket.company.trim(),
      emergencyContactName: ticket.emergencyContactName.trim(),
      emergencyContactPhone: ticket.emergencyContactPhone.trim(),
      jobTitle: ticket.jobTitle?.trim() || null,
      dietary: ticket.dietary?.trim() || null,
      accessibility: ticket.accessibility?.trim() || null,
      additional: ticket.additional?.trim() || null,
      ticketCode: inserted[index]?.ticket_code ?? "unknown",
      isMember: Boolean(memberIdFor(ticket)),
      memberId: memberIdFor(ticket),
    })),
  });

  return Response.json({
    ok: true,
    receiptNumber: receiptNumberFor(order.id),
    tickets: inserted.map((ticket) => ({ name: ticket.full_name, email: ticket.email, code: ticket.ticket_code })),
    emailsSent,
    emailsFailed,
  });
}

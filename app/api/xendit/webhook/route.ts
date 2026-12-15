import { timingSafeEqual } from "node:crypto";
import { getSupabaseServerClient } from "@/lib/supabase";
import { sendTicketEmail, sendAdminNotification, receiptNumberFor } from "@/lib/email";
import { ticketCategoryLabel } from "@/app/data/pricing";
import { consumeVerification } from "@/lib/apac";
import { syncXenditOrder } from "@/lib/payments";
import { xenditConfig } from "@/lib/xendit";

type XenditInvoiceWebhookBody = {
  id: string;
  external_id?: string;
  status: string;
  paid_at?: string;
};

const PAID_STATUSES = new Set(["PAID", "SETTLED"]);
// external_id prefix this app uses when creating invoices (app/api/xendit/create-invoice).
const OWN_EXTERNAL_ID_PREFIX = "reg-";

function isValidToken(receivedToken: string | null): boolean {
  const expectedToken = xenditConfig.webhookToken();
  if (!expectedToken || !receivedToken) return false;

  const expected = Buffer.from(expectedToken);
  const received = Buffer.from(receivedToken);
  if (expected.length !== received.length) return false;

  return timingSafeEqual(expected, received);
}

// Xendit only allows one webhook URL per event type per account, and this app
// shares its Xendit account with another website (Samaloop) that also uses
// Invoices. Either site can be the registered URL and forward the other's
// events:
// - DEMO_/LIVE_XENDIT_OTHER_WEBHOOK_URL set (per XENDIT_ENV): this route is the registered URL and
//   forwards anything that isn't ours (external_id prefix) to the other site.
// - Unset: the other site is the registered URL and forwards only our events
//   here; anything else is acknowledged and ignored. Leave it unset whenever
//   the other site forwards to us, or a stray event would bounce between the two.
async function forwardToOtherSite(rawBody: string, callbackToken: string, forwardUrl: string) {

  try {
    const response = await fetch(forwardUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-callback-token": callbackToken,
      },
      body: rawBody,
    });
    // Relay Xendit's expected 200 on success; a non-2xx here makes Xendit retry, same as if we'd handled it directly.
    return new Response(await response.text(), { status: response.status });
  } catch (error) {
    console.error("Failed to forward Xendit webhook to other site", error);
    return Response.json({ error: "Forward failed" }, { status: 502 });
  }
}

export async function POST(request: Request) {
  const callbackToken = request.headers.get("x-callback-token");
  if (!isValidToken(callbackToken)) {
    return Response.json({ error: "Invalid callback token" }, { status: 401 });
  }

  const rawBody = await request.text();
  const body = JSON.parse(rawBody) as XenditInvoiceWebhookBody;

  if (!body.external_id?.startsWith(OWN_EXTERNAL_ID_PREFIX)) {
    const forwardUrl = xenditConfig.otherWebhookUrl();
    if (forwardUrl) return forwardToOtherSite(rawBody, callbackToken as string, forwardUrl);
    // 200 so Xendit (or the forwarding site) doesn't retry an event that isn't ours.
    return Response.json({ ok: true, ignored: "not a registration invoice" });
  }

  if (!PAID_STATUSES.has(body.status)) {
    return Response.json({ ok: true, ignored: body.status });
  }

  // The order (and its tickets) were already created as "pending" when the
  // invoice was created (app/api/xendit/create-invoice), keyed by the
  // invoice id. Flip the order to "paid" here — only a row still "pending"
  // gets updated, so a duplicate webhook delivery is a no-op instead of
  // double-processing.
  const supabase = getSupabaseServerClient();
  const { data: order, error: updateError } = await supabase
    .from("orders")
    .update({ payment_status: "paid" })
    .eq("payment_reference", body.id)
    .eq("payment_status", "pending")
    .select("id, amount, currency, quantity, fx_rate, apac_verification_id, payment_reference")
    .single();

  if (updateError || !order) {
    // Either already processed by an earlier delivery of this same webhook,
    // or the pending order is missing entirely (create-invoice's insert failed).
    console.error("No pending Xendit order to update for", body.id, updateError);
    return Response.json({ ok: true, alreadyProcessedOrMissing: true });
  }

  if (order.apac_verification_id) {
    await consumeVerification(order.apac_verification_id, order.id);
  }

  const { data: tickets, error: ticketsError } = await supabase
    .from("tickets")
    .select("ticket_code, email, full_name, phone, country, company, emergency_contact_name, emergency_contact_phone, job_title, dietary_requirements, accessibility_requirements, additional_requirements, is_member, member_id, ticket_type")
    .eq("order_id", order.id);

  if (ticketsError || !tickets) {
    console.error("Failed to load tickets for paid Xendit order", order.id, ticketsError);
    return Response.json({ ok: true, ticketsLoadFailed: true });
  }

  const receipt = {
    receiptNumber: receiptNumberFor(order.id),
    paidAt: body.paid_at ?? new Date().toISOString(),
    amount: order.amount,
    currency: order.currency,
    fxRate: order.fx_rate,
    quantity: tickets.length,
    participants: tickets.map((ticket) => ticket.full_name),
  };
  const emailResults = await Promise.allSettled(
    tickets.map((ticket) =>
      sendTicketEmail({
        to: ticket.email,
        name: ticket.full_name,
        ticketCode: ticket.ticket_code,
        category: ticketCategoryLabel(ticket.ticket_type, ticket.is_member, tickets.length),
        receipt,
      })
    )
  );
  const emailRejections = emailResults.filter((result) => result.status === "rejected");
  const emailFailures = emailRejections.length;
  if (emailFailures > 0) {
    console.error(
      `Failed to send ${emailFailures} of ${tickets.length} ticket emails for order`,
      order.id,
      emailRejections.map((rejection) => String(rejection.reason))
    );
  }

  await sendAdminNotification({
    order: {
      provider: "xendit",
      amount: order.amount,
      currency: order.currency,
      paymentReference: body.id,
      quantity: order.quantity,
    },
    attendees: tickets.map((ticket) => ({
      name: ticket.full_name,
      email: ticket.email,
      phone: ticket.phone,
      country: ticket.country,
      company: ticket.company,
      emergencyContactName: ticket.emergency_contact_name,
      emergencyContactPhone: ticket.emergency_contact_phone,
      jobTitle: ticket.job_title,
      dietary: ticket.dietary_requirements,
      accessibility: ticket.accessibility_requirements,
      additional: ticket.additional_requirements,
      ticketCode: ticket.ticket_code,
      isMember: ticket.is_member,
      memberId: ticket.member_id,
    })),
  });

  // Record paid time, amount, channel and fees as Xendit reports them (read
  // back from Xendit's API). Best-effort, after the tickets have gone out;
  // fees still pending at Xendit are filled later by /api/admin/payments/sync.
  await syncXenditOrder(order);

  return Response.json({ ok: true });
}

import { captureOrder } from "@/lib/paypal";
import { getSupabaseServerClient } from "@/lib/supabase";
import { sendTicketEmail, sendAdminNotification, receiptNumberFor } from "@/lib/email";
import { validateTickets, type RegistrationFields } from "@/lib/validation";
import { isTierStillPayable, orderSubtotalSGD, ticketCategoryLabel } from "@/app/data/pricing";
import { getSgdToIdrRate } from "@/lib/fx";
import { consumeVerification, getMemberVerification, verificationIdFrom } from "@/lib/apac";

type CaptureRequestBody = {
  orderID?: string;
  tickets?: RegistrationFields[];
};

export async function POST(request: Request) {
  const body = (await request.json()) as CaptureRequestBody;

  if (!body.orderID) {
    return Response.json({ success: false, error: "Missing orderID" }, { status: 400 });
  }

  const ticketsError = validateTickets(body.tickets, true);
  if (ticketsError) {
    return Response.json({ success: false, error: ticketsError }, { status: 400 });
  }
  const tickets = body.tickets as Required<RegistrationFields>[];
  const buyer = tickets[0];

  // An order approved on PayPal just before a price period ended may still be
  // captured shortly after (grace period); a much older approval is refused
  // before capturing, so no money moves and the buyer reloads the new price.
  if (!tickets.every((ticket) => isTierStillPayable(ticket.ticketType))) {
    return Response.json(
      { success: false, error: "This ticket period has ended. You have not been charged. Please reload the page and try again." },
      { status: 409 }
    );
  }

  let capture;
  try {
    capture = await captureOrder(body.orderID);
  } catch (error) {
    console.error("Failed to capture PayPal order", error);
    return Response.json({ success: false, error: "Payment capture failed" }, { status: 502 });
  }

  if (capture.status !== "COMPLETED") {
    return Response.json(
      { success: false, error: `Payment not completed (status: ${capture.status})` },
      { status: 402 }
    );
  }

  const basePrice = orderSubtotalSGD(tickets);

  // Member orders were checked at create-order; record the verified member ID
  // (never the one typed in the browser). If the check lapsed in between, the
  // payment has already gone through, so keep the order and log it for review.
  const isMemberOrder = tickets.some((ticket) => ticket.isMember);
  const verification = isMemberOrder
    ? await getMemberVerification(verificationIdFrom(request))
    : null;
  if (isMemberOrder && !verification) {
    console.warn(`PayPal order ${body.orderID}: member price paid without a usable APAC verification`);
  }
  const memberIdFor = (ticket: Required<RegistrationFields>) =>
    ticket.isMember ? (verification?.memberId ?? ticket.memberId.trim()) : null;

  // What we priced (fixed price, no fee) vs what PayPal says it captured.
  const expectedAmount = basePrice.toFixed(2);
  const amountMismatch = capture.amount !== null && Number(capture.amount) !== Number(expectedAmount);
  if (amountMismatch) {
    console.error(`PayPal order ${body.orderID}: captured ${capture.amount} but expected ${expectedAmount}`);
  }

  const supabase = getSupabaseServerClient();
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      buyer_name: buyer.name!.trim(),
      buyer_email: buyer.email!.trim(),
      buyer_phone: buyer.phone!.trim(),
      quantity: tickets.length,
      // The amount PayPal's own capture response confirms was charged —
      // the authoritative source, not a recomputed guess.
      amount: capture.amount,
      currency: capture.currency ?? "SGD",
      payment_provider: "paypal",
      payment_status: "paid",
      payment_reference: body.orderID,
      // As PayPal reports them, for reconciliation with the PayPal dashboard.
      provider_payment_id: capture.captureId,
      paid_at: capture.capturedAt ?? new Date().toISOString(),
      paid_amount: capture.amount,
      payment_method: "paypal",
      payment_channel: "paypal",
      provider_fee: capture.fee,
      net_amount: capture.net,
      settlement_status: capture.captureStatus,
      amount_mismatch: amountMismatch,
    })
    .select("id")
    .single();

  if (orderError || !order) {
    console.error("Failed to save order", orderError);
    return Response.json(
      {
        success: false,
        error:
          "Payment succeeded but saving your order failed. Contact us with your PayPal order ID.",
      },
      { status: 500 }
    );
  }

  if (verification) {
    await consumeVerification(verification.id, order.id);
  }

  const { data: insertedTickets, error: ticketsInsertError } = await supabase
    .from("tickets")
    .insert(
      tickets.map((ticket) => ({
        order_id: order.id,
        full_name: ticket.name!.trim(),
        email: ticket.email!.trim(),
        phone: ticket.phone!.trim(),
        country: ticket.country!.trim(),
        company: ticket.company!.trim(),
        emergency_contact_name: ticket.emergencyContactName!.trim(),
        emergency_contact_phone: ticket.emergencyContactPhone!.trim(),
        job_title: ticket.jobTitle?.trim() || null,
        dietary_requirements: ticket.dietary?.trim() || null,
        accessibility_requirements: ticket.accessibility?.trim() || null,
        additional_requirements: ticket.additional?.trim() || null,
        ticket_type: ticket.ticketType!.trim(),
        is_member: Boolean(ticket.isMember),
        member_id: memberIdFor(ticket),
      }))
    )
    .select("ticket_code, email, full_name, ticket_type, is_member");

  if (ticketsInsertError || !insertedTickets) {
    console.error("Failed to save tickets", ticketsInsertError);
    return Response.json(
      {
        success: false,
        error:
          "Payment succeeded but saving your tickets failed. Contact us with your PayPal order ID.",
      },
      { status: 500 }
    );
  }

  const receipt = {
    receiptNumber: receiptNumberFor(order.id),
    paidAt: capture.capturedAt ?? new Date().toISOString(),
    amount: capture.amount ?? expectedAmount,
    currency: capture.currency ?? "SGD",
    // Today's rate, for the IDR estimate shown next to the SGD total.
    fxRate: (await getSgdToIdrRate()).rate,
    quantity: insertedTickets.length,
    participants: insertedTickets.map((ticket) => ticket.full_name),
  };
  const emailResults = await Promise.allSettled(
    insertedTickets.map((ticket) =>
      sendTicketEmail({
        to: ticket.email,
        name: ticket.full_name,
        ticketCode: ticket.ticket_code,
        category: ticketCategoryLabel(ticket.ticket_type, ticket.is_member, insertedTickets.length),
        receipt,
      })
    )
  );
  const emailRejections = emailResults.filter((result) => result.status === "rejected");
  const emailFailures = emailRejections.length;
  if (emailFailures > 0) {
    console.error(
      `Failed to send ${emailFailures} of ${insertedTickets.length} ticket emails`,
      emailRejections.map((rejection) => String(rejection.reason))
    );
  }

  await sendAdminNotification({
    order: {
      provider: "paypal",
      amount: capture.amount ?? "unknown",
      currency: capture.currency ?? "SGD",
      paymentReference: body.orderID,
      quantity: tickets.length,
    },
    attendees: tickets.map((ticket, index) => ({
      name: ticket.name!.trim(),
      email: ticket.email!.trim(),
      phone: ticket.phone!.trim(),
      country: ticket.country!.trim(),
      company: ticket.company!.trim(),
      emergencyContactName: ticket.emergencyContactName!.trim(),
      emergencyContactPhone: ticket.emergencyContactPhone!.trim(),
      jobTitle: ticket.jobTitle?.trim() || null,
      dietary: ticket.dietary?.trim() || null,
      accessibility: ticket.accessibility?.trim() || null,
      additional: ticket.additional?.trim() || null,
      ticketCode: insertedTickets[index]?.ticket_code ?? "unknown",
      isMember: Boolean(ticket.isMember),
      memberId: memberIdFor(ticket),
    })),
  });

  return Response.json({
    success: true,
    ticketCodes: insertedTickets.map((ticket) => ticket.ticket_code),
    ...(emailFailures > 0 && {
      warning: "Registered, but some ticket emails failed to send. Contact us if you're missing one.",
    }),
  });
}

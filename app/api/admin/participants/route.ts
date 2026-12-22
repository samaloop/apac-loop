import { isAdminRequest, unauthorizedResponse } from "@/lib/admin-auth";
import { enforceRateLimit } from "@/lib/rate-limit";
import { getSupabaseServerClient } from "@/lib/supabase";
import { ticketCategoryLabel } from "@/app/data/pricing";
import { receiptNumberFor } from "@/lib/email";

// Admin-only (/admin/manualloop, "Participants"): every ticket with its order,
// newest first. Paid orders only, unless { includePending: true }.
const MAX_ORDERS = 2000;

type OrderRow = {
  id: string;
  created_at: string;
  paid_at: string | null;
  amount: string | number;
  currency: string;
  quantity: number;
  payment_provider: string;
  payment_status: string;
  payment_method: string | null;
  payment_channel: string | null;
  payment_reference: string;
  provider_payment_id: string | null;
  admin_note: string | null;
  price_pending: boolean | null;
  tickets: {
    ticket_code: string;
    full_name: string;
    email: string;
    phone: string;
    country: string;
    company: string;
    job_title: string | null;
    emergency_contact_name: string | null;
    emergency_contact_phone: string | null;
    dietary_requirements: string | null;
    accessibility_requirements: string | null;
    additional_requirements: string | null;
    ticket_type: string;
    is_member: boolean;
    member_id: string | null;
    checked_in_at: string | null;
    group_label: string | null;
    ticket_category: string | null;
  }[];
};

export async function POST(request: Request) {
  const limited = enforceRateLimit(request, "admin-participants", 30, 60_000);
  if (limited) return limited;
  if (!isAdminRequest(request)) return unauthorizedResponse();

  const body = (await request.json().catch(() => ({}))) as { includePending?: boolean };
  const statuses = body.includePending ? ["paid", "pending"] : ["paid"];

  const { data, error } = await getSupabaseServerClient()
    .from("orders")
    .select(
      "id, created_at, paid_at, amount, currency, quantity, payment_provider, payment_status, payment_method, payment_channel, payment_reference, provider_payment_id, admin_note, price_pending, tickets!tickets_order_id_fkey(ticket_code, full_name, email, phone, country, company, job_title, emergency_contact_name, emergency_contact_phone, dietary_requirements, accessibility_requirements, additional_requirements, ticket_type, is_member, member_id, checked_in_at, group_label, ticket_category)"
    )
    .in("payment_status", statuses)
    .order("created_at", { ascending: false })
    .limit(MAX_ORDERS);

  if (error) {
    console.error("Failed to load participants", error);
    return Response.json({ error: "Could not load the list. Please try again." }, { status: 500 });
  }

  const participants = ((data ?? []) as unknown as OrderRow[]).flatMap((order) =>
    order.tickets.map((ticket) => ({
      name: ticket.full_name,
      email: ticket.email,
      phone: ticket.phone,
      country: ticket.country,
      company: ticket.company,
      jobTitle: ticket.job_title,
      emergencyContact: [ticket.emergency_contact_name, ticket.emergency_contact_phone].filter(Boolean).join(" · "),
      dietary: ticket.dietary_requirements,
      accessibility: ticket.accessibility_requirements,
      additional: ticket.additional_requirements,
      category: ticket.ticket_category || ticketCategoryLabel(ticket.ticket_type, ticket.is_member, order.tickets.length),
      memberId: ticket.member_id,
      ticketCode: ticket.ticket_code,
      checkedInAt: ticket.checked_in_at,
      // Order details, repeated on each of its tickets.
      receiptNumber: receiptNumberFor(order.id),
      registeredAt: order.created_at,
      paidAt: order.paid_at,
      status: order.payment_status,
      provider: order.payment_provider,
      method: order.payment_channel ?? order.payment_method,
      orderAmount: Number(order.amount),
      currency: order.currency,
      orderSize: order.tickets.length,
      reference: order.provider_payment_id ?? order.payment_reference,
      note: order.admin_note,
      groupLabel: ticket.group_label,
      pricePending: Boolean(order.price_pending),
      // The price can be changed on manual registrations only; website
      // payments must keep matching Xendit / PayPal.
      priceEditable: order.payment_provider === "manual",
    }))
  );

  return Response.json({ participants, truncated: (data ?? []).length === MAX_ORDERS });
}

// Edit one participant from the list: its Group / Remarks, and for manual
// registrations the order's price.
// PATCH { ticketCode, groupLabel?: string, price?: number, currency?: "IDR" | "SGD" }
export async function PATCH(request: Request) {
  const limited = enforceRateLimit(request, "admin-participants-edit", 60, 60_000);
  if (limited) return limited;
  if (!isAdminRequest(request)) return unauthorizedResponse();

  const body = (await request.json().catch(() => ({}))) as {
    ticketCode?: unknown;
    groupLabel?: unknown;
    price?: unknown;
    currency?: unknown;
  };
  const ticketCode = typeof body.ticketCode === "string" ? body.ticketCode.trim() : "";
  if (!ticketCode) return Response.json({ error: "Missing ticket." }, { status: 400 });
  const supabase = getSupabaseServerClient();

  const { data: ticket, error: findError } = await supabase
    .from("tickets")
    .select("id, order_id, orders!tickets_order_id_fkey(payment_provider)")
    .eq("ticket_code", ticketCode)
    .maybeSingle();
  if (findError || !ticket) {
    if (findError) console.error("Failed to find ticket to edit", findError);
    return Response.json({ error: "Participant not found." }, { status: 404 });
  }

  if (body.groupLabel !== undefined) {
    if (typeof body.groupLabel !== "string" || body.groupLabel.trim().length > 100) {
      return Response.json({ error: "Group / Remarks must be 100 characters or fewer." }, { status: 400 });
    }
    const { error } = await supabase
      .from("tickets")
      .update({ group_label: body.groupLabel.trim() || null })
      .eq("id", ticket.id);
    if (error) {
      console.error("Failed to update group label", error);
      return Response.json({ error: "Saving failed. Please try again." }, { status: 500 });
    }
  }

  if (body.price !== undefined) {
    const order = ticket.orders as unknown as { payment_provider: string } | null;
    if (order?.payment_provider !== "manual") {
      return Response.json({ error: "Only manual registrations can have their price changed." }, { status: 400 });
    }
    const price = Number(body.price);
    const currency = body.currency;
    if (typeof body.price !== "number" || !Number.isFinite(price) || price < 0 || price > 1_000_000_000) {
      return Response.json({ error: "Enter a valid price." }, { status: 400 });
    }
    if (currency !== "IDR" && currency !== "SGD") return Response.json({ error: "Choose IDR or SGD." }, { status: 400 });
    if (currency === "IDR" && !Number.isInteger(price)) return Response.json({ error: "IDR prices have no decimals." }, { status: 400 });
    if (Math.round(price * 100) !== price * 100) return Response.json({ error: "Use at most 2 decimals." }, { status: 400 });
    const { error } = await supabase
      .from("orders")
      .update({ amount: price, paid_amount: price, currency, price_pending: false })
      .eq("id", ticket.order_id);
    if (error) {
      console.error("Failed to update order price", error);
      return Response.json({ error: "Saving failed. Please try again." }, { status: 500 });
    }
  }

  return Response.json({ ok: true });
}

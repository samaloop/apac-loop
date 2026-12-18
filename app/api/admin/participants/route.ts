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
      "id, created_at, paid_at, amount, currency, quantity, payment_provider, payment_status, payment_method, payment_channel, payment_reference, provider_payment_id, admin_note, tickets!tickets_order_id_fkey(ticket_code, full_name, email, phone, country, company, job_title, emergency_contact_name, emergency_contact_phone, dietary_requirements, accessibility_requirements, additional_requirements, ticket_type, is_member, member_id, checked_in_at)"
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
      category: ticketCategoryLabel(ticket.ticket_type, ticket.is_member, order.tickets.length),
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
    }))
  );

  return Response.json({ participants, truncated: (data ?? []).length === MAX_ORDERS });
}

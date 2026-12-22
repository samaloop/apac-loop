import { isCheckinRequest, unauthorizedResponse } from "@/lib/admin-auth";
import { enforceRateLimit } from "@/lib/rate-limit";
import { getSupabaseServerClient } from "@/lib/supabase";
import { ticketCategoryLabel } from "@/app/data/pricing";

// Event-day check-in for the phone scanner at /admin/checkin.
// POST { action: "scan", code }       check in by the QR code / typed ticket code
// POST { action: "checkin", ticketId } check in a ticket picked from search
// POST { action: "undo", ticketId }    clear a check-in made by mistake
// POST { action: "search", query }     find paid tickets by name, email or code
// POST { action: "stats" }             checked-in count vs paid tickets
// Only tickets on a paid order can be checked in.

type TicketRow = {
  id: string;
  order_id: string;
  ticket_code: string;
  full_name: string;
  email: string;
  company: string;
  ticket_type: string;
  ticket_category: string | null;
  is_member: boolean;
  dietary_requirements: string | null;
  accessibility_requirements: string | null;
  additional_requirements: string | null;
  checked_in_at: string | null;
};

const TICKET_COLUMNS =
  "id, order_id, ticket_code, full_name, email, company, ticket_type, ticket_category, is_member, dietary_requirements, accessibility_requirements, additional_requirements, checked_in_at";

type Supabase = ReturnType<typeof getSupabaseServerClient>;

async function ordersById(supabase: Supabase, orderIds: string[]) {
  const { data, error } = await supabase
    .from("orders")
    .select("id, payment_status, quantity")
    .in("id", [...new Set(orderIds)]);
  if (error) throw error;
  return new Map((data ?? []).map((order) => [order.id as string, order as { payment_status: string; quantity: number }]));
}

function present(ticket: TicketRow, orderSize: number) {
  return {
    id: ticket.id,
    code: ticket.ticket_code,
    name: ticket.full_name,
    email: ticket.email,
    company: ticket.company,
    category: ticket.ticket_category || ticketCategoryLabel(ticket.ticket_type, ticket.is_member, orderSize),
    dietary: ticket.dietary_requirements,
    accessibility: ticket.accessibility_requirements,
    additional: ticket.additional_requirements,
    checkedInAt: ticket.checked_in_at,
  };
}

async function stats(supabase: Supabase) {
  const [{ data: paid, error: paidError }, { count, error: countError }] = await Promise.all([
    supabase.from("orders").select("quantity").eq("payment_status", "paid"),
    supabase.from("tickets").select("id", { count: "exact", head: true }).not("checked_in_at", "is", null),
  ]);
  if (paidError) throw paidError;
  if (countError) throw countError;
  const total = (paid ?? []).reduce((sum, order) => sum + (Number(order.quantity) || 0), 0);
  return { checkedIn: count ?? 0, total };
}

// Marks the ticket as checked in unless it already is (one atomic update, so
// two phones scanning the same ticket can't both succeed).
async function checkIn(supabase: Supabase, ticket: TicketRow) {
  const orders = await ordersById(supabase, [ticket.order_id]);
  const order = orders.get(ticket.order_id);
  const orderSize = order?.quantity ?? 1;
  if (order?.payment_status !== "paid") {
    return { status: "not_paid" as const, ticket: present(ticket, orderSize) };
  }
  const { data, error } = await supabase
    .from("tickets")
    .update({ checked_in_at: new Date().toISOString() })
    .eq("id", ticket.id)
    .is("checked_in_at", null)
    .select(TICKET_COLUMNS);
  if (error) throw error;
  if (data && data.length > 0) {
    return { status: "checked_in" as const, ticket: present(data[0] as TicketRow, orderSize) };
  }
  return { status: "already" as const, ticket: present(ticket, orderSize) };
}

export async function POST(request: Request) {
  const limited = enforceRateLimit(request, "checkin", 240, 60_000);
  if (limited) return limited;
  if (!isCheckinRequest(request)) return unauthorizedResponse();

  let body: { action?: string; code?: unknown; ticketId?: unknown; query?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  try {
    const supabase = getSupabaseServerClient();

    if (body.action === "stats") {
      return Response.json(await stats(supabase));
    }

    if (body.action === "scan") {
      const code = typeof body.code === "string" ? body.code.trim().slice(0, 100) : "";
      if (!code) return Response.json({ status: "not_found" });
      let { data } = await supabase.from("tickets").select(TICKET_COLUMNS).eq("ticket_code", code).limit(1);
      if (!data?.length && code !== code.toUpperCase()) {
        ({ data } = await supabase.from("tickets").select(TICKET_COLUMNS).eq("ticket_code", code.toUpperCase()).limit(1));
      }
      if (!data?.length) return Response.json({ status: "not_found", code });
      return Response.json({ ...(await checkIn(supabase, data[0] as TicketRow)), stats: await stats(supabase) });
    }

    if (body.action === "checkin" || body.action === "undo") {
      const ticketId = typeof body.ticketId === "string" ? body.ticketId : "";
      const { data } = await supabase.from("tickets").select(TICKET_COLUMNS).eq("id", ticketId).limit(1);
      if (!data?.length) return Response.json({ status: "not_found" });
      const ticket = data[0] as TicketRow;
      if (body.action === "checkin") {
        return Response.json({ ...(await checkIn(supabase, ticket)), stats: await stats(supabase) });
      }
      const { error } = await supabase.from("tickets").update({ checked_in_at: null }).eq("id", ticket.id);
      if (error) throw error;
      const orders = await ordersById(supabase, [ticket.order_id]);
      return Response.json({
        status: "undone",
        ticket: present({ ...ticket, checked_in_at: null }, orders.get(ticket.order_id)?.quantity ?? 1),
        stats: await stats(supabase),
      });
    }

    if (body.action === "search") {
      // Characters that would break PostgREST's or() filter syntax are dropped.
      const query = typeof body.query === "string" ? body.query.replace(/[,()%*\\]/g, " ").trim().slice(0, 80) : "";
      if (query.length < 2) return Response.json({ results: [] });
      const pattern = `%${query}%`;
      const { data, error } = await supabase
        .from("tickets")
        .select(TICKET_COLUMNS)
        .or(`full_name.ilike.${pattern},email.ilike.${pattern},ticket_code.ilike.${pattern}`)
        .order("full_name")
        .limit(20);
      if (error) throw error;
      const tickets = (data ?? []) as TicketRow[];
      if (tickets.length === 0) return Response.json({ results: [] });
      const orders = await ordersById(supabase, tickets.map((ticket) => ticket.order_id));
      const results = tickets
        .filter((ticket) => orders.get(ticket.order_id)?.payment_status === "paid")
        .map((ticket) => present(ticket, orders.get(ticket.order_id)?.quantity ?? 1));
      return Response.json({ results });
    }

    return Response.json({ error: "Unknown action" }, { status: 400 });
  } catch (error) {
    console.error("Check-in failed:", error);
    return Response.json({ error: "Check-in is unavailable right now. Please try again." }, { status: 500 });
  }
}

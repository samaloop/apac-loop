import { isAdminRequest, unauthorizedResponse } from "@/lib/admin-auth";
import { enforceRateLimit } from "@/lib/rate-limit";
import { getSupabaseServerClient } from "@/lib/supabase";
import { syncXenditOrder } from "@/lib/payments";

// Admin-only: re-read paid Xendit orders from Xendit and fill in what was
// missing or still changing (fee, VAT, net amount, settlement status).
// Call with header x-admin-secret: POST /api/admin/payments/sync
// Optional JSON body: { "all": true } to re-check every paid Xendit order.
const BATCH_LIMIT = 50;

export async function POST(request: Request) {
  const limited = enforceRateLimit(request, "admin", 20, 60_000);
  if (limited) return limited;
  if (!isAdminRequest(request)) return unauthorizedResponse();

  const body = (await request.json().catch(() => ({}))) as { all?: boolean };

  const supabase = getSupabaseServerClient();
  let query = supabase
    .from("orders")
    .select("id, amount, payment_reference")
    .eq("payment_provider", "xendit")
    .eq("payment_status", "paid")
    .order("created_at", { ascending: true })
    .limit(BATCH_LIMIT);
  if (!body.all) {
    query = query.or("provider_fee.is.null,settlement_status.is.null,settlement_status.neq.SETTLED");
  }

  const { data: orders, error } = await query;
  if (error) {
    console.error("Payment sync: failed to load orders", error);
    return Response.json({ error: "Failed to load orders" }, { status: 500 });
  }

  const results = [];
  for (const order of orders ?? []) {
    results.push(await syncXenditOrder(order));
  }

  return Response.json({
    checked: results.length,
    updated: results.filter((r) => r.ok).length,
    stillMissingFee: results.filter((r) => r.ok && !r.feeFound).map((r) => r.orderId),
    amountMismatches: results.filter((r) => r.amountMismatch).map((r) => r.orderId),
    failed: results.filter((r) => !r.ok).map((r) => ({ orderId: r.orderId, error: r.error })),
    moreToCheck: results.length === BATCH_LIMIT,
  });
}

import "server-only";
import { getSupabaseServerClient } from "@/lib/supabase";
import { xenditPaymentDetails } from "@/lib/xendit";

export type XenditSyncResult = {
  orderId: string;
  ok: boolean;
  feeFound: boolean;
  amountMismatch: boolean;
  error?: string;
};

// Reads a paid Xendit order's details back from Xendit and stores them:
// paid time and amount, method/channel, payment id, fee, VAT, net and
// settlement status. Flags the order when Xendit's paid amount differs from
// the amount we charged. Never throws: callers (webhook, admin sync) carry on.
export async function syncXenditOrder(order: {
  id: string;
  amount: string | number;
  payment_reference: string;
}): Promise<XenditSyncResult> {
  try {
    const { details } = await xenditPaymentDetails(order.payment_reference);
    const amountMismatch =
      details.paid_amount !== null && Number(details.paid_amount) !== Number(order.amount);
    if (amountMismatch) {
      console.error(
        `Xendit order ${order.id}: Xendit reports ${details.paid_amount} paid but we charged ${order.amount}`
      );
    }

    const supabase = getSupabaseServerClient();
    const { error } = await supabase
      .from("orders")
      .update({ ...details, amount_mismatch: amountMismatch })
      .eq("id", order.id);
    if (error) throw new Error(error.message);

    return { orderId: order.id, ok: true, feeFound: details.provider_fee !== null, amountMismatch };
  } catch (error) {
    console.error(`Failed to sync Xendit payment details for order ${order.id}`, error);
    return { orderId: order.id, ok: false, feeFound: false, amountMismatch: false, error: String(error) };
  }
}

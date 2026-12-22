import "server-only";
import { createClient } from "@supabase/supabase-js";

export function getSupabaseServerClient() {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  }
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false },
  });
}

export type Order = {
  id: string;
  buyer_name: string;
  buyer_email: string;
  buyer_phone: string;
  quantity: number;
  amount: string;
  currency: string;
  payment_provider: "paypal" | "xendit" | "manual";
  payment_status: "pending" | "paid" | "refunded";
  payment_reference: string;
  // Left from the removed promo code feature; always null / 0 now.
  promo_code: string | null;
  discount_amount: string;
  created_at: string;
  // Provider-reported payment details (supabase/migrations/*_orders_payment_details.sql).
  provider_external_id: string | null;
  provider_payment_id: string | null;
  paid_at: string | null;
  paid_amount: string | null;
  payment_method: string | null;
  payment_channel: string | null;
  provider_fee: string | null;
  provider_tax: string | null;
  net_amount: string | null;
  settlement_status: string | null;
  amount_mismatch: boolean;
  // Team note on manual registrations (/admin/manualloop).
  admin_note: string | null;
  // Price still to be entered by the team (Excel upload without a price).
  price_pending: boolean;
};

export type Ticket = {
  id: string;
  order_id: string;
  ticket_code: string;
  full_name: string;
  email: string;
  phone: string;
  country: string;
  company: string;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  job_title: string | null;
  dietary_requirements: string | null;
  accessibility_requirements: string | null;
  additional_requirements: string | null;
  ticket_type: string;
  is_member: boolean;
  member_id: string | null;
  checked_in_at: string | null;
  created_at: string;
  // Admin tag, e.g. "G10-A" (supabase/migrations/20261221000000_manual_import.sql).
  group_label: string | null;
  // Custom category from manual registrations; overrides the sale period label.
  ticket_category: string | null;
};

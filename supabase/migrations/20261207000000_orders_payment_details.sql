-- Payment details as Xendit / PayPal report them, so each order can be
-- reconciled against the provider dashboards. All filled by the server after
-- payment (Xendit fees may arrive later via /api/admin/payments/sync).
alter table orders add column if not exists provider_external_id text;   -- Xendit external_id (reg-…)
alter table orders add column if not exists provider_payment_id text;    -- Xendit payment_id / PayPal capture id
alter table orders add column if not exists paid_at timestamptz;          -- time of payment, from the provider
alter table orders add column if not exists paid_amount numeric(14, 2);   -- amount the provider says was paid
alter table orders add column if not exists payment_method text;          -- e.g. BANK_TRANSFER, QR_CODE, EWALLET, CREDIT_CARD, paypal
alter table orders add column if not exists payment_channel text;         -- e.g. BCA, QRIS, OVO, paypal
alter table orders add column if not exists provider_fee numeric(14, 2);  -- Xendit fee / PayPal fee
alter table orders add column if not exists provider_tax numeric(14, 2);  -- VAT on the Xendit fee
alter table orders add column if not exists net_amount numeric(14, 2);    -- what reaches our balance
alter table orders add column if not exists settlement_status text;       -- Xendit: PENDING / SETTLED…; PayPal: capture status
alter table orders add column if not exists amount_mismatch boolean not null default false;

create index if not exists orders_provider_external_id_idx on orders (provider_external_id);

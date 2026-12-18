-- Manual registrations (/admin/manualloop): tickets paid outside the website, e.g.
-- by bank transfer or cash, entered by the team with the amount received.
-- Run this in the Supabase SQL editor before using the page.
alter type payment_provider add value if not exists 'manual';
-- Free-text note from the team (who paid, transfer details, invoice number…).
alter table orders add column if not exists admin_note text;

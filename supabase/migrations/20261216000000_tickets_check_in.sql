-- Event-day check-in (/admin/checkin). checked_in_at may already exist from
-- the original schema; "if not exists" makes this safe either way.
alter table tickets add column if not exists checked_in_at timestamptz;
create index if not exists tickets_ticket_code_idx on tickets (ticket_code);
create index if not exists tickets_checked_in_at_idx on tickets (checked_in_at);

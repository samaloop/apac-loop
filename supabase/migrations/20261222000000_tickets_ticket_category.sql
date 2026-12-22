-- Ticket category typed by the team on manual registrations (/admin/manualloop),
-- e.g. "Group of 10 · Corporate deal". When set, it is shown on the ticket email,
-- the Participants list and at check-in instead of the sale period label.
alter table tickets add column if not exists ticket_category text;

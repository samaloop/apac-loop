-- Excel upload on /admin/manualloop: Google Form responses imported as paid
-- manual registrations. Run this in the Supabase SQL editor before using it.
-- Admin tag for a participant, e.g. "G10-A" for a group of 10, "G3-PT Maju"
-- or any other remark. Editable later from the Participants list.
alter table tickets add column if not exists group_label text;
-- True while the team hasn't entered the price yet (amount is 0 until then).
alter table orders add column if not exists price_pending boolean not null default false;

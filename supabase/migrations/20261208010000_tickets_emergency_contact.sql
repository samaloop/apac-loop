-- Emergency contact for each participant (required on the registration form).
-- Nullable so tickets registered before this change stay valid.
alter table tickets add column if not exists emergency_contact_name text;
alter table tickets add column if not exists emergency_contact_phone text;

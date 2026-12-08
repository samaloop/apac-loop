-- Optional participant details from the registration form (editorial master,
-- checkout step 2). Shown to the team in the admin notification email.
alter table tickets add column if not exists job_title text;
alter table tickets add column if not exists dietary_requirements text;
alter table tickets add column if not exists accessibility_requirements text;

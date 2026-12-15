-- "Anything else we should know?" from the registration form
-- (APAC_Bali_2027_Dietary_Registration.docx, section 4). Dietary choices and
-- accessibility answers keep using dietary_requirements and
-- accessibility_requirements as readable text.
alter table tickets add column if not exists additional_requirements text;

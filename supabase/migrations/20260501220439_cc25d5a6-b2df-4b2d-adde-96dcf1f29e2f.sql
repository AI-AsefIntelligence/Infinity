ALTER TABLE public.crm_contacts
  ADD COLUMN IF NOT EXISTS gender text,
  ADD COLUMN IF NOT EXISTS date_of_birth date,
  ADD COLUMN IF NOT EXISTS country text,
  ADD COLUMN IF NOT EXISTS city text,
  ADD COLUMN IF NOT EXISTS occupation text,
  ADD COLUMN IF NOT EXISTS education text,
  ADD COLUMN IF NOT EXISTS language text,
  ADD COLUMN IF NOT EXISTS interests jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS spend_bracket text,
  ADD COLUMN IF NOT EXISTS shopping_frequency text,
  ADD COLUMN IF NOT EXISTS signup_source_detail text,
  ADD COLUMN IF NOT EXISTS marketing_consent boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS channels jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS utm_source text,
  ADD COLUMN IF NOT EXISTS utm_medium text,
  ADD COLUMN IF NOT EXISTS utm_campaign text,
  ADD COLUMN IF NOT EXISTS first_anonymous_id text,
  ADD COLUMN IF NOT EXISTS signup_metadata jsonb NOT NULL DEFAULT '{}'::jsonb;

CREATE INDEX IF NOT EXISTS idx_crm_contacts_country ON public.crm_contacts(country);
CREATE INDEX IF NOT EXISTS idx_crm_contacts_gender ON public.crm_contacts(gender);
CREATE INDEX IF NOT EXISTS idx_crm_contacts_first_anon ON public.crm_contacts(first_anonymous_id);
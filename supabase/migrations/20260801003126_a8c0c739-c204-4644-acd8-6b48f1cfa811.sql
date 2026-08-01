ALTER TABLE public.lead_requests
  ADD COLUMN IF NOT EXISTS agendado_em timestamptz,
  ADD COLUMN IF NOT EXISTS calendar_event_id text,
  ADD COLUMN IF NOT EXISTS calendar_event_url text;
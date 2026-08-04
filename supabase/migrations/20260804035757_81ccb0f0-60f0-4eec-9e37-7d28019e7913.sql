ALTER TYPE public.lead_status ADD VALUE IF NOT EXISTS 'cancelado';

ALTER TABLE public.lead_requests
  ADD COLUMN IF NOT EXISTS manage_token uuid NOT NULL DEFAULT gen_random_uuid(),
  ADD COLUMN IF NOT EXISTS cancelado_em timestamptz;

CREATE UNIQUE INDEX IF NOT EXISTS lead_requests_manage_token_key ON public.lead_requests (manage_token);
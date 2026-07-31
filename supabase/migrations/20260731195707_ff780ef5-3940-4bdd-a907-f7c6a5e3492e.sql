CREATE TYPE public.lead_status AS ENUM ('novo','em_analise','qualificado','agendado','recusado','fechado');

CREATE TABLE public.lead_requests (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nome text NOT NULL,
  email text NOT NULL,
  telefone text,
  empresa text,
  cargo text,
  faturamento text,
  mensagem text,
  origem text NOT NULL DEFAULT 'landing_page',
  status public.lead_status NOT NULL DEFAULT 'novo',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX lead_requests_status_idx ON public.lead_requests (status, created_at DESC);

GRANT ALL ON public.lead_requests TO service_role;

ALTER TABLE public.lead_requests ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_lead_requests_updated_at
BEFORE UPDATE ON public.lead_requests
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
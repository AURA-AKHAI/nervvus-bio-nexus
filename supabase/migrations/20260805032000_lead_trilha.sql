ALTER TABLE public.lead_requests 
  ADD COLUMN IF NOT EXISTS trilha text,
  ADD COLUMN IF NOT EXISTS custom_fields jsonb DEFAULT '{}'::jsonb;

COMMENT ON COLUMN public.lead_requests.trilha IS 'Identificador da mentoria (PRISMA, VECTIS, HELIX)';
COMMENT ON COLUMN public.lead_requests.custom_fields IS 'Dados específicos capturados em cada modal de trilha';

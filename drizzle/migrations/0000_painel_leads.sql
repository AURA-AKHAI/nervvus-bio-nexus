-- Painel de leads (/painel) e envio do formulário direto do navegador.
--
-- O site em produção (Hostinger) não tem a chave de serviço do Supabase, então
-- tudo aqui funciona só com a chave pública + regras de acesso (RLS):
--   * visitante (anon): pode INSERIR um lead novo, nunca ler;
--   * usuário logado: lê e muda o status SOMENTE se estiver em panel_admins.

-- Colunas das trilhas (idempotente: garante que existam).
ALTER TABLE public.lead_requests
  ADD COLUMN IF NOT EXISTS trilha text,
  ADD COLUMN IF NOT EXISTS custom_fields jsonb DEFAULT '{}'::jsonb;

-- Quem pode ver o painel: por ID de usuário (não por e-mail, para que ninguém
-- ganhe acesso criando uma conta com o e-mail de outra pessoa).
CREATE TABLE IF NOT EXISTS public.panel_admins (
  user_id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.panel_admins ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.panel_admins FROM anon, authenticated;
GRANT ALL ON public.panel_admins TO service_role;

CREATE OR REPLACE FUNCTION public.is_panel_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.panel_admins WHERE user_id = auth.uid());
$$;
REVOKE ALL ON FUNCTION public.is_panel_admin() FROM public;
GRANT EXECUTE ON FUNCTION public.is_panel_admin() TO authenticated;

-- Visitante: só insere, só as colunas do formulário, e sempre como "novo".
GRANT INSERT (nome, email, telefone, empresa, cargo, faturamento, mensagem, trilha, custom_fields, origem)
  ON public.lead_requests TO anon, authenticated;

DROP POLICY IF EXISTS "site insere lead" ON public.lead_requests;
CREATE POLICY "site insere lead" ON public.lead_requests
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    status = 'novo'
    AND origem = 'landing_page'
    AND char_length(nome) BETWEEN 2 AND 120
    AND char_length(email) BETWEEN 5 AND 255
    AND char_length(coalesce(mensagem, '')) <= 2000
    AND pg_column_size(coalesce(custom_fields, '{}'::jsonb)) <= 8000
  );

-- Painel: leitura e mudança de status, só para administradores.
GRANT SELECT ON public.lead_requests TO authenticated;
GRANT UPDATE (status) ON public.lead_requests TO authenticated;

DROP POLICY IF EXISTS "painel le leads" ON public.lead_requests;
CREATE POLICY "painel le leads" ON public.lead_requests
  FOR SELECT TO authenticated
  USING (public.is_panel_admin());

DROP POLICY IF EXISTS "painel muda status" ON public.lead_requests;
CREATE POLICY "painel muda status" ON public.lead_requests
  FOR UPDATE TO authenticated
  USING (public.is_panel_admin())
  WITH CHECK (public.is_panel_admin());

-- Lead novo aparece no painel na hora (o tempo real respeita as regras acima).
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.lead_requests;
EXCEPTION WHEN duplicate_object OR undefined_object THEN NULL;
END $$;

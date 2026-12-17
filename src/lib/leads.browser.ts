import type { LeadInput } from "./leads.schema";

/**
 * Grava o lead direto do navegador, com a chave pública do Supabase.
 * Funciona em qualquer hospedagem (inclusive na Hostinger, que não tem a
 * chave de serviço): a regra de acesso do banco só deixa o visitante inserir.
 * Nunca lança erro: o WhatsApp continua sendo o caminho garantido.
 */
export async function saveLeadFromBrowser(
  data: LeadInput,
  trilha?: LeadInput["trilha"],
): Promise<boolean> {
  try {
    const { supabase } = await import("@/integrations/supabase/client");
    const { error } = await supabase.from("lead_requests").insert({
      nome: data.nome,
      email: data.email.toLowerCase(),
      telefone: data.telefone,
      empresa: data.empresa,
      cargo: data.cargo,
      faturamento: data.faturamento || null,
      mensagem: data.mensagem || null,
      trilha: trilha ?? data.trilha ?? null,
      custom_fields: data.custom_fields || {},
      origem: "landing_page",
    } as never);
    if (error) {
      console.warn("[leads] gravação no banco falhou", error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.warn("[leads] gravação no banco indisponível", err);
    return false;
  }
}

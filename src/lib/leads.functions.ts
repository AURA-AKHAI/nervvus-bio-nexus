import { createServerFn } from "@tanstack/react-start";
import { leadSchema } from "./leads.schema";

export const submitLead = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => leadSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import(
      "@/integrations/supabase/client.server"
    );

    const { data: inserted, error } = await (supabaseAdmin
      .from("lead_requests")
      .insert({
        nome: data.nome,
        email: data.email.toLowerCase(),
        telefone: data.telefone,
        empresa: data.empresa,
        cargo: data.cargo,
        faturamento: data.faturamento || null,
        mensagem: data.mensagem || null,
        trilha: data.trilha || null,
        custom_fields: data.custom_fields || {},
        origem: "landing_page",
        status: "novo",
      } as any) as any)
      .select("id")
      .single();

    if (error || !inserted) {
      console.error("[leads] insert failed", error?.message);
      throw new Error("Não foi possível registrar a sua aplicação.");
    }

    return { ok: true as const, leadId: inserted.id };
  });

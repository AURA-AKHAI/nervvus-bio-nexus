import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const bookSchema = z.object({
  leadId: z.string().uuid(),
  start: z.string().datetime(),
  end: z.string().datetime(),
});

export const getAvailableSlots = createServerFn({ method: "GET" }).handler(async () => {
  const { listAvailableSlots, TIME_ZONE, SLOT_MINUTES } = await import("./calendar.server");
  const slots = await listAvailableSlots();
  return { slots, timeZone: TIME_ZONE, durationMinutes: SLOT_MINUTES };
});

export const bookDiagnostic = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => bookSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { createDiagnosticEvent } = await import("./calendar.server");

    const { data: lead, error: leadError } = await supabaseAdmin
      .from("lead_requests")
      .select("id, nome, email, empresa, telefone, mensagem")
      .eq("id", data.leadId)
      .maybeSingle();

    if (leadError || !lead) {
      console.error("[scheduling] lead not found", leadError?.message);
      throw new Error("Aplicação não encontrada.");
    }

    const event = await createDiagnosticEvent({
      start: data.start,
      end: data.end,
      nome: lead.nome,
      email: lead.email,
      empresa: lead.empresa ?? "",
      telefone: lead.telefone ?? "",
      mensagem: lead.mensagem,
    });

    const { error: updateError } = await supabaseAdmin
      .from("lead_requests")
      .update({
        status: "agendado",
        agendado_em: data.start,
        calendar_event_id: event.id,
        calendar_event_url: event.url,
      })
      .eq("id", data.leadId);

    if (updateError) {
      console.error("[scheduling] status update failed", updateError.message);
      throw new Error("O evento foi criado, mas não foi possível atualizar o estado.");
    }

    return { ok: true as const, start: data.start, url: event.url };
  });

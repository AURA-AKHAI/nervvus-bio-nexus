import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const getAvailableSlots = createServerFn({ method: "GET" }).handler(async () => {
  const { listAvailableSlots, TIME_ZONE, SLOT_MINUTES } = await import("./calendar.server");
  const slots = await listAvailableSlots();
  return { slots, timeZone: TIME_ZONE, durationMinutes: SLOT_MINUTES };
});

export const bookDiagnostic = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z
      .object({
        leadId: z.string().uuid(),
        start: z.string().datetime(),
        end: z.string().datetime(),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { createDiagnosticEvent } = await import("./calendar.server");
    const { assertSlotAvailable, manageUrlFor, requestOrigin } = await import(
      "./scheduling.server"
    );

    const { data: lead, error: leadError } = await supabaseAdmin
      .from("lead_requests")
      .select("id, nome, email, empresa, telefone, mensagem, status, manage_token")
      .eq("id", data.leadId)
      .maybeSingle();

    if (leadError || !lead) {
      console.error("[scheduling] lead not found", leadError?.message);
      throw new Error("Aplicação não encontrada.");
    }
    if (lead.status === "agendado") {
      throw new Error(
        "Este perfil já possui um diagnóstico agendado. Use o link de gestão para alterar.",
      );
    }

    // Server-side guard against past dates / out-of-hours / taken slots.
    await assertSlotAvailable(data.start, data.end);

    const manageUrl = manageUrlFor(lead.manage_token, await requestOrigin());
    const event = await createDiagnosticEvent({
      start: data.start,
      end: data.end,
      nome: lead.nome,
      email: lead.email,
      empresa: lead.empresa ?? "",
      telefone: lead.telefone ?? "",
      mensagem: lead.mensagem,
      manageUrl,
    });

    const { error: updateError } = await supabaseAdmin
      .from("lead_requests")
      .update({
        status: "agendado",
        agendado_em: data.start,
        calendar_event_id: event.id,
        calendar_event_url: event.url,
        cancelado_em: null,
      })
      .eq("id", data.leadId);

    if (updateError) {
      console.error("[scheduling] status update failed", updateError.message);
      throw new Error("O evento foi criado, mas não foi possível atualizar o estado.");
    }

    return { ok: true as const, start: data.start, url: event.url, manageUrl };
  });

export const getBooking = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ token: z.string().uuid() }).parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { MIN_NOTICE_HOURS } = await import("./scheduling.server");

    const { data: lead, error } = await supabaseAdmin
      .from("lead_requests")
      .select("nome, email, empresa, status, agendado_em, calendar_event_url")
      .eq("manage_token", data.token)
      .maybeSingle();

    if (error || !lead) {
      throw new Error("Agendamento não encontrado.");
    }

    return { ...lead, minNoticeHours: MIN_NOTICE_HOURS };
  });

export const cancelBooking = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ token: z.string().uuid() }).parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { deleteDiagnosticEvent } = await import("./calendar.server");
    const { assertMinNotice } = await import("./scheduling.server");

    const { data: lead, error } = await supabaseAdmin
      .from("lead_requests")
      .select("id, status, agendado_em, calendar_event_id")
      .eq("manage_token", data.token)
      .maybeSingle();

    if (error || !lead) throw new Error("Agendamento não encontrado.");
    if (lead.status !== "agendado") throw new Error("Este agendamento não está ativo.");
    assertMinNotice(lead.agendado_em);

    if (lead.calendar_event_id) {
      try {
        await deleteDiagnosticEvent(lead.calendar_event_id);
      } catch (eventError) {
        console.error("[scheduling] calendar delete failed", eventError);
        throw new Error(
          "Não foi possível remover o evento do calendário. Tente novamente em instantes.",
        );
      }
    }

    const { error: updateError } = await supabaseAdmin
      .from("lead_requests")
      .update({ status: "cancelado", cancelado_em: new Date().toISOString() })
      .eq("id", lead.id);

    if (updateError) {
      console.error("[scheduling] cancel update failed", updateError.message);
      throw new Error("O evento foi removido, mas não foi possível atualizar o estado.");
    }

    return { ok: true as const };
  });

export const rescheduleBooking = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z
      .object({
        token: z.string().uuid(),
        start: z.string().datetime(),
        end: z.string().datetime(),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { createDiagnosticEvent, deleteDiagnosticEvent } = await import(
      "./calendar.server"
    );
    const { assertMinNotice, assertSlotAvailable, manageUrlFor, requestOrigin } =
      await import("./scheduling.server");

    const { data: lead, error } = await supabaseAdmin
      .from("lead_requests")
      .select(
        "id, nome, email, empresa, telefone, mensagem, status, agendado_em, calendar_event_id, manage_token",
      )
      .eq("manage_token", data.token)
      .maybeSingle();

    if (error || !lead) throw new Error("Agendamento não encontrado.");
    if (lead.status !== "agendado") throw new Error("Este agendamento não está ativo.");
    assertMinNotice(lead.agendado_em);
    await assertSlotAvailable(data.start, data.end);

    const manageUrl = manageUrlFor(lead.manage_token, await requestOrigin());
    const event = await createDiagnosticEvent({
      start: data.start,
      end: data.end,
      nome: lead.nome,
      email: lead.email,
      empresa: lead.empresa ?? "",
      telefone: lead.telefone ?? "",
      mensagem: lead.mensagem,
      manageUrl,
    });

    if (lead.calendar_event_id) {
      try {
        await deleteDiagnosticEvent(lead.calendar_event_id);
      } catch (deleteError) {
        // The new event already exists; a stale old event is tolerable and logged.
        console.error("[scheduling] old event delete failed (continuing)", deleteError);
      }
    }

    const { error: updateError } = await supabaseAdmin
      .from("lead_requests")
      .update({
        agendado_em: data.start,
        calendar_event_id: event.id,
        calendar_event_url: event.url,
        cancelado_em: null,
      })
      .eq("id", lead.id);

    if (updateError) {
      console.error("[scheduling] reschedule update failed", updateError.message);
      throw new Error("O novo evento foi criado, mas não foi possível atualizar o registo.");
    }

    return { ok: true as const, start: data.start, url: event.url };
  });

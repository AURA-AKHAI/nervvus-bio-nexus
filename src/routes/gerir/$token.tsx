import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  cancelBooking,
  getAvailableSlots,
  getBooking,
  rescheduleBooking,
} from "@/lib/scheduling.functions";

export const Route = createFileRoute("/gerir/$token")({
  head: () => ({
    meta: [
      { title: "Gerir Agendamento — NERVVUS" },
      {
        name: "description",
        content:
          "Altere ou cancele o seu Diagnóstico Neuro-Estratégico NERVVUS até 24h antes do início.",
      },
      { property: "og:title", content: "Gerir Agendamento — NERVVUS" },
      {
        property: "og:description",
        content: "Altere ou cancele o seu Diagnóstico Neuro-Estratégico NERVVUS.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: ManageBookingPage,
});

const TIME_ZONE = "Europe/Lisbon";

function formatSlot(iso: string) {
  return new Intl.DateTimeFormat("pt-PT", {
    timeZone: TIME_ZONE,
    weekday: "long",
    day: "2-digit",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

type Slot = { start: string; end: string };

function ManageBookingPage() {
  const { token } = Route.useParams();
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<"view" | "reschedule">("view");
  const [confirmingCancel, setConfirmingCancel] = useState(false);

  const fetchBooking = useServerFn(getBooking);
  const fetchSlots = useServerFn(getAvailableSlots);
  const cancelFn = useServerFn(cancelBooking);
  const rescheduleFn = useServerFn(rescheduleBooking);

  const bookingQuery = useQuery({
    queryKey: ["booking", token],
    queryFn: () => fetchBooking({ data: { token } }),
    retry: false,
  });

  const slotsQuery = useQuery({
    queryKey: ["diagnostic-slots"],
    queryFn: () => fetchSlots(),
    enabled: mode === "reschedule",
    staleTime: 60_000,
  });

  const cancelMutation = useMutation({
    mutationFn: () => cancelFn({ data: { token } }),
    onSuccess: () => {
      toast.success("Agendamento cancelado", {
        description: "O evento foi removido do calendário e receberá a notificação por e-mail.",
      });
      setConfirmingCancel(false);
      queryClient.invalidateQueries({ queryKey: ["booking", token] });
    },
    onError: (error) => {
      toast.error("Não foi possível cancelar", { description: error.message });
    },
  });

  const rescheduleMutation = useMutation({
    mutationFn: (slot: Slot) =>
      rescheduleFn({ data: { token, start: slot.start, end: slot.end } }),
    onSuccess: (res) => {
      toast.success("Agendamento atualizado", {
        description: `Novo horário: ${formatSlot(res.start)}. Enviámos um novo convite para o seu e-mail.`,
      });
      setMode("view");
      queryClient.invalidateQueries({ queryKey: ["booking", token] });
    },
    onError: (error) => {
      toast.error("Não foi possível alterar", { description: error.message });
    },
  });

  const booking = bookingQuery.data;

  return (
    <main className="min-h-screen bg-background px-6 py-20 text-foreground">
      <div className="mx-auto max-w-xl">
        <Link
          to="/"
          className="text-[10px] tracking-[0.3em] text-muted-foreground uppercase transition-colors hover:text-primary"
        >
          ← NERVVUS
        </Link>

        <div className="glass-panel mt-6 rounded-2xl border border-border/70 p-8">
          {bookingQuery.isPending && (
            <p className="text-sm text-muted-foreground">A carregar o seu agendamento…</p>
          )}

          {bookingQuery.isError && (
            <>
              <h1 className="text-xl font-semibold">Agendamento não encontrado</h1>
              <p className="mt-3 text-sm text-muted-foreground">
                O link de gestão é inválido ou expirou. Se precisar de ajuda, responda ao
                e-mail de confirmação do Google Agenda.
              </p>
            </>
          )}

          {booking && booking.status !== "agendado" && (
            <>
              <p className="text-[10px] tracking-[0.22em] text-muted-foreground uppercase">
                Estado: {booking.status}
              </p>
              <h1 className="mt-3 text-xl font-semibold">
                {booking.status === "cancelado"
                  ? "Este agendamento foi cancelado."
                  : "Este perfil não possui um agendamento ativo."}
              </h1>
              <p className="mt-3 text-sm text-muted-foreground">
                Para remarcar, submeta uma nova aplicação na página inicial.
              </p>
              <Link
                to="/"
                className="neon-glow bg-primary text-primary-foreground mt-6 inline-flex rounded-full px-7 py-3 text-sm font-semibold"
              >
                Voltar à página inicial
              </Link>
            </>
          )}

          {booking && booking.status === "agendado" && mode === "view" && (
            <>
              <p className="text-[10px] tracking-[0.22em] text-primary uppercase">
                Estado: agendado
              </p>
              <h1 className="mt-3 text-xl font-semibold">Diagnóstico Neuro-Estratégico</h1>
              <p className="mt-2 text-lg text-foreground">
                {booking.agendado_em ? formatSlot(booking.agendado_em) : ""}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {booking.nome} · {booking.email}
              </p>

              {booking.calendar_event_url && (
                <a
                  href={booking.calendar_event_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="neon-glow bg-primary text-primary-foreground mt-6 inline-flex rounded-full px-7 py-3 text-sm font-semibold"
                >
                  Abrir reunião
                </a>
              )}

              <div className="mt-8 border-t border-border/60 pt-6">
                <p className="text-xs text-muted-foreground">
                  Pode alterar ou cancelar até {booking.minNoticeHours}h antes do início.
                </p>

                {!confirmingCancel ? (
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setMode("reschedule")}
                      className="rounded-full border border-border/70 px-6 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/60"
                    >
                      Alterar horário
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingCancel(true)}
                      className="rounded-full border border-destructive/50 px-6 py-2.5 text-sm font-semibold text-destructive transition-colors hover:bg-destructive/10"
                    >
                      Cancelar agendamento
                    </button>
                  </div>
                ) : (
                  <div className="mt-4 rounded-xl border border-destructive/40 bg-destructive/10 p-4">
                    <p className="text-sm text-foreground">
                      Confirmar cancelamento? O evento será removido do calendário e
                      receberá a notificação por e-mail.
                    </p>
                    <div className="mt-3 flex gap-3">
                      <button
                        type="button"
                        disabled={cancelMutation.isPending}
                        onClick={() => cancelMutation.mutate()}
                        className="rounded-full bg-destructive px-5 py-2 text-sm font-semibold text-destructive-foreground disabled:opacity-60"
                      >
                        {cancelMutation.isPending ? "A cancelar…" : "Sim, cancelar"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmingCancel(false)}
                        className="rounded-full border border-border/70 px-5 py-2 text-sm text-foreground"
                      >
                        Voltar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {booking && booking.status === "agendado" && mode === "reschedule" && (
            <>
              <p className="text-[10px] tracking-[0.22em] text-muted-foreground uppercase">
                Escolha o novo horário
              </p>
              <h1 className="mt-3 text-lg font-semibold">
                Diagnóstico Neuro-Estratégico · {slotsQuery.data?.durationMinutes ?? 45}{" "}
                min
              </h1>
              <p className="mt-2 text-xs text-muted-foreground">
                Horários em {TIME_ZONE}, sincronizados com a agenda real.
              </p>

              {slotsQuery.isPending && (
                <p className="mt-6 text-sm text-muted-foreground">A ler disponibilidade…</p>
              )}
              {slotsQuery.isError && (
                <p className="mt-6 text-sm text-destructive">
                  Não foi possível ler o calendário. Tente novamente em instantes.
                </p>
              )}
              {slotsQuery.isSuccess && slotsQuery.data.slots.length === 0 && (
                <p className="mt-6 text-sm text-muted-foreground">
                  Sem horários disponíveis nos próximos dias. Entraremos em contacto.
                </p>
              )}

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {slotsQuery.data?.slots.map((slot) => (
                  <button
                    key={slot.start}
                    type="button"
                    disabled={rescheduleMutation.isPending}
                    onClick={() => rescheduleMutation.mutate(slot)}
                    className="rounded-xl border border-border/70 bg-secondary/40 px-4 py-3 text-sm text-foreground transition-colors hover:border-primary/60 hover:shadow-[0_0_24px_-10px_var(--primary)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {formatSlot(slot.start)}
                  </button>
                ))}
              </div>

              {rescheduleMutation.isPending && (
                <p className="mt-5 text-xs tracking-wide text-muted-foreground">
                  A atualizar o evento no calendário…
                </p>
              )}

              <button
                type="button"
                onClick={() => setMode("view")}
                className="mt-6 text-xs text-muted-foreground underline-offset-4 hover:underline"
              >
                Voltar sem alterar
              </button>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

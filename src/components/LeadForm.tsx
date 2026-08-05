import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { submitLead } from "@/lib/leads.functions";
import { getAvailableSlots, bookDiagnostic } from "@/lib/scheduling.functions";
import { leadSchema, type LeadInput } from "@/lib/leads.schema";

const empty: LeadInput = {
  nome: "",
  email: "",
  telefone: "",
  empresa: "",
  cargo: "",
  faturamento: "",
  mensagem: "",
  custom_fields: {},
};

const defaultCampos: {
  name: keyof LeadInput;
  label: string;
  type?: string;
  placeholder: string;
  full?: boolean;
}[] = [
  { name: "nome", label: "Nome completo", placeholder: "Como devemos chamá-lo" },
  {
    name: "email",
    label: "E-mail executivo",
    type: "email",
    placeholder: "nome@empresa.com",
  },
  { name: "telefone", label: "Telefone / WhatsApp", placeholder: "+351 900 000 000" },
  { name: "empresa", label: "Empresa", placeholder: "Nome da organização" },
  { name: "cargo", label: "Cargo", placeholder: "CEO, Fundador, C-Level" },
  {
    name: "faturamento",
    label: "Faturamento anual (opcional)",
    placeholder: "Ex.: 5M – 20M",
  },
];

type Slot = { start: string; end: string };

interface LeadFormProps {
  type?: "PRISMA" | "VECTIS" | "HELIX";
  customQuestions?: { name: string; label: string; placeholder: string; type?: string }[];
  ctaLabel?: string;
  onSuccess?: () => void;
}

export function LeadForm({ type, customQuestions, ctaLabel, onSuccess }: LeadFormProps) {

  const [values, setValues] = useState<LeadInput>(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof LeadInput, string>>>(
    {},
  );
  const [leadId, setLeadId] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<{
    start: string;
    url: string;
    manageUrl: string;
  } | null>(null);

  const send = useServerFn(submitLead);
  const fetchSlots = useServerFn(getAvailableSlots);
  const book = useServerFn(bookDiagnostic);

  const slotsQuery = useQuery({
    queryKey: ["diagnostic-slots"],
    queryFn: () => fetchSlots(),
    enabled: Boolean(leadId) && !confirmed,
    staleTime: 60_000,
  });

  const mutation = useMutation({
    mutationFn: (data: LeadInput) => send({ data }),
    onSuccess: (res) => {
      setErrors({});
      setLeadId(res.leadId);
      toast.success("Perfil registado", {
        description: "Escolha agora o horário do seu diagnóstico.",
      });
    },
    onError: () => {
      toast.error("Não foi possível enviar", {
        description: "Tente novamente em alguns instantes.",
      });
    },
  });

  const bookMutation = useMutation({
    mutationFn: (slot: Slot) =>
      book({ data: { leadId: leadId!, start: slot.start, end: slot.end } }),
    onSuccess: (res) => {
      const manageUrl = new URL(res.manageUrl, window.location.origin).href;
      setConfirmed({ start: res.start, url: res.url, manageUrl });
      setValues(empty);
      toast.success("Diagnóstico agendado", {
        description: "Enviámos o convite oficial do Google Agenda para o seu e-mail.",
      });
    },
    onError: () => {
      toast.error("Não foi possível agendar", {
        description: "Escolha outro horário ou tente novamente.",
      });
    },
  });

  const timeZone = slotsQuery.data?.timeZone ?? "Europe/Lisbon";

  function formatSlot(iso: string) {
    return new Intl.DateTimeFormat("pt-PT", {
      timeZone,
      weekday: "short",
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  }


  function update(name: string, value: string, isCustom = false) {
    if (isCustom) {
      setValues((v) => ({
        ...v,
        custom_fields: { ...(v.custom_fields || {}), [name]: value },
      }));
    } else {
      setValues((v) => ({ ...v, [name as keyof LeadInput]: value }));
      if (errors[name as keyof LeadInput])
        setErrors((e) => ({ ...e, [name]: undefined }));
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const dataToValidate = { ...values, trilha: type };
    const parsed = leadSchema.safeParse(dataToValidate);
    if (!parsed.success) {
      const next: Partial<Record<keyof LeadInput, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof LeadInput;
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      toast.error("Verifique os campos destacados.");
      return;
    }
    mutation.mutate(parsed.data);
  }


  if (confirmed) {
    return (
      <div className="glass-panel mt-10 rounded-2xl border border-primary/40 p-8 text-left">
        <p className="text-[10px] tracking-[0.22em] text-primary uppercase">
          Estado: agendado
        </p>
        <h3 className="mt-3 text-xl font-semibold text-foreground">
          Diagnóstico confirmado para {formatSlot(confirmed.start)}
        </h3>
        <p className="mt-3 text-sm text-muted-foreground">
          Enviámos um convite oficial do Google Agenda para o seu e-mail com o link da
          reunião — ao aceitar, o evento entra automaticamente no seu calendário.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {confirmed.url && (
            <a
              href={confirmed.url}
              target="_blank"
              rel="noopener noreferrer"
              className="neon-glow bg-primary text-primary-foreground inline-flex rounded-full px-7 py-3 text-sm font-semibold"
            >
              Abrir reunião
            </a>
          )}
          <a
            href={confirmed.manageUrl}
            className="inline-flex rounded-full border border-border/70 px-7 py-3 text-sm font-semibold text-foreground transition-colors hover:border-primary/60"
          >
            Gerir agendamento
          </a>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Pode alterar ou cancelar o horário até 24h antes, através do link de gestão.
        </p>
      </div>
    );
  }

  if (leadId) {
    const slots = slotsQuery.data?.slots ?? [];
    return (
      <div className="glass-panel mt-10 rounded-2xl border border-border/70 p-8 text-left">
        <p className="text-[10px] tracking-[0.22em] text-muted-foreground uppercase">
          Etapa 2 — Selecione o horário
        </p>
        <h3 className="mt-3 text-lg font-semibold text-foreground">
          Diagnóstico Neuro-Estratégico ·{" "}
          {slotsQuery.data?.durationMinutes ?? 45} min
        </h3>
        <p className="mt-2 text-xs text-muted-foreground">
          Horários em {timeZone}, sincronizados com a agenda real.
        </p>

        {slotsQuery.isPending && (
          <p className="mt-6 text-sm text-muted-foreground">A ler disponibilidade…</p>
        )}
        {slotsQuery.isError && (
          <p className="mt-6 text-sm text-destructive">
            Não foi possível ler o calendário. Tente novamente em instantes.
          </p>
        )}
        {slotsQuery.isSuccess && slots.length === 0 && (
          <p className="mt-6 text-sm text-muted-foreground">
            Sem horários disponíveis nos próximos dias. Entraremos em contacto.
          </p>
        )}

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {slots.map((slot) => (
            <button
              key={slot.start}
              type="button"
              disabled={bookMutation.isPending}
              onClick={() => bookMutation.mutate(slot)}
              className="rounded-xl border border-border/70 bg-secondary/40 px-4 py-3 text-sm text-foreground transition-colors hover:border-primary/60 hover:shadow-[0_0_24px_-10px_var(--primary)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {formatSlot(slot.start)}
            </button>
          ))}
        </div>

        {bookMutation.isPending && (
          <p className="mt-5 text-xs tracking-wide text-muted-foreground">
            A criar o evento no calendário…
          </p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mt-10 text-left">
      <div className="grid gap-5 md:grid-cols-2">
        {defaultCampos.map((c) => (
          <div key={c.name} className={c.full ? "md:col-span-2" : undefined}>
            <label
              htmlFor={c.name}
              className="text-[10px] tracking-[0.22em] text-muted-foreground uppercase"
            >
              {c.label}
            </label>
            <input
              id={c.name}
              name={c.name}
              type={c.type ?? "text"}
              value={(values[c.name] as string) ?? ""}
              onChange={(e) => update(c.name, e.target.value)}
              placeholder={c.placeholder}
              aria-invalid={Boolean(errors[c.name])}
              className="mt-2 w-full rounded-xl border border-border/70 bg-secondary/40 px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-primary/60 focus:shadow-[0_0_24px_-10px_var(--primary)] aria-[invalid=true]:border-destructive"
            />
            {errors[c.name] && (
              <p className="mt-1.5 text-xs text-destructive">{errors[c.name]}</p>
            )}
          </div>
        ))}

        {customQuestions && customQuestions.map((q) => (
          <div key={q.name} className="md:col-span-2">
            <label
              htmlFor={q.name}
              className="text-[10px] tracking-[0.22em] text-muted-foreground uppercase"
            >
              {q.label}
            </label>
            <input
              id={q.name}
              name={q.name}
              type={q.type ?? "text"}
              value={values.custom_fields?.[q.name] ?? ""}
              onChange={(e) => update(q.name, e.target.value, true)}
              placeholder={q.placeholder}
              className="mt-2 w-full rounded-xl border border-border/70 bg-secondary/40 px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-primary/60 focus:shadow-[0_0_24px_-10px_var(--primary)]"
            />
          </div>
        ))}

        <div className="md:col-span-2">
          <label
            htmlFor="mensagem"
            className="text-[10px] tracking-[0.22em] text-muted-foreground uppercase"
          >
            Contexto estratégico (opcional)
          </label>
          <textarea
            id="mensagem"
            name="mensagem"
            rows={4}
            value={values.mensagem ?? ""}
            onChange={(e) => update("mensagem", e.target.value)}
            placeholder="Qual é o principal gargalo do seu sistema nervoso hoje?"
            aria-invalid={Boolean(errors.mensagem)}
            className="mt-2 w-full resize-none rounded-xl border border-border/70 bg-secondary/40 px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-primary/60 focus:shadow-[0_0_24px_-10px_var(--primary)] aria-[invalid=true]:border-destructive"
          />
          {errors.mensagem && (
            <p className="mt-1.5 text-xs text-destructive">{errors.mensagem}</p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={mutation.isPending}
        className="neon-glow bg-primary text-primary-foreground mt-9 w-full rounded-full px-9 py-4 text-sm font-semibold transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {mutation.isPending
          ? "A registar perfil…"
          : ctaLabel || "Ver horários disponíveis"}
      </button>
      <p className="mt-5 text-center text-xs tracking-wide text-muted-foreground">
        Acesso mediante análise de perfil executivo.
      </p>
    </form>
  );
}


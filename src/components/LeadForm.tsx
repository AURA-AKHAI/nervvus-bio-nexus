import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { BOOKING_URL } from "@/lib/booking";
import { trackLinkedInConversion } from "@/lib/linkedin";
import { submitLead } from "@/lib/leads.functions";
import { saveLeadFromBrowser } from "@/lib/leads.browser";
import { attributionFields } from "@/lib/attribution";
import { alertNewLead } from "@/lib/lead-alert.functions";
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
  { name: "telefone", label: "Telefone / WhatsApp", placeholder: "(61) 99999-9999" },
  { name: "empresa", label: "Empresa", placeholder: "Nome da organização" },
  { name: "cargo", label: "Cargo", placeholder: "CEO, Fundador, C-Level" },
  {
    name: "faturamento",
    label: "Faturamento anual (opcional)",
    placeholder: "Ex.: 5M – 20M",
  },
];

type Slot = { start: string; end: string };

const WHATSAPP_NUMBER = "5561998068497";

/**
 * Hostinger não tem as chaves do Lovable Cloud (SUPABASE_SERVICE_ROLE_KEY,
 * LOVABLE_API_KEY), então salvar o lead e ler a agenda falham fora do Lovable.
 * Com isto ligado, o formulário envia a aplicação direto pelo WhatsApp.
 * Para voltar ao fluxo com banco de dados + agenda, troque para false.
 */
const DIRECT_WHATSAPP = true;

/** Builds a WhatsApp link carrying the application data, used as a fallback
 *  whenever the lead cannot be saved or the calendar is unavailable. */
function leadWhatsAppUrl(
  data: Partial<LeadInput> | null,
  type?: string,
  questions?: { name: string; label: string }[],
) {
  const d = data ?? {};
  const extras = (questions ?? [])
    .map((q) => {
      const answer = d.custom_fields?.[q.name];
      return answer ? `• ${q.label} ${answer}` : null;
    })
    .filter(Boolean);
  const linhas = [
    `Olá, Geovane! Vim pelo site da NERVVUS e quero aplicar${type ? ` para a ${type === "HELIX" ? "Mentoria HÉLIX" : type === "VECTIS" ? "Trilha VECTIS" : "Mentoria PRISMA"}` : ""}.`,
    d.nome && `• Nome: ${d.nome}`,
    d.cargo && `• Cargo: ${d.cargo}`,
    d.empresa && `• Empresa: ${d.empresa}`,
    d.email && `• E-mail: ${d.email}`,
    d.telefone && `• Telefone: ${d.telefone}`,
    d.faturamento && `• Faturamento: ${d.faturamento}`,
    d.mensagem && `• Contexto: ${d.mensagem}`,
    ...extras,
  ].filter(Boolean);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(linhas.join("\n"))}`;
}

function WhatsAppFallback({ href, text }: { href: string; text: string }) {
  return (
    <div className="mt-6 rounded-xl border border-primary/30 bg-primary/5 p-5 text-left">
      <p className="text-sm text-foreground/90">{text}</p>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="neon-glow bg-primary text-primary-foreground mt-4 inline-flex w-full items-center justify-center rounded-full px-6 py-3.5 text-sm font-semibold transition-transform hover:scale-[1.02]"
      >
        Enviar minha aplicação pelo WhatsApp →
      </a>
    </div>
  );
}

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
  const [submitted, setSubmitted] = useState<LeadInput | null>(null);
  const [sendFailed, setSendFailed] = useState(false);
  const [sentToWhatsApp, setSentToWhatsApp] = useState(false);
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
      toast.success("Perfil registrado", {
        description: "Escolha agora o horário do seu diagnóstico.",
      });
    },
    onError: () => {
      // Never lose a lead: hand the application over to WhatsApp.
      setSendFailed(true);
      toast("Vamos concluir pelo WhatsApp", {
        description: "Os seus dados já vão preenchidos na mensagem.",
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
        description: "Enviamos o convite oficial do Google Agenda para o seu e-mail.",
      });
    },
    onError: () => {
      toast.error("Não foi possível agendar", {
        description: "Escolha outro horário ou tente novamente.",
      });
    },
  });

  const timeZone = slotsQuery.data?.timeZone ?? "America/Sao_Paulo";

  function formatSlot(iso: string) {
    return new Intl.DateTimeFormat("pt-BR", {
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
    const dataToValidate = {
      ...values,
      trilha: type,
      custom_fields: { ...(values.custom_fields || {}), ...attributionFields() },
    };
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
    setSubmitted(parsed.data);
    setSendFailed(false);
    if (DIRECT_WHATSAPP) {
      const url = leadWhatsAppUrl(parsed.data, type, customQuestions);
      // Opened inside the submit handler (a user gesture), so it is not
      // treated as a popup; fall back to same-tab navigation if blocked.
      trackLinkedInConversion("whatsapp");
      // Also keep a copy in the database for the /painel; never blocks WhatsApp.
      void saveLeadFromBrowser(parsed.data, type);
      // Email alert to contato@ (Radar + phone); never blocks WhatsApp.
      void alertNewLead({ data: { ...parsed.data, trilha: type } }).catch(() => {});
      const win = window.open(url, "_blank");
      if (win) win.opener = null;
      else window.location.href = url;
      setSentToWhatsApp(true);
      onSuccess?.();
      return;
    }
    mutation.mutate(parsed.data);
  }


  if (sentToWhatsApp) {
    return (
      <div className="glass-panel mt-10 rounded-2xl border border-primary/30 p-8 text-center">
        <p className="text-[10px] tracking-[0.22em] text-primary uppercase">
          Aplicação pronta
        </p>
        <h3 className="font-display mt-3 text-xl font-semibold text-foreground">
          Abrimos o WhatsApp com os seus dados
        </h3>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          É só tocar em enviar na conversa. O Geovane analisa o seu perfil e responde
          em até 24h. Se quiser, já garanta o seu horário na agenda.
        </p>
        <a
          href={leadWhatsAppUrl(submitted, type, customQuestions)}
          target="_blank"
          rel="noopener noreferrer"
          className="neon-glow bg-primary text-primary-foreground mt-6 inline-flex w-full items-center justify-center rounded-full px-6 py-3.5 text-sm font-semibold transition-transform hover:scale-[1.02] sm:w-auto"
        >
          O WhatsApp não abriu? Toque aqui →
        </a>
        <a
          href={BOOKING_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="glass-panel mt-3 inline-flex w-full items-center justify-center rounded-full border-primary/30 px-6 py-3.5 text-sm font-semibold text-primary transition-all hover:border-primary/60 hover:bg-primary/5 sm:ml-3 sm:w-auto"
        >
          Escolher meu horário agora →
        </a>
        <button
          type="button"
          onClick={() => setSentToWhatsApp(false)}
          className="mt-4 block w-full text-xs text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
        >
          Corrigir meus dados
        </button>
      </div>
    );
  }

  if (confirmed) {
    const successContent = {
      PRISMA: {
        title: "Acesso PRISMA Confirmado",
        description: "O seu diagnóstico de alinhamento biomecânico foi agendado. O marco zero para a sua nova mecânica executiva começa agora.",
        steps: [
          "Confirmação: Verifique o convite no seu Google Agenda (e o e-mail de confirmação).",
          "Preparação: Mapeie os seus 3 principais picos de estresse ou reatividade da última semana.",
          "Foco: Garanta um ambiente privado e silencioso para a nossa conexão neuro-estratégica."
        ]
      },
      VECTIS: {
        title: "Estratégia VECTIS Confirmada",
        description: "O seu diagnóstico de liderança e escala foi agendado. Vamos analisar os gargalos biológicos que impedem a sua soberania executiva.",
        steps: [
          "Confirmação: Verifique o convite no seu Google Agenda (e o e-mail de confirmação).",
          "Contexto: Traga uma visão clara do tempo que gasta hoje em tarefas operacionais vs. estratégicas.",
          "Presença: A sessão exige foco total na arquitetura biológica da sua liderança."
        ]
      },
      HELIX: {
        title: "Protocolo HÉLIX Iniciado",
        description: "O diagnóstico corporativo foi agendado. Iniciaremos a análise da cultura de alta performance e resiliência da sua organização.",
        steps: [
          "Confirmação: Sincronize o convite com a sua agenda corporativa.",
          "Métricas: Identifique os 2 departamentos com maior índice de burnout ou baixa performance.",
          "Estratégia: Prepare-se para discutir ROI de saúde mental e métricas de retenção de talentos."
        ]
      },
      DEFAULT: {
        title: "Acesso Confirmado",
        description: "O seu diagnóstico neuro-estratégico foi agendado com sucesso. O convite oficial já está no seu e-mail.",
        steps: [
          "Confirmação: Verifique o convite no seu Google Agenda (e o e-mail de confirmação).",
          "Preparação: Prepare o seu contexto atual para o diagnóstico biomecânico.",
          "Foco: Garanta um ambiente privado para a conexão neuro-estratégica."
        ]
      }
    };

    const content = successContent[type as keyof typeof successContent] || successContent.DEFAULT;

    return (
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex flex-col items-center text-center">
          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary ring-1 ring-primary/20">
            <svg
              className="h-8 w-8"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h3 className="font-display text-2xl font-bold text-foreground">
            {content.title}
          </h3>
          <p className="mt-3 text-sm text-muted-foreground max-w-sm">
            {content.description}
          </p>
        </div>

        <div className="glass-panel mt-10 rounded-2xl border border-primary/20 p-8 text-left">
          <div className="space-y-6">
            <div>
              <p className="text-[10px] tracking-[0.22em] text-muted-foreground uppercase">
                Detalhes da Sessão
              </p>
              <div className="mt-3 flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-secondary/50 flex items-center justify-center border border-border/50">
                  <svg className="h-5 w-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {formatSlot(confirmed.start)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Duração: 45 minutos · Timezone: {timeZone}
                  </p>
                </div>
              </div>
            </div>

            <div className="h-px bg-border/40" />

            <div>
              <p className="text-[10px] tracking-[0.22em] text-muted-foreground uppercase mb-4">
                Próximos Passos
              </p>
              <ul className="space-y-3">
                {content.steps.map((step, i) => (
                  <li key={i} className="flex gap-3 text-sm text-foreground/80">
                    <span className="flex-shrink-0 text-primary font-mono text-xs">{i + 1}.</span>
                    {step}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            {confirmed.url && (
              <a
                href={confirmed.url}
                target="_blank"
                rel="noopener noreferrer"
                className="neon-glow bg-primary text-primary-foreground flex-1 rounded-full px-7 py-3.5 text-center text-sm font-semibold transition-transform hover:scale-[1.02]"
              >
                Abrir Sala de Reunião
              </a>
            )}
            <a
              href={confirmed.manageUrl}
              className="flex-1 rounded-full border border-border/70 px-7 py-3.5 text-center text-sm font-semibold text-foreground transition-all hover:border-primary/60 hover:bg-primary/5"
            >
              Reagendar Diagnóstico
            </a>
          </div>
          
          <p className="mt-6 text-center text-[10px] text-muted-foreground uppercase tracking-widest">
            Acompanhe o seu e-mail para atualizações críticas.
          </p>
        </div>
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
          Horários de Brasília, sincronizados com a agenda real.
        </p>

        {slotsQuery.isPending && (
          <p className="mt-6 text-sm text-muted-foreground">Carregando horários…</p>
        )}
        {(slotsQuery.isError || bookMutation.isError) && (
          <WhatsAppFallback
            href={leadWhatsAppUrl(submitted, type)}
            text="A agenda online está indisponível agora. Envie a sua aplicação pelo WhatsApp e o Geovane confirma o melhor horário com você."
          />
        )}
        {slotsQuery.isSuccess && slots.length === 0 && (
          <p className="mt-6 text-sm text-muted-foreground">
            Sem horários disponíveis nos próximos dias. Entraremos em contato.
          </p>
        )}
        {slotsQuery.isSuccess && slots.length === 0 && (
          <WhatsAppFallback
            href={leadWhatsAppUrl(submitted, type)}
            text="Quer agilizar? Fale direto com o Geovane pelo WhatsApp."
          />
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
            Criando o evento na agenda…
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

      {sendFailed && (
        <WhatsAppFallback
          href={leadWhatsAppUrl(submitted, type)}
          text="Não conseguimos registrar a sua aplicação pelo site agora. Toque abaixo para enviá-la pelo WhatsApp: os seus dados já vão preenchidos."
        />
      )}

      <button
        type="submit"
        disabled={mutation.isPending}
        className="neon-glow bg-primary text-primary-foreground mt-9 w-full rounded-full px-9 py-4 text-sm font-semibold transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {mutation.isPending
          ? "Registrando perfil…"
          : ctaLabel ||
            (DIRECT_WHATSAPP ? "Enviar aplicação pelo WhatsApp →" : "Ver horários disponíveis")}
      </button>
      <p className="mt-5 text-center text-xs tracking-wide text-muted-foreground">
        Acesso mediante análise de perfil executivo.
      </p>
      <p className="mt-2 text-center text-xs text-muted-foreground">
        Usamos seus dados só para responder à sua aplicação, como explica a nossa{" "}
        <a
          href="/privacidade"
          target="_blank"
          rel="noopener"
          className="text-primary underline-offset-4 hover:underline"
        >
          Política de Privacidade
        </a>
        .
      </p>
      {DIRECT_WHATSAPP ? (
        <p className="mt-2 text-center text-xs text-muted-foreground">
          Ao enviar, o WhatsApp abre com os seus dados já preenchidos.
        </p>
      ) : (
      <p className="mt-2 text-center text-xs text-muted-foreground">
        Prefere conversar antes?{" "}
        <a
          href="https://wa.me/5561998068497?text=Ol%C3%A1%2C%20Geovane!%20Vim%20pelo%20site%20da%20NERVVUS%20e%20prefiro%20conversar%20antes%20de%20aplicar."
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Chame no WhatsApp
        </a>
      </p>
      )}
    </form>
  );
}

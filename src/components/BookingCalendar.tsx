import { useState } from "react";
import { BOOKING_EMBED_URL, BOOKING_URL } from "@/lib/booking";

const passos = [
  { n: "01", t: "Escolha o dia e o horário", d: "Os horários livres aparecem em tempo real, direto da agenda do Geovane." },
  { n: "02", t: "Preencha nome e e-mail", d: "A confirmação e o link da reunião no Google Meet chegam no seu e-mail." },
  { n: "03", t: "Chegue com a sua questão", d: "Em uma conversa, mapeamos o seu padrão de carga e o caminho indicado." },
];

export function BookingCalendar() {
  const [carregou, setCarregou] = useState(false);

  return (
    <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
      <div>
        <span className="text-[10px] tracking-[0.3em] text-primary uppercase">Agenda aberta</span>
        <h2 className="font-display mt-4 text-3xl font-bold tracking-tight md:text-4xl">
          Agende a sua Sessão de Mapeamento
        </h2>
        <p className="mt-5 text-base leading-relaxed text-muted-foreground">
          Escolha o melhor horário aqui mesmo. O agendamento entra direto na agenda do Geovane,
          sem troca de mensagens.
        </p>
        <div className="mt-5 flex flex-wrap gap-2 text-[11px] tracking-wide text-foreground/85">
          {["45 minutos", "Online via Google Meet", "Confirmação por e-mail"].map((t) => (
            <span key={t} className="rounded-full border border-primary/25 bg-primary/5 px-3 py-1">
              {t}
            </span>
          ))}
        </div>
        <ol className="mt-8 space-y-5">
          {passos.map((p) => (
            <li key={p.n} className="flex gap-4">
              <span className="font-display text-sm font-bold text-primary">{p.n}</span>
              <div>
                <p className="text-sm font-semibold text-foreground">{p.t}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{p.d}</p>
              </div>
            </li>
          ))}
        </ol>
        <a
          href={BOOKING_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-flex text-xs font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
        >
          Prefere abrir a agenda em outra aba? Clique aqui ↗
        </a>
      </div>

      <div className="glass-panel relative overflow-hidden rounded-3xl border-primary/30 p-2 shadow-[0_0_80px_-40px_var(--primary)]">
        {!carregou && (
          <div className="absolute inset-2 flex flex-col items-center justify-center gap-3 rounded-2xl bg-secondary/40">
            <span className="h-8 w-8 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
            <span className="text-xs tracking-wide text-muted-foreground">Carregando horários disponíveis…</span>
          </div>
        )}
        <iframe
          src={BOOKING_EMBED_URL}
          title="Agenda de Sessões de Mapeamento NERVVUS"
          loading="lazy"
          onLoad={() => setCarregou(true)}
          className="block h-[760px] w-full rounded-2xl border-0 bg-white md:h-[680px]"
        />
      </div>
    </div>
  );
}

import { useMemo, useState } from "react";
import { waHref } from "@/lib/contact";

/* ------------------------------------------------------------------ */
/* Conteúdo do programa (fonte: apresentação "Nervvus OS Sprint")      */
/* ------------------------------------------------------------------ */

const semanas = [
  {
    n: "01",
    titulo: "Estancar a Sangria",
    foco: "Auditoria brutal de agenda e eliminação de gargalos imediatos.",
    acao: "Passar a agenda pelo filtro da Nervvus e disparar os scripts de reestruturação de reuniões.",
    win: "4 a 6 horas liberadas já na semana seguinte.",
    ativo: "Ativo 01 · O Bisturi de Agenda (Protocolo R.A.D.)",
    agente: "Agente 1 · O Auditor de Agenda",
  },
  {
    n: "02",
    titulo: "O Fim do “Tem 5 Minutinhos?”",
    foco: "Instalação do Protocolo de Autonomia e dos Níveis de Delegação.",
    acao: "Preencher a Matriz de Decisão de 1 página e fazer uma reunião de alinhamento de 20 min com o time.",
    win: "Interrupções no WhatsApp/Slack caem pela metade.",
    ativo: "Ativo 02 · Matriz de Autonomia e Protocolo 1-3-1",
    agente: "Agente 2 · O Tradutor de Delegação",
  },
  {
    n: "03",
    titulo: "Gestão Assíncrona",
    foco: "Substituição de reuniões de status por rituais visuais rápidos.",
    acao: "Copiar o template de acompanhamento e treinar a equipe no check-in diário de 5 minutos.",
    win: "Fim do microgerenciamento e clareza total de quem está entregando.",
    ativo: "Ativo 03 · O Radar Assíncrono (Gestão por Exceção)",
    agente: "Agente 2 · O Tradutor de Delegação",
  },
  {
    n: "04",
    titulo: "Blindagem e Cobrança",
    foco: "Conversas difíceis, correção de rota e retenção da nova rotina.",
    acao: "Usar os scripts cirúrgicos para enquadrar quem não se adaptou ao novo sistema.",
    win: "Operação rodando sem depender do líder bombeiro.",
    ativo: "Ativo 04 · Kit de Intervenção Cirúrgica (Protocolo F.I.C.)",
    agente: "Agente 3 · O Roteirista de Conversas Difíceis",
  },
];

const ativos = [
  {
    n: "01",
    t: "O Bisturi de Agenda",
    tag: "Protocolo R.A.D.",
    d: "Auditoria de calendário com blindagem política para eliminar reuniões improdutivas: 3 a 5 horas já nos primeiros 7 dias.",
  },
  {
    n: "02",
    t: "Matriz de Autonomia",
    tag: "Protocolo 1-3-1",
    d: "Os 4 níveis de delegação para acabar com as interrupções diárias e treinar a equipe a trazer soluções, não problemas soltos.",
  },
  {
    n: "03",
    t: "O Radar Assíncrono",
    tag: "Gestão por Exceção",
    d: "Painel de pulso semanal por semáforo. Você audita as entregas em 10 minutos, sem reunião de status e sem microgerenciar.",
  },
  {
    n: "04",
    t: "Kit de Intervenção Cirúrgica",
    tag: "Protocolo F.I.C.",
    d: "Roteiros diretos e árvore anti-desculpas para cobrar performance e corrigir desvios em minutos, sem desgaste emocional.",
  },
];

const agentes = [
  {
    n: "1",
    t: "O Auditor de Agenda",
    d: "Você sobe um print da agenda da semana. A IA aponta o que cortar, encurtar ou delegar e já redige as mensagens diplomáticas.",
  },
  {
    n: "2",
    t: "O Tradutor de Delegação",
    d: "Você manda um áudio desabafando a demanda. O agente devolve um briefing à prova de erros: entregável, prazo e nível de autonomia.",
  },
  {
    n: "3",
    t: "O Roteirista de Conversas Difíceis",
    d: "Você descreve o problema de performance. O agente gera o roteiro exato do que falar, como rebater desculpas e como documentar.",
  },
];

/* ------------------------------------------------------------------ */
/* Calculadora de horas recuperadas                                    */
/* ------------------------------------------------------------------ */

/** Parcela das reuniões recorrentes que o Protocolo R.A.D. corta, encurta ou delega. */
const CORTE_REUNIOES = 0.4;
/** Minutos de foco perdidos por interrupção (a pausa + a volta à concentração). */
const MIN_POR_INTERRUPCAO = 8;
/** O Protocolo 1-3-1 derruba as interrupções pela metade. */
const CORTE_INTERRUPCOES = 0.5;
/** Teto conservador: a promessa do programa é de 10 a 15h por semana. */
const TETO_HORAS = 15;

function formatHoras(h: number) {
  const total = Math.round(h * 2) / 2;
  return total.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
}

function Slider({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  unidade,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unidade: string;
  onChange: (v: number) => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-sm text-foreground/90">
          {label}
        </label>
        <span className="font-display text-lg font-bold text-primary tabular-nums">
          {value}
          <span className="ml-1 text-xs font-medium text-muted-foreground">{unidade}</span>
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="sprint-range mt-3 w-full"
        style={{ "--pct": `${pct}%` } as React.CSSProperties}
      />
    </div>
  );
}

function Calculadora() {
  const [reunioes, setReunioes] = useState(18);
  const [interrupcoes, setInterrupcoes] = useState(15);

  const r = useMemo(() => {
    const deReunioes = reunioes * CORTE_REUNIOES;
    const deInterrupcoes = ((interrupcoes * 5 * MIN_POR_INTERRUPCAO) / 60) * CORTE_INTERRUPCOES;
    const bruto = deReunioes + deInterrupcoes;
    const horas = Math.min(bruto, TETO_HORAS);
    return {
      horas,
      noTeto: bruto > TETO_HORAS,
      deReunioes,
      deInterrupcoes,
      diasAno: Math.round((horas * 44) / 8),
    };
  }, [reunioes, interrupcoes]);

  const msg = `Olá, Geovane! Vim pelo site e tenho interesse no Nervvus OS Sprint. Hoje passo cerca de ${reunioes}h por semana em reuniões e recebo umas ${interrupcoes} interrupções por dia. Na calculadora do site, deu cerca de ${formatHoras(r.horas)}h por semana para recuperar. Quero entender como funciona.`;

  const barra = (r.horas / TETO_HORAS) * 100;

  return (
    <div className="glass-panel relative overflow-hidden rounded-3xl border-primary/30 p-6 shadow-[0_0_80px_-40px_var(--primary)] md:p-8">
      <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-primary/10 blur-[90px]" />
      <span className="relative text-[10px] tracking-[0.3em] text-primary uppercase">
        Calculadora · 30 segundos
      </span>
      <h3 className="font-display relative mt-3 text-xl font-bold md:text-2xl">
        Quantas horas o Sprint devolve para você?
      </h3>

      <div className="relative mt-7 space-y-7">
        <Slider
          id="sprint-reunioes"
          label="Horas em reuniões por semana"
          value={reunioes}
          min={2}
          max={35}
          unidade="h"
          onChange={setReunioes}
        />
        <Slider
          id="sprint-interrupcoes"
          label="Interrupções por dia (“tem 5 minutinhos?”)"
          value={interrupcoes}
          min={0}
          max={40}
          unidade="/dia"
          onChange={setInterrupcoes}
        />
      </div>

      <div className="relative mt-8 rounded-2xl border border-primary/20 bg-primary/5 p-5" aria-live="polite">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[10px] tracking-[0.25em] text-muted-foreground uppercase">
              Horas livres por semana
            </p>
            <p className="font-display mt-1 text-5xl leading-none font-bold text-primary tabular-nums md:text-6xl">
              {r.noTeto ? "15+" : formatHoras(r.horas)}
              <span className="ml-1 text-2xl">h</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] tracking-[0.25em] text-muted-foreground uppercase">Em um ano</p>
            <p className="font-display mt-1 text-2xl font-bold text-foreground tabular-nums">
              ≈ {r.diasAno} <span className="text-sm font-medium text-muted-foreground">dias úteis</span>
            </p>
          </div>
        </div>
        <div className="mt-5 h-2 overflow-hidden rounded-full bg-foreground/10">
          <div
            className="h-full rounded-full bg-primary shadow-[0_0_16px_var(--primary)] transition-[width] duration-500"
            style={{ width: `${Math.max(barra, 3)}%` }}
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-muted-foreground">
          <span>
            Reuniões cortadas (R.A.D.):{" "}
            <b className="text-foreground/90">{formatHoras(r.deReunioes)}h</b>
          </span>
          <span>
            Interrupções evitadas (1-3-1):{" "}
            <b className="text-foreground/90">{formatHoras(r.deInterrupcoes)}h</b>
          </span>
        </div>
      </div>

      <a
        href={waHref(msg)}
        target="_blank"
        rel="noopener noreferrer"
        className="neon-glow bg-primary text-primary-foreground relative mt-6 flex w-full items-center justify-center rounded-full px-6 py-3.5 text-sm font-semibold transition-transform hover:scale-[1.02]"
      >
        Quero recuperar essas horas →
      </a>
      <p className="relative mt-4 text-[10px] leading-relaxed text-muted-foreground/80">
        Estimativa ilustrativa: considera o corte de cerca de 40% das reuniões recorrentes pelo
        Protocolo R.A.D. e a queda das interrupções pela metade (≈ 8 min de foco perdidos em cada
        uma). Não é garantia de resultado.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Cronograma interativo                                               */
/* ------------------------------------------------------------------ */

function Cronograma() {
  const [ativa, setAtiva] = useState(0);
  const s = semanas[ativa];

  return (
    <div>
      <div role="tablist" aria-label="Semanas do Sprint" className="grid grid-cols-4 gap-2">
        {semanas.map((w, i) => {
          const on = i === ativa;
          return (
            <button
              key={w.n}
              role="tab"
              id={`sprint-tab-${w.n}`}
              aria-selected={on}
              aria-controls="sprint-semana"
              onClick={() => setAtiva(i)}
              className={`group relative overflow-hidden rounded-2xl border px-3 py-4 text-left transition-all ${
                on
                  ? "border-primary/60 bg-primary/10 shadow-[0_0_40px_-18px_var(--primary)]"
                  : "border-foreground/10 bg-foreground/[0.02] hover:border-primary/30"
              }`}
            >
              <span
                className={`absolute inset-x-0 top-0 h-0.5 transition-colors ${on ? "bg-primary" : "bg-transparent group-hover:bg-primary/40"}`}
              />
              <span className={`font-display block text-2xl font-bold md:text-3xl ${on ? "text-primary" : "text-foreground/40"}`}>
                {w.n}
              </span>
              <span className="mt-1 block text-[9px] tracking-[0.2em] text-muted-foreground uppercase md:text-[10px]">
                Semana
              </span>
            </button>
          );
        })}
      </div>

      <div
        id="sprint-semana"
        role="tabpanel"
        aria-labelledby={`sprint-tab-${s.n}`}
        key={s.n}
        className="sprint-fade glass-panel mt-4 rounded-3xl p-6 md:p-8"
      >
        <p className="text-[10px] tracking-[0.3em] text-primary uppercase">Semana {s.n}</p>
        <h4 className="font-display mt-2 text-2xl font-bold md:text-3xl">{s.titulo}</h4>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div>
            <p className="text-[10px] font-bold tracking-[0.2em] text-primary/80 uppercase">
              Foco da intervenção
            </p>
            <p className="mt-2 text-sm leading-relaxed text-foreground/85">{s.foco}</p>
          </div>
          <div>
            <p className="text-[10px] font-bold tracking-[0.2em] text-primary/80 uppercase">
              Ação do líder <span className="font-normal text-muted-foreground">(máx. 1h30)</span>
            </p>
            <p className="mt-2 text-sm leading-relaxed text-foreground/85">{s.acao}</p>
          </div>
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-primary/25 bg-primary/5 p-4">
          <span className="text-lg leading-none text-primary" aria-hidden="true">⚡</span>
          <div>
            <p className="text-[10px] font-bold tracking-[0.2em] text-primary uppercase">Quick win</p>
            <p className="mt-1 text-sm font-semibold text-foreground">{s.win}</p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 text-[11px] text-muted-foreground">
          <span className="rounded-full border border-foreground/10 px-3 py-1">{s.ativo}</span>
          <span className="rounded-full border border-violet-400/25 bg-violet-500/5 px-3 py-1 text-violet-200/90">
            IA · {s.agente}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Seção                                                               */
/* ------------------------------------------------------------------ */

const MSG_EXECUTIVE =
  "Olá, Geovane! Vim pelo site e quero saber mais sobre o Nervvus OS Sprint — formato Executive (individual).";
const MSG_CORPORATE =
  "Olá, Geovane! Vim pelo site e quero uma proposta do Nervvus OS Sprint — formato Corporate / In-Company para a minha empresa.";

export function SprintOS() {
  return (
    <div className="relative">
      {/* Cabeçalho */}
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-1.5 text-[10px] font-semibold tracking-[0.28em] text-primary uppercase">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
          Programa em destaque · Novo
        </span>
        <h2 className="font-display mt-6 text-4xl leading-[1.05] font-bold tracking-tight md:text-6xl">
          Nervvus <span className="text-primary">OS</span> Sprint
        </h2>
        <p className="font-display mt-3 text-base tracking-wide text-foreground/80 md:text-xl">
          Sprint de Descompressão e Autonomia em 30 dias
        </p>
        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground">
          Um sistema operacional de liderança, não um curso. Intervenção prática de 4 semanas para
          diretores, gerentes, executivos e empresários que precisam eliminar a sobrecarga
          operacional e transformar um time dependente em uma operação autônoma.
        </p>
      </div>

      {/* Números-chave */}
      <div className="mx-auto mt-12 grid max-w-5xl grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { v: "10–15h", d: "recuperadas por semana" },
          { v: "30 dias", d: "4 semanas com total assistência" },
          { v: "1h30", d: "máximo de ação do líder por semana" },
          { v: "Zero", d: "aulas teóricas: só ferramentas prontas" },
        ].map((k) => (
          <div key={k.v} className="glass-panel rounded-2xl p-5 text-center">
            <p className="font-display text-2xl font-bold text-primary md:text-3xl">{k.v}</p>
            <p className="mt-1.5 text-[11px] leading-snug text-muted-foreground">{k.d}</p>
          </div>
        ))}
      </div>

      {/* Calculadora + Regra dos 15 minutos */}
      <div className="mt-16 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <Calculadora />
        <div>
          <span className="text-[10px] tracking-[0.3em] text-primary uppercase">A Regra dos 15 Minutos</span>
          <h3 className="font-display mt-3 text-2xl font-bold md:text-3xl">
            Nada de dezenas de horas de vídeo.
          </h3>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground md:text-base">
            Cada semana entrega uma ferramenta pronta para aplicar no mesmo dia, dentro da sua rotina
            real. Você instala o sistema; o sistema devolve o seu tempo.
          </p>
          <ul className="mt-6 space-y-4">
            {[
              { t: "Ferramentas plug-and-play", d: "Prontas para execução imediata." },
              { t: "Matrizes de decisão", d: "Agilidade e clareza no dia a dia do time." },
              { t: "Scripts cirúrgicos", d: "Para copiar, colar e aplicar na gestão no mesmo dia." },
              { t: "3 agentes de IA no Método Nervvus", d: "Fazem o trabalho pesado de cada semana com você." },
            ].map((i) => (
              <li key={i.t} className="flex gap-3">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary shadow-[0_0_10px_var(--primary)]" />
                <p className="text-sm">
                  <b className="font-semibold text-foreground">{i.t}.</b>{" "}
                  <span className="text-muted-foreground">{i.d}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Cronograma */}
      <div className="mt-24">
        <div className="mb-8 max-w-2xl">
          <span className="text-[10px] tracking-[0.3em] text-primary uppercase">O cronograma</span>
          <h3 className="font-display mt-3 text-2xl font-bold md:text-3xl">
            As 4 semanas da jornada do líder
          </h3>
          <p className="mt-3 text-sm text-muted-foreground">Toque em cada semana para ver o que acontece.</p>
        </div>
        <Cronograma />
      </div>

      {/* O que está incluso */}
      <div className="mt-24 grid gap-10 lg:grid-cols-2">
        <div>
          <span className="text-[10px] tracking-[0.3em] text-primary uppercase">Incluso no programa</span>
          <h3 className="font-display mt-3 text-2xl font-bold md:text-3xl">4 Ativos Operacionais</h3>
          <div className="mt-6 space-y-3">
            {ativos.map((a) => (
              <article
                key={a.n}
                className="glass-panel group flex gap-4 rounded-2xl p-5 transition-all hover:border-primary/40"
              >
                <span className="font-display text-xl font-bold text-primary/70 group-hover:text-primary">
                  {a.n}
                </span>
                <div>
                  <h4 className="font-display text-sm font-bold md:text-base">
                    {a.t} <span className="font-sans text-xs font-medium text-primary/80">· {a.tag}</span>
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground md:text-sm">{a.d}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
        <div>
          <span className="text-[10px] tracking-[0.3em] text-violet-300 uppercase">Exclusivo</span>
          <h3 className="font-display mt-3 text-2xl font-bold md:text-3xl">
            3 Agentes de IA treinados no Método Nervvus
          </h3>
          <div className="relative mt-6 space-y-3">
            <span className="absolute top-6 bottom-6 left-[27px] w-px bg-gradient-to-b from-violet-400/50 via-violet-400/20 to-violet-400/50" />
            {agentes.map((a) => (
              <article
                key={a.n}
                className="glass-panel relative flex gap-4 rounded-2xl border-violet-400/15 p-5 transition-all hover:border-violet-400/40"
              >
                <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-violet-400/50 bg-[#141018] text-[10px] font-bold text-violet-200">
                  IA
                </span>
                <div>
                  <h4 className="font-display text-sm font-bold md:text-base">
                    <span className="text-violet-300">Agente {a.n}</span> · {a.t}
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground md:text-sm">{a.d}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Formatos */}
      <div className="mt-24">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <span className="text-[10px] tracking-[0.3em] text-primary uppercase">Jornadas sob medida</span>
          <h3 className="font-display mt-3 text-2xl font-bold md:text-3xl">Escolha o seu formato</h3>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <article className="relative flex flex-col overflow-hidden rounded-3xl border border-primary/50 bg-[#0f130f] p-8 shadow-[0_0_80px_-40px_var(--primary)]">
            <div className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-primary/15 blur-[80px]" />
            <span className="relative text-[10px] font-semibold tracking-[0.25em] text-primary uppercase">
              Descompressão individual
            </span>
            <h4 className="font-display relative mt-4 text-3xl font-bold">
              Nervvus OS <span className="text-primary">Executive</span>
            </h4>
            <p className="relative mt-4 flex-grow text-sm leading-relaxed text-muted-foreground">
              Blindar a agenda de 1 executivo ou gestor e organizar a relação dele com os seus
              liderados diretos.
            </p>
            <p className="relative mt-6 text-xs text-foreground/85">
              <b className="text-primary">Formato:</b> 1 executivo (acesso individual)
            </p>
            <a
              href={waHref(MSG_EXECUTIVE)}
              target="_blank"
              rel="noopener noreferrer"
              className="neon-glow bg-primary text-primary-foreground relative mt-8 rounded-full px-6 py-3.5 text-center text-sm font-semibold transition-transform hover:scale-[1.02]"
            >
              Quero o Sprint Executive →
            </a>
          </article>

          <article className="relative flex flex-col overflow-hidden rounded-3xl border border-violet-400/50 bg-[#110f16] p-8 shadow-[0_0_80px_-40px_rgb(139_92_246)]">
            <div className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-violet-500/15 blur-[80px]" />
            <span className="relative text-[10px] font-semibold tracking-[0.25em] text-violet-300 uppercase">
              Alinhamento sistêmico de área
            </span>
            <h4 className="font-display relative mt-4 text-3xl font-bold">
              Nervvus OS <span className="text-violet-300">Corporate</span>
            </h4>
            <p className="relative mt-4 flex-grow text-sm leading-relaxed text-muted-foreground">
              Instalar o mesmo protocolo de gestão entre o Diretor/C-Level e os seus
              Gerentes/Coordenadores ao mesmo tempo. Também disponível in-company.
            </p>
            <p className="relative mt-6 text-xs text-foreground/85">
              <b className="text-violet-300">Formato:</b> até 3 líderes da mesma empresa
              <span className="text-muted-foreground"> (ex.: 1 Diretor + 2 Gerentes)</span>
            </p>
            <a
              href={waHref(MSG_CORPORATE)}
              target="_blank"
              rel="noopener noreferrer"
              className="relative mt-8 rounded-full border border-violet-400/60 bg-violet-500/10 px-6 py-3.5 text-center text-sm font-semibold text-violet-100 transition-all hover:bg-violet-500/20"
            >
              Solicitar proposta Corporate →
            </a>
          </article>
        </div>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          Prefere conversar antes?{" "}
          <a href="#agenda" className="font-medium text-primary underline-offset-4 hover:underline">
            Agende uma Reunião de Alinhamento na agenda →
          </a>
        </p>
      </div>
    </div>
  );
}

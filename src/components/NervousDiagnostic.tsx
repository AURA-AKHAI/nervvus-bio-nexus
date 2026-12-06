import { useEffect, useMemo, useRef, useState } from "react";
import { BOOKING_URL } from "@/lib/booking";

const WHATSAPP_NUMBER = "5561998068497";

type Dim = "recuperacao" | "reatividade" | "clareza" | "energia";

const DIMENSOES: Record<Dim, { label: string; insight: string }> = {
  recuperacao: {
    label: "Recuperação",
    insight:
      "O seu sistema não está completando o ciclo de recuperação: o descanso não está virando energia disponível no dia seguinte.",
  },
  reatividade: {
    label: "Reatividade",
    insight:
      "Sob pressão, a resposta de alarme está assumindo decisões que deveriam ser do córtex pré-frontal — e o time sente isso.",
  },
  clareza: {
    label: "Clareza decisória",
    insight:
      "Sinais de fadiga decisória: energia mental sendo gasta em ruído antes de chegar às decisões que realmente importam.",
  },
  energia: {
    label: "Energia e corpo",
    insight:
      "Você está financiando a performance com tensão e estimulantes, não com regulação — um modelo que cobra juros altos.",
  },
};

const PERGUNTAS: { texto: string; dim: Dim }[] = [
  { texto: "Você acorda cansado, mesmo depois de dormir horas suficientes?", dim: "recuperacao" },
  { texto: "Pequenos problemas disparam irritação ou impaciência desproporcional?", dim: "reatividade" },
  { texto: "No fim do dia, decisões simples parecem pesadas ou você adia escolhas?", dim: "clareza" },
  { texto: "A sua mente fica “ligada” em vários assuntos e é difícil sustentar o foco em um só?", dim: "clareza" },
  { texto: "Você percebe tensão no corpo — mandíbula, ombros, respiração curta — durante reuniões?", dim: "energia" },
  { texto: "Você depende de café, açúcar ou adrenalina para sustentar o ritmo do dia?", dim: "energia" },
  { texto: "Mesmo nas folgas, tem dificuldade de desligar do trabalho?", dim: "recuperacao" },
  { texto: "O seu time parece “pisar em ovos” perto de você em momentos de pressão?", dim: "reatividade" },
];

const OPCOES = [
  { label: "Raramente", v: 0 },
  { label: "Às vezes", v: 1 },
  { label: "Com frequência", v: 2 },
  { label: "Quase sempre", v: 3 },
];

const ESTADOS = [
  {
    max: 25,
    nome: "Regulado",
    cor: "text-primary",
    texto:
      "O seu sistema nervoso está sustentando bem a pressão. O desafio agora é proteger este estado enquanto a operação escala.",
    trilha: "Trilha VECTIS",
    trilhaTexto: "Para consolidar presença e comunicação de alto impacto sem perder a regulação.",
  },
  {
    max: 50,
    nome: "Em alerta",
    cor: "text-primary",
    texto:
      "Você entrega resultado, mas paga com energia. Há sinais de ativação de alerta frequente, que tendem a se acumular em silêncio.",
    trilha: "Mentoria PRISMA",
    trilhaTexto: "O marco zero: mapear a sua carga e instalar protocolos antes que ela vire teto.",
  },
  {
    max: 75,
    nome: "Sobrecarga",
    cor: "text-amber-300",
    texto:
      "O seu organismo está operando acima da capacidade de recuperação. A clareza e a paciência já estão sendo consumidas pela pressão.",
    trilha: "Mentoria PRISMA",
    trilhaTexto: "Prioridade: reduzir a carga e recuperar clareza decisória nas próximas semanas.",
  },
  {
    max: 100,
    nome: "Zona de colapso",
    cor: "text-red-400",
    texto:
      "O seu sistema está em modo de sobrevivência. Este é o ponto em que decisões, relações e saúde começam a cobrar a conta.",
    trilha: "Mentoria PRISMA",
    trilhaTexto:
      "Intervenção imediata. Recomendamos também o acompanhamento de um profissional de saúde.",
  },
];

function estadoDe(score: number) {
  return ESTADOS.find((e) => score <= e.max) ?? ESTADOS[ESTADOS.length - 1];
}

/** Live "neural monitor": the trace gets faster and noisier as load rises. */
function NeuralMonitor({ load }: { load: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loadRef = useRef(load);
  const shownRef = useRef(load);

  useEffect(() => {
    loadRef.current = load;
  }, [load]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let color = "#00ff66";
    const probe = getComputedStyle(canvas).color;
    if (probe) color = probe;

    let raf = 0;
    let t = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      shownRef.current += (loadRef.current - shownRef.current) * 0.05;
      const l = shownRef.current / 100;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      // grid
      ctx.strokeStyle = "rgba(255,255,255,0.05)";
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 24) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      const hot = l > 0.5;
      ctx.strokeStyle = l > 0.75 ? "#f87171" : hot ? "#fcd34d" : color;
      ctx.shadowColor = ctx.strokeStyle as string;
      ctx.shadowBlur = 12;
      ctx.lineWidth = 2;
      ctx.beginPath();
      const freq = 0.018 + l * 0.05;
      const amp = h * (0.16 + l * 0.12);
      for (let x = 0; x <= w; x += 2) {
        const base = Math.sin(x * freq + t) * amp * (1 - l * 0.35);
        const jitter =
          (Math.sin(x * 0.37 + t * 5.3) * 0.6 + Math.sin(x * 0.91 - t * 7.1) * 0.4) *
          amp *
          l *
          0.9;
        // periodic spike, like an alarm response
        const phase = (x * 0.012 - t * 0.6) % (Math.PI * 2);
        const spike = l > 0.3 && Math.abs(Math.sin(phase)) > 0.985 ? -amp * l * 1.6 : 0;
        const y = h / 2 + base + jitter + spike;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      t += reduce ? 0 : 0.03 + l * 0.05;
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="h-40 w-full text-primary" aria-hidden="true" />;
}

export function NervousDiagnostic() {
  const [respostas, setRespostas] = useState<(number | null)[]>(() =>
    PERGUNTAS.map(() => null),
  );
  const [atual, setAtual] = useState(0);
  const [nome, setNome] = useState("");
  const terminou = respostas.every((r) => r !== null);

  const respondidas = respostas.filter((r) => r !== null).length;
  const score = useMemo(() => {
    const soma = respostas.reduce<number>((a, r) => a + (r ?? 0), 0);
    return Math.round((soma / (PERGUNTAS.length * 3)) * 100);
  }, [respostas]);

  // Partial load shown live while answering (based on answered questions only).
  const cargaAoVivo = useMemo(() => {
    if (respondidas === 0) return 8;
    const soma = respostas.reduce<number>((a, r) => a + (r ?? 0), 0);
    return Math.round((soma / (respondidas * 3)) * 100);
  }, [respostas, respondidas]);

  const dims = useMemo(() => {
    return (Object.keys(DIMENSOES) as Dim[]).map((d) => {
      const idx = PERGUNTAS.map((p, i) => (p.dim === d ? i : -1)).filter((i) => i >= 0);
      const resp = idx.map((i) => respostas[i]).filter((r): r is number => r !== null);
      const pct = resp.length ? Math.round((resp.reduce((a, b) => a + b, 0) / (resp.length * 3)) * 100) : 0;
      return { d, label: DIMENSOES[d].label, pct, respondida: resp.length > 0 };
    });
  }, [respostas]);

  const estado = estadoDe(terminou ? score : cargaAoVivo);

  function responder(v: number) {
    setRespostas((prev) => {
      const next = [...prev];
      next[atual] = v;
      return next;
    });
    if (atual < PERGUNTAS.length - 1) setTimeout(() => setAtual((a) => a + 1), 260);
  }

  function refazer() {
    setRespostas(PERGUNTAS.map(() => null));
    setAtual(0);
  }

  const criticas = dims.filter((x) => x.pct >= 50).sort((a, b) => b.pct - a.pct);

  const waHref = useMemo(() => {
    const linhas = [
      `Olá, Geovane! Fiz o Diagnóstico de Carga Nervosa no site da NERVVUS.`,
      nome.trim() && `• Nome: ${nome.trim()}`,
      `• Resultado: ${estadoDe(score).nome} (${score}% de carga)`,
      ...dims.map((x) => `• ${x.label}: ${x.pct}%`),
      `Quero entender o próximo passo (${estadoDe(score).trilha}).`,
    ].filter(Boolean);
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(linhas.join("\n"))}`;
  }, [nome, score, dims]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
      {/* Painel de perguntas / resultado */}
      <div className="glass-panel relative overflow-hidden rounded-3xl p-7 md:p-10">
        <div className="absolute inset-x-0 top-0 h-1 bg-border/40">
          <div
            className="h-full bg-primary shadow-[0_0_16px_var(--primary)] transition-all duration-500"
            style={{ width: `${(respondidas / PERGUNTAS.length) * 100}%` }}
          />
        </div>

        {!terminou ? (
          <div key={atual} className="animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="flex items-center justify-between text-[10px] tracking-[0.25em] text-muted-foreground uppercase">
              <span>
                Pergunta {String(atual + 1).padStart(2, "0")} / {String(PERGUNTAS.length).padStart(2, "0")}
              </span>
              <span className="text-primary/70">{DIMENSOES[PERGUNTAS[atual].dim].label}</span>
            </div>
            {/* Medidor compacto ao vivo (mobile): o monitor completo fica abaixo */}
            <div className="mt-5 flex items-center gap-3 lg:hidden" aria-live="polite">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-border/50">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    cargaAoVivo > 75 ? "bg-red-400" : cargaAoVivo > 50 ? "bg-amber-300" : "bg-primary"
                  }`}
                  style={{ width: `${respondidas ? Math.max(cargaAoVivo, 4) : 0}%` }}
                />
              </div>
              <span className="shrink-0 text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
                {respondidas ? `Carga ${cargaAoVivo}% · ${estado.nome}` : "Carga ao vivo"}
              </span>
            </div>
            <h3 className="font-display mt-6 min-h-[5.5rem] text-xl leading-snug font-semibold md:text-2xl">
              {PERGUNTAS[atual].texto}
            </h3>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {OPCOES.map((o) => {
                const sel = respostas[atual] === o.v;
                return (
                  <button
                    key={o.v}
                    type="button"
                    onClick={() => responder(o.v)}
                    className={`group flex items-center justify-between rounded-2xl border px-5 py-4 text-left text-sm font-medium transition-all ${
                      sel
                        ? "border-primary bg-primary/15 text-foreground shadow-[0_0_24px_-8px_var(--primary)]"
                        : "border-border/70 bg-secondary/30 text-foreground/90 hover:border-primary/50 hover:bg-primary/5"
                    }`}
                  >
                    {o.label}
                    <span className="flex gap-1" aria-hidden="true">
                      {[0, 1, 2].map((i) => (
                        <span
                          key={i}
                          className={`h-3 w-1 rounded-full ${i < o.v ? "bg-primary" : "bg-border"}`}
                        />
                      ))}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-8 flex items-center justify-between text-xs text-muted-foreground">
              <button
                type="button"
                onClick={() => setAtual((a) => Math.max(0, a - 1))}
                disabled={atual === 0}
                className="transition-colors hover:text-primary disabled:opacity-30"
              >
                ← Voltar
              </button>
              <span>Autoavaliação · 90 segundos</span>
            </div>
          </div>
        ) : (
          <div className="animate-in fade-in zoom-in-95 duration-500">
            <p className="text-[10px] tracking-[0.25em] text-muted-foreground uppercase">
              O seu resultado
            </p>
            <div className="mt-4 flex items-end gap-4">
              <span className={`font-display text-6xl font-bold ${estado.cor}`}>{score}%</span>
              <span className="pb-2 text-sm text-muted-foreground">de carga nervosa</span>
            </div>
            <h3 className={`font-display mt-2 text-2xl font-bold ${estado.cor}`}>{estado.nome}</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{estado.texto}</p>

            {criticas.length > 0 && (
              <div className="mt-6 space-y-3">
                <p className="text-[10px] tracking-[0.22em] text-primary/70 uppercase">Pontos críticos</p>
                {criticas.slice(0, 2).map((c) => (
                  <div key={c.d} className="rounded-xl border border-border/60 bg-secondary/30 p-4">
                    <p className="text-xs font-semibold text-foreground">
                      {c.label} · {c.pct}%
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {DIMENSOES[c.d].insight}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 rounded-2xl border border-primary/30 bg-primary/5 p-5">
              <p className="text-[10px] tracking-[0.22em] text-primary uppercase">Caminho indicado</p>
              <p className="font-display mt-2 text-lg font-semibold">{estado.trilha}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{estado.trilhaTexto}</p>
            </div>

            <label htmlFor="diag-nome" className="mt-6 block text-[10px] tracking-[0.22em] text-muted-foreground uppercase">
              Seu nome (opcional)
            </label>
            <input
              id="diag-nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Como devemos chamá-lo"
              className="mt-2 w-full rounded-xl border border-border/70 bg-secondary/40 px-4 py-3 text-sm outline-none focus:border-primary/60"
            />
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="neon-glow bg-primary text-primary-foreground flex-1 rounded-full px-6 py-3.5 text-center text-sm font-semibold transition-transform hover:scale-[1.02]"
              >
                Enviar meu resultado ao Geovane →
              </a>
              <button
                type="button"
                onClick={refazer}
                className="glass-panel rounded-full px-6 py-3.5 text-sm font-medium transition-colors hover:border-primary/50"
              >
                Refazer
              </button>
            </div>
            <a
              href={BOOKING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 block text-center text-xs font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
            >
              Ou agende direto a sua Sessão de Mapeamento na agenda →
            </a>
          </div>
        )}
      </div>

      {/* Monitor ao vivo */}
      <div className="glass-panel flex flex-col rounded-3xl p-7 md:p-8">
        <div className="flex items-center justify-between">
          <span className="text-[10px] tracking-[0.25em] text-muted-foreground uppercase">
            Monitor neural · ao vivo
          </span>
          <span className="flex items-center gap-2 text-[10px] tracking-[0.2em] text-primary uppercase">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
            {respondidas === 0 ? "Aguardando" : estado.nome}
          </span>
        </div>
        <div className="mt-4 overflow-hidden rounded-2xl border border-border/50 bg-black/40">
          <NeuralMonitor load={terminou ? score : respondidas === 0 ? 8 : cargaAoVivo} />
        </div>
        <div className="mt-6 space-y-4">
          {dims.map((x) => (
            <div key={x.d}>
              <div className="flex justify-between text-xs">
                <span className="text-foreground/90">{x.label}</span>
                <span className="text-muted-foreground">{x.respondida ? `${x.pct}%` : "—"}</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-border/50">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    x.pct > 75 ? "bg-red-400" : x.pct > 50 ? "bg-amber-300" : "bg-primary"
                  }`}
                  style={{ width: `${x.respondida ? Math.max(x.pct, 4) : 0}%` }}
                />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-auto pt-6 text-[11px] leading-relaxed text-muted-foreground/80">
          Autoavaliação educativa baseada em sinais comuns de sobrecarga do sistema nervoso. Não
          substitui avaliação médica ou psicológica.
        </p>
      </div>
    </div>
  );
}

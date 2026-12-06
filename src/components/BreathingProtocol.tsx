import { useEffect, useRef, useState } from "react";

/** One-minute coherent breathing: 6 cycles of 5s in / 5s out (~6 breaths/min). */
const CICLOS = 6;
const INSPIRA = 5;
const EXPIRA = 5;
const TOTAL = CICLOS * (INSPIRA + EXPIRA);

type Fase = "parado" | "inspire" | "expire" | "fim";

export function BreathingProtocol() {
  const [fase, setFase] = useState<Fase>("parado");
  const [decorrido, setDecorrido] = useState(0);
  const inicio = useRef(0);
  const raf = useRef(0);
  const orbRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  function iniciar() {
    cancelAnimationFrame(raf.current);
    inicio.current = performance.now();
    setDecorrido(0);
    setFase("inspire");
    // On stacked (mobile) layouts the orb sits above the button: bring it into view.
    if (window.innerWidth < 1024) {
      orbRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    const tick = () => {
      const s = (performance.now() - inicio.current) / 1000;
      if (s >= TOTAL) {
        setDecorrido(TOTAL);
        setFase("fim");
        return;
      }
      setDecorrido(s);
      const noCiclo = s % (INSPIRA + EXPIRA);
      setFase(noCiclo < INSPIRA ? "inspire" : "expire");
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }

  function parar() {
    cancelAnimationFrame(raf.current);
    setFase("parado");
    setDecorrido(0);
  }

  const rodando = fase === "inspire" || fase === "expire";
  const noCiclo = decorrido % (INSPIRA + EXPIRA);
  // Orb scale follows the breath smoothly (ease in/out).
  const p =
    fase === "inspire"
      ? noCiclo / INSPIRA
      : fase === "expire"
        ? 1 - (noCiclo - INSPIRA) / EXPIRA
        : fase === "fim"
          ? 0.5
          : 0.15;
  const ease = 0.5 - Math.cos(Math.PI * Math.min(Math.max(p, 0), 1)) / 2;
  const escala = 0.55 + ease * 0.45;
  const restante = Math.ceil(
    fase === "inspire" ? INSPIRA - noCiclo : fase === "expire" ? INSPIRA + EXPIRA - noCiclo : 0,
  );
  const ciclo = Math.min(CICLOS, Math.floor(decorrido / (INSPIRA + EXPIRA)) + 1);
  const progresso = decorrido / TOTAL;
  const R = 150;
  const C = 2 * Math.PI * R;

  return (
    <div className="grid items-center gap-12 lg:grid-cols-2">
      <div ref={orbRef} className="relative mx-auto aspect-square w-full max-w-[380px] scroll-mt-28">
        <svg viewBox="0 0 340 340" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
          <circle cx="170" cy="170" r={R} fill="none" stroke="currentColor" strokeWidth="1" className="text-border" />
          <circle
            cx="170"
            cy="170"
            r={R}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - progresso)}
            className="text-primary drop-shadow-[0_0_8px_var(--primary)]"
          />
        </svg>
        <div className="absolute inset-[14%] flex items-center justify-center">
          <div
            className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_40%,color-mix(in_oklab,var(--primary)_55%,transparent),color-mix(in_oklab,var(--primary)_8%,transparent)_62%,transparent_72%)] blur-[2px]"
            style={{ transform: `scale(${escala})`, transition: rodando ? "none" : "transform 1s ease" }}
          />
          <div
            className="absolute inset-[18%] rounded-full border border-primary/30"
            style={{ transform: `scale(${escala})`, transition: rodando ? "none" : "transform 1s ease" }}
          />
          <div className="relative text-center">
            {fase === "parado" && (
              <span className="text-[11px] tracking-[0.3em] text-muted-foreground uppercase">1 minuto</span>
            )}
            {rodando && (
              <>
                <span className="font-display block text-2xl font-bold text-foreground">
                  {fase === "inspire" ? "Inspire" : "Expire"}
                </span>
                <span className="mt-1 block text-4xl font-light text-primary tabular-nums">{restante}</span>
                <span className="mt-2 block text-[10px] tracking-[0.25em] text-muted-foreground uppercase">
                  Ciclo {ciclo} de {CICLOS}
                </span>
              </>
            )}
            {fase === "fim" && (
              <span className="font-display block text-xl font-bold text-primary">Concluído</span>
            )}
          </div>
        </div>
      </div>

      <div>
        <span className="text-[10px] tracking-[0.3em] text-primary uppercase">Experimente agora</span>
        <h2 className="font-display mt-4 text-3xl font-bold tracking-tight md:text-4xl">
          Protocolo de 1 Minuto: Coerência Respiratória
        </h2>
        {fase !== "fim" ? (
          <>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground">
              Respirar perto de 6 ciclos por minuto é uma das formas mais estudadas de estimular a
              resposta parassimpática, a mesma que devolve clareza depois de uma reunião difícil.
              Siga a esfera: 5 segundos para inspirar, 5 para expirar.
            </p>
            <ul className="mt-6 space-y-2 text-sm text-foreground/85">
              {["Sente-se com a coluna ereta e os ombros soltos.", "Inspire pelo nariz, expandindo o abdômen.", "Expire devagar, sem forçar o ar."].map((t) => (
                <li key={t} className="flex items-start gap-3">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-primary" />
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              {!rodando ? (
                <button
                  type="button"
                  onClick={iniciar}
                  className="neon-glow bg-primary text-primary-foreground rounded-full px-8 py-4 text-sm font-semibold transition-transform hover:scale-[1.03]"
                >
                  Iniciar protocolo →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={parar}
                  className="glass-panel rounded-full px-8 py-4 text-sm font-medium transition-colors hover:border-primary/50"
                >
                  Parar
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="animate-in fade-in duration-500">
            <p className="mt-5 text-base leading-relaxed text-muted-foreground">
              Você acabou de fazer, em 60 segundos, uma das micro-intervenções do Método NERVVUS.
              Agora imagine usar o protocolo certo no momento certo: antes de uma negociação, depois
              de um conflito, no meio de uma crise.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#aplicacao"
                className="neon-glow bg-primary text-primary-foreground rounded-full px-8 py-4 text-sm font-semibold transition-transform hover:scale-[1.03]"
              >
                Quero os protocolos completos →
              </a>
              <button
                type="button"
                onClick={iniciar}
                className="glass-panel rounded-full px-8 py-4 text-sm font-medium transition-colors hover:border-primary/50"
              >
                Repetir
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

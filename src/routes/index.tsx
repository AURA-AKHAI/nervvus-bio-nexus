import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import heroAvifSrcset from "@/assets/hero-neural.jpg?w=768;1280;1920&format=avif&as=srcset";
import heroWebpSrcset from "@/assets/hero-neural.jpg?w=768;1280;1920&format=webp&as=srcset";
import heroJpgSrcset from "@/assets/hero-neural.jpg?w=768;1280;1920&format=jpeg&as=srcset";
import heroFallback from "@/assets/hero-neural.jpg?w=1280&format=jpeg";
import { heroLqip } from "@/lib/hero-lqip";
import founderWebpSrcset from "@/assets/founder-geovane.jpg?w=480;800;1200&format=webp&as=srcset";
import founderFallback from "@/assets/founder-geovane.jpg?w=800&format=jpeg";
import type { MentoriaType } from "@/components/LeadModal";
import { WHATSAPP_NUMBER } from "@/lib/contact";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

// Code-split: the qualification modal and lead form (with all the scheduling
// logic) stay out of the initial bundle and load on demand.
const LeadModal = lazy(() =>
  import("@/components/LeadModal").then((m) => ({ default: m.LeadModal })),
);
const LeadForm = lazy(() =>
  import("@/components/LeadForm").then((m) => ({ default: m.LeadForm })),
);

const NervousDiagnostic = lazy(() =>
  import("@/components/NervousDiagnostic").then((m) => ({ default: m.NervousDiagnostic })),
);
const BreathingProtocol = lazy(() =>
  import("@/components/BreathingProtocol").then((m) => ({ default: m.BreathingProtocol })),
);
const BookingCalendar = lazy(() =>
  import("@/components/BookingCalendar").then((m) => ({ default: m.BookingCalendar })),
);
const SprintOS = lazy(() =>
  import("@/components/SprintOS").then((m) => ({ default: m.SprintOS })),
);

/** Warms the modal/form chunk on hover intent so opening feels instant. */
const prefetchLeadModal = () => {
  void import("@/components/LeadModal");
};


import { Skeleton } from "@/components/ui/skeleton";

const DeferredSection = ({ 
  children, 
  fallback,
  className,
  id
}: { 
  children: React.ReactNode; 
  fallback: React.ReactNode;
  className?: string;
  id?: string;
}) => {
  const [shouldRender, setShouldRender] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldRender(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px" }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={className} id={id}>
      {shouldRender ? children : fallback}
    </div>
  );
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NERVVUS | Neuro-Regulação e Alta Performance Executiva" },
      {
        name: "description",
        content:
          "Reprograme o seu sistema nervoso e escale a sua liderança sem colapso. Mentoria executiva NERVVUS em neuro-regulação, biohacking e arquitetura de decisão.",
      },
      {
        property: "og:title",
        content: "NERVVUS | Neuro-Regulação e Alta Performance Executiva",
      },
      {
        property: "og:description",
        content:
          "Reprograme o seu sistema nervoso e escale a sua liderança sem colapso. Mentoria executiva NERVVUS em neuro-regulação, biohacking e arquitetura de decisão.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/d2158f5e-680f-4b73-a889-b3ce85c91b65/id-preview-bb8f9248--36ba8805-fe99-46f3-9afe-fe885bf5a4f8.lovable.app-1785816348176.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/d2158f5e-680f-4b73-a889-b3ce85c91b65/id-preview-bb8f9248--36ba8805-fe99-46f3-9afe-fe885bf5a4f8.lovable.app-1785816348176.png" },
    ],
    links: [
      // LCP hero image: start the download during HTML parsing.
      {
        rel: "preload",
        as: "image",
        type: "image/avif",
        imageSrcSet: heroAvifSrcset,
        imageSizes: "100vw",
        fetchPriority: "high",
      },
      // Note: We skip preloading the founder image because it's below the fold.
    ],
  }),
  component: Index,
});

const navLinks: { label: string; href: string; destaque?: boolean }[] = [
  { label: "Sprint OS", href: "#sprint", destaque: true },
  { label: "NR-1 para empresas", href: "/nr-1" },
  { label: "Diagnóstico", href: "#diagnostico" },
  { label: "Metodologia", href: "#metodo" },
  { label: "Soluções (Prisma)", href: "#prisma" },
  { label: "O Fundador", href: "#fundador" },
  { label: "Agenda", href: "#agenda" },
];

const waMsgs = {
  geral:
    "Olá, Geovane! Vim pelo site da NERVVUS e quero entender como a metodologia pode me ajudar.",
  PRISMA: "Olá, Geovane! Vim pelo site e tenho interesse na Mentoria PRISMA.",
  VECTIS: "Olá, Geovane! Vim pelo site e tenho interesse na Trilha VECTIS.",
  HELIX:
    "Olá, Geovane! Vim pelo site e quero uma proposta da Mentoria HÉLIX para a minha empresa.",
  fundador:
    "Olá, Geovane! Vim pelo site e gostaria de agendar uma Sessão de Mapeamento com você.",
} as const;

const waLink = (key: keyof typeof waMsgs) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waMsgs[key])}`;

function WhatsAppIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

/** "ou fale direto no WhatsApp" link shown under each mentoria CTA. */
function WaInline({ msg }: { msg: keyof typeof waMsgs }) {
  return (
    <a
      href={waLink(msg)}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-4 inline-flex items-center justify-center gap-2 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
    >
      <WhatsAppIcon className="h-3.5 w-3.5" />
      ou fale direto no WhatsApp →
    </a>
  );
}

const problemas = [
  {
    titulo: "Frequência Cardíaca x Tom Vagal",
    texto:
      "O esgotamento silencioso da tomada de decisão sob estresse contínuo.",
    indice: "01",
  },
  {
    titulo: "Visão de Túnel x Visão Panorâmica",
    texto:
      "Como o estado de alerta constante reduz a sua capacidade estratégica.",
    indice: "02",
  },
  {
    titulo: "O Teto de Vidro Biológico",
    texto:
      "Você não pode escalar sua empresa além da capacidade do seu próprio sistema nervoso.",
    indice: "03",
  },
];

const pilares = [
  {
    n: "Pilar 01",
    titulo: "Neuro-Regulação Aplicada",
    texto:
      "Protocolos de regulação autonômica para sustentar clareza e compostura em ambientes de pressão extrema.",
  },
  {
    n: "Pilar 02",
    titulo: "Energy Design &\nBio-Mapeamento",
    texto:
      "Leitura de marcadores biológicos e desenho de ciclos de energia alinhados à assinatura pessoal e à agenda executiva do mentorado.",
  },
  {
    n: "Pilar 03",
    titulo: "Governança Pessoal & Escalabilidade",
    texto:
      "Estruturas de decisão, delegação e ritmo que permitem crescer sem comprometer o organismo.",
  },
];

const faqItems = [
  {
    question: "Qual a diferença entre o Nervvus OS Sprint e as mentorias?",
    answer:
      "O Nervvus OS Sprint é uma intervenção prática de 30 dias focada na operação: agenda, delegação, acompanhamento do time e conversas difíceis, com 4 ativos prontos e 3 agentes de IA. O objetivo é devolver de 10 a 15 horas por semana ao líder. As mentorias PRISMA, VECTIS e HÉLIX são jornadas mais profundas de regulação biológica e desenvolvimento de liderança. Muitos líderes começam pelo Sprint para liberar tempo e seguem para a mentoria.",
  },
  {
    question: "Não tenho tempo na minha agenda. Como encaixar os protocolos?",
    answer:
      "O Método NERVVUS não exige horas de estudos teóricos. Nossos protocolos de neuro-regulação são desenhados para micro-intervenções diárias de 7 a 12 minutos, integradas diretamente aos seus picos de estresse e tomadas de decisão ao longo do dia.",
  },
  {
    question: "Já fiz terapia, coaching e mentorias tradicionais. Qual é o diferencial?",
    answer:
      "A maioria das abordagens trabalha 'top-down' (da mente para o corpo), tentando mudar pensamentos enquanto seu corpo continua em estado de alerta. A NERVVUS atua 'bottom-up' (da biologia para a cognição). Enquanto seu sistema nervoso estiver sequestrado pelo estresse, nenhuma técnica intelectual trará clareza sustentável.",
  },
  {
    question: "Como é feito o acompanhamento na Mentoria PRISMA?",
    answer:
      "Trata-se de um acompanhamento individualizado e cirúrgico, com mapeamento biológico, análise de carga estressora (alostática) e sessões estratégicas focadas nos seus gargalos de liderança e tomada de decisão.",
  },
];

const estatisticas = [
  {
    valor: "-68%",
    descricao: "Redução nos picos de reatividade emocional sob pressão crítica.",
  },
  {
    valor: "+42%",
    descricao: "Aumento na Variabilidade da Frequência Cardíaca (VRC / Resiliência).",
  },
  {
    valor: "12 min",
    descricao: "Tempo médio diário necessário para aplicar os protocolos de regulação.",
  },
  {
    valor: "100%",
    descricao: "Foco em decisões de alto impacto com presença e clareza noética.",
  },
];

function Synapse() {
  return (
    <svg
      viewBox="0 0 400 60"
      className="h-12 w-full text-primary/60"
      aria-hidden="true"
    >
      <path
        d="M0 40 H90 l12 -22 l14 34 l12 -26 l10 14 H240 l14 -18 l12 24 l10 -12 H400"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      />
      <circle cx="128" cy="26" r="2.5" fill="currentColor" />
      <circle cx="266" cy="32" r="2.5" fill="currentColor" />
    </svg>
  );
}

/**
 * Hero backdrop with progressive loading: a 90-byte inline placeholder paints
 * immediately, then cross-fades to the responsive AVIF/WebP/JPEG image.
 */
function HeroBackground() {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    // Covers the case where the image finishes loading before hydration.
    if (imgRef.current?.complete) setLoaded(true);
  }, []);

  return (
    <>
      <div
        aria-hidden="true"
        className={`absolute inset-0 scale-110 bg-cover bg-center blur-2xl transition-opacity duration-1000 ${
          loaded ? "opacity-0" : "opacity-40"
        }`}
        style={{ backgroundImage: `url(${heroLqip})` }}
      />
      <picture>
        <source type="image/avif" srcSet={heroAvifSrcset} sizes="100vw" />
        <source type="image/webp" srcSet={heroWebpSrcset} sizes="100vw" />
        <img
          ref={imgRef}
          src={heroFallback}
          srcSet={heroJpgSrcset}
          sizes="100vw"
          alt="Rede de sinapses bioluminescentes"
          width={1920}
          height={1280}
          fetchPriority="high"
          decoding="async"
          onLoad={() => setLoaded(true)}
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
            loaded ? "opacity-40" : "opacity-0"
          }`}
        />
      </picture>
    </>
  );
}

function FormSkeleton() {
  return (
    <div className="mx-auto mt-10 flex max-w-xl flex-col gap-4" aria-hidden="true">
      <Skeleton className="h-12 rounded-xl" />
      <Skeleton className="h-12 rounded-xl" />
      <Skeleton className="h-12 rounded-xl" />
      <Skeleton className="mx-auto h-12 w-56 rounded-full" />
    </div>
  );
}

function SectionSkeleton({ cards = 3 }: { cards?: number }) {
  return (
    <div className="mx-auto max-w-6xl py-10">
      <Skeleton className="h-10 w-64 mb-14" />
      <div className="grid gap-6 md:grid-cols-3">
        {Array.from({ length: cards }).map((_, i) => (
          <div key={i} className="glass-panel rounded-2xl p-8 space-y-4">
            <Skeleton className="h-3 w-12" />
            <Skeleton className="h-6 w-3/4" />
            <div className="space-y-2">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-5/6" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatSkeleton() {
  return (
    <div className="mx-auto max-w-6xl py-10">
      <Skeleton className="h-10 w-80 mx-auto mb-16" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="glass-panel rounded-2xl p-8 space-y-4">
            <Skeleton className="h-12 w-20" />
            <Skeleton className="h-4 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

function FaqSkeleton() {
  return (
    <div className="mx-auto max-w-3xl py-10 space-y-4">
      <Skeleton className="h-10 w-64 mx-auto mb-12" />
      {Array.from({ length: 3 }).map((_, i) => (
        <Skeleton key={i} className="h-20 w-full rounded-2xl" />
      ))}
    </div>
  );
}

function FounderSkeleton() {
  return (
    <div className="mx-auto max-w-6xl py-10">
      <div className="grid gap-16 lg:grid-cols-2">
        <Skeleton className="aspect-[4/5] w-full rounded-2xl" />
        <div className="space-y-6">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-16 w-3/4" />
          <div className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Defers the lead form (and its scheduling chunk) until the application
 * section approaches the viewport, keeping the initial bundle lean.
 */
function DeferredLeadForm() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setShouldLoad(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef}>
      {shouldLoad ? (
        <Suspense fallback={<FormSkeleton />}>
          <LeadForm />
        </Suspense>
      ) : (
        <FormSkeleton />
      )}
    </div>
  );
}


function Index() {
  const [modalType, setModalType] = useState<MentoriaType | null>(null);

  return (
    <div className="min-h-screen bg-background font-sans text-foreground antialiased">
      {modalType && (
        <Suspense fallback={null}>
          <LeadModal
            isOpen
            onClose={() => setModalType(null)}
            type={modalType}
          />
        </Suspense>
      )}

      <header className="fixed inset-x-0 top-4 z-50 px-4">
        <nav className="glass-panel mx-auto flex max-w-5xl items-center justify-between rounded-full px-5 py-3">
          <a
            href="#top"
            className="font-display text-sm font-bold tracking-[0.35em] text-foreground"
          >
            NERVVUS
          </a>
          <div className="hidden items-center gap-6 lg:gap-8 md:flex">
            {navLinks.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className={
                  l.destaque
                    ? "inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold tracking-wide text-primary transition-all hover:bg-primary/20"
                    : "text-xs tracking-wide text-muted-foreground transition-colors hover:text-primary"
                }
              >
                {l.destaque && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />}
                {l.label}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <a
              href={waLink("geral")}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Falar no WhatsApp"
              className="hidden h-9 w-9 items-center justify-center rounded-full border border-primary/30 text-primary transition-all hover:bg-primary/10 hover:shadow-[0_0_24px_-4px_var(--primary)] sm:inline-flex"
            >
              <WhatsAppIcon />
            </a>
            <a
              href="#aplicacao"
              className="rounded-full border border-primary/40 px-4 py-2 text-[11px] font-medium tracking-wider text-primary transition-all hover:bg-primary/10 hover:shadow-[0_0_24px_-4px_var(--primary)]"
            >
              Solicitar Aplicação
            </a>
          </div>
        </nav>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="relative flex min-h-screen items-center overflow-hidden px-6 pt-32 pb-24">
          <HeroBackground />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,transparent_10%,var(--background)_78%)]" />
          <div className="relative mx-auto max-w-4xl text-center">
            <a
              href="#sprint"
              className="hero-enter group mb-5 inline-flex max-w-full items-center gap-2 rounded-full border border-primary/50 bg-black/50 py-1 pr-4 pl-1 text-xs text-foreground/90 backdrop-blur transition-all hover:border-primary hover:shadow-[0_0_30px_-8px_var(--primary)]"
            >
              <span className="bg-primary text-primary-foreground shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase">
                Novo
              </span>
              <span className="truncate">
                <b className="font-semibold text-primary">Nervvus OS Sprint</b>
                <span className="hidden sm:inline"> · 10 a 15h livres por semana em 30 dias</span>
              </span>
              <span className="text-primary transition-transform group-hover:translate-x-0.5">→</span>
            </a>
            <br />
            <span className="hero-enter inline-block rounded-full border border-primary/25 bg-primary/5 px-4 py-1.5 text-[10px] tracking-[0.28em] text-primary uppercase">
              Tecnologia Biológica & Alta Performance Corporativa
            </span>
            <h1
              className="hero-enter font-display mt-8 text-4xl leading-[1.08] font-bold tracking-tight md:text-6xl whitespace-pre-line"
              style={{ animationDelay: "120ms" }}
            >
              Reprograme o Seu Sistema Nervoso.{" "}
              <span className="text-primary">{"\n"}Escale a Sua Liderança</span> sem
              Colapso.
            </h1>
            <p
              className="hero-enter mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg"
              style={{ animationDelay: "240ms" }}
            >
              A convergência entre neuro-regulação aplicada, biohacking
              executivo e arquitetura de negócios para líderes de alta cúpula.
            </p>
            <div
              className="hero-enter mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
              style={{ animationDelay: "360ms" }}
            >
              <a
                href="#agenda"
                className="neon-glow bg-primary text-primary-foreground w-full rounded-full px-8 py-4 text-sm font-semibold transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:w-auto"
              >
                Agendar Sessão de Mapeamento →
              </a>
              <a
                href={waLink("geral")}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-panel inline-flex w-full items-center justify-center gap-2 rounded-full px-8 py-4 text-sm font-medium transition-all hover:border-primary/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:w-auto"
              >
                <WhatsAppIcon />
                Falar no WhatsApp
              </a>
            </div>
            <p
              className="hero-enter mt-6 flex flex-col items-center justify-center gap-x-3 gap-y-1.5 text-[11px] tracking-[0.18em] text-muted-foreground uppercase sm:flex-row"
              style={{ animationDelay: "480ms" }}
            >
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
                Vagas limitadas por ciclo
              </span>
              <span className="hidden text-primary/40 sm:inline">·</span>
              <span>Resposta em até 24h</span>
              <span className="hidden text-primary/40 sm:inline">·</span>
              <a href="#diagnostico" className="text-primary/90 underline-offset-4 transition-colors hover:text-primary hover:underline">
                Faça o diagnóstico gratuito ↓
              </a>
            </p>
          </div>
        </section>

        {/* Problema */}
        <DeferredSection 
          className="px-6 py-28 content-defer"
          fallback={<SectionSkeleton />}
        >
          <div className="mx-auto max-w-6xl">
            <h2 className="reveal font-display max-w-2xl text-3xl font-bold tracking-tight md:text-4xl">
              O Custo Invisível do Sucesso sem Regulação
            </h2>
            <div className="mt-14 grid gap-6 md:grid-cols-3">
              {problemas.map((p) => (
                <article
                  key={p.indice}
                  className="reveal glass-panel group rounded-2xl p-8 transition-all hover:border-primary/40 hover:shadow-[0_20px_60px_-30px_var(--primary)]"
                >
                  <span className="font-display text-primary/50 text-xs tracking-[0.3em]">
                    {p.indice}
                  </span>
                  <h3 className="font-display mt-5 text-lg font-semibold">
                    {p.titulo}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {p.texto}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </DeferredSection>

        {/* Programa em destaque: Nervvus OS Sprint */}
        <DeferredSection
          id="sprint"
          className="relative scroll-mt-24 overflow-hidden border-y border-primary/15 bg-[#080a08] px-6 py-28"
          fallback={<SectionSkeleton />}
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.035]"
            style={{
              backgroundImage:
                "linear-gradient(#00FF66 1px, transparent 1px), linear-gradient(90deg, #00FF66 1px, transparent 1px)",
              backgroundSize: "44px 44px",
            }}
          />
          <div className="pointer-events-none absolute top-0 left-1/2 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-primary/10 blur-[140px]" />
          <div className="pointer-events-none absolute right-0 bottom-0 h-[380px] w-[380px] rounded-full bg-violet-600/10 blur-[130px]" />
          <div className="relative mx-auto max-w-6xl">
            <Suspense fallback={<SectionSkeleton />}>
              <SprintOS />
            </Suspense>
          </div>
        </DeferredSection>

        {/* Diagnóstico interativo */}
        <DeferredSection
          id="diagnostico"
          className="relative px-6 py-28"
          fallback={<SectionSkeleton cards={2} />}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,color-mix(in_oklab,var(--primary)_10%,transparent),transparent_60%)]" />
          <div className="relative mx-auto max-w-6xl">
            <div className="mb-12 max-w-2xl">
              <span className="inline-block rounded-full border border-primary/30 px-3 py-1 text-[10px] tracking-[0.25em] text-primary uppercase">
                Diagnóstico gratuito · 90 segundos
              </span>
              <h2 className="font-display mt-5 text-3xl font-bold tracking-tight md:text-4xl">
                Qual é a carga real do seu sistema nervoso?
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                Responda 8 perguntas e veja, em tempo real, como a pressão está aparecendo no seu
                sono, na sua reatividade, na sua clareza e na sua energia.
              </p>
            </div>
            <Suspense fallback={<SectionSkeleton cards={2} />}>
              <NervousDiagnostic />
            </Suspense>
          </div>
        </DeferredSection>

        {/* Estatísticas */}
        <DeferredSection 
          className="px-6 py-28 relative overflow-hidden content-defer"
          fallback={<StatSkeleton />}
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
          <div className="mx-auto max-w-6xl">
            <h2 className="reveal font-display text-center text-3xl font-bold tracking-tight md:text-4xl mb-16">
              Impacto Mensurável na Alta Performance
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {estatisticas.map((stat, i) => (
                <div 
                  key={i} 
                  className="reveal glass-panel group relative rounded-2xl p-8 transition-all hover:border-primary/50"
                >
                  <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="font-display text-4xl font-bold text-primary tracking-tight md:text-5xl">
                    {stat.valor}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground italic">
                    {stat.descricao}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </DeferredSection>

        {/* Soluções e Mentorias */}
        <DeferredSection 
          id="prisma" 
          className="px-6 py-28 relative overflow-hidden content-defer"
          fallback={<SectionSkeleton />}
        >
          <div className="mx-auto max-w-6xl">
            <div className="text-center mb-16">
              <h2 className="reveal font-display text-3xl font-bold tracking-tight md:text-4xl">
                Ecossistema de Soluções Executivas
              </h2>
              <p className="reveal mt-3 text-sm tracking-[0.2em] text-primary/70 uppercase">
                A Geometria Sagrada da Alta Performance
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
              {/* Card 1: Mentoria PRISMA */}
              <article className="reveal glass-panel group relative flex flex-col rounded-3xl p-8 border border-[#222222] bg-[#121212] transition-all duration-500 hover:scale-[1.02] hover:border-primary/60">
                <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                
                <span className="inline-block rounded-full border border-primary/30 px-3 py-1 text-[10px] tracking-[0.25em] text-primary uppercase mb-6">
                  [ GEOMETRIA 01 — LIDERANÇA INDIVIDUAL BASAL ]
                </span>
                
                <h3 className="font-display text-2xl font-bold md:text-3xl">
                  Mentoria PRISMA
                </h3>
                <p className="mt-2 text-primary/80 font-medium italic text-sm">
                  "A Decomposição e Organização da Luz do Líder."
                </p>
                
                <p className="mt-6 text-sm leading-relaxed text-muted-foreground flex-grow">
                  O marco zero da jornada NERVVUS. Decodificação biológica, cognitiva e energética para CEOs e fundadores que precisam eliminar a névoa mental e reordenar o próprio sistema nervoso.
                </p>

                <div className="mt-8 space-y-3">
                  <div className="text-[10px] tracking-widest text-primary/50 uppercase font-bold">Destaques:</div>
                  {[
                    "Diagnóstico de Carga Alostática & VRC",
                    "Interceptação Somática do Sequestro da Amígdala",
                    "Reset de Foco e Resiliência Decisória"
                  ].map((item) => (
                    <div key={item} className="flex items-center gap-2 text-xs text-foreground/90">
                      <div className="h-1 w-1 rounded-full bg-primary" />
                      {item}
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => setModalType("PRISMA")}
                  onMouseEnter={prefetchLeadModal}
                  onFocus={prefetchLeadModal}
                  className="bg-primary text-primary-foreground mt-10 w-full text-center rounded-full px-6 py-3.5 text-sm font-semibold transition-all hover:shadow-[0_0_20px_-5px_var(--primary)]"
                >
                  Aplicar para Mentoria PRISMA →
                </button>
                <WaInline msg="PRISMA" />

              </article>

              {/* Card 2: Mentoria VECTIS */}
              <article className="reveal glass-panel group relative flex flex-col rounded-3xl p-8 border border-[#222222] bg-[#121212] transition-all duration-500 hover:scale-[1.02] hover:border-primary/60">
                <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                
                <span className="inline-block rounded-full border border-primary/30 px-3 py-1 text-[10px] tracking-[0.25em] text-primary uppercase mb-6">
                  [ GEOMETRIA 02 — TRILHA DE ASCENSÃO DO LÍDER ]
                </span>
                
                <h3 className="font-display text-2xl font-bold md:text-3xl">
                  Mentoria VECTIS
                </h3>
                <p className="mt-2 text-primary/80 font-medium italic text-sm">
                  "O Vetor de Força e Alavancagem da Soberania Executiva."
                </p>
                
                <p className="mt-6 text-sm leading-relaxed text-muted-foreground flex-grow">
                  Trilha de desenvolvimento empilhável e contínua desenhada para alavancar a presença, comunicação de alto impacto e liderança consciente sob pressão extrema.
                </p>

                <div className="mt-8 space-y-3">
                  <div className="text-[10px] tracking-widest text-primary/50 uppercase font-bold">Níveis da Trilha:</div>
                  {[
                    { label: "Starter", time: "4 Semanas", desc: "Iniciação e Regulação Basal" },
                    { label: "Advanced", time: "8 Semanas", desc: "Consolidação & Comunicação" },
                    { label: "Mastery", time: "12 Semanas", desc: "Soberania & Arquitetura" }
                  ].map((level) => (
                    <div key={level.label} className="flex flex-col gap-1 p-3 rounded-xl bg-primary/5 border border-primary/10">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-primary uppercase tracking-tighter">{level.label}</span>
                        <span className="text-[9px] text-muted-foreground">{level.time}</span>
                      </div>
                      <span className="text-[11px] text-foreground/80">{level.desc}</span>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => setModalType("VECTIS")}
                  onMouseEnter={prefetchLeadModal}
                  onFocus={prefetchLeadModal}
                  className="border border-primary/40 text-primary mt-10 w-full text-center rounded-full px-6 py-3.5 text-sm font-semibold transition-all hover:bg-primary/5"
                >
                  Selecionar Trilha VECTIS →
                </button>
                <WaInline msg="VECTIS" />

              </article>

              {/* Card 3: Mentoria HÉLIX */}
              <article className="reveal glass-panel group relative flex flex-col rounded-3xl p-8 border border-[#222222] bg-[#121212] transition-all duration-500 hover:scale-[1.02] hover:border-primary/60">
                <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                
                <span className="inline-block rounded-full border border-primary/30 px-3 py-1 text-[10px] tracking-[0.25em] text-primary uppercase mb-6">
                  [ GEOMETRIA 03 — SINCRONIA CORPORATIVA & TIMES ]
                </span>
                
                <h3 className="font-display text-2xl font-bold md:text-3xl">
                  Mentoria HÉLIX
                </h3>
                <p className="mt-2 text-primary/80 font-medium italic text-sm">
                  "A Espiral Ascendente de Performance e Cultura Organizacional."
                </p>
                
                <p className="mt-6 text-sm leading-relaxed text-muted-foreground flex-grow">
                  Solução B2B / In-Company focada em alinhar a biologia do comitê executivo e equipes-chave. Unificação de times para eliminar a toxicidade reativa e instaurar uma cultura de alta coerência.
                </p>

                <div className="mt-8 space-y-3">
                  <div className="text-[10px] tracking-widest text-primary/50 uppercase font-bold">Entregáveis:</div>
                  {[
                    "Alinhamento Somato-Cognitivo para Comitês",
                    "Protocolos de Coerência & Redução de Absenteísmo",
                    "Breathwork Corporativo & Gestão de Crise"
                  ].map((item) => (
                    <div key={item} className="flex items-center gap-2 text-xs text-foreground/90">
                      <div className="h-1 w-1 rounded-full bg-primary" />
                      {item}
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => setModalType("HELIX")}
                  onMouseEnter={prefetchLeadModal}
                  onFocus={prefetchLeadModal}
                  className="glass-panel border-primary/30 text-primary mt-10 w-full text-center rounded-full px-6 py-3.5 text-sm font-semibold transition-all hover:bg-primary/10 hover:border-primary/60"
                >
                  Solicitar Proposta HÉLIX →
                </button>
                <WaInline msg="HELIX" />

              </article>
            </div>
          </div>
        </DeferredSection>


        {/* Método */}
        <DeferredSection 
          id="metodo" 
          className="px-6 py-28 content-defer"
          fallback={<SectionSkeleton />}
        >
          <div className="mx-auto max-w-6xl">
            <h2 className="reveal font-display text-3xl font-bold tracking-tight md:text-4xl">
              O Método NERVVUS
            </h2>
            <Synapse />
            <div className="grid gap-6 md:grid-cols-3">
              {pilares.map((p) => (
                <article
                  key={p.n}
                  className="reveal glass-panel rounded-2xl p-8 transition-all hover:border-primary/40"
                >
                  <span className="text-primary text-[10px] tracking-[0.3em] uppercase">
                    {p.n}
                  </span>
                  <h3 className="font-display mt-4 text-lg font-semibold whitespace-pre-line">
                    {p.titulo}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {p.texto}
                  </p>
                  <div className="mt-6 flex items-end gap-1">
                    {[10, 22, 14, 30, 18, 26, 12, 34, 16].map((h, i) => (
                      <span
                        key={i}
                        className="w-1.5 rounded-full bg-primary/40"
                        style={{ height: `${h}px` }}
                      />
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </DeferredSection>

        {/* Protocolo de 1 minuto */}
        <DeferredSection
          id="protocolo"
          className="relative overflow-hidden px-6 py-28"
          fallback={<SectionSkeleton cards={2} />}
        >
          <div className="pointer-events-none absolute -left-40 top-1/2 h-[480px] w-[480px] -translate-y-1/2 rounded-full bg-primary/5 blur-[120px]" />
          <div className="relative mx-auto max-w-6xl">
            <Suspense fallback={<SectionSkeleton cards={2} />}>
              <BreathingProtocol />
            </Suspense>
          </div>
        </DeferredSection>

        {/* FAQ */}
        <DeferredSection 
          className="px-6 py-28 bg-[radial-gradient(circle_at_bottom,var(--primary-foreground)_0%,transparent_50%)]/5 content-defer"
          fallback={<FaqSkeleton />}
        >
          <div className="mx-auto max-w-3xl">
            <div className="mb-12 text-center">
              <h2 className="reveal font-display text-3xl font-bold tracking-tight md:text-4xl">
                Perguntas Frequentes de Líderes e C-Levels
              </h2>
              <p className="reveal mt-4 text-base text-muted-foreground">
                Esclarecimentos sobre o impacto e a viabilidade da metodologia na sua rotina.
              </p>
            </div>
            
            <Accordion type="single" collapsible className="w-full space-y-4">
              {faqItems.map((item, index) => (
                <AccordionItem 
                  key={index} 
                  value={`item-${index}`}
                  className="reveal glass-panel rounded-2xl border-primary/10 px-6 overflow-hidden transition-all hover:border-primary/30"
                >
                  <AccordionTrigger className="font-display py-6 text-left text-base font-semibold hover:no-underline md:text-lg">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="pb-6 text-sm leading-relaxed text-muted-foreground md:text-base">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </DeferredSection>

        {/* O Fundador */}
        <DeferredSection 
          id="fundador" 
          className="relative overflow-hidden bg-[#0B0B0B] px-6 py-28 content-defer"
          fallback={<FounderSkeleton />}
        >
          {/* Cyber Grid Background */}
          <div className="absolute inset-0 opacity-[0.03]" 
               style={{ backgroundImage: 'linear-gradient(#00FF66 1px, transparent 1px), linear-gradient(90deg, #00FF66 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
          
          <div className="relative mx-auto max-w-6xl" id="fundador">
            <div className="grid gap-16 lg:grid-cols-2 lg:items-center">
              {/* Coluna Esquerda: Retrato */}
              <div className="reveal relative group">
                <div className="absolute -inset-4 bg-primary/10 blur-3xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-[#1F1F1F] bg-zinc-900 shadow-2xl transition-transform duration-500 group-hover:scale-[1.01]">
                  <picture>
                    <source type="image/webp" srcSet={founderWebpSrcset} sizes="(min-width: 1024px) 560px, 100vw" />
                    <img
                      src={founderFallback}
                      alt="Geovane Carvalho, fundador da NERVVUS"
                      width={800}
                      height={993}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-[center_18%] transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </picture>
                  {/* Integra a foto de fundo claro ao tema escuro */}
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,transparent_45%,rgba(11,11,11,0.55)_100%)]" />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#0B0B0B] via-[#0B0B0B]/70 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-black/60 px-3 py-1.5 text-[10px] tracking-[0.25em] text-primary uppercase backdrop-blur">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      Fundador · NERVVUS
                    </span>
                  </div>
                  <div className="absolute inset-0 rounded-2xl border border-primary/10 group-hover:border-primary/30 transition-colors" />
                </div>
                {/* Glow biomórfico atrás */}
                <div className="absolute -bottom-10 -right-10 h-64 w-64 rounded-full bg-primary/10 blur-[100px]" />
              </div>

              {/* Coluna Direita: Conteúdo */}
              <div className="reveal space-y-8">
                <div>
                  <span className="font-display inline-block text-[10px] tracking-[0.2em] text-primary uppercase border border-primary/30 px-3 py-1 rounded-full md:tracking-[0.4em]">
                    [ FUNDADOR & ESTRATEGISTA-CHEFE ]
                  </span>
                  <h2 className="font-display mt-6 text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
                    Geovane Carvalho
                  </h2>
                  <p className="mt-4 text-xl font-medium text-primary/90">
                    Unificando a Soberania Biológica à Maestria em Negócios.
                  </p>
                </div>

                <div className="space-y-4 text-muted-foreground leading-relaxed">
                  <p>
                    Especialista em decodificar conceitos complexos de neurociência e transformá-los em ferramentas práticas de gestão de alta performance, tomada de decisão sob pressão e mitigação do estresse crônico.
                  </p>
                  <p>
                    Como facilitador de experiências de aprendizagem disruptivas, atua ativamente no ecossistema corporativo desenhando trilhas de alto valor que unificam o domínio biológico à maestria executiva — guiando comitês executivos, CEOs e líderes para estados sustentáveis de clareza mental e presenças viscerais.
                  </p>
                </div>

                {/* Quote Box */}
                <blockquote className="glass-panel border-l-4 border-primary/40 bg-[#141212] p-8 rounded-r-2xl">
                  <span className="text-4xl text-primary/20 font-serif leading-none">"</span>
                  <p className="text-lg italic text-foreground/90 -mt-4">
                    A liderança do futuro não é medida apenas pelo faturamento da organização, mas pela capacidade biológica do líder de manter a sanidade, a presença e a clareza no olho da tempestade.
                  </p>
                  <cite className="mt-4 block text-sm font-semibold tracking-wider text-primary uppercase not-italic">
                    — Geovane Carvalho
                  </cite>
                </blockquote>

                {/* Pilares de Atuação */}
                <div className="grid gap-4 sm:grid-cols-3">
                  {[
                    { title: "Neurociência Aplicada", desc: "Tradução de mecânicas de VRC, tom vagal e regulação pré-frontal em rituais executivos." },
                    { title: "Arquitetura de Decisão", desc: "Eliminação do ruído biológico e da fadiga mental para decisões de alto impacto financeiro." },
                    { title: "Intervenção In-Company", desc: "Mapeamento somato-cognitivo e alinhamento biológico de comitês de liderança." }
                  ].map((pilar, i) => (
                    <div key={i} className="glass-panel group p-4 rounded-xl border-primary/5 hover:border-primary/20 transition-all">
                      <div className="h-0.5 w-8 bg-primary/40 group-hover:w-full transition-all duration-500 mb-3" />
                      <h4 className="font-display text-xs font-bold text-foreground mb-2">{pilar.title}</h4>
                      <p className="text-[11px] leading-relaxed text-muted-foreground">{pilar.desc}</p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col gap-3 pt-4 sm:flex-row sm:items-center">
                  <a
                    href={waLink("fundador")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="neon-glow bg-primary text-primary-foreground inline-flex items-center justify-center gap-2 rounded-full px-7 py-4 text-sm font-semibold transition-transform hover:scale-[1.03]"
                  >
                    <WhatsAppIcon />
                    Conversar com o Geovane
                  </a>
                  <a
                    href="#agenda"
                    className="glass-panel inline-flex items-center justify-center gap-2 rounded-full border-primary/30 px-7 py-4 text-sm font-semibold text-primary transition-all hover:bg-primary/5 hover:border-primary/60"
                  >
                    Escolher um horário na agenda →
                  </a>
                </div>
              </div>
            </div>
          </div>
        </DeferredSection>

        {/* Agenda (Google Agenda incorporada) */}
        <DeferredSection
          id="agenda"
          className="relative overflow-hidden px-6 py-28"
          fallback={<SectionSkeleton cards={2} />}
        >
          <div className="pointer-events-none absolute -right-40 top-1/3 h-[480px] w-[480px] rounded-full bg-primary/5 blur-[120px]" />
          <div className="relative mx-auto max-w-6xl">
            <Suspense fallback={<SectionSkeleton cards={2} />}>
              <BookingCalendar />
            </Suspense>
          </div>
        </DeferredSection>

        {/* Aplicação */}
        <section id="aplicacao" className="px-6 py-28 content-defer">
          <div className="reveal glass-panel mx-auto max-w-3xl rounded-3xl border-primary/40 p-10 text-center shadow-[0_0_80px_-40px_var(--primary)] md:p-16">
            <h2 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
              Apenas para Líderes Prontos para o Próximo Nível
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Trabalhamos com um número restrito de mentorados por ciclo para
              garantir atendimento direto e ultra-personalizado.
            </p>
            <DeferredLeadForm />
          </div>
        </section>
      </main>

      <footer className="border-t border-border/60 px-6 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-xs text-muted-foreground md:flex-row">
          <span className="font-display tracking-[0.3em] text-foreground">
            NERVVUS
          </span>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            <a href="/nr-1" className="transition-colors hover:text-primary">
              NR-1 para empresas
            </a>
            <a href="#top" className="transition-colors hover:text-primary">
              Política de Privacidade
            </a>
            <a href="#top" className="transition-colors hover:text-primary">
              Termos de Uso
            </a>
            <a
              href={waLink("geral")}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-primary"
            >
              WhatsApp (61) 99806-8497
            </a>
            <a
              href="https://www.linkedin.com/company/nervvus/"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-primary"
            >
              LinkedIn
            </a>
            <a
              href="mailto:executivo@nervvus.com"
              className="transition-colors hover:text-primary"
            >
              executivo@nervvus.com
            </a>
          </div>
          <span>© {new Date().getFullYear()} NERVVUS. Todos os direitos reservados.</span>
        </div>
      </footer>

      {/* WhatsApp flutuante (desktop/tablet) */}
      <a
        href={waLink("geral")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Fale com o Geovane no WhatsApp"
        className="group fixed right-6 bottom-6 z-50 hidden items-center gap-3 md:flex"
      >
        <span className="glass-panel pointer-events-none translate-x-2 rounded-full px-4 py-2 text-xs font-medium text-foreground opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
          Fale com o Geovane
        </span>
        <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_0_32px_-6px_var(--primary)] transition-transform group-hover:scale-110">
          <span className="absolute inset-0 animate-ping rounded-full bg-primary/30 [animation-duration:2.4s]" />
          <WhatsAppIcon className="relative h-6 w-6" />
        </span>
      </a>

      {/* Barra fixa de ação (mobile) */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-primary/15 bg-background/90 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl md:hidden">
        <div className="flex gap-3">
          <a
            href="#agenda"
            className="neon-glow bg-primary text-primary-foreground flex-1 rounded-full px-4 py-3 text-center text-sm font-semibold"
          >
            Agendar
          </a>
          <a
            href={waLink("geral")}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-panel inline-flex flex-1 items-center justify-center gap-2 rounded-full border-primary/30 px-4 py-3 text-sm font-semibold text-primary"
          >
            <WhatsAppIcon />
            WhatsApp
          </a>
        </div>
      </div>
      <div className="h-20 md:hidden" aria-hidden="true" />
    </div>
  );
}

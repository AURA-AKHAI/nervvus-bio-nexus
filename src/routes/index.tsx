import { createFileRoute } from "@tanstack/react-router";
import heroImg from "@/assets/hero-neural.jpg";
import { LeadForm } from "@/components/LeadForm";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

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
    ],
  }),
  component: Index,
});

const navLinks = [
  { label: "Metodologia", href: "#metodo" },
  { label: "Soluções (Prisma)", href: "#prisma" },
  { label: "O Fundador", href: "#aplicacao" },
];

const problemas = [
  {
    titulo: "Frequência Cardíaca x Tom Vagal",
    texto:
      "O esgotamento silencioso da tomada de decisão sob estresse contínuo.",
    indice: "01",
  },
  {
    titulo: "Visão de Visor x Visão Panorâmica",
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

function Index() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground antialiased">
      <header className="fixed inset-x-0 top-4 z-50 px-4">
        <nav className="glass-panel mx-auto flex max-w-5xl items-center justify-between rounded-full px-5 py-3">
          <a
            href="#top"
            className="font-display text-sm font-bold tracking-[0.35em] text-foreground"
          >
            NERVVUS
          </a>
          <div className="hidden items-center gap-8 md:flex">
            {navLinks.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className="text-xs tracking-wide text-muted-foreground transition-colors hover:text-primary"
              >
                {l.label}
              </a>
            ))}
          </div>
          <a
            href="#aplicacao"
            className="rounded-full border border-primary/40 px-4 py-2 text-[11px] font-medium tracking-wider text-primary transition-all hover:bg-primary/10 hover:shadow-[0_0_24px_-4px_var(--primary)]"
          >
            Solicitar Aplicação
          </a>
        </nav>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="relative flex min-h-screen items-center overflow-hidden px-6 pt-32 pb-24">
          <img
            src={heroImg}
            alt="Rede de sinapses bioluminescentes"
            width={1920}
            height={1280}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,transparent_10%,var(--background)_78%)]" />
          <div className="relative mx-auto max-w-4xl text-center">
            <span className="inline-block rounded-full border border-primary/25 bg-primary/5 px-4 py-1.5 text-[10px] tracking-[0.28em] text-primary uppercase">
              Tecnologia Biológica & Alta Performance Corporativa
            </span>
            <h1 className="font-display mt-8 text-4xl leading-[1.08] font-bold tracking-tight md:text-6xl whitespace-pre-line">
              Reprograme o Seu Sistema Nervoso.{" "}
              <span className="text-primary">{"\n"}Escale a Sua Liderança</span> sem
              Colapso.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
              A convergência entre neuro-regulação aplicada, biohacking
              executivo e arquitetura de negócios para líderes de alta cúpula.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <a
                href="#aplicacao"
                className="neon-glow bg-primary text-primary-foreground rounded-full px-7 py-3.5 text-sm font-semibold transition-transform hover:scale-[1.03]"
              >
                Iniciar Aplicação Seleta →
              </a>
              <a
                href="#metodo"
                className="glass-panel rounded-full px-7 py-3.5 text-sm font-medium transition-colors hover:border-primary/50"
              >
                Conhecer o Método
              </a>
            </div>
          </div>
        </section>

        {/* Problema */}
        <section className="px-6 py-28">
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
        </section>

        {/* Estatísticas */}
        <section className="px-6 py-28 relative overflow-hidden">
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
        </section>

        {/* PRISMA */}
        <section id="prisma" className="px-6 py-28">
          <div className="mx-auto max-w-5xl text-center">
            <h2 className="reveal font-display text-3xl font-bold tracking-tight md:text-4xl">
              Ecossistema de Soluções Executivas
            </h2>
            <p className="reveal mt-3 text-sm tracking-[0.2em] text-primary/70 uppercase">
              A Geometria Sagrada da Alta Performance
            </p>

            <article className="reveal glass-panel neon-glow mt-14 rounded-3xl p-8 text-left md:p-12">
              <span className="rounded-full border border-primary/30 px-3 py-1 text-[10px] tracking-[0.25em] text-primary uppercase">
                Base & Liderança Individual
              </span>
              <h3 className="font-display mt-6 text-2xl font-bold md:text-3xl">
                Mentoria PRISMA
              </h3>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground whitespace-pre-line">
                O ponto de partida da Jornada NERVVUS. Alinhamento biomecânico,
                mental e neuro-regulatório para CEOs e fundadores.{"\u00A0"}
                {"\n"}A mentoria PRISMA faz uma varredura bottom-up (corpo para a
                mente). Nós decompomos a rotina, o estresse reativo, as crenças
                corporativas e a assinatura pessoal do executivo para criar uma
                nova mecânica mais estável e sustentável.{"\n"}
                {"\n"}
              </p>
              <ul className="mt-8 grid gap-4 md:grid-cols-3">
                {[
                  "Diagnóstico de Carga Alostática",
                  "Recalibragem de Foco & Tom Vagal",
                  "Arquitetura de Tomada de Decisão sob Pressão",
                ].map((t, i) => (
                  <li
                    key={t}
                    className="rounded-xl border border-border/60 bg-secondary/40 p-5 text-sm"
                  >
                    <span className="font-display text-primary text-xs">
                      0{i + 1}
                    </span>
                    <p className="mt-2 leading-relaxed">{t}</p>
                  </li>
                ))}
              </ul>
              <a
                href="#aplicacao"
                className="bg-primary text-primary-foreground mt-9 inline-block rounded-full px-6 py-3 text-sm font-semibold transition-transform hover:scale-[1.03]"
              >
                Aplicar para Mentoria PRISMA
              </a>
            </article>
          </div>
        </section>

        {/* Método */}
        <section id="metodo" className="px-6 py-28">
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
        </section>

        {/* FAQ */}
        <section className="px-6 py-28 bg-[radial-gradient(circle_at_bottom,var(--primary-foreground)_0%,transparent_50%)]/5">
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
        </section>

        {/* Aplicação */}
        <section id="aplicacao" className="px-6 py-28">
          <div className="reveal glass-panel mx-auto max-w-3xl rounded-3xl border-primary/40 p-10 text-center shadow-[0_0_80px_-40px_var(--primary)] md:p-16">
            <h2 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
              Apenas para Líderes Prontos para o Próximo Nível
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Trabalhamos com um número restrito de mentorados por ciclo para
              garantir atendimento direto e ultra-personalizado.
            </p>
            <LeadForm />
          </div>
        </section>
      </main>

      <footer className="border-t border-border/60 px-6 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-xs text-muted-foreground md:flex-row">
          <span className="font-display tracking-[0.3em] text-foreground">
            NERVVUS
          </span>
          <div className="flex gap-6">
            <a href="#top" className="transition-colors hover:text-primary">
              Política de Privacidade
            </a>
            <a href="#top" className="transition-colors hover:text-primary">
              Termos de Uso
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
    </div>
  );
}

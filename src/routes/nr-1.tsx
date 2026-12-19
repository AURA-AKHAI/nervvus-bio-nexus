import { useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, ArrowUpRight, ShieldCheck } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import NR1LeadForm, { WhatsAppIcon, nr1DirectHref } from "@/components/NR1LeadForm";
import { waHref } from "@/lib/contact";
import { checkupResult } from "@/lib/nr1";
import heroImage from "@/assets/hero-neural.jpg?w=1280&format=webp";
import founderImage from "@/assets/founder-geovane.jpg?w=800&format=webp";

const title = "NR-1 e riscos psicossociais para empresas | NERVVUS";
const description = "Cumpra a NR-1 com um ciclo real: diagnóstico psicossocial por setor, inventário para o PGR, plano de ação e liderança treinada. Peça o diagnóstico NR-1 da sua empresa.";
export const Route = createFileRoute("/nr-1")({
  head: () => ({
    meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { property: "og:url", content: "https://www.nervvus.com/nr-1" }, { property: "og:image", content: "https://www.nervvus.com/og-nr1.jpg" }, { property: "og:image:width", content: "1200" }, { property: "og:image:height", content: "630" }, { name: "twitter:card", content: "summary_large_image" }, { name: "twitter:image", content: "https://www.nervvus.com/og-nr1.jpg" }],
    links: [{ rel: "canonical", href: "https://www.nervvus.com/nr-1" }],
  }),
  component: NR1Page,
});

const questions = [
  "Os riscos psicossociais já estão no inventário de riscos do PGR?",
  "Existe um plano de ação com responsável e prazo para cada risco?",
  "Além do questionário, houve análise técnica e escuta dos trabalhadores (entrevistas ou grupos)?",
  "Os líderes foram treinados para reconhecer sobrecarga e prevenir assédio?",
  "Existe um canal de denúncias com anonimato real e prazo de resposta?",
  "Você reuniria todas as evidências em uma pasta em menos de 1 dia?",
];
const obligations = [
  ["A obrigação", "Desde 26/05/2026, o capítulo 1.5 da NR-1 (Portaria MTE nº 1.419/2024) inclui os fatores de risco psicossociais no Gerenciamento de Riscos Ocupacionais (GRO). Isso vale para trabalho presencial, remoto e híbrido."],
  ["O que comprova", "O Ministério do Trabalho é claro: o uso isolado de questionários não é suficiente para comprovar essa gestão. A empresa precisa ter inventário de riscos, plano de ação e participação efetiva dos trabalhadores."],
  ["E as multas?", "O STF (ADPF 1316) suspendeu provisoriamente as sanções ligadas a esses itens enquanto o tema é negociado. A obrigação de gerenciar os riscos continua valendo, e quem organiza o ciclo agora não corre contra o relógio depois."],
];
const problems = [
  ["O questionário virou gaveta", "Aplicou, tabulou e parou. Sem análise técnica, sem plano de ação e sem prova de que algo mudou."],
  ["O RH carrega sozinho", "Mas quem aumenta ou reduz o risco no dia a dia é a liderança: a cobrança, a reunião sem fim, a meta sem clareza."],
  ["Ninguém confia no canal", "Se a denúncia chega direto ao chefe, ela simplesmente não chega."],
];
const phases = [
  ["Fase 1 · Diagnóstico", "Questionário validado aplicado online, mais entrevistas e grupos de escuta. Resultado por setor, com anonimato: nenhum dado de grupo com menos de 5 pessoas."],
  ["Fase 2 · Inventário e plano", "Matriz de risco, inventário de riscos psicossociais pronto para anexar ao PGR e plano de ação com responsáveis e prazos."],
  ["Fase 3 · Liderança e acompanhamento", "Workshop Liderança sem Colapso para os líderes, canal de denúncias com triagem independente da NERVVUS e revisão do plano de ação."],
];
const deliverables = ["Relatório de diagnóstico psicossocial por setor", "Inventário de riscos psicossociais pronto para o PGR", "Plano de ação com responsáveis, prazos e evidências", "Workshop para líderes, com material de apoio", "Canal de denúncias anônimo com triagem independente", "Evidências organizadas e datadas, prontas para uma fiscalização"];
const privacy = ["Regra dos 5: nenhum resultado aparece para grupos com menos de 5 pessoas.", "A empresa recebe só dados agregados, nunca respostas individuais.", "Denúncias passam primeiro pela triagem da NERVVUS, que retira o que identifica a pessoa antes de encaminhar.", "Não fazemos diagnóstico clínico. Em caso de sofrimento intenso, indicamos ajuda imediata, como o CVV (188)."];
const faqs = [
  ["A NR-1 obriga a aplicar um questionário?", "Não. O Ministério do Trabalho diz que não há instrumento oficial obrigatório e que o questionário sozinho não comprova a gestão. Usamos um questionário validado como uma das fontes, junto com a escuta dos trabalhadores e a análise técnica."],
  ["As multas estão suspensas. Ainda preciso fazer?", "Sim. O STF suspendeu provisoriamente as sanções, não a obrigação. Desde 26/05/2026 a empresa precisa gerenciar os riscos psicossociais no GRO."],
  ["Quem assina o PGR?", "O profissional ou a consultoria de SST da sua empresa. A NERVVUS trabalha junto com essa pessoa e entrega o diagnóstico, o inventário psicossocial e o plano para anexar."],
  ["Minha empresa é pequena. Serve?", "Sim. O piloto atende empresas de até 300 funcionários. Microempresas e empresas de pequeno porte dispensadas do PGR também precisam avaliar esses riscos; nesse caso, segundo o MTE, a Avaliação Ergonômica Preliminar (AEP) é a principal evidência."],
  ["Quanto custa?", "O piloto começa em R$ 7.000 para empresas de até 50 funcionários. O valor final depende do número de funcionários e do escopo, e você recebe a proposta logo depois da conversa de diagnóstico."],
  ["Vocês atendem fora de Brasília?", "Sim. O diagnóstico e a escuta funcionam online. Atividades presenciais fora do DF têm deslocamento à parte."],
  ["Quando começa?", "Os pilotos de janeiro começam em 12/01/2027. As vagas são poucas porque o Geovane conduz cada piloto pessoalmente."],
];
const nav = [["O que exige", "#exige"], ["Check-up", "#checkup"], ["Programa", "#programa"], ["Perguntas", "#perguntas"]];
const primaryButton = "neon-glow inline-flex items-center justify-center rounded-full bg-primary px-6 py-4 text-center text-sm font-semibold text-primary-foreground transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";
const secondaryButton = "inline-flex items-center justify-center gap-2 rounded-full border border-primary/30 px-6 py-4 text-center text-sm font-semibold text-foreground transition hover:bg-primary/10";
function Section({ id, title, subtitle, children }: { id?: string; title: string; subtitle?: string; children: ReactNode }) {
  return <section id={id} className="scroll-mt-36 border-t border-border/50 px-5 py-16 sm:px-8 sm:py-24"><div className="mx-auto max-w-6xl"><h2 className="font-display max-w-4xl text-3xl leading-tight font-semibold sm:text-4xl">{title}</h2>{subtitle && <p className="mt-5 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">{subtitle}</p>}<div className="mt-9 sm:mt-12">{children}</div></div></section>;
}
function Cards({ items }: { items: string[][] }) {
  return <div className="grid gap-4 md:grid-cols-3">{items.map(([heading, text]) => <article key={heading} className="glass-panel rounded-2xl p-6 sm:p-8"><h3 className="font-display text-xl font-semibold">{heading}</h3><p className="mt-4 text-sm leading-7 text-muted-foreground">{text}</p></article>)}</div>;
}
function NR1Page() {
  const [answers, setAnswers] = useState<(boolean | null)[]>(Array(6).fill(null));
  const [checkup, setCheckup] = useState("");
  const complete = answers.every((answer) => answer !== null);
  const yes = answers.filter((answer) => answer === true).length;
  const result = checkupResult(yes);
  function answerQuestion(index: number, answer: boolean) {
    const updated = answers.map((value, i) => i === index ? answer : value);
    setAnswers(updated);
    // Once the result was attached, keep it accurate if answers change.
    if (checkup) setCheckup(`${updated.filter((value) => value === true).length} de 6`);
  }
  return <div id="top" className="min-h-screen bg-background pb-24 text-foreground md:pb-0">
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/90 px-5 backdrop-blur-xl sm:px-8">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 py-4"><Link to="/" className="font-display text-lg font-bold tracking-[0.24em]">NERVVUS<span className="text-primary">.</span></Link><nav aria-label="Navegação NR-1" className="hidden items-center gap-6 lg:flex">{nav.map(([label, href]) => <a key={href} href={href} className="text-sm text-muted-foreground transition hover:text-primary">{label}</a>)}</nav><a href="#pedido" className="rounded-full bg-primary px-5 py-3 text-xs font-semibold text-primary-foreground sm:text-sm">Pedir diagnóstico</a></div>
      <nav aria-label="Seções NR-1" className="flex justify-between gap-2 border-t border-border/40 py-3 lg:hidden">{nav.map(([label, href]) => <a key={href} href={href} className="text-xs text-muted-foreground hover:text-primary">{label}</a>)}</nav>
    </header>
    <main>
      <section className="relative isolate overflow-hidden px-5 py-20 sm:px-8 sm:py-28">
        <img src={heroImage} alt="" width={1920} height={1080} fetchPriority="high" className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover opacity-20" />
        <div className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-r from-background via-background/70 to-background/30" />
        <div className="mx-auto max-w-6xl"><p className="inline-block rounded-full border border-primary/25 bg-primary/5 px-4 py-2 text-xs leading-6 font-medium text-primary">NR-1 · Riscos psicossociais · Programa Piloto de 90 dias</p><h1 className="font-display mt-8 max-w-4xl text-4xl leading-[1.08] font-bold tracking-tight sm:text-6xl lg:text-7xl">NR-1 de verdade,<br className="hidden sm:block" /> <span className="text-primary">não um questionário de gaveta.</span></h1><p className="mt-7 max-w-3xl text-base leading-8 text-muted-foreground sm:text-lg">Desde 26 de maio de 2026, toda empresa precisa identificar, avaliar e controlar os riscos psicossociais no PGR. A NERVVUS monta esse ciclo com você em 90 dias: diagnóstico por setor, inventário pronto para o PGR, plano de ação e líderes treinados.</p><div className="mt-9 flex flex-col gap-4 sm:flex-row"><a href="#pedido" className={primaryButton}>Pedir o diagnóstico NR-1 da minha empresa →</a><a href="#checkup" className={secondaryButton}>Fazer o check-up de 2 minutos</a></div><p className="mt-7 max-w-3xl text-xs leading-6 text-muted-foreground">Empresas de até 300 funcionários · Trabalhamos junto com o seu SST · Pilotos com início em 12 de janeiro</p></div>
      </section>
      <Section id="exige" title="O que a NR-1 exige hoje"><Cards items={obligations} /><p className="mt-6 text-xs leading-6 text-muted-foreground">Atualizado em dezembro de 2026. Conteúdo informativo; não substitui orientação jurídica. Fontes: <a href="https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/nr-1" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">Ministério do Trabalho: NR-1</a> · <a href="https://www.gov.br/trabalho-e-emprego/pt-br/noticias-e-conteudo/2026/maio/mte-publica-guia-de-perguntas-e-respostas-para-orientar-empresas-sobre-mudancas-da-nr-1" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">Perguntas e respostas do MTE</a></p></Section>
      <Section title="Onde as empresas travam"><Cards items={problems} /><p className="font-display mt-9 border-l-2 border-primary pl-6 text-xl leading-relaxed font-medium text-primary sm:text-2xl">O risco psicossocial começa na liderança. É lá que a NERVVUS trata, na raiz.</p></Section>
      <Section id="checkup" title="Sua empresa passaria numa fiscalização hoje?" subtitle="6 perguntas, 2 minutos. Nada do que você marcar é enviado ou salvo.">
        <div className="grid gap-4 md:grid-cols-2">{questions.map((question, index) => <fieldset key={question} className="glass-panel min-w-0 rounded-2xl p-6"><legend className="sr-only">{question}</legend><p className="text-sm leading-6 font-medium"><span className="mr-3 font-display text-primary" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{question}</p><div className="mt-5 flex gap-3">{[true, false].map((answer) => <button type="button" key={String(answer)} aria-pressed={answers[index] === answer} onClick={() => answerQuestion(index, answer)} className={`min-h-11 min-w-20 cursor-pointer rounded-full border px-6 py-2 text-sm transition ${answers[index] === answer ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-primary/60 hover:text-foreground"}`}>{answer ? "Sim" : "Não"}</button>)}</div></fieldset>)}</div>
        {complete && <div role="status" className="neon-glow mt-6 rounded-2xl border border-primary/30 bg-primary/5 p-6 sm:p-8"><div className="flex flex-wrap items-center justify-between gap-3"><h3 className="font-display text-2xl font-semibold">{result.title}</h3><span className="font-display text-xl text-primary">{yes} de 6</span></div><div role="progressbar" aria-label="Respostas Sim" aria-valuemin={0} aria-valuemax={6} aria-valuenow={yes} className="mt-5 h-2 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${yes / 6 * 100}%` }} /></div><p className="mt-5 text-muted-foreground">{result.text}</p><a href="#pedido" onClick={() => setCheckup(`${yes} de 6`)} className={`${primaryButton} mt-6`}>Quero fechar essas lacunas →</a></div>}
        <p className="mt-5 text-xs text-muted-foreground">Check-up orientativo; não substitui avaliação técnica.</p>
      </Section>
      <Section id="programa" title="Programa Piloto NR-1 · 90 dias" subtitle="Um ciclo completo, conduzido pela NERVVUS junto com o profissional de SST da sua empresa.">
        <div className="grid gap-8 md:grid-cols-3">{phases.map(([heading, text], index) => <article key={heading} className="relative border-l border-primary/30 pl-6 md:border-t md:border-l-0 md:pt-7 md:pl-0"><span className="absolute -top-1 -left-1.5 h-3 w-3 rounded-full bg-primary md:-top-1.5 md:left-0" aria-hidden="true" /><span className="font-display text-xs tracking-widest text-primary" aria-hidden="true">0{index + 1}</span><h3 className="font-display mt-3 text-xl font-semibold">{heading}</h3><p className="mt-4 text-sm leading-7 text-muted-foreground">{text}</p></article>)}</div>
        <div className="glass-panel mt-12 rounded-3xl p-6 sm:p-8"><h3 className="font-display text-xl font-semibold">O que sua empresa tem em mãos no fim</h3><ul className="mt-7 grid gap-5 sm:grid-cols-2">{deliverables.map((item) => <li key={item} className="flex items-start gap-3 text-sm leading-6"><Check className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />{item}</li>)}</ul></div>
        <p className="mt-8 text-sm leading-6 text-muted-foreground">Investimento a partir de R$ 7.000 para empresas de até 50 funcionários. Proposta fechada depois da conversa de diagnóstico.</p>
        <a href="#pedido" className={`${primaryButton} mt-8`}>Pedir o diagnóstico NR-1 →</a>
      </Section>
      <Section title="A gente soma, não substitui"><div className="grid gap-8 md:grid-cols-[1.5fr_1fr]"><p className="max-w-2xl text-lg leading-8 text-muted-foreground">O PGR da sua empresa continua sendo assinado por quem já assina: o seu técnico, engenheiro ou consultoria de SST. A NERVVUS entra com o diagnóstico psicossocial, a escuta dos trabalhadores, o plano para a liderança e o treinamento.</p><aside className="glass-panel rounded-2xl p-6"><h3 className="font-display text-xl font-semibold">É consultoria de SST ou contabilidade?</h3><p className="mt-4 text-sm leading-7 text-muted-foreground">Seus clientes também precisam disso. Vamos conversar sobre parceria.</p><a href={waHref("Olá, Geovane! Vi a página NR-1 da NERVVUS e quero conversar sobre parceria para atender meus clientes.")} target="_blank" rel="noopener noreferrer" className={`${secondaryButton} mt-5`}><WhatsAppIcon />Falar sobre parceria</a></aside></div></Section>
      <Section title="Anonimato em que o funcionário acredita"><div className="grid gap-4 sm:grid-cols-2">{privacy.map((item) => <div key={item} className="flex gap-4 rounded-2xl border border-border/70 p-6"><ShieldCheck className="h-6 w-6 shrink-0 text-primary" aria-hidden="true" /><p className="text-sm leading-7 text-muted-foreground">{item}</p></div>)}</div></Section>
      <Section title="Quem conduz"><div className="grid items-center gap-9 md:grid-cols-[0.8fr_1.2fr]"><div className="overflow-hidden rounded-3xl border border-primary/20"><img src={founderImage} alt="Geovane Carvalho, fundador da NERVVUS" width={800} height={1000} loading="lazy" className="aspect-[4/5] w-full object-cover" /></div><div><h3 className="font-display text-3xl font-semibold sm:text-4xl">Geovane Carvalho</h3><p className="mt-4 text-sm text-primary">Fundador da NERVVUS · Liderança sem Colapso</p><p className="mt-7 text-base leading-8 text-muted-foreground">Especialista em traduzir neurociência em ferramentas práticas de gestão, tomada de decisão sob pressão e redução do estresse crônico. Atua com comitês executivos, CEOs e líderes para que a empresa cumpra a NR-1 tratando o risco onde ele nasce: na forma de liderar.</p><blockquote className="font-display mt-8 border-l-2 border-primary pl-6 text-2xl leading-relaxed">“O que você não confronta, você autoriza.”</blockquote></div></div></Section>
      <Section id="perguntas" title="Perguntas frequentes"><Accordion type="single" collapsible className="max-w-4xl">{faqs.map(([question, answer], index) => <AccordionItem key={question} value={`faq-${index}`} className="border-border/60"><AccordionTrigger className="py-6 text-base font-medium hover:text-primary">{question}</AccordionTrigger><AccordionContent className="max-w-3xl text-base leading-7 text-muted-foreground">{answer}</AccordionContent></AccordionItem>)}</Accordion></Section>
      <Section id="pedido" title="Peça o diagnóstico NR-1 da sua empresa" subtitle="Uma conversa de 30 minutos com o Geovane para entender em que ponto do ciclo da NR-1 a sua empresa está e o que falta. Sem custo e sem compromisso."><div className="max-w-3xl"><NR1LeadForm checkup={checkup} /></div></Section>
    </main>
    <footer className="border-t border-border/60 px-6 py-10"><div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-xs text-muted-foreground md:flex-row"><span className="font-display tracking-[0.3em] text-foreground">NERVVUS</span><div className="flex flex-wrap justify-center gap-x-6 gap-y-2"><Link to="/privacidade" className="hover:text-primary">Política de Privacidade</Link><Link to="/termos" className="hover:text-primary">Termos de Uso</Link><a href={waHref("Olá, Geovane! Vim pelo site da NERVVUS e quero entender como a metodologia pode me ajudar.")} target="_blank" rel="noopener noreferrer" className="hover:text-primary">WhatsApp (61) 99806-8497</a><a href="https://www.linkedin.com/company/nervvus/" target="_blank" rel="noopener noreferrer" className="hover:text-primary">LinkedIn</a><a href="mailto:executivo@nervvus.com" className="hover:text-primary">executivo@nervvus.com</a><Link to="/" className="inline-flex items-center gap-1 text-primary">Voltar para a home<ArrowUpRight className="h-3 w-3" aria-hidden="true" /></Link></div><span>© {new Date().getFullYear()} NERVVUS. Todos os direitos reservados.</span></div></footer>
    <div className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-2 gap-3 border-t border-primary/20 bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl md:hidden"><a href="#pedido" className="rounded-full bg-primary px-4 py-3 text-center text-sm font-semibold text-primary-foreground">Pedir diagnóstico</a><a href={nr1DirectHref} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-full border border-primary/40 px-4 py-3 text-sm text-primary"><WhatsAppIcon />WhatsApp</a></div>
  </div>;
}

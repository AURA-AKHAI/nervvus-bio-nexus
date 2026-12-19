import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { waHref } from "@/lib/contact";

export const LEGAL_UPDATED_AT = "19 de dezembro de 2026";
export const LEGAL_EMAIL = "executivo@nervvus.com";

export type LegalSection = { title: string; body: ReactNode };

export function LegalPage({
  eyebrow,
  title,
  intro,
  sections,
}: {
  eyebrow: string;
  title: string;
  intro: ReactNode;
  sections: LegalSection[];
}) {
  return (
    <div id="top" className="min-h-screen bg-background font-sans text-foreground antialiased">
      <header className="border-b border-border/60 px-6 py-5">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <Link to="/" className="font-display text-sm font-bold tracking-[0.35em] text-foreground">
            NERVVUS
          </Link>
          <Link to="/" className="inline-flex items-center gap-1 text-xs text-primary">
            Voltar para a home
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main className="px-6 py-14 sm:py-20">
        <article className="mx-auto max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.25em] text-primary uppercase">
            {eyebrow}
          </p>
          <h1 className="font-display mt-4 text-3xl leading-tight font-semibold sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 text-xs text-muted-foreground">
            Última atualização: {LEGAL_UPDATED_AT}
          </p>
          <div className="mt-8 text-base leading-relaxed text-muted-foreground [&_a]:text-primary">
            {intro}
          </div>

          <nav aria-label="Índice" className="glass-panel mt-10 rounded-2xl p-5">
            <ol className="grid gap-2 text-sm sm:grid-cols-2">
              {sections.map((s, i) => (
                <li key={s.title}>
                  <a
                    href={`#s${i + 1}`}
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    {i + 1}. {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          {sections.map((s, i) => (
            <section
              key={s.title}
              id={`s${i + 1}`}
              className="scroll-mt-8 border-t border-border/50 pt-8 mt-10"
            >
              <h2 className="font-display text-xl font-semibold text-foreground">
                {i + 1}. {s.title}
              </h2>
              <div className="legal-body mt-4 space-y-4 text-sm leading-7 text-muted-foreground [&_a]:text-primary [&_a]:underline-offset-4 hover:[&_a]:underline [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-foreground">
                {s.body}
              </div>
            </section>
          ))}
        </article>
      </main>

      <footer className="border-t border-border/60 px-6 py-10">
        <div className="mx-auto flex max-w-3xl flex-col items-center justify-between gap-4 text-xs text-muted-foreground md:flex-row">
          <span className="font-display tracking-[0.3em] text-foreground">NERVVUS</span>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            <Link to="/privacidade" className="hover:text-primary">
              Política de Privacidade
            </Link>
            <Link to="/termos" className="hover:text-primary">
              Termos de Uso
            </Link>
            <a
              href={waHref("Olá, Geovane! Tenho uma dúvida sobre privacidade no site da NERVVUS.")}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary"
            >
              WhatsApp (61) 99806-8497
            </a>
            <a href={`mailto:${LEGAL_EMAIL}`} className="hover:text-primary">
              {LEGAL_EMAIL}
            </a>
          </div>
          <span>© {new Date().getFullYear()} NERVVUS. Todos os direitos reservados.</span>
        </div>
      </footer>
    </div>
  );
}

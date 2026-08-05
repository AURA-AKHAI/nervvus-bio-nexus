import { useState } from "react";
import { LeadForm } from "./LeadForm";
import { X } from "lucide-react";

export type MentoriaType = "PRISMA" | "VECTIS" | "HELIX";

interface LeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: MentoriaType;
}

const MODAL_DATA: Record<MentoriaType, {
  tag: string;
  title: string;
  subtitle: string;
  questions: { name: string; label: string; placeholder: string; type?: string }[];
  cta: string;
}> = {
  PRISMA: {
    tag: "QUALIFICAÇÃO INDIVIDUAL",
    title: "Aplicação Mentoria PRISMA",
    subtitle: "O marco zero para CEOs que buscam soberania biológica e clareza decisória.",
    questions: [
      { name: "gargalo", label: "Qual o seu principal desafio de performance hoje?", placeholder: "Ex: Névoa mental, estresse reativo..." },
      { name: "objetivo", label: "O que busca alcançar nos próximos 90 dias?", placeholder: "Descreva sua meta de regulação..." }
    ],
    cta: "Validar Perfil PRISMA"
  },
  VECTIS: {
    tag: "TRILHA DE ASCENSÃO",
    title: "Seleção Trilha VECTIS",
    subtitle: "Desenvolvimento contínuo para alavancar presença e liderança consciente.",
    questions: [
      { name: "nivel", label: "Qual o seu nível atual de liderança?", placeholder: "Ex: Starter, Advanced, Mastery..." },
      { name: "desafio_equipe", label: "Qual o maior desafio da sua gestão atual?", placeholder: "Comunicação, pressão extrema..." }
    ],
    cta: "Iniciar Jornada VECTIS"
  },
  HELIX: {
    tag: "SOLUÇÃO B2B / IN-COMPANY",
    title: "Proposta Mentoria HÉLIX",
    subtitle: "Alinhamento biológico de comitês executivos e times de alta performance.",
    questions: [
      { name: "tamanho_time", label: "Quantos líderes compõem o comitê?", placeholder: "Ex: 5 a 15 pessoas..." },
      { name: "contexto_corp", label: "Qual a principal meta cultural da organização?", placeholder: "Ex: Redução de toxicidade, coerência..." }
    ],
    cta: "Solicitar Proposta Corporativa"
  }
};

export function LeadModal({ isOpen, onClose, type }: LeadModalProps) {
  if (!isOpen) return null;

  const data = MODAL_DATA[type];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto glass-panel border-primary/20 rounded-3xl p-8 md:p-12 animate-in fade-in zoom-in duration-300">
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 text-muted-foreground hover:text-primary transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="text-left mb-8">
          <span className="inline-block rounded-full border border-primary/30 px-3 py-1 text-[10px] tracking-[0.25em] text-primary uppercase mb-4">
            {data.tag}
          </span>
          <h2 className="font-display text-3xl font-bold tracking-tight text-foreground">
            {data.title}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {data.subtitle}
          </p>
        </div>

        <LeadForm 
          type={type} 
          customQuestions={data.questions} 
          ctaLabel={data.cta} 
        />
      </div>
    </div>
  );
}

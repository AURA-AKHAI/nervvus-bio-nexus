import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { submitLead } from "@/lib/leads.functions";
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
};

const campos: {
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
  { name: "telefone", label: "Telefone / WhatsApp", placeholder: "+351 900 000 000" },
  { name: "empresa", label: "Empresa", placeholder: "Nome da organização" },
  { name: "cargo", label: "Cargo", placeholder: "CEO, Fundador, C-Level" },
  {
    name: "faturamento",
    label: "Faturamento anual (opcional)",
    placeholder: "Ex.: 5M – 20M",
  },
];

export function LeadForm() {
  const [values, setValues] = useState<LeadInput>(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof LeadInput, string>>>(
    {},
  );

  const send = useServerFn(submitLead);
  const mutation = useMutation({
    mutationFn: (data: LeadInput) => send({ data }),
    onSuccess: () => {
      setValues(empty);
      setErrors({});
      toast.success("Aplicação registada", {
        description:
          "A sua solicitação entrou em análise de perfil executivo. Entraremos em contacto.",
      });
    },
    onError: () => {
      toast.error("Não foi possível enviar", {
        description: "Tente novamente em alguns instantes.",
      });
    },
  });

  function update(name: keyof LeadInput, value: string) {
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined }));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = leadSchema.safeParse(values);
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
    mutation.mutate(parsed.data);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mt-10 text-left">
      <div className="grid gap-5 md:grid-cols-2">
        {campos.map((c) => (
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
              value={values[c.name] ?? ""}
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

      <button
        type="submit"
        disabled={mutation.isPending}
        className="neon-glow bg-primary text-primary-foreground mt-9 w-full rounded-full px-9 py-4 text-sm font-semibold transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {mutation.isPending
          ? "A registar aplicação…"
          : "Agendar Diagnóstico Neuro-Estratégico"}
      </button>
      <p className="mt-5 text-center text-xs tracking-wide text-muted-foreground">
        Acesso mediante análise de perfil executivo.
      </p>
    </form>
  );
}

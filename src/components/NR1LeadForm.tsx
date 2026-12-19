import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { leadSchema } from "@/lib/leads.schema";
import { saveLeadFromBrowser } from "@/lib/leads.browser";
import { alertNewLead } from "@/lib/lead-alert.functions";
import { trackLinkedInConversion } from "@/lib/linkedin";
import { waHref } from "@/lib/contact";
import { attributionFields } from "@/lib/attribution";
import { employeeOptions, stageOptions, nr1LeadSchema, nr1WhatsAppUrl } from "@/lib/nr1";

export const nr1DirectHref = waHref("Olá, Geovane! Vim pela página NR-1 da NERVVUS e quero entender como funciona o piloto.");

// Same artwork as the home, kept here so the home route remains unchanged.
export function WhatsAppIcon({ className = "h-4 w-4" }: { className?: string }) {
  return <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>;
}

const inputClass = "mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 text-base text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20";
const fields = [
  { name: "nome", label: "Nome completo", type: "text", autoComplete: "name" },
  { name: "cargo", label: "Cargo", type: "text", placeholder: "RH, SESMT, Diretor, Sócio", autoComplete: "organization-title" },
  { name: "empresa", label: "Empresa", type: "text", autoComplete: "organization" },
  { name: "email", label: "E-mail corporativo", type: "email", autoComplete: "email" },
  { name: "telefone", label: "WhatsApp", type: "tel", placeholder: "(61) 99999-9999", autoComplete: "tel" },
] as const;

export default function NR1LeadForm({ checkup }: { checkup: string }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sentHref, setSentHref] = useState("");
  const sendAlert = useServerFn(alertNewLead);
  const notification = useMutation({ mutationFn: sendAlert });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const read = (name: string) => String(form.get(name) ?? "");
    const data = {
      nome: read("nome"), cargo: read("cargo"), empresa: read("empresa"),
      email: read("email"), telefone: read("telefone"), mensagem: read("mensagem"),
      faturamento: "", trilha: "NR1" as const,
      custom_fields: { funcionarios: read("funcionarios"), estagio: read("estagio"), checkup, ...attributionFields() },
    };
    const parsed = leadSchema.safeParse(data);
    const qualified = nr1LeadSchema.safeParse(data);
    if (!parsed.success || !qualified.success) {
      const issues = !qualified.success ? qualified.error.issues : !parsed.success ? parsed.error.issues : [];
      const next: Record<string, string> = {};
      for (const issue of issues) next[String(issue.path[0])] ??= issue.message;
      setErrors(next);
      const first = event.currentTarget.elements.namedItem(Object.keys(next)[0] ?? "");
      if (first instanceof HTMLElement) first.focus();
      return;
    }
    setErrors({});
    const href = nr1WhatsAppUrl(parsed.data);
    trackLinkedInConversion("whatsapp");
    void saveLeadFromBrowser(parsed.data, "NR1");
    notification.mutate({ data: { ...parsed.data, trilha: "NR1" } });
    const win = window.open(href, "_blank");
    if (win) win.opener = null;
    else window.location.href = href;
    setSentHref(href);
  }

  return <div className="glass-panel rounded-3xl p-6 sm:p-9">
    {/* Keep the form mounted so correcting data preserves every entry. */}
    <form onSubmit={onSubmit} noValidate hidden={Boolean(sentHref)} aria-label="Pedido do diagnóstico NR-1">
      <div className="grid gap-5 sm:grid-cols-2">
        {fields.map((field) => <div key={field.name}>
          <label htmlFor={`nr1-${field.name}`} className="text-sm font-medium">{field.label}</label>
          <input id={`nr1-${field.name}`} name={field.name} type={field.type} autoComplete={field.autoComplete} placeholder={"placeholder" in field ? field.placeholder : undefined} required maxLength={field.name === "email" ? 255 : field.name === "telefone" ? 30 : field.name === "nome" ? 120 : 140} className={inputClass} aria-invalid={Boolean(errors[field.name])} aria-describedby={errors[field.name] ? `nr1-${field.name}-error` : undefined} />
          {errors[field.name] && <p id={`nr1-${field.name}-error`} role="alert" className="mt-2 text-sm text-destructive">{errors[field.name]}</p>}
        </div>)}
        {[{ name: "funcionarios", label: "Número de funcionários", options: employeeOptions }, { name: "estagio", label: "Onde vocês estão hoje?", options: stageOptions }].map((field) => <div key={field.name}>
          <label htmlFor={`nr1-${field.name}`} className="text-sm font-medium">{field.label}</label>
          <select id={`nr1-${field.name}`} name={field.name} required defaultValue="" className={inputClass} aria-invalid={Boolean(errors[field.name])} aria-describedby={errors[field.name] ? `nr1-${field.name}-error` : undefined}>
            <option value="" disabled>Selecione</option>{field.options.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
          {errors[field.name] && <p id={`nr1-${field.name}-error`} role="alert" className="mt-2 text-sm text-destructive">{errors[field.name]}</p>}
        </div>)}
        <div className="sm:col-span-2"><label htmlFor="nr1-mensagem" className="text-sm font-medium">Algo que devemos saber? (opcional)</label><textarea id="nr1-mensagem" name="mensagem" rows={4} maxLength={1500} className={inputClass} /></div>
      </div>
      <input type="hidden" name="checkup" value={checkup} />
      <button type="submit" className="neon-glow mt-6 w-full cursor-pointer rounded-full bg-primary px-6 py-4 font-semibold text-primary-foreground transition hover:brightness-110">Pedir meu diagnóstico NR-1 →</button>
      <p className="mt-4 text-center text-xs leading-relaxed text-muted-foreground">Ao enviar, o WhatsApp abre com os seus dados já preenchidos. Usamos esses dados só para responder ao seu pedido, como explica a nossa <a href="/privacidade" target="_blank" rel="noopener" className="text-primary underline-offset-4 hover:underline">Política de Privacidade</a>.</p>
      <p className="mt-3 text-center text-sm"><a href={nr1DirectHref} target="_blank" rel="noopener noreferrer" className="text-primary underline-offset-4 hover:underline">Prefere falar direto? Chame no WhatsApp</a></p>
    </form>
    {sentHref && <div role="status" className="py-8 text-center"><WhatsAppIcon className="mx-auto h-10 w-10 text-primary" /><h3 className="font-display mt-5 text-2xl font-semibold">Abrimos o WhatsApp com os seus dados</h3><p className="mt-4 text-muted-foreground">É só tocar em enviar na conversa. O Geovane responde em até 24h.</p><a href={sentHref} target="_blank" rel="noopener noreferrer" className="mt-6 inline-block rounded-full bg-primary px-6 py-4 font-semibold text-primary-foreground">O WhatsApp não abriu? Toque aqui →</a><button type="button" onClick={() => setSentHref("")} className="mx-auto mt-5 block cursor-pointer text-sm text-primary underline underline-offset-4">Corrigir meus dados</button></div>}
  </div>;
}
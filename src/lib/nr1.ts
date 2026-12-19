import { leadSchema, type LeadInput } from "./leads.schema";
import { waHref } from "./contact";

export const employeeOptions = ["Até 19", "20 a 50", "51 a 100", "101 a 300", "Mais de 300"] as const;
export const stageOptions = ["Ainda não começamos", "Aplicamos só o questionário", "Temos inventário, mas sem plano de ação", "Já temos o ciclo e queremos revisar"] as const;

export function checkupResult(yes: number) {
  if (yes <= 2) return { title: "Gestão ainda não comprovada", text: "Hoje a empresa teria dificuldade para mostrar o ciclo que a NR-1 pede. Dá para organizar isso em 90 dias." };
  if (yes <= 5) return { title: "Ciclo incompleto", text: "Há lacunas que um auditor fiscal pode apontar. Vale fechar o que falta antes que vire urgência." };
  return { title: "Ciclo completo", text: "Ótimo sinal. Uma revisão externa ajuda a manter as evidências em dia e a liderança alinhada." };
}

export const nr1LeadSchema = leadSchema.refine(
  (data) => employeeOptions.some((option) => option === data.custom_fields?.["funcionarios"]),
  { path: ["funcionarios"], message: "Selecione o número de funcionários." },
).refine(
  (data) => stageOptions.some((option) => option === data.custom_fields?.["estagio"]),
  { path: ["estagio"], message: "Selecione onde vocês estão hoje." },
);

export function nr1WhatsAppUrl(data: LeadInput) {
  const fields = data.custom_fields ?? {};
  return waHref([
    "Olá, Geovane! Vim pela página NR-1 da NERVVUS e quero o diagnóstico da minha empresa.",
    `• Nome: ${data.nome}`,
    `• Cargo: ${data.cargo}`,
    `• Empresa: ${data.empresa}`,
    `• Funcionários: ${fields["funcionarios"] ?? ""}`,
    `• Onde estamos: ${fields["estagio"] ?? ""}`,
    ...(fields["checkup"] ? [`• Check-up: ${fields["checkup"]}`] : []),
    `• E-mail: ${data.email}`,
    `• WhatsApp: ${data.telefone}`,
    ...(data.mensagem ? [`• Contexto: ${data.mensagem}`] : []),
  ].join("\n"));
}
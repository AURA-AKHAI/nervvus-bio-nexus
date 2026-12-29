/**
 * Importa a planilha de leads baixada do Campaign Manager do LinkedIn
 * (Formulários de geração de leads → Baixar leads) para o formato do /painel.
 * Aceita cabeçalhos em inglês ou português, separador vírgula, ponto e vírgula
 * ou tabulação, e o BOM do Excel. Sem dependências: testável com bun test.
 */
import { mapLinkedInLead } from "./linkedin-leads";
import type { LeadInput } from "./leads.schema";

/** Lê um CSV respeitando aspas, quebras de linha dentro de aspas e "" escapado. */
export function parseCSV(raw: string): string[][] {
  const text = raw.replace(/^\ufeff/, "");
  const firstLine = text.split(/\r?\n/, 1)[0] ?? "";
  const counts = [",", ";", "\t"].map((d) => [d, firstLine.split(d).length] as const);
  const sep = counts.sort((a, b) => b[1] - a[1])[0]?.[0] ?? ",";

  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && cell === "") quoted = true;
    else if (c === sep) {
      row.push(cell);
      cell = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      if (row.some((v) => v.trim())) rows.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  row.push(cell);
  if (row.some((v) => v.trim())) rows.push(row);
  return rows;
}

export const normalizeHeader = (h: string) =>
  h
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

type Key =
  | "firstName"
  | "lastName"
  | "email"
  | "phone"
  | "company"
  | "jobTitle"
  | "employees"
  | "campaign"
  | "ad"
  | "form"
  | "leadId"
  | "submittedAt";

/** Ordem importa: regras exatas antes das amplas, para "nome" não pegar "nome da empresa". */
const RULES: [Key, (h: string) => boolean][] = [
  ["employees", (h) => /funcionario|employees|tamanho da empresa|company size/.test(h)],
  ["leadId", (h) => /^(lead id|id do lead|id|lead)$/.test(h)],
  ["email", (h) => /e ?mail/.test(h)],
  ["phone", (h) => /phone|telefone|celular|whatsapp/.test(h)],
  ["firstName", (h) => /^(first name|nome|primeiro nome)$/.test(h)],
  ["lastName", (h) => /^(last name|sobrenome|ultimo nome)$/.test(h)],
  ["company", (h) => /^(company|company name|empresa|nome da empresa)$/.test(h)],
  ["jobTitle", (h) => /^(job title|title|cargo|titulo do cargo)$/.test(h)],
  ["campaign", (h) => /campaign|campanha/.test(h)],
  ["ad", (h) => /^(ad|ad name|anuncio|nome do anuncio|creative|criativo)/.test(h)],
  ["form", (h) => /form|formulario/.test(h)],
  ["submittedAt", (h) => /^(date|data|submitted|submitted at|enviado em|data de envio)/.test(h)],
];

/** Para cada coluna, qual campo do lead ela representa (ou nenhum). */
export function mapHeaders(headers: string[]): (Key | null)[] {
  const used = new Set<Key>();
  return headers.map((raw) => {
    const h = normalizeHeader(raw);
    for (const [key, test] of RULES) {
      if (!used.has(key) && test(h)) {
        used.add(key);
        return key;
      }
    }
    return null;
  });
}

export type ImportRow =
  { ok: true; line: number; lead: LeadInput } | { ok: false; line: number; error: string };

/** Converte a planilha inteira; cada linha vira um lead válido ou um erro com o número da linha. */
export function leadsFromLinkedInCSV(raw: string): ImportRow[] {
  const [header, ...body] = parseCSV(raw);
  if (!header) return [];
  const keys = mapHeaders(header);
  return body.map((cells, i) => {
    const payload: Record<string, string> = {};
    keys.forEach((k, col) => {
      if (k) payload[k] = cells[col] ?? "";
    });
    const mapped = mapLinkedInLead(payload);
    const line = i + 2;
    if (!mapped.ok) return { ok: false, line, error: mapped.error };
    mapped.lead.custom_fields = { ...mapped.lead.custom_fields, origem_envio: "linkedin-planilha" };
    return { ok: true, line, lead: mapped.lead };
  });
}

/**
 * Chaves para não importar o mesmo lead duas vezes: o id do LinkedIn (quando
 * houver) e o par e-mail + empresa. Um lead é repetido se qualquer chave bater.
 */
export function leadKeys(lead: {
  email: string | null;
  empresa: string | null;
  custom_fields?: Record<string, unknown> | null;
}) {
  const keys = [
    `em:${(lead.email ?? "").trim().toLowerCase()}|${(lead.empresa ?? "").trim().toLowerCase()}`,
  ];
  const id = String(lead.custom_fields?.["linkedin_lead_id"] ?? "").trim();
  if (id) keys.push(`id:${id}`);
  return keys;
}

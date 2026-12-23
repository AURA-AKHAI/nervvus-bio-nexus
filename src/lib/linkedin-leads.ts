/**
 * Leads do formulário nativo do LinkedIn (Lead Gen Forms) entrando no /painel.
 *
 * O Make (ou Zapier) lê cada resposta do formulário no LinkedIn e faz um POST
 * em /api/leads/linkedin com um JSON simples. Este módulo valida o segredo,
 * converte o JSON no mesmo formato de lead do site e devolve o que gravar.
 * Sem dependências de servidor: testável com bun test.
 */
import { leadSchema, type LeadInput } from "./leads.schema";

export const SECRET_HEADER = "x-nervvus-secret";

type Payload = Record<string, unknown>;

const text = (v: unknown, max = 140) =>
  (typeof v === "string" || typeof v === "number" ? String(v) : "")
    .replace(/[\r\n\t]+/g, " ")
    .trim()
    .slice(0, max);

/** Primeiro valor preenchido entre os nomes aceitos (inglês do LinkedIn ou português). */
function pick(p: Payload, keys: string[], max?: number) {
  for (const k of keys) {
    const v = text(p[k], max);
    if (v) return v;
  }
  return "";
}

/** Comparação em tempo constante, para o segredo não vazar por medição de tempo. */
export function safeEqual(a: string, b: string) {
  if (!a || !b) return false;
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

/** Telefone do LinkedIn (ex.: "+55 61 99999-9999") no formato aceito pelo painel. */
export function cleanPhone(raw: string) {
  return raw
    .replace(/[^0-9+()\s-]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 30);
}

export type LinkedInLeadResult =
  { ok: true; lead: LeadInput } | { ok: false; status: number; error: string };

/** Converte o JSON enviado pelo Make em um lead do painel (trilha NR-1 por padrão). */
export function mapLinkedInLead(p: Payload): LinkedInLeadResult {
  const first = pick(p, ["firstName", "first_name", "nome"], 60);
  const last = pick(p, ["lastName", "last_name", "sobrenome"], 60);
  const nome =
    pick(p, ["fullName", "full_name", "nome_completo"], 120) || `${first} ${last}`.trim();

  const funcionarios = pick(
    p,
    ["employees", "companySize", "funcionarios", "numero_de_funcionarios"],
    60,
  );
  const custom: Record<string, string> = {
    funcionarios,
    estagio: pick(p, ["stage", "estagio"], 120),
    origem_canal: "linkedin",
    origem_midia: "lead-gen-form",
    origem_campanha: pick(p, ["campaign", "campaignName", "campanha"], 120),
    origem_anuncio: pick(p, ["ad", "adName", "creative", "anuncio"], 120),
    origem_formulario: pick(p, ["form", "formName", "formulario"], 120),
    origem_envio: "linkedin",
    linkedin_lead_id: pick(p, ["leadId", "lead_id", "id"], 120),
    linkedin_enviado_em: pick(p, ["submittedAt", "submitted_at", "createdAt", "data"], 40),
  };

  const trilhaRaw = pick(p, ["trilha"], 10).toUpperCase();
  const trilha =
    (["PRISMA", "VECTIS", "HELIX", "NR1"] as const).find((t) => t === trilhaRaw) ?? "NR1";

  const candidate = {
    nome,
    email: pick(p, ["email", "emailAddress", "workEmail", "e-mail"], 255).toLowerCase(),
    telefone: cleanPhone(pick(p, ["phone", "phoneNumber", "telefone", "whatsapp"], 40)),
    empresa: pick(p, ["company", "companyName", "empresa"], 140),
    cargo: pick(p, ["jobTitle", "title", "cargo"], 140),
    faturamento: "",
    mensagem: pick(p, ["message", "mensagem"], 1500),
    trilha,
    custom_fields: Object.fromEntries(Object.entries(custom).filter(([, v]) => v)),
  };

  const parsed = leadSchema.safeParse(candidate);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return {
      ok: false,
      status: 422,
      error: `Campo inválido: ${String(issue?.path[0] ?? "?")} (${issue?.message ?? "erro"})`,
    };
  }
  return { ok: true, lead: parsed.data };
}

export type LinkedInDeps = {
  secret: string | undefined;
  save: (lead: LeadInput) => Promise<boolean>;
  alert: (lead: LeadInput) => Promise<unknown>;
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

/** Recebe o POST do Make: confere o segredo, grava o lead e dispara o alerta. */
export async function handleLinkedInLead(request: Request, deps: LinkedInDeps): Promise<Response> {
  const secret = deps.secret?.trim();
  if (!secret || secret.length < 24)
    return json(503, { ok: false, error: "Integração não configurada." });
  if (!safeEqual(request.headers.get(SECRET_HEADER)?.trim() ?? "", secret))
    return json(401, { ok: false, error: "Não autorizado." });

  const raw = await request.text();
  if (raw.length > 20_000) return json(413, { ok: false, error: "Corpo grande demais." });
  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return json(400, { ok: false, error: "JSON inválido." });
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload))
    return json(400, { ok: false, error: "Envie um objeto JSON." });

  const mapped = mapLinkedInLead(payload as Payload);
  if (!mapped.ok) return json(mapped.status, { ok: false, error: mapped.error });

  const saved = await deps.save(mapped.lead);
  if (!saved) return json(502, { ok: false, error: "Não foi possível gravar o lead." });
  await deps.alert(mapped.lead).catch(() => undefined);
  return json(201, { ok: true });
}

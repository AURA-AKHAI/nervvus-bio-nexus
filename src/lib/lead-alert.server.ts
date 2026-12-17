import type { LeadInput } from "./leads.schema";

/**
 * Sends a lead alert from contato@ to contato@ through the Hostinger Mail API.
 * The token lives only in the server's environment (HOSTINGER_MAIL_API_TOKEN),
 * scoped to that one mailbox. The recipient is fixed: visitors cannot choose it.
 */

const API = "https://api.mail.hostinger.com/api/v1/mailboxes";
const TO = "contato@nervvus.com";

const TRILHA: Record<string, string> = {
  PRISMA: "Mentoria PRISMA",
  VECTIS: "Trilha VECTIS",
  HELIX: "Mentoria HÉLIX",
};

// Simple in-memory limits: enough to stop someone flooding the inbox.
const perIp = new Map<string, number[]>();
let global: number[] = [];
const WINDOW_MS = 60 * 60 * 1000;

function allowed(ip: string) {
  const now = Date.now();
  global = global.filter((t) => now - t < WINDOW_MS);
  const mine = (perIp.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (global.length >= 60 || mine.length >= 5) return false;
  mine.push(now);
  global.push(now);
  perIp.set(ip, mine);
  if (perIp.size > 5000) perIp.clear();
  return true;
}

const clean = (v: unknown) =>
  String(v ?? "")
    .replace(/[\r\n]+/g, " ")
    .trim();

export function buildLeadAlert(data: LeadInput) {
  const trilha = data.trilha ? (TRILHA[data.trilha] ?? data.trilha) : "";
  const subject = `Novo lead do site: ${clean(data.nome)} — ${clean(data.empresa)}${
    trilha ? ` (${trilha})` : ""
  }`.slice(0, 200);

  const lines = [
    `Nome: ${clean(data.nome)}`,
    `E-mail: ${clean(data.email).toLowerCase()}`,
    `Telefone: ${clean(data.telefone)}`,
    `Empresa: ${clean(data.empresa)}`,
    `Cargo: ${clean(data.cargo)}`,
    `Faturamento: ${clean(data.faturamento) || "-"}`,
    `Trilha: ${trilha || "-"}`,
  ];
  const custom = Object.entries(data.custom_fields ?? {}).filter(([, v]) => clean(v));
  const text = [
    "Novo lead pelo formulário do site.",
    "",
    ...lines,
    "",
    "Mensagem:",
    (data.mensagem ?? "").trim() || "-",
    ...(custom.length
      ? [
          "",
          "Respostas da trilha:",
          ...custom.map(([k, v]) => `- ${k.replace(/_/g, " ")}: ${clean(v)}`),
        ]
      : []),
    "",
    "Painel: https://nervvus.com/painel",
  ].join("\n");

  return { subject, text };
}

export async function sendLeadAlert(
  data: LeadInput,
  ip: string,
): Promise<"sent" | "skipped" | "failed"> {
  const token = process.env["HOSTINGER_MAIL_API_TOKEN"]?.trim();
  const mailbox = process.env["HOSTINGER_MAILBOX_ID"]?.trim();
  if (!token || !mailbox || !/^AC[a-zA-Z0-9]+$/.test(mailbox)) return "skipped";
  if (!allowed(ip)) return "skipped";

  const { subject, text } = buildLeadAlert(data);
  try {
    const res = await fetch(`${API}/${mailbox}/send`, {
      method: "POST",
      redirect: "error",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ to: [TO], displayName: "Site NERVVUS", subject, text }),
      signal: AbortSignal.timeout(10_000),
    });
    await res.body?.cancel();
    if (!res.ok) {
      console.error("[lead-alert] send failed", res.status);
      return "failed";
    }
    return "sent";
  } catch {
    console.error("[lead-alert] send error");
    return "failed";
  }
}

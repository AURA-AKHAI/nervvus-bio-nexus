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
  NR1: "Programa NR-1",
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
          "Respostas e origem do lead:",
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

const ALERT_SUBJECT = /^Novo lead do site:/i;

/**
 * Marks (or unmarks) as \Answered the alert emails of one lead in contato@,
 * so the Radar shows the lead as handled once its status leaves "novo".
 */
export async function setAlertAnswered(
  email: string,
  answered: boolean,
): Promise<"updated" | "none" | "skipped" | "failed"> {
  const token = process.env["HOSTINGER_MAIL_API_TOKEN"]?.trim();
  const mailbox = process.env["HOSTINGER_MAILBOX_ID"]?.trim();
  if (!token || !mailbox || !/^AC[a-zA-Z0-9]+$/.test(mailbox)) return "skipped";
  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
  const needle = `E-mail: ${email.trim().toLowerCase()}`;
  let touched = 0;
  try {
    for (const folder of ["INBOX", "INBOX.Junk"]) {
      const base = `${API}/${mailbox}/folders/${encodeURIComponent(folder)}/messages`;
      const found = await fetch(`${base}/search?perPage=50`, {
        method: "POST",
        redirect: "error",
        headers,
        body: JSON.stringify({ body: needle }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!found.ok) {
        await found.body?.cancel();
        if (folder === "INBOX") return "failed";
        continue;
      }
      const json = (await found.json()) as { data?: { uid?: number; subject?: string }[] };
      const uids = (json.data ?? [])
        .filter((m) => Number.isInteger(m.uid) && ALERT_SUBJECT.test(m.subject ?? ""))
        .map((m) => m.uid as number)
        .slice(0, 100);
      if (!uids.length) continue;
      const res = await fetch(`${base}/flags`, {
        method: "POST",
        redirect: "error",
        headers,
        body: JSON.stringify(
          answered ? { uids, addFlags: ["\\Answered"] } : { uids, removeFlags: ["\\Answered"] },
        ),
        signal: AbortSignal.timeout(10_000),
      });
      await res.body?.cancel();
      if (!res.ok) return "failed";
      touched += uids.length;
    }
    return touched ? "updated" : "none";
  } catch {
    console.error("[lead-alert] flag update error");
    return "failed";
  }
}

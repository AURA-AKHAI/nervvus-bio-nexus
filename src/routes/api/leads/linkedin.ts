import { createFileRoute } from "@tanstack/react-router";
import type { LeadInput } from "@/lib/leads.schema";
import { handleLinkedInLead } from "@/lib/linkedin-leads";

/**
 * POST /api/leads/linkedin — recebe os leads do formulário nativo do LinkedIn
 * (via Make ou Zapier), grava no mesmo banco do /painel e avisa o contato@.
 * Protegido pelo segredo LINKEDIN_LEADS_SECRET, enviado no cabeçalho
 * x-nervvus-secret. Sem o segredo configurado no servidor, responde 503.
 */
async function saveLead(lead: LeadInput) {
  const url = import.meta.env["VITE_SUPABASE_URL"] || process.env["SUPABASE_URL"];
  const key =
    import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] || process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) return false;
  try {
    // Mesma regra de acesso do formulário do site: só insere, sempre como "novo".
    const res = await fetch(`${url}/rest/v1/lead_requests`, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        nome: lead.nome,
        email: lead.email.toLowerCase(),
        telefone: lead.telefone,
        empresa: lead.empresa,
        cargo: lead.cargo,
        faturamento: lead.faturamento || null,
        mensagem: lead.mensagem || null,
        trilha: lead.trilha ?? null,
        custom_fields: lead.custom_fields || {},
        origem: "landing_page",
      }),
      signal: AbortSignal.timeout(10_000),
    });
    await res.body?.cancel();
    if (!res.ok) console.error("[linkedin-leads] insert failed", res.status);
    return res.ok;
  } catch {
    console.error("[linkedin-leads] insert error");
    return false;
  }
}

async function alertLead(lead: LeadInput) {
  const { sendLeadAlert } = await import("@/lib/lead-alert.server");
  return sendLeadAlert(lead, `linkedin:${lead.email}`);
}

export const Route = createFileRoute("/api/leads/linkedin")({
  server: {
    handlers: {
      GET: () =>
        new Response(JSON.stringify({ ok: false, error: "Use POST." }), {
          status: 405,
          headers: { allow: "POST", "content-type": "application/json; charset=utf-8" },
        }),
      POST: ({ request }) =>
        handleLinkedInLead(request, {
          secret: process.env["LINKEDIN_LEADS_SECRET"],
          save: saveLead,
          alert: alertLead,
        }),
    },
  },
});

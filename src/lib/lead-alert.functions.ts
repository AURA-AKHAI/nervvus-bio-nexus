import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { leadSchema } from "./leads.schema";

/** Emails contato@ about a new lead, so the Radar and the phone see it. */
export const alertNewLead = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => leadSchema.parse(input))
  .handler(async ({ data }) => {
    const { getRequest } = await import("@tanstack/react-start/server");
    const { sendLeadAlert } = await import("./lead-alert.server");
    const req = getRequest();
    const ip =
      req?.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req?.headers.get("x-real-ip") ||
      "unknown";
    const result = await sendLeadAlert(data, ip);
    return { result };
  });

/**
 * Called by /painel after a status change. Only a signed-in panel admin can use
 * it: the user's own token is checked against the database rules.
 */
export const syncLeadAlertStatus = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ leadId: z.string().uuid() }).parse(input))
  .handler(async ({ data }) => {
    const { getRequest } = await import("@tanstack/react-start/server");
    const { setAlertAnswered } = await import("./lead-alert.server");
    const auth = getRequest()?.headers.get("authorization") ?? "";
    const url = import.meta.env["VITE_SUPABASE_URL"] || process.env["SUPABASE_URL"];
    const key =
      import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] || process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/.test(auth) || !url || !key)
      throw new Error("Unauthorized");
    const headers = { apikey: key, Authorization: auth, "Content-Type": "application/json" };

    const admin = await fetch(`${url}/rest/v1/rpc/is_panel_admin`, {
      method: "POST",
      headers,
      body: "{}",
    });
    if (!admin.ok || (await admin.json()) !== true) throw new Error("Unauthorized");

    const res = await fetch(
      `${url}/rest/v1/lead_requests?id=eq.${data.leadId}&select=email,status`,
      { headers },
    );
    const rows = res.ok ? ((await res.json()) as { email: string; status: string }[]) : [];
    const lead = rows[0];
    if (!lead) return { result: "none" as const };
    const result = await setAlertAnswered(lead.email, lead.status !== "novo");
    return { result };
  });

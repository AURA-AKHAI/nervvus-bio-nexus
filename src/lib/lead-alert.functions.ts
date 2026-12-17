import { createServerFn } from "@tanstack/react-start";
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

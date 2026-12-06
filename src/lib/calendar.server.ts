// Server-only helpers for the NERVVUS diagnostic scheduling (Google Calendar via gateway).
const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_calendar/calendar/v3";

export const TIME_ZONE = "America/Sao_Paulo";
export const SLOT_MINUTES = 45;
const SLOT_HOURS = [10, 11, 14, 15, 16];
const DAYS_AHEAD = 14;
const MAX_SLOTS = 12;

function gatewayHeaders() {
  const lovableKey = process.env["LOVABLE_API_KEY"];
  const connectionKey = process.env["GOOGLE_CALENDAR_API_KEY"];
  if (!lovableKey) throw new Error("LOVABLE_API_KEY is not configured");
  if (!connectionKey) throw new Error("GOOGLE_CALENDAR_API_KEY is not configured");
  return {
    Authorization: `Bearer ${lovableKey}`,
    "X-Connection-Api-Key": connectionKey,
    "Content-Type": "application/json",
  };
}

async function gatewayFetch(path: string, init?: RequestInit) {
  const response = await fetch(`${GATEWAY_URL}${path}`, {
    ...init,
    headers: gatewayHeaders(),
  });
  if (!response.ok) {
    const body = await response.text();
    console.error(`[calendar] gateway ${path} failed [${response.status}]: ${body}`);
    throw new Error(`Calendar request failed [${response.status}]: ${body}`);
  }
  if (response.status === 204) return null;
  return response.json() as Promise<any>;
}

/** Offset (in minutes) of TIME_ZONE at a given instant. */
function tzOffsetMinutes(date: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? "0");
  const asUtc = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour") % 24,
    get("minute"),
    get("second"),
  );
  return (asUtc - date.getTime()) / 60000;
}

/** Convert a wall-clock time in TIME_ZONE to the correct UTC instant. */
function zonedTimeToUtc(y: number, m: number, d: number, hour: number): Date {
  let guess = new Date(Date.UTC(y, m, d, hour, 0, 0));
  for (let i = 0; i < 2; i++) {
    const offset = tzOffsetMinutes(guess);
    guess = new Date(Date.UTC(y, m, d, hour, 0, 0) - offset * 60000);
  }
  return guess;
}

function localParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return {
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
    weekday: get("weekday"),
  };
}

export type Slot = { start: string; end: string };

function candidateSlots(): Slot[] {
  const now = Date.now();
  const slots: Slot[] = [];
  for (let offset = 1; offset <= DAYS_AHEAD; offset++) {
    const dayRef = new Date(now + offset * 86400000);
    const { year, month, day, weekday } = localParts(dayRef);
    if (weekday === "Sat" || weekday === "Sun") continue;
    for (const hour of SLOT_HOURS) {
      const start = zonedTimeToUtc(year, month - 1, day, hour);
      if (start.getTime() <= now) continue;
      slots.push({
        start: start.toISOString(),
        end: new Date(start.getTime() + SLOT_MINUTES * 60000).toISOString(),
      });
    }
  }
  return slots;
}

export async function listAvailableSlots(): Promise<Slot[]> {
  const candidates = candidateSlots();
  if (candidates.length === 0) return [];

  let busy: { start: string; end: string }[] = [];
  try {
    const data = await gatewayFetch("/freeBusy", {
      method: "POST",
      body: JSON.stringify({
        timeMin: candidates[0]!.start,
        timeMax: candidates[candidates.length - 1]!.end,
        timeZone: TIME_ZONE,
        items: [{ id: "primary" }],
      }),
    });
    busy = data?.calendars?.primary?.busy ?? [];
  } catch (error) {
    console.error("[calendar] freeBusy unavailable, showing all slots", error);
  }

  const free = candidates.filter((slot) => {
    const s = Date.parse(slot.start);
    const e = Date.parse(slot.end);
    return !busy.some((b) => s < Date.parse(b.end) && e > Date.parse(b.start));
  });

  return free.slice(0, MAX_SLOTS);
}

export async function createDiagnosticEvent(params: {
  start: string;
  end: string;
  nome: string;
  email: string;
  empresa: string;
  telefone: string;
  mensagem?: string | null;
  manageUrl: string;
}) {
  // sendUpdates=all: Google emails the official invitation to the attendee,
  // which adds the event to their Google Calendar when accepted.
  const data = await gatewayFetch(
    "/calendars/primary/events?conferenceDataVersion=1&sendUpdates=all",
    {
      method: "POST",
      body: JSON.stringify({
        summary: `Diagnóstico Neuro-Estratégico — ${params.nome}`,
        description: [
          `Lead: ${params.nome}`,
          `Empresa: ${params.empresa}`,
          `E-mail: ${params.email}`,
          `Telefone: ${params.telefone}`,
          params.mensagem ? `Contexto: ${params.mensagem}` : null,
          `Gerir, alterar ou cancelar o agendamento (mín. 24h de antecedência): ${params.manageUrl}`,
        ]
          .filter(Boolean)
          .join("\n"),
        start: { dateTime: params.start, timeZone: TIME_ZONE },
        end: { dateTime: params.end, timeZone: TIME_ZONE },
        attendees: [{ email: params.email, displayName: params.nome }],
        conferenceData: {
          createRequest: {
            requestId: `nervvus-${Date.now()}`,
            conferenceSolutionKey: { type: "hangoutsMeet" },
          },
        },
      }),
    },
  );

  return {
    id: String(data?.id ?? ""),
    url: String(data?.hangoutLink ?? data?.htmlLink ?? ""),
  };
}

export async function deleteDiagnosticEvent(eventId: string) {
  // sendUpdates=all: Google emails the cancellation notice to the attendee.
  await gatewayFetch(
    `/calendars/primary/events/${encodeURIComponent(eventId)}?sendUpdates=all`,
    { method: "DELETE" },
  );
}

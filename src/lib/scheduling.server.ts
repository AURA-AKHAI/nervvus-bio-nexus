// Server-only business rules for diagnostic booking management.
export const MIN_NOTICE_HOURS = 24;

/** Cancel/reschedule requires the booking to be at least MIN_NOTICE_HOURS away. */
export function assertMinNotice(agendadoEm: string | null) {
  if (!agendadoEm) {
    throw new Error("Este agendamento não possui data definida.");
  }
  const hoursUntil = (Date.parse(agendadoEm) - Date.now()) / 3_600_000;
  if (hoursUntil < MIN_NOTICE_HOURS) {
    throw new Error(
      `Alterações ou cancelamentos exigem pelo menos ${MIN_NOTICE_HOURS}h de antecedência.`,
    );
  }
}

/** Reject past dates, out-of-hours times and already-booked slots (server-side). */
export async function assertSlotAvailable(start: string, end: string) {
  const { listAvailableSlots } = await import("./calendar.server");
  const slots = await listAvailableSlots();
  const valid = slots.some((slot) => slot.start === start && slot.end === end);
  if (!valid) {
    throw new Error("Horário inválido ou já indisponível. Escolha outro horário.");
  }
}

/** Best-effort absolute origin of the current request (for links inside calendar invites). */
export async function requestOrigin(): Promise<string> {
  try {
    const { getRequestUrl } = await import("@tanstack/react-start/server");
    return getRequestUrl().origin;
  } catch {
    return "";
  }
}

export function manageUrlFor(token: string, origin: string): string {
  const path = `/gerir/${token}`;
  return origin ? `${origin}${path}` : path;
}

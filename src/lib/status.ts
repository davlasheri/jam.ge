import type { Fine, Inspection, InspectionState } from "./types";

const DAY = 24 * 60 * 60 * 1000;

/** Days from `now` until `iso` (negative when in the past), rounded up. */
export function daysUntil(iso: string, now: Date = new Date()): number {
  return Math.ceil((new Date(iso).getTime() - now.getTime()) / DAY);
}

/** Classify an inspection due date. "expiring" = due within `warnDays`. */
export function inspectionState(dueDate: string | undefined, now = new Date(), warnDays = 30): InspectionState {
  if (!dueDate) return "unknown";
  const d = daysUntil(dueDate, now);
  if (d < 0) return "expired";
  if (d <= warnDays) return "expiring";
  return "valid";
}

export function withInspectionState(i: Inspection, now = new Date()): Inspection {
  if (i.state === "not_required") return i;
  return { ...i, state: inspectionState(i.dueDate, now) };
}

/** What the user would pay today for a fine, taking an active discount into account. */
export function amountDueToday(f: Fine, now = new Date()): number {
  if (f.paid) return 0;
  if (f.discountedAmount != null && f.discountDeadline && daysUntil(f.discountDeadline, now) >= 0) {
    return f.discountedAmount;
  }
  return f.amount;
}

export function totalDue(fines: Fine[], now = new Date()): number {
  return fines.reduce((sum, f) => sum + amountDueToday(f, now), 0);
}

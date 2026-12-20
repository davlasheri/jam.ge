/**
 * Georgian plate formats:
 *  - current: two letters, three digits, two letters (AA-123-BB)
 *  - older:   three letters, three digits (AAA-123)
 * Plates use Latin letters. Input may contain spaces, dashes or lower case.
 */
const CURRENT = /^([A-Z]{2})(\d{3})([A-Z]{2})$/;
const OLD = /^([A-Z]{3})(\d{3})$/;

export function normalizePlate(input: string): string | null {
  const compact = input.toUpperCase().replace(/[\s-]/g, "");
  let m = compact.match(CURRENT);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = compact.match(OLD);
  if (m) return `${m[1]}-${m[2]}`;
  return null;
}

/** Tech passport numbers are alphanumeric; accept 6–15 characters after removing spaces. */
export function normalizeTechPassport(input: string): string | null {
  const compact = input.toUpperCase().replace(/\s/g, "");
  return /^[A-Z0-9]{6,15}$/.test(compact) ? compact : null;
}

export function parseYear(input: unknown): number | undefined {
  const n = typeof input === "number" ? input : Number(input);
  if (!Number.isInteger(n)) return undefined;
  const max = new Date().getFullYear() + 1;
  return n >= 1950 && n <= max ? n : undefined;
}

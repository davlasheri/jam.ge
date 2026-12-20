export function formatDate(iso: string): string {
  const d = new Date(iso);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}.${mm}.${d.getFullYear()}`;
}

export function formatGel(n: number): string {
  return `${n.toLocaleString("ka-GE", { maximumFractionDigits: 2 })} ₾`;
}

export function formatMoney(n: number, currency: "USD" | "GEL"): string {
  return currency === "GEL" ? formatGel(n) : `$${n.toLocaleString("en-US")}`;
}

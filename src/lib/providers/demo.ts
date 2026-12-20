import type { Fine, VehicleQuery } from "../types";
import type { FinesProvider, InspectionProvider, MarketValueProvider } from "./types";

/**
 * Demo data so the app can be used and designed before the real sources are
 * wired up. Output is deterministic per plate, so a car always shows the same data.
 */
function seed(text: string): () => number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

const iso = (offsetDays: number) => new Date(Date.now() + offsetDays * 86400000).toISOString();

const PATROL = [
  { article: "125-ე მუხლი, ნაწ. 1", reason: "მოძრაობის წესების დარღვევა", amount: 50 },
  { article: "118-ე მუხლი", reason: "გაუმართავი სატრანსპორტო საშუალება", amount: 50 },
];
const CAMERA = [
  { article: "125-ე მუხლი, ნაწ. 6", reason: "სიჩქარის გადაჭარბება (+20 კმ/სთ)", amount: 50 },
  { article: "121-ე მუხლი", reason: "წითელ შუქზე გავლა", amount: 100 },
];
const PLACES = ["თბილისი, რუსთაველის გამზ.", "თბილისი, ვაჟა-ფშაველას გამზ.", "ბათუმი, ჭავჭავაძის ქ.", "მცხეთა-თბილისის გზა"];

export const demoFines: FinesProvider = {
  name: "demo",
  async getFines(q: VehicleQuery): Promise<Fine[]> {
    const r = seed(q.plate);
    const count = Math.floor(r() * 4); // 0–3 fines
    const fines: Fine[] = [];
    for (let i = 0; i < count; i++) {
      const kind = r();
      const ageDays = Math.floor(r() * 40);
      const place = PLACES[Math.floor(r() * PLACES.length)];
      if (kind < 0.4) {
        const t = CAMERA[Math.floor(r() * CAMERA.length)];
        fines.push({
          id: `${q.plate}-c${i}`,
          source: "camera",
          issuer: "შსს — ვიდეოკამერა",
          amount: t.amount,
          discountedAmount: t.amount / 2,
          discountDeadline: iso(30 - ageDays),
          issuedAt: iso(-ageDays),
          article: t.article,
          reason: t.reason,
          location: place,
          paid: false,
        });
      } else if (kind < 0.7) {
        const t = PATROL[Math.floor(r() * PATROL.length)];
        fines.push({
          id: `${q.plate}-p${i}`,
          source: "patrol",
          issuer: "შსს — საპატრულო პოლიცია",
          amount: t.amount,
          issuedAt: iso(-ageDays),
          article: t.article,
          reason: t.reason,
          location: place,
          paid: false,
        });
      } else {
        fines.push({
          id: `${q.plate}-k${i}`,
          source: "parking",
          issuer: "თბილისის მერია — პარკირება",
          amount: 50,
          issuedAt: iso(-ageDays),
          reason: "პარკირების წესის დარღვევა",
          location: place,
          paid: false,
        });
      }
    }
    return fines;
  },
};

export const demoInspection: InspectionProvider = {
  name: "demo",
  async getInspection(q) {
    const r = seed(`${q.plate}:pti`);
    const dueInDays = Math.floor(r() * 400) - 60; // some expired, some expiring, most valid
    return { state: "unknown", dueDate: iso(dueInDays).slice(0, 10), lastInspectionDate: iso(dueInDays - 365).slice(0, 10) };
  },
};

export const demoMarketValue: MarketValueProvider = {
  name: "demo",
  async getMarketValue(q) {
    if (!q.make || !q.model || !q.year) return undefined;
    const r = seed(`${q.make}${q.model}${q.year}`.toLowerCase());
    const age = Math.max(0, new Date().getFullYear() - q.year);
    const median = Math.round((28000 * Math.pow(0.88, age) * (0.7 + r() * 0.6)) / 100) * 100;
    return {
      currency: "USD",
      low: Math.round((median * 0.8) / 100) * 100,
      median,
      high: Math.round((median * 1.2) / 100) * 100,
      sampleSize: 5 + Math.floor(r() * 40),
      source: "myauto.ge",
    };
  },
};

import { demoFines, demoInspection, demoMarketValue } from "./providers/demo";
import { policeFines, policeInspection } from "./providers/police";
import { ProviderNotConfiguredError, type FinesProvider, type InspectionProvider, type MarketValueProvider } from "./providers/types";
import { withInspectionState } from "./status";
import type { Fine, Inspection, MarketValue, SourceStatus, VehicleQuery, VehicleReport } from "./types";

/** DATA_SOURCE=live uses real sources; anything else (default) uses demo data. */
export function isDemo(): boolean {
  return process.env.DATA_SOURCE !== "live";
}

interface Providers {
  fines: FinesProvider[];
  inspection: InspectionProvider;
  marketValue: MarketValueProvider;
}

function providers(): Providers {
  if (isDemo()) return { fines: [demoFines], inspection: demoInspection, marketValue: demoMarketValue };
  // Parking (Tbilisi/Batumi) and myauto.ge adapters are added here as they are built.
  return { fines: [policeFines], inspection: policeInspection, marketValue: demoMarketValue };
}

function errorMessage(e: unknown): string {
  if (e instanceof ProviderNotConfiguredError) return "წყარო ჯერ არ არის დაკავშირებული";
  return "წყარო დროებით მიუწვდომელია";
}

async function track<T>(name: string, sources: SourceStatus[], fn: () => Promise<T>): Promise<T | undefined> {
  const checkedAt = new Date().toISOString();
  try {
    const v = await fn();
    sources.push({ name, ok: true, checkedAt });
    return v;
  } catch (e) {
    if (!(e instanceof ProviderNotConfiguredError)) console.error(`[${name}]`, e);
    sources.push({ name, ok: false, error: errorMessage(e), checkedAt });
    return undefined;
  }
}

export async function buildReport(q: VehicleQuery, now = new Date()): Promise<VehicleReport> {
  const p = providers();
  const sources: SourceStatus[] = [];

  const [fineLists, inspection, marketValue] = await Promise.all([
    Promise.all(p.fines.map((f) => track<Fine[]>(`ჯარიმები (${f.name})`, sources, () => f.getFines(q)))),
    track<Inspection>(`ტექდათვალიერება (${p.inspection.name})`, sources, () => p.inspection.getInspection(q)),
    track<MarketValue | undefined>(`საბაზრო ფასი (${p.marketValue.name})`, sources, () => p.marketValue.getMarketValue(q)),
  ]);

  const fines = fineLists.flatMap((l) => l ?? []).sort((a, b) => b.issuedAt.localeCompare(a.issuedAt));

  return {
    plate: q.plate,
    fines,
    inspection: inspection ? withInspectionState(inspection, now) : { state: "unknown" },
    marketValue,
    sources,
    demo: isDemo(),
  };
}

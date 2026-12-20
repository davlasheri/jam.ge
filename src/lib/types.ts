/** A car the user added to their list. Stored in the browser for now (no accounts yet). */
export interface Car {
  id: string;
  /** State registration plate, normalised to e.g. "AA-123-BB". */
  plate: string;
  /** Vehicle registration certificate ("tech passport") number. */
  techPassport: string;
  nickname?: string;
  /** Optional details used for the market value estimate. */
  make?: string;
  model?: string;
  year?: number;
  /** Insurance expiry, entered by the user (ISO date). No public registry exists. */
  insuranceExpiry?: string;
  addedAt: string;
}

export type FineSource = "patrol" | "camera" | "parking";

export interface Fine {
  id: string;
  source: FineSource;
  /** Issuing body shown to the user, e.g. "შსს საპატრულო პოლიცია". */
  issuer: string;
  /** Amount in GEL. */
  amount: number;
  /** Amount in GEL if paid before discountDeadline. */
  discountedAmount?: number;
  discountDeadline?: string;
  issuedAt: string;
  article?: string;
  reason?: string;
  location?: string;
  paid: boolean;
  /** Official page where the fine can be paid. */
  paymentUrl?: string;
}

export type InspectionState = "valid" | "expiring" | "expired" | "not_required" | "unknown";

export interface Inspection {
  state: InspectionState;
  /** Next inspection due date (ISO date). */
  dueDate?: string;
  lastInspectionDate?: string;
}

export interface MarketValue {
  currency: "USD" | "GEL";
  low: number;
  median: number;
  high: number;
  /** Number of comparable listings used. */
  sampleSize: number;
  source: "myauto.ge";
}

export interface SourceStatus {
  name: string;
  ok: boolean;
  /** Georgian message for the user when ok is false. */
  error?: string;
  checkedAt: string;
}

export interface VehicleReport {
  plate: string;
  fines: Fine[];
  inspection: Inspection;
  marketValue?: MarketValue;
  sources: SourceStatus[];
  /** True when data comes from the built-in demo provider, not real sources. */
  demo: boolean;
}

export interface VehicleQuery {
  plate: string;
  techPassport: string;
  make?: string;
  model?: string;
  year?: number;
}

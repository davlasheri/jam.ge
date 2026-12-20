import type { Fine, Inspection, MarketValue, VehicleQuery } from "../types";

/**
 * Each data source is an adapter so a real scraper can replace the demo one
 * without touching the UI or the API route.
 */
export interface FinesProvider {
  name: string;
  getFines(q: VehicleQuery): Promise<Fine[]>;
}

export interface InspectionProvider {
  name: string;
  getInspection(q: VehicleQuery): Promise<Inspection>;
}

export interface MarketValueProvider {
  name: string;
  /** Returns undefined when make/model/year are missing or no listings match. */
  getMarketValue(q: VehicleQuery): Promise<MarketValue | undefined>;
}

export class ProviderNotConfiguredError extends Error {
  constructor(provider: string) {
    super(`${provider} is not configured yet`);
    this.name = "ProviderNotConfiguredError";
  }
}

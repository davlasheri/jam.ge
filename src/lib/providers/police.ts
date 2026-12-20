import type { Fine, Inspection } from "../types";
import { ProviderNotConfiguredError, type FinesProvider, type InspectionProvider } from "./types";

/**
 * Live adapter for police.ge (Ministry of Internal Affairs): patrol and camera
 * fines, and technical inspection (PTI) status, looked up by plate + tech passport.
 *
 * TODO: the request format still has to be captured from the official site.
 * police.ge refuses requests from non-Georgian data-centre IPs, so this must run
 * on a server in Georgia (or behind a Georgian egress). Until then it throws
 * ProviderNotConfiguredError and the API reports the source as unavailable.
 */
export const policeFines: FinesProvider = {
  name: "police.ge",
  async getFines(): Promise<Fine[]> {
    throw new ProviderNotConfiguredError("police.ge fines");
  },
};

export const policeInspection: InspectionProvider = {
  name: "police.ge",
  async getInspection(): Promise<Inspection> {
    throw new ProviderNotConfiguredError("police.ge inspection");
  },
};

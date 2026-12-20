import type { Car, VehicleReport } from "./types";

/** True for the static GitHub Pages build, where there is no server. */
export const isStaticSite = process.env.NEXT_PUBLIC_STATIC === "true";

/** Fetch a car's report: from the server API, or computed in the browser on the static demo site. */
export async function fetchReport(car: Car): Promise<VehicleReport> {
  if (isStaticSite) {
    const { buildReport } = await import("./report");
    return buildReport({ plate: car.plate, techPassport: car.techPassport, make: car.make, model: car.model, year: car.year });
  }
  const res = await fetch("/api/vehicle", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ plate: car.plate, techPassport: car.techPassport, make: car.make, model: car.model, year: car.year }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "შეცდომა");
  return data;
}

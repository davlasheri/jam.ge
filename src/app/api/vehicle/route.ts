import { buildReport } from "@/lib/report";
import { normalizePlate, normalizeTechPassport, parseYear } from "@/lib/validate";

/**
 * POST /api/vehicle
 * Body: { plate, techPassport, make?, model?, year? }
 * Looks the car up on the server, because the official sites can't be called from the browser.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "არასწორი მოთხოვნა" }, { status: 400 });
  }

  const plate = normalizePlate(String(body.plate ?? ""));
  const techPassport = normalizeTechPassport(String(body.techPassport ?? ""));
  if (!plate) return Response.json({ error: "სახელმწიფო ნომერი არასწორია" }, { status: 400 });
  if (!techPassport) return Response.json({ error: "ტექპასპორტის ნომერი არასწორია" }, { status: 400 });

  const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim().slice(0, 60) : undefined);

  const report = await buildReport({
    plate,
    techPassport,
    make: str(body.make),
    model: str(body.model),
    year: parseYear(body.year),
  });

  return Response.json(report, { headers: { "Cache-Control": "no-store" } });
}

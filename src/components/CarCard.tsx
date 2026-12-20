"use client";

import { useEffect, useState } from "react";
import type { Car, Fine, InspectionState, VehicleReport } from "@/lib/types";
import { amountDueToday, daysUntil, inspectionState, totalDue } from "@/lib/status";
import { formatDate, formatGel, formatMoney } from "@/lib/format";

interface Props {
  car: Car;
  onRemove: () => void;
  onUpdate: (patch: Partial<Car>) => void;
}

const INSPECTION_LABEL: Record<InspectionState, { text: string; cls: string }> = {
  valid: { text: "მოქმედი", cls: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300" },
  expiring: { text: "მალე იწურება", cls: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300" },
  expired: { text: "ვადაგასული", cls: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300" },
  not_required: { text: "არ მოითხოვება", cls: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300" },
  unknown: { text: "უცნობია", cls: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300" },
};

const SOURCE_LABEL: Record<Fine["source"], string> = {
  patrol: "საპატრულო",
  camera: "კამერა",
  parking: "პარკირება",
};

function Badge({ state }: { state: InspectionState }) {
  const l = INSPECTION_LABEL[state];
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${l.cls}`}>{l.text}</span>;
}

function FineRow({ fine }: { fine: Fine }) {
  const due = amountDueToday(fine);
  const discountDays = fine.discountDeadline ? daysUntil(fine.discountDeadline) : null;
  const discountActive = fine.discountedAmount != null && discountDays != null && discountDays >= 0;
  return (
    <li className="space-y-1 py-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="mr-2 rounded bg-zinc-100 px-1.5 py-0.5 text-xs dark:bg-zinc-800">{SOURCE_LABEL[fine.source]}</span>
          <span className="font-medium">{fine.reason ?? fine.article}</span>
        </div>
        <div className="text-right font-semibold whitespace-nowrap">
          {formatGel(due)}
          {discountActive && <div className="text-xs font-normal text-zinc-500 line-through">{formatGel(fine.amount)}</div>}
        </div>
      </div>
      <div className="text-sm text-zinc-600 dark:text-zinc-400">
        {formatDate(fine.issuedAt)}
        {fine.location && ` · ${fine.location}`}
        {fine.article && ` · ${fine.article}`}
      </div>
      {discountActive && (
        <div className="text-sm text-amber-700 dark:text-amber-400">
          ფასდაკლება მოქმედებს {formatDate(fine.discountDeadline!)}-მდე ({discountDays} დღე)
        </div>
      )}
      {fine.paymentUrl && (
        <a href={fine.paymentUrl} target="_blank" rel="noreferrer" className="text-sm text-emerald-700 hover:underline dark:text-emerald-400">
          გადახდა ოფიციალურ საიტზე →
        </a>
      )}
    </li>
  );
}

export function CarCard({ car, onRemove, onUpdate }: Props) {
  const [report, setReport] = useState<VehicleReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/vehicle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plate: car.plate, techPassport: car.techPassport, make: car.make, model: car.model, year: car.year }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "შეცდომა");
        if (!cancelled) {
          setReport(data);
          setError(null);
        }
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "შეცდომა");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [car.plate, car.techPassport, car.make, car.model, car.year, refreshKey]);

  const load = () => {
    setLoading(true);
    setRefreshKey((k) => k + 1);
  };

  const unpaid = report?.fines.filter((f) => !f.paid) ?? [];
  const insurance = inspectionState(car.insuranceExpiry);
  const failed = report?.sources.filter((s) => !s.ok) ?? [];

  return (
    <article className="rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <header className="flex items-center justify-between gap-3 border-b border-zinc-100 p-4 dark:border-zinc-800">
        <div>
          <div className="inline-block rounded-md border-2 border-zinc-800 px-2 py-0.5 font-mono text-lg font-bold tracking-wider dark:border-zinc-300">{car.plate}</div>
          {(car.nickname || car.make) && (
            <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {car.nickname ?? [car.make, car.model, car.year].filter(Boolean).join(" ")}
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <button onClick={load} disabled={loading} className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-900">
            {loading ? "იტვირთება…" : "განახლება"}
          </button>
          <button onClick={onRemove} className="rounded-lg px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950" aria-label="წაშლა">
            წაშლა
          </button>
        </div>
      </header>

      {error && <p className="p-4 text-sm text-red-600">{error}</p>}

      {report && (
        <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
          <section className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-3">
            <div>
              <div className="text-xs text-zinc-500">გადასახდელი</div>
              <div className={`text-xl font-semibold ${unpaid.length ? "text-red-600" : "text-emerald-600"}`}>{formatGel(totalDue(report.fines))}</div>
              <div className="text-xs text-zinc-500">{unpaid.length} ჯარიმა</div>
            </div>
            <div>
              <div className="text-xs text-zinc-500">ტექდათვალიერება</div>
              <div className="mt-1"><Badge state={report.inspection.state} /></div>
              {report.inspection.dueDate && <div className="mt-1 text-xs text-zinc-500">ვადა: {formatDate(report.inspection.dueDate)}</div>}
            </div>
            <div>
              <div className="text-xs text-zinc-500">დაზღვევა</div>
              <div className="mt-1"><Badge state={insurance} /></div>
              <input
                type="date"
                value={car.insuranceExpiry ?? ""}
                onChange={(e) => onUpdate({ insuranceExpiry: e.target.value || undefined })}
                className="mt-1 w-full rounded border border-zinc-200 bg-transparent px-1 text-xs dark:border-zinc-700"
                aria-label="დაზღვევის ვადა"
              />
            </div>
          </section>

          {unpaid.length > 0 && (
            <section className="px-4">
              <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {unpaid.map((f) => <FineRow key={f.id} fine={f} />)}
              </ul>
            </section>
          )}

          {report.marketValue && (
            <section className="p-4">
              <div className="text-xs text-zinc-500">საბაზრო ფასი (myauto.ge, {report.marketValue.sampleSize} განცხადება)</div>
              <div className="text-lg font-semibold">{formatMoney(report.marketValue.median, report.marketValue.currency)}</div>
              <div className="text-xs text-zinc-500">
                {formatMoney(report.marketValue.low, report.marketValue.currency)} – {formatMoney(report.marketValue.high, report.marketValue.currency)}
              </div>
            </section>
          )}

          {failed.length > 0 && (
            <section className="p-4 text-xs text-amber-700 dark:text-amber-400">
              {failed.map((s) => <div key={s.name}>{s.name}: {s.error}</div>)}
            </section>
          )}
        </div>
      )}
    </article>
  );
}

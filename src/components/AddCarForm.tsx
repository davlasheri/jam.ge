"use client";

import { useState } from "react";
import { normalizePlate, normalizeTechPassport, parseYear } from "@/lib/validate";
import type { Car } from "@/lib/types";

interface Props {
  onAdd: (car: Omit<Car, "id" | "addedAt">) => boolean;
}

const input =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 dark:border-zinc-700 dark:bg-zinc-900";

export function AddCarForm({ onAdd }: Props) {
  const [plate, setPlate] = useState("");
  const [techPassport, setTechPassport] = useState("");
  const [nickname, setNickname] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [more, setMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const p = normalizePlate(plate);
    const t = normalizeTechPassport(techPassport);
    if (!p) return setError("სახელმწიფო ნომერი არასწორია. მაგ.: AA-123-BB");
    if (!t) return setError("ტექპასპორტის ნომერი არასწორია");
    const ok = onAdd({
      plate: p,
      techPassport: t,
      nickname: nickname.trim() || undefined,
      make: make.trim() || undefined,
      model: model.trim() || undefined,
      year: parseYear(year),
    });
    if (!ok) return setError("ეს მანქანა უკვე სიაშია");
    setPlate("");
    setTechPassport("");
    setNickname("");
    setMake("");
    setModel("");
    setYear("");
    setMore(false);
    setError(null);
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <h2 className="text-lg font-semibold">მანქანის დამატება</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1">
          <span className="text-sm text-zinc-600 dark:text-zinc-400">სახელმწიფო ნომერი</span>
          <input className={`${input} uppercase`} value={plate} onChange={(e) => setPlate(e.target.value)} placeholder="AA-123-BB" autoComplete="off" required />
        </label>
        <label className="space-y-1">
          <span className="text-sm text-zinc-600 dark:text-zinc-400">ტექპასპორტის ნომერი</span>
          <input className={`${input} uppercase`} value={techPassport} onChange={(e) => setTechPassport(e.target.value)} autoComplete="off" required />
        </label>
      </div>

      {more ? (
        <div className="grid gap-3 sm:grid-cols-4">
          <label className="space-y-1 sm:col-span-4">
            <span className="text-sm text-zinc-600 dark:text-zinc-400">სახელი (არასავალდებულო)</span>
            <input className={input} value={nickname} onChange={(e) => setNickname(e.target.value)} placeholder="მაგ.: ოჯახის მანქანა" />
          </label>
          <label className="space-y-1 sm:col-span-2">
            <span className="text-sm text-zinc-600 dark:text-zinc-400">მწარმოებელი</span>
            <input className={input} value={make} onChange={(e) => setMake(e.target.value)} placeholder="Toyota" />
          </label>
          <label className="space-y-1">
            <span className="text-sm text-zinc-600 dark:text-zinc-400">მოდელი</span>
            <input className={input} value={model} onChange={(e) => setModel(e.target.value)} placeholder="Prius" />
          </label>
          <label className="space-y-1">
            <span className="text-sm text-zinc-600 dark:text-zinc-400">წელი</span>
            <input className={input} value={year} onChange={(e) => setYear(e.target.value)} inputMode="numeric" placeholder="2015" />
          </label>
        </div>
      ) : (
        <button type="button" onClick={() => setMore(true)} className="text-sm text-emerald-700 hover:underline dark:text-emerald-400">
          + დეტალები საბაზრო ფასისთვის
        </button>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button type="submit" className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 font-medium text-white hover:bg-emerald-700 sm:w-auto">
        დამატება
      </button>
    </form>
  );
}

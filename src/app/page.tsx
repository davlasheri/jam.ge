"use client";

import { AddCarForm } from "@/components/AddCarForm";
import { CarCard } from "@/components/CarCard";
import { useCars } from "@/lib/storage";

export default function Home() {
  const { cars, add, update, remove } = useCars();
  const demo = process.env.NEXT_PUBLIC_DATA_SOURCE !== "live";

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-8">
      <header>
        <h1 className="text-3xl font-bold">Jam.ge</h1>
        <p className="text-zinc-600 dark:text-zinc-400">ჯარიმები, ტექდათვალიერება და დაზღვევა თქვენი მანქანებისთვის ერთ ადგილას</p>
      </header>

      {demo && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
          სადემონსტრაციო რეჟიმი: მონაცემები ჯერ არ არის რეალური.
        </div>
      )}

      <AddCarForm onAdd={add} />

      {cars.length === 0 ? (
        <p className="py-8 text-center text-zinc-500">სია ცარიელია. დაამატეთ პირველი მანქანა.</p>
      ) : (
        <div className="space-y-4">
          {cars.map((car) => (
            <CarCard key={car.id} car={car} onRemove={() => remove(car.id)} onUpdate={(p) => update(car.id, p)} />
          ))}
        </div>
      )}
    </main>
  );
}

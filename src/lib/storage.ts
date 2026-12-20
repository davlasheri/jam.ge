"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Car } from "./types";

const KEY = "jam.cars.v1";
const listeners = new Set<() => void>();
let cache: Car[] | null = null;
const EMPTY: Car[] = [];

function read(): Car[] {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as Car[]) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(cars: Car[]) {
  cache = cars;
  localStorage.setItem(KEY, JSON.stringify(cars));
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

/** The user's car list, kept in localStorage until accounts exist. */
export function useCars() {
  const cars = useSyncExternalStore(subscribe, read, () => EMPTY);

  const add = useCallback((car: Omit<Car, "id" | "addedAt">) => {
    const list = read();
    if (list.some((c) => c.plate === car.plate)) return false;
    write([...list, { ...car, id: crypto.randomUUID(), addedAt: new Date().toISOString() }]);
    return true;
  }, []);

  const update = useCallback((id: string, patch: Partial<Car>) => {
    write(read().map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }, []);

  const remove = useCallback((id: string) => {
    write(read().filter((c) => c.id !== id));
  }, []);

  return { cars, add, update, remove };
}

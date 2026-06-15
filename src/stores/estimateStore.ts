"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Estimate, EstimateItem } from "@/types";

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

interface EstimateStore {
  estimates: Estimate[];
  addEstimate: (e: Omit<Estimate, "id" | "created_at" | "items">) => string;
  updateEstimate: (id: string, e: Partial<Omit<Estimate, "items">>) => void;
  deleteEstimate: (id: string) => void;
  addItem: (estimateId: string, item: Omit<EstimateItem, "id" | "estimate_id">) => void;
  updateItem: (estimateId: string, itemId: string, item: Partial<EstimateItem>) => void;
  deleteItem: (estimateId: string, itemId: string) => void;
}

export const useEstimateStore = create<EstimateStore>()(
  persist(
    (set) => ({
      estimates: [],
      addEstimate: (e) => {
        const id = uid();
        set((s) => ({
          estimates: [...s.estimates, { ...e, id, items: [], created_at: new Date().toISOString() }],
        }));
        return id;
      },
      updateEstimate: (id, e) =>
        set((s) => ({
          estimates: s.estimates.map((est) => (est.id === id ? { ...est, ...e } : est)),
        })),
      deleteEstimate: (id) =>
        set((s) => ({ estimates: s.estimates.filter((e) => e.id !== id) })),
      addItem: (estimateId, item) =>
        set((s) => ({
          estimates: s.estimates.map((est) => {
            if (est.id !== estimateId) return est;
            const newItem: EstimateItem = { ...item, id: uid(), estimate_id: estimateId };
            const items = [...est.items, newItem];
            const subtotal = items.reduce((a, i) => a + i.total, 0);
            const total = subtotal * (1 + est.markup_percent / 100);
            return { ...est, items, subtotal, total };
          }),
        })),
      updateItem: (estimateId, itemId, item) =>
        set((s) => ({
          estimates: s.estimates.map((est) => {
            if (est.id !== estimateId) return est;
            const items = est.items.map((i) => (i.id === itemId ? { ...i, ...item } : i));
            const subtotal = items.reduce((a, i) => a + i.total, 0);
            const total = subtotal * (1 + est.markup_percent / 100);
            return { ...est, items, subtotal, total };
          }),
        })),
      deleteItem: (estimateId, itemId) =>
        set((s) => ({
          estimates: s.estimates.map((est) => {
            if (est.id !== estimateId) return est;
            const items = est.items.filter((i) => i.id !== itemId);
            const subtotal = items.reduce((a, i) => a + i.total, 0);
            const total = subtotal * (1 + est.markup_percent / 100);
            return { ...est, items, subtotal, total };
          }),
        })),
    }),
    { name: "builder-os-estimates" }
  )
);

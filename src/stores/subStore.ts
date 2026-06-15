"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Subcontractor, Vendor } from "@/types";

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

interface SubStore {
  subs: Subcontractor[];
  vendors: Vendor[];
  addSub: (s: Omit<Subcontractor, "id">) => void;
  updateSub: (id: string, s: Partial<Subcontractor>) => void;
  deleteSub: (id: string) => void;
  addVendor: (v: Omit<Vendor, "id">) => void;
  updateVendor: (id: string, v: Partial<Vendor>) => void;
  deleteVendor: (id: string) => void;
}

export const useSubStore = create<SubStore>()(
  persist(
    (set) => ({
      subs: [],
      vendors: [],
      addSub: (s) =>
        set((state) => ({ subs: [...state.subs, { ...s, id: uid() }] })),
      updateSub: (id, s) =>
        set((state) => ({ subs: state.subs.map((sub) => (sub.id === id ? { ...sub, ...s } : sub)) })),
      deleteSub: (id) =>
        set((state) => ({ subs: state.subs.filter((s) => s.id !== id) })),
      addVendor: (v) =>
        set((state) => ({ vendors: [...state.vendors, { ...v, id: uid() }] })),
      updateVendor: (id, v) =>
        set((state) => ({ vendors: state.vendors.map((ven) => (ven.id === id ? { ...ven, ...v } : ven)) })),
      deleteVendor: (id) =>
        set((state) => ({ vendors: state.vendors.filter((v) => v.id !== id) })),
    }),
    { name: "builder-os-subs" }
  )
);

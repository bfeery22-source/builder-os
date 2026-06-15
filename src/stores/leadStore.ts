"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Lead } from "@/types";

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

interface LeadStore {
  leads: Lead[];
  addLead: (l: Omit<Lead, "id" | "created_at">) => void;
  updateLead: (id: string, l: Partial<Lead>) => void;
  deleteLead: (id: string) => void;
}

export const useLeadStore = create<LeadStore>()(
  persist(
    (set) => ({
      leads: [],
      addLead: (l) =>
        set((s) => ({ leads: [...s.leads, { ...l, id: uid(), created_at: new Date().toISOString() }] })),
      updateLead: (id, l) =>
        set((s) => ({ leads: s.leads.map((lead) => (lead.id === id ? { ...lead, ...l } : lead)) })),
      deleteLead: (id) =>
        set((s) => ({ leads: s.leads.filter((l) => l.id !== id) })),
    }),
    { name: "builder-os-leads" }
  )
);

"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Project, Task, BudgetItem, Permit } from "@/types";

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

interface ProjectStore {
  projects: Project[];
  tasks: Task[];
  budgetItems: BudgetItem[];
  permits: Permit[];

  addProject: (p: Omit<Project, "id" | "created_at" | "budget_spent" | "completion_percentage">) => string;
  updateProject: (id: string, p: Partial<Project>) => void;
  deleteProject: (id: string) => void;

  addTask: (t: Omit<Task, "id">) => void;
  updateTask: (id: string, t: Partial<Task>) => void;
  deleteTask: (id: string) => void;

  addBudgetItem: (b: Omit<BudgetItem, "id" | "variance" | "variance_percent">) => void;
  updateBudgetItem: (id: string, b: Partial<BudgetItem>) => void;
  deleteBudgetItem: (id: string) => void;

  addPermit: (p: Omit<Permit, "id">) => void;
  updatePermit: (id: string, p: Partial<Permit>) => void;
  deletePermit: (id: string) => void;
}

export const useProjectStore = create<ProjectStore>()(
  persist(
    (set) => ({
      projects: [],
      tasks: [],
      budgetItems: [],
      permits: [],

      addProject: (p) => {
        const id = uid();
        set((s) => ({
          projects: [...s.projects, {
            ...p,
            id,
            budget_spent: 0,
            completion_percentage: 0,
            created_at: new Date().toISOString(),
          }],
        }));
        return id;
      },
      updateProject: (id, p) =>
        set((s) => ({
          projects: s.projects.map((proj) => (proj.id === id ? { ...proj, ...p } : proj)),
        })),
      deleteProject: (id) =>
        set((s) => ({
          projects: s.projects.filter((p) => p.id !== id),
          tasks: s.tasks.filter((t) => t.project_id !== id),
          budgetItems: s.budgetItems.filter((b) => b.project_id !== id),
          permits: s.permits.filter((p) => p.project_id !== id),
        })),

      addTask: (t) =>
        set((s) => ({ tasks: [...s.tasks, { ...t, id: uid() }] })),
      updateTask: (id, t) =>
        set((s) => ({ tasks: s.tasks.map((task) => (task.id === id ? { ...task, ...t } : task)) })),
      deleteTask: (id) =>
        set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),

      addBudgetItem: (b) =>
        set((s) => ({
          budgetItems: [...s.budgetItems, {
            ...b,
            id: uid(),
            variance: b.budgeted - b.actual,
            variance_percent: b.budgeted > 0 ? ((b.budgeted - b.actual) / b.budgeted) * 100 : 0,
          }],
        })),
      updateBudgetItem: (id, b) =>
        set((s) => ({
          budgetItems: s.budgetItems.map((item) => {
            if (item.id !== id) return item;
            const updated = { ...item, ...b };
            updated.variance = updated.budgeted - updated.actual;
            updated.variance_percent = updated.budgeted > 0 ? ((updated.budgeted - updated.actual) / updated.budgeted) * 100 : 0;
            return updated;
          }),
        })),
      deleteBudgetItem: (id) =>
        set((s) => ({ budgetItems: s.budgetItems.filter((b) => b.id !== id) })),

      addPermit: (p) =>
        set((s) => ({ permits: [...s.permits, { ...p, id: uid() }] })),
      updatePermit: (id, p) =>
        set((s) => ({ permits: s.permits.map((permit) => (permit.id === id ? { ...permit, ...p } : permit)) })),
      deletePermit: (id) =>
        set((s) => ({ permits: s.permits.filter((p) => p.id !== id) })),
    }),
    { name: "builder-os-projects" }
  )
);

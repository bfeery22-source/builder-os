import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

export function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}

export function getDaysUntil(date: string | Date): number {
  const now = new Date();
  const target = new Date(date);
  const diff = target.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function getStatusColor(status: string): string {
  const map: Record<string, string> = {
    "not_started": "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    "in_progress": "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
    "completed": "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
    "permitting": "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
    "punch_list": "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
    "on_hold": "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300",
    "won": "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
    "lost": "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
    "new_lead": "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
    "approved": "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
    "denied": "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
    "submitted": "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
    "under_review": "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
  };
  return map[status] ?? "bg-slate-100 text-slate-700";
}

export function getBudgetColor(variance: number): string {
  if (variance > 0) return "text-green-600";
  if (variance > -0.05) return "text-yellow-600";
  return "text-red-600";
}

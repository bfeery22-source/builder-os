"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProjectModal } from "@/components/modals/project-modal";
import { formatCurrency, formatDate, getDaysUntil } from "@/lib/utils";
import { useProjectStore } from "@/stores/projectStore";
import type { ProjectStatus, Project } from "@/types";
import { Plus, Search, MapPin, Building2, Pencil, Trash2 } from "lucide-react";

const statuses: { value: ProjectStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "not_started", label: "Not Started" },
  { value: "permitting", label: "Permitting" },
  { value: "in_progress", label: "In Progress" },
  { value: "punch_list", label: "Punch List" },
  { value: "completed", label: "Completed" },
];

const statusBadge: Record<string, { label: string; variant: "default" | "info" | "warning" | "success" | "purple" | "danger" }> = {
  not_started: { label: "Not Started", variant: "default" },
  permitting: { label: "Permitting", variant: "purple" },
  in_progress: { label: "In Progress", variant: "info" },
  punch_list: { label: "Punch List", variant: "warning" },
  completed: { label: "Completed", variant: "success" },
};

export default function ProjectsPage() {
  const { projects, deleteProject } = useProjectStore();
  const [filter, setFilter] = useState<ProjectStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);

  const filtered = projects.filter(p => {
    const matchStatus = filter === "all" || p.status === filter;
    const q = search.toLowerCase();
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.client_name.toLowerCase().includes(q) || p.address.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const openEdit = (e: React.MouseEvent, p: Project) => { e.preventDefault(); setEditing(p); setModalOpen(true); };
  const openNew = () => { setEditing(null); setModalOpen(true); };
  const handleDelete = (e: React.MouseEvent, id: string) => { e.preventDefault(); if (confirm("Delete this project and all its tasks, budget items, and permits?")) deleteProject(id); };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Projects</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{projects.length} total projects</p>
        </div>
        <Button size="md" onClick={openNew}><Plus className="h-4 w-4" />New Project</Button>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {statuses.slice(1).map(s => {
          const count = projects.filter(p => p.status === s.value).length;
          return (
            <button key={s.value} onClick={() => setFilter(s.value as ProjectStatus)}
              className={`rounded-xl border p-3 text-left transition-all ${filter === s.value ? "border-orange-300 bg-orange-50 dark:border-orange-700 dark:bg-orange-900/20" : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900"}`}>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{count}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{s.label}</p>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search projects…"
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-200" />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {statuses.map(s => (
            <button key={s.value} onClick={() => setFilter(s.value as ProjectStatus | "all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filter === s.value ? "bg-orange-500 text-white" : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300"}`}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Building2 className="h-12 w-12 text-slate-200 dark:text-slate-700 mb-3" />
          <p className="text-slate-500 dark:text-slate-400 mb-4">{projects.length === 0 ? "No projects yet. Create your first one." : "No projects match your filters."}</p>
          {projects.length === 0 && <Button size="md" onClick={openNew}><Plus className="h-4 w-4" />New Project</Button>}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filtered.map(p => {
          const badge = statusBadge[p.status];
          const daysLeft = getDaysUntil(p.target_completion);
          const overBudget = p.budget_spent > p.budget_total;
          const budgetPct = p.budget_total > 0 ? Math.round((p.budget_spent / p.budget_total) * 100) : 0;
          return (
            <Link key={p.id} href={`/projects/${p.id}`}>
              <Card className="hover:shadow-md hover:border-orange-200 transition-all cursor-pointer group dark:hover:border-orange-700">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 min-w-0 pr-3">
                      <h3 className="font-semibold text-slate-900 dark:text-white group-hover:text-orange-600 transition-colors">{p.name}</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{p.client_name}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Badge variant={badge.variant}>{badge.label}</Badge>
                      <button onClick={e => openEdit(e, p)} className="h-7 w-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={e => handleDelete(e, p.id)} className="h-7 w-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  {p.address && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-4">
                      <MapPin className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{p.address}</span>
                    </div>
                  )}
                  <div className="grid grid-cols-3 gap-3 mb-4 text-xs">
                    <div>
                      <p className="text-slate-400">Contract</p>
                      <p className="font-semibold text-slate-900 dark:text-white mt-0.5">{formatCurrency(p.contract_amount)}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Target</p>
                      <p className="font-semibold text-slate-900 dark:text-white mt-0.5">{p.target_completion ? formatDate(p.target_completion) : "—"}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Days Left</p>
                      <p className={`font-semibold mt-0.5 ${daysLeft < 0 ? "text-red-600" : daysLeft < 30 ? "text-yellow-600" : "text-slate-900 dark:text-white"}`}>
                        {p.status === "completed" ? "Done" : daysLeft < 0 ? `${Math.abs(daysLeft)}d late` : `${daysLeft}d`}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>Completion</span>
                      <span className="font-medium text-slate-700 dark:text-slate-300">{p.completion_percentage}%</span>
                    </div>
                    <Progress value={p.completion_percentage} size="sm" />
                    {p.budget_total > 0 && (
                      <>
                        <div className="flex items-center justify-between text-xs mt-1">
                          <span className="text-slate-400">Budget</span>
                          <span className={overBudget ? "text-red-600 font-medium" : "text-slate-600 dark:text-slate-300"}>
                            {formatCurrency(p.budget_spent)} / {formatCurrency(p.budget_total)} ({budgetPct}%)
                          </span>
                        </div>
                        <Progress value={budgetPct} size="sm" barClassName={overBudget ? "bg-red-500" : budgetPct > 85 ? "bg-yellow-500" : "bg-green-500"} />
                      </>
                    )}
                  </div>
                  {p.project_manager && (
                    <div className="mt-3 flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                      <div className="h-6 w-6 rounded-full bg-orange-500 flex items-center justify-center text-white text-xs font-bold">
                        {p.project_manager.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400">{p.project_manager}</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <ProjectModal open={modalOpen} onClose={() => setModalOpen(false)} project={editing} />
    </div>
  );
}

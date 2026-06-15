"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { Input, SelectField } from "@/components/ui/form-field";
import { ProjectModal } from "@/components/modals/project-modal";
import { TaskModal } from "@/components/modals/task-modal";
import { BudgetModal } from "@/components/modals/budget-modal";
import { PermitModal } from "@/components/modals/permit-modal";
import { formatCurrency, formatDate, getDaysUntil } from "@/lib/utils";
import { useProjectStore } from "@/stores/projectStore";
import type { Task, BudgetItem, Permit, PermitStatus } from "@/types";
import { ArrowLeft, Plus, Pencil, Trash2, CheckCircle2, Circle, Clock, MapPin } from "lucide-react";

const taskStatusIcon = {
  completed: <CheckCircle2 className="h-4 w-4 text-green-500" />,
  in_progress: <Clock className="h-4 w-4 text-blue-500" />,
  not_started: <Circle className="h-4 w-4 text-slate-300" />,
};

const permitStatusBadge: Record<PermitStatus, "default" | "info" | "warning" | "success" | "danger" | "purple"> = {
  draft: "default", submitted: "info", under_review: "warning", approved: "success", denied: "danger",
};

const STATUS_OPTS = [
  { value: "not_started", label: "Not Started" },
  { value: "permitting", label: "Permitting" },
  { value: "in_progress", label: "In Progress" },
  { value: "punch_list", label: "Punch List" },
  { value: "completed", label: "Completed" },
];

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { projects, tasks, budgetItems, permits, updateProject, deleteProject, updateTask, deleteTask, deleteBudgetItem, deletePermit } = useProjectStore();

  const project = projects.find(p => p.id === id);
  const myTasks = tasks.filter(t => t.project_id === id);
  const myBudget = budgetItems.filter(b => b.project_id === id);
  const myPermits = permits.filter(p => p.project_id === id);

  const [editProjectOpen, setEditProjectOpen] = useState(false);
  const [taskModal, setTaskModal] = useState<{ open: boolean; task: Task | null }>({ open: false, task: null });
  const [budgetModal, setBudgetModal] = useState<{ open: boolean; item: BudgetItem | null }>({ open: false, item: null });
  const [permitModal, setPermitModal] = useState<{ open: boolean; permit: Permit | null }>({ open: false, permit: null });
  const [logModal, setLogModal] = useState(false);

  if (!project) {
    return (
      <div className="p-6 text-center">
        <p className="text-slate-500 mb-4">Project not found.</p>
        <Link href="/projects"><Button variant="outline" size="sm"><ArrowLeft className="h-4 w-4" />Back to Projects</Button></Link>
      </div>
    );
  }

  const daysLeft = project.target_completion ? getDaysUntil(project.target_completion) : null;
  const overBudget = project.budget_spent > project.budget_total;
  const totalBudgeted = myBudget.reduce((a, b) => a + b.budgeted, 0);
  const totalActual = myBudget.reduce((a, b) => a + b.actual, 0);

  const cycleTaskStatus = (task: Task) => {
    const next = { not_started: "in_progress", in_progress: "completed", completed: "not_started" } as const;
    updateTask(task.id, { status: next[task.status] });
  };

  const handleDeleteProject = () => {
    if (confirm("Delete this project and all its data?")) {
      deleteProject(id);
      router.push("/projects");
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center gap-3">
        <Link href="/projects">
          <Button variant="ghost" size="sm"><ArrowLeft className="h-4 w-4" />Projects</Button>
        </Link>
      </div>

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{project.name}</h1>
          {project.address && (
            <div className="flex items-center gap-1.5 text-sm text-slate-500 mt-1">
              <MapPin className="h-4 w-4" /><span>{project.address}</span>
            </div>
          )}
          <p className="text-sm text-slate-400 mt-0.5">{project.client_name}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setEditProjectOpen(true)}><Pencil className="h-4 w-4" />Edit</Button>
          <Button variant="danger" size="sm" onClick={handleDeleteProject}><Trash2 className="h-4 w-4" />Delete</Button>
        </div>
      </div>

      {/* Quick status toggle */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-slate-400 font-medium">Status:</span>
        {STATUS_OPTS.map(s => (
          <button key={s.value} onClick={() => updateProject(id, { status: s.value as any })}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all border ${project.status === s.value ? "bg-orange-500 text-white border-orange-500" : "border-slate-200 text-slate-500 hover:border-orange-300 dark:border-slate-700 dark:text-slate-400"}`}>
            {s.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card><CardContent className="p-4">
          <p className="text-xs text-slate-400 uppercase font-semibold tracking-wide">Contract</p>
          <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">{formatCurrency(project.contract_amount)}</p>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <p className="text-xs text-slate-400 uppercase font-semibold tracking-wide">Budget Left</p>
          <p className={`text-xl font-bold mt-1 ${overBudget ? "text-red-600" : "text-green-600"}`}>{formatCurrency(project.budget_total - project.budget_spent)}</p>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <p className="text-xs text-slate-400 uppercase font-semibold tracking-wide">Deadline</p>
          <p className={`text-xl font-bold mt-1 ${daysLeft !== null && daysLeft < 0 ? "text-red-600" : daysLeft !== null && daysLeft < 30 ? "text-yellow-600" : "text-slate-900 dark:text-white"}`}>
            {daysLeft === null ? "—" : daysLeft < 0 ? `${Math.abs(daysLeft)}d Late` : `${daysLeft}d Left`}
          </p>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <p className="text-xs text-slate-400 uppercase font-semibold tracking-wide">Completion</p>
          <div className="flex items-center gap-2 mt-1">
            <input type="number" min="0" max="100" value={project.completion_percentage}
              onChange={e => updateProject(id, { completion_percentage: Math.min(100, Math.max(0, Number(e.target.value))) })}
              className="w-14 text-xl font-bold text-slate-900 dark:text-white bg-transparent border-b border-slate-200 dark:border-slate-700 focus:outline-none focus:border-orange-400" />
            <span className="text-xl font-bold text-slate-900 dark:text-white">%</span>
          </div>
          <Progress value={project.completion_percentage} size="sm" className="mt-2" />
        </CardContent></Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Tasks */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle>Construction Schedule</CardTitle>
            <Button size="sm" onClick={() => setTaskModal({ open: true, task: null })}><Plus className="h-4 w-4" />Add Task</Button>
          </CardHeader>
          <CardContent>
            {myTasks.length === 0 && (
              <div className="py-8 text-center">
                <p className="text-slate-400 mb-3">No tasks yet. Add your construction schedule.</p>
                <Button size="sm" variant="outline" onClick={() => setTaskModal({ open: true, task: null })}><Plus className="h-4 w-4" />Add First Task</Button>
              </div>
            )}
            <div className="space-y-2">
              {myTasks.map(t => (
                <div key={t.id} className="flex items-center gap-3 p-3 rounded-lg border border-slate-100 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50 transition-colors">
                  <button onClick={() => cycleTaskStatus(t)} className="shrink-0 hover:scale-110 transition-transform">{taskStatusIcon[t.status]}</button>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${t.status === "completed" ? "line-through text-slate-400" : "text-slate-900 dark:text-white"}`}>{t.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {t.trade && <span>{t.trade} · </span>}
                      {formatDate(t.planned_start)} → {formatDate(t.planned_finish)}
                    </p>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${t.status === "completed" ? "bg-green-100 text-green-700" : t.status === "in_progress" ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-500"}`}>
                    {t.status.replace("_", " ")}
                  </span>
                  <button onClick={() => setTaskModal({ open: true, task: t })} className="text-slate-300 hover:text-slate-600 dark:hover:text-slate-300"><Pencil className="h-3.5 w-3.5" /></button>
                  <button onClick={() => { if (confirm("Delete task?")) deleteTask(t.id); }} className="text-slate-300 hover:text-red-500"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          {/* Permits */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle>Permits</CardTitle>
              <Button size="sm" variant="outline" onClick={() => setPermitModal({ open: true, permit: null })}><Plus className="h-4 w-4" /></Button>
            </CardHeader>
            <CardContent className="space-y-2">
              {myPermits.length === 0 && <p className="text-sm text-slate-400">No permits added</p>}
              {myPermits.map(p => (
                <div key={p.id} className="flex items-center gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{p.type}</p>
                    {p.permit_number && <p className="text-xs text-slate-400">#{p.permit_number}</p>}
                  </div>
                  <Badge variant={permitStatusBadge[p.status]}>{p.status.replace("_", " ")}</Badge>
                  <button onClick={() => setPermitModal({ open: true, permit: p })} className="text-slate-300 hover:text-slate-600"><Pencil className="h-3.5 w-3.5" /></button>
                  <button onClick={() => { if (confirm("Delete permit?")) deletePermit(p.id); }} className="text-slate-300 hover:text-red-500"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Budget Quick View */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle>Budget</CardTitle>
              <Button size="sm" variant="outline" onClick={() => setBudgetModal({ open: true, item: null })}><Plus className="h-4 w-4" /></Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {myBudget.length === 0 && <p className="text-sm text-slate-400">No budget lines added</p>}
              {myBudget.map(b => (
                <div key={b.id} className="flex items-center gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-medium text-slate-700 dark:text-slate-300 truncate">{b.category}</span>
                      <span className={b.actual > b.budgeted ? "text-red-600 font-medium" : "text-green-600 font-medium"}>
                        {formatCurrency(b.actual)} / {formatCurrency(b.budgeted)}
                      </span>
                    </div>
                    <Progress value={b.budgeted > 0 ? (b.actual / b.budgeted) * 100 : 0} size="sm"
                      barClassName={b.actual > b.budgeted ? "bg-red-500" : b.actual / b.budgeted > 0.85 ? "bg-yellow-500" : "bg-green-500"} />
                  </div>
                  <button onClick={() => setBudgetModal({ open: true, item: b })} className="text-slate-300 hover:text-slate-600 shrink-0"><Pencil className="h-3.5 w-3.5" /></button>
                  <button onClick={() => { if (confirm("Delete budget line?")) deleteBudgetItem(b.id); }} className="text-slate-300 hover:text-red-500 shrink-0"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              ))}
              {myBudget.length > 0 && (
                <div className="border-t border-slate-100 dark:border-slate-800 pt-2 flex justify-between text-xs font-semibold">
                  <span className="text-slate-500">Total</span>
                  <span className={totalActual > totalBudgeted ? "text-red-600" : "text-slate-900 dark:text-white"}>{formatCurrency(totalActual)} / {formatCurrency(totalBudgeted)}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <ProjectModal open={editProjectOpen} onClose={() => setEditProjectOpen(false)} project={project} />
      <TaskModal open={taskModal.open} onClose={() => setTaskModal({ open: false, task: null })} projectId={id} task={taskModal.task} />
      <BudgetModal open={budgetModal.open} onClose={() => setBudgetModal({ open: false, item: null })} projectId={id} item={budgetModal.item} />
      <PermitModal open={permitModal.open} onClose={() => setPermitModal({ open: false, permit: null })} projectId={id} permit={permitModal.permit} />
    </div>
  );
}

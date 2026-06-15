"use client";

import { useProjectStore } from "@/stores/projectStore";
import { useLeadStore } from "@/stores/leadStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatPercent, getDaysUntil, getStatusColor } from "@/lib/utils";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import {
  TrendingUp, FolderKanban, DollarSign, AlertTriangle,
  CheckCircle2, Clock, Building2, CalendarCheck, Plus
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const COLORS = ["#3b82f6", "#a855f7", "#22c55e", "#94a3b8"];

function KPICard({ title, value, sub, icon: Icon }: { title: string; value: string; sub?: string; icon: React.ElementType }) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide dark:text-slate-400">{title}</p>
            <p className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
            {sub && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{sub}</p>}
          </div>
          <div className="h-10 w-10 rounded-lg bg-orange-50 flex items-center justify-center dark:bg-orange-500/10">
            <Icon className="h-5 w-5 text-orange-500" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { projects, tasks, permits } = useProjectStore();
  const { leads } = useLeadStore();

  const activeProjects = projects.filter(p => p.status !== "completed");
  const totalContractValue = projects.reduce((a, p) => a + p.contract_amount, 0);
  const totalBudget = projects.reduce((a, p) => a + p.budget_total, 0);
  const totalSpend = projects.reduce((a, p) => a + p.budget_spent, 0);
  const projectedProfit = totalContractValue - totalBudget;
  const avgCompletion = projects.length > 0 ? Math.round(projects.reduce((a, p) => a + p.completion_percentage, 0) / projects.length) : 0;

  const overdueProjects = activeProjects.filter(p => getDaysUntil(p.target_completion) < 0);
  const overBudgetProjects = projects.filter(p => p.budget_spent > p.budget_total);
  const upcomingTasks = tasks.filter(t => t.status === "not_started").slice(0, 5);
  const upcomingPermits = permits.filter(p => p.status === "under_review" || p.status === "submitted").slice(0, 4);

  const statusCounts = [
    { status: "Not Started", count: projects.filter(p => p.status === "not_started").length, color: "#94a3b8" },
    { status: "In Progress", count: projects.filter(p => p.status === "in_progress").length, color: "#3b82f6" },
    { status: "Permitting", count: projects.filter(p => p.status === "permitting").length, color: "#a855f7" },
    { status: "Punch List", count: projects.filter(p => p.status === "punch_list").length, color: "#f97316" },
    { status: "Completed", count: projects.filter(p => p.status === "completed").length, color: "#22c55e" },
  ].filter(s => s.count > 0);

  if (projects.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-12 text-center">
        <Building2 className="h-16 w-16 text-slate-200 dark:text-slate-700 mb-4" />
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">Welcome to BuilderOS</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-sm">Get started by adding your first project. Your dashboard will populate automatically as you add data.</p>
        <Link href="/projects">
          <Button size="lg"><Plus className="h-4 w-4" />Add Your First Project</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</p>
        </div>
      </div>

      {(overdueProjects.length > 0 || overBudgetProjects.length > 0) && (
        <div className="flex items-center gap-3 rounded-xl border border-yellow-200 bg-yellow-50 p-4 dark:border-yellow-800/50 dark:bg-yellow-900/20">
          <AlertTriangle className="h-5 w-5 text-yellow-600 shrink-0" />
          <p className="text-sm text-yellow-800 dark:text-yellow-200">
            <span className="font-semibold">Attention needed: </span>
            {overBudgetProjects.length > 0 && `${overBudgetProjects.length} project(s) over budget`}
            {overBudgetProjects.length > 0 && overdueProjects.length > 0 && " · "}
            {overdueProjects.length > 0 && `${overdueProjects.length} project(s) behind schedule`}
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <KPICard title="Active Projects" value={String(activeProjects.length)} icon={FolderKanban} />
        <KPICard title="Contract Value" value={formatCurrency(totalContractValue)} icon={DollarSign} sub="All projects" />
        <KPICard title="Total Budget" value={formatCurrency(totalBudget)} icon={Building2} />
        <KPICard title="Total Spend" value={formatCurrency(totalSpend)} sub={totalBudget > 0 ? formatPercent(totalSpend / totalBudget * 100) + " of budget" : undefined} icon={TrendingUp} />
        <KPICard title="Proj. Profit" value={formatCurrency(projectedProfit)} icon={TrendingUp} />
        <KPICard title="Avg. Complete" value={formatPercent(avgCompletion)} icon={CheckCircle2} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {statusCounts.length > 0 && (
          <Card className={activeProjects.length > 0 ? "lg:col-span-2" : "lg:col-span-3"}>
            <CardHeader><CardTitle>Project Status Breakdown</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={statusCounts} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="count" paddingAngle={3}>
                    {statusCounts.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {upcomingPermits.length > 0 && (
          <Card>
            <CardHeader className="pb-3"><CardTitle>Pending Permits</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {upcomingPermits.map(p => (
                <div key={p.id} className="flex items-center gap-2">
                  <CalendarCheck className="h-4 w-4 text-slate-400 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{p.type}</p>
                    {p.submission_date && <p className="text-xs text-slate-400">Submitted {p.submission_date}</p>}
                  </div>
                  <Badge variant={p.status === "under_review" ? "warning" : "info"}>{p.status.replace("_", " ")}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle>Active Projects</CardTitle>
            <Link href="/projects" className="text-xs text-orange-500 hover:text-orange-600 font-medium">View all →</Link>
          </CardHeader>
          <CardContent className="space-y-5">
            {activeProjects.length === 0 && <p className="text-sm text-slate-400">No active projects</p>}
            {activeProjects.slice(0, 5).map(p => (
              <Link key={p.id} href={`/projects/${p.id}`} className="block group">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium text-slate-900 dark:text-white group-hover:text-orange-600 transition-colors">{p.name}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(p.status)}`}>{p.status.replace(/_/g, " ")}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Progress value={p.completion_percentage} className="flex-1" size="sm" />
                  <span className="text-xs text-slate-500 w-10 text-right">{p.completion_percentage}%</span>
                </div>
                <div className="mt-1 flex items-center justify-between text-xs text-slate-400">
                  <span>{p.client_name}</span>
                  <span className={p.budget_spent > p.budget_total ? "text-red-500" : "text-slate-400"}>
                    {formatCurrency(p.budget_spent)} / {formatCurrency(p.budget_total)}
                  </span>
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle>Upcoming Tasks</CardTitle>
            <Link href="/calendar" className="text-xs text-orange-500 hover:text-orange-600 font-medium">Calendar →</Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingTasks.length === 0 && <p className="text-sm text-slate-400">No upcoming tasks</p>}
            {upcomingTasks.map(t => (
              <div key={t.id} className="flex items-start gap-3">
                <Clock className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{t.title}</p>
                  <p className="text-xs text-slate-400">{t.trade} · Starts {new Date(t.planned_start).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

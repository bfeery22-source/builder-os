"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import { mockProjects, mockBudgetItems } from "@/lib/mock-data";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

function BudgetBar({ label, budgeted, actual }: { label: string; budgeted: number; actual: number }) {
  const pct = budgeted > 0 ? (actual / budgeted) * 100 : 0;
  const over = actual > budgeted;
  const warning = !over && pct > 90;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-slate-700 dark:text-slate-300">{label}</span>
        <div className="flex items-center gap-3 text-xs">
          <span className="text-slate-400">Budget: {formatCurrency(budgeted)}</span>
          <span className="text-slate-500 dark:text-slate-300">Actual: {formatCurrency(actual)}</span>
          <span className={`font-semibold flex items-center gap-0.5 ${over ? "text-red-600" : warning ? "text-yellow-600" : "text-green-600"}`}>
            {over ? <TrendingUp className="h-3.5 w-3.5" /> : warning ? <Minus className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
            {over ? "+" : ""}{formatCurrency(actual - budgeted)}
          </span>
        </div>
      </div>
      <div className="relative h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <div
          className={`absolute left-0 top-0 h-full rounded-full transition-all ${over ? "bg-red-500" : warning ? "bg-yellow-500" : "bg-green-500"}`}
          style={{ width: `${Math.min(100, pct)}%` }}
        />
        {over && (
          <div className="absolute left-full top-0 h-full w-1 bg-red-600 rounded-full" style={{ left: "100%" }} />
        )}
      </div>
      <div className="text-xs text-slate-400 dark:text-slate-500 flex justify-between">
        <span>{Math.round(pct)}% spent</span>
        <span className={over ? "text-red-500" : "text-slate-400"}>{over ? `${formatCurrency(actual - budgeted)} over budget` : `${formatCurrency(budgeted - actual)} remaining`}</span>
      </div>
    </div>
  );
}

export default function BudgetsPage() {
  const [selectedProject, setSelectedProject] = useState(mockProjects[0].id);
  const project = mockProjects.find(p => p.id === selectedProject) ?? mockProjects[0];
  const budget = mockBudgetItems.filter(b => b.project_id === selectedProject);

  const totalBudgeted = budget.reduce((a, b) => a + b.budgeted, 0);
  const totalActual = budget.reduce((a, b) => a + b.actual, 0);
  const variance = totalBudgeted - totalActual;
  const overBudgetItems = budget.filter(b => b.actual > b.budgeted);

  const chartData = budget.map(b => ({
    name: b.category.length > 10 ? b.category.slice(0, 10) + "…" : b.category,
    Budget: b.budgeted,
    Actual: b.actual,
  }));

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Budget Tracking</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Track spend by trade and category</p>
        </div>
        <Button size="md">Add Line Item</Button>
      </div>

      {/* Project Selector */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {mockProjects.map(p => (
          <button
            key={p.id}
            onClick={() => setSelectedProject(p.id)}
            className={`shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all border ${selectedProject === p.id
              ? "bg-orange-500 text-white border-orange-500"
              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"}`}
          >
            {p.name}
          </button>
        ))}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Total Budget", value: formatCurrency(totalBudgeted), color: "text-slate-900 dark:text-white" },
          { label: "Total Spent", value: formatCurrency(totalActual), color: "text-slate-900 dark:text-white" },
          { label: "Remaining", value: formatCurrency(Math.abs(variance)), color: variance >= 0 ? "text-green-600" : "text-red-600" },
          { label: "Over Budget Items", value: String(overBudgetItems.length), color: overBudgetItems.length > 0 ? "text-red-600" : "text-green-600" },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className="p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{s.label}</p>
              <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Budget vs Actual by Trade — {project.name}</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v) => formatCurrency(Number(v))} />
              <Legend />
              <Bar dataKey="Budget" fill="#94a3b8" radius={[3, 3, 0, 0]} />
              <Bar dataKey="Actual" fill="#f97316" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Detailed Budget Lines */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle>Line Items — {project.name}</CardTitle>
          <div className="flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-green-500 inline-block" /> Under Budget</div>
            <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-yellow-500 inline-block" /> Near Limit</div>
            <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-red-500 inline-block" /> Over Budget</div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {budget.map(b => (
            <BudgetBar key={b.id} label={b.category} budgeted={b.budgeted} actual={b.actual} />
          ))}
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Budget Summary Table</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800">
                  {["Category", "Trade", "Budgeted", "Actual", "Variance", "% Complete"].map(h => (
                    <th key={h} className={`pb-2.5 text-xs font-semibold uppercase tracking-wide text-slate-400 ${h === "Category" || h === "Trade" ? "text-left" : "text-right"}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {budget.map(b => {
                  const over = b.actual > b.budgeted;
                  const warn = !over && b.actual / b.budgeted > 0.9;
                  return (
                    <tr key={b.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="py-3 font-medium text-slate-900 dark:text-white">{b.category}</td>
                      <td className="py-3 text-slate-500 dark:text-slate-400">{b.trade}</td>
                      <td className="py-3 text-right text-slate-600 dark:text-slate-300">{formatCurrency(b.budgeted)}</td>
                      <td className="py-3 text-right text-slate-600 dark:text-slate-300">{formatCurrency(b.actual)}</td>
                      <td className={`py-3 text-right font-semibold ${over ? "text-red-600" : warn ? "text-yellow-600" : "text-green-600"}`}>
                        {over ? "+" : ""}{formatCurrency(b.actual - b.budgeted)}
                      </td>
                      <td className="py-3">
                        <div className="flex items-center justify-end gap-2">
                          <Progress value={b.completion_percent} className="w-16" size="sm" />
                          <span className="text-xs text-slate-500 w-8 text-right">{b.completion_percent}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-200 dark:border-slate-700 font-bold">
                  <td className="pt-3 text-slate-900 dark:text-white" colSpan={2}>Total</td>
                  <td className="pt-3 text-right text-slate-900 dark:text-white">{formatCurrency(totalBudgeted)}</td>
                  <td className="pt-3 text-right text-slate-900 dark:text-white">{formatCurrency(totalActual)}</td>
                  <td className={`pt-3 text-right ${variance >= 0 ? "text-green-600" : "text-red-600"}`}>
                    {variance < 0 ? "+" : ""}{formatCurrency(Math.abs(variance))} {variance < 0 ? "over" : "remaining"}
                  </td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

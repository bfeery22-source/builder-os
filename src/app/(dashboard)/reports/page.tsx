"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import { mockProjects, mockKPIs, mockChartData } from "@/lib/mock-data";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend
} from "recharts";
import { Download, TrendingUp, DollarSign, BarChart3 } from "lucide-react";

const COLORS = ["#f97316", "#3b82f6", "#22c55e", "#a855f7", "#94a3b8"];

const profitData = mockProjects.map(p => ({
  name: p.name.split(" ").slice(0, 2).join(" "),
  contract: p.contract_amount,
  budget: p.budget_total,
  profit: p.contract_amount - p.budget_total,
}));

export default function ReportsPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Reports</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Business performance analytics</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4" />
            Export PDF
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4" />
            Export Excel
          </Button>
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Total Revenue", val: formatCurrency(mockKPIs.total_contract_value), icon: DollarSign, color: "text-green-600" },
          { label: "Total Spend", val: formatCurrency(mockKPIs.total_spend), icon: TrendingUp, color: "text-red-600" },
          { label: "Projected Profit", val: formatCurrency(mockKPIs.projected_profit), icon: TrendingUp, color: "text-orange-600" },
          { label: "Profit Margin", val: `${Math.round((mockKPIs.projected_profit / mockKPIs.total_contract_value) * 100)}%`, icon: BarChart3, color: "text-blue-600" },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className="p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{s.label}</p>
              <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.val}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Revenue vs Expenses</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={mockChartData.monthlyRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                <Legend />
                <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#f97316" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="expenses" name="Expenses" stroke="#94a3b8" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Profit by Project</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={profitData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                <Legend />
                <Bar dataKey="contract" name="Contract" fill="#94a3b8" radius={[3, 3, 0, 0]} />
                <Bar dataKey="budget" name="Budget" fill="#f97316" radius={[3, 3, 0, 0]} />
                <Bar dataKey="profit" name="Profit" fill="#22c55e" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Project Profit Table */}
      <Card>
        <CardHeader>
          <CardTitle>Project Profit Report</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800">
                  {["Project", "Client", "Contract Value", "Budget", "Est. Profit", "Margin", "Status"].map(h => (
                    <th key={h} className={`pb-2.5 text-xs font-semibold uppercase tracking-wide text-slate-400 ${h === "Project" || h === "Client" ? "text-left" : "text-right"}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {mockProjects.map(p => {
                  const profit = p.contract_amount - p.budget_total;
                  const margin = Math.round((profit / p.contract_amount) * 100);
                  return (
                    <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="py-3 font-medium text-slate-900 dark:text-white">{p.name}</td>
                      <td className="py-3 text-slate-500 dark:text-slate-400">{p.client_name}</td>
                      <td className="py-3 text-right text-slate-700 dark:text-slate-300">{formatCurrency(p.contract_amount)}</td>
                      <td className="py-3 text-right text-slate-700 dark:text-slate-300">{formatCurrency(p.budget_total)}</td>
                      <td className={`py-3 text-right font-semibold ${profit >= 0 ? "text-green-600" : "text-red-600"}`}>{formatCurrency(profit)}</td>
                      <td className={`py-3 text-right font-semibold ${margin >= 20 ? "text-green-600" : margin >= 10 ? "text-yellow-600" : "text-red-600"}`}>{margin}%</td>
                      <td className="py-3 text-right">
                        <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 font-medium capitalize">
                          {p.status.replace("_", " ")}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-200 dark:border-slate-700 font-bold">
                  <td className="pt-3 text-slate-900 dark:text-white" colSpan={2}>Totals</td>
                  <td className="pt-3 text-right text-slate-900 dark:text-white">{formatCurrency(mockProjects.reduce((a, p) => a + p.contract_amount, 0))}</td>
                  <td className="pt-3 text-right text-slate-900 dark:text-white">{formatCurrency(mockProjects.reduce((a, p) => a + p.budget_total, 0))}</td>
                  <td className="pt-3 text-right text-green-600">{formatCurrency(mockProjects.reduce((a, p) => a + (p.contract_amount - p.budget_total), 0))}</td>
                  <td className="pt-3 text-right text-green-600">
                    {Math.round((mockProjects.reduce((a, p) => a + (p.contract_amount - p.budget_total), 0) / mockProjects.reduce((a, p) => a + p.contract_amount, 0)) * 100)}%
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

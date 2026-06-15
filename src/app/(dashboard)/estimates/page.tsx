"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { mockEstimates } from "@/lib/mock-data";
import type { Estimate } from "@/types";
import { Plus, FileText, Send, Download, ChevronDown, ChevronUp } from "lucide-react";

const CATEGORIES = [
  "Demolition", "Excavation", "Foundation", "Framing", "Roofing",
  "Siding", "Electrical", "Plumbing", "HVAC", "Drywall",
  "Flooring", "Paint", "Cabinets", "Finish Trim", "Landscaping", "Other"
];

const statusBadge: Record<string, "default" | "info" | "warning" | "success" | "danger"> = {
  draft: "default",
  sent: "info",
  approved: "success",
  rejected: "danger",
};

function EstimateDetail({ est }: { est: Estimate }) {
  const [open, setOpen] = useState(true);
  const markupAmount = est.subtotal * (est.markup_percent / 100);
  const profit = markupAmount;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <div>
          <CardTitle>{est.title}</CardTitle>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{est.client_name} · Created {formatDate(est.created_at)}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={statusBadge[est.status]}>{est.status}</Badge>
          <Button variant="outline" size="sm"><Download className="h-4 w-4" />PDF</Button>
          <Button size="sm"><Send className="h-4 w-4" />Send</Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Totals */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Subtotal</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{formatCurrency(est.subtotal)}</p>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Markup ({est.markup_percent}%)</p>
            <p className="text-2xl font-bold text-orange-500 mt-1">{formatCurrency(markupAmount)}</p>
          </div>
          <div className="rounded-xl bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-700 p-4">
            <p className="text-xs font-semibold text-orange-600 uppercase tracking-wide">Total</p>
            <p className="text-2xl font-bold text-orange-600 mt-1">{formatCurrency(est.total)}</p>
          </div>
        </div>

        {/* Line Items Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800">
                {["Category", "Description", "Qty", "Unit", "Labor", "Material", "Total"].map(h => (
                  <th key={h} className={`pb-2.5 text-xs font-semibold uppercase tracking-wide text-slate-400 ${h === "Category" || h === "Description" ? "text-left" : "text-right"}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
              {est.items.map(item => (
                <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="py-3">
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300">{item.category}</span>
                  </td>
                  <td className="py-3 text-slate-700 dark:text-slate-300 max-w-xs">{item.description}</td>
                  <td className="py-3 text-right text-slate-600 dark:text-slate-300">{item.quantity}</td>
                  <td className="py-3 text-right text-slate-500 dark:text-slate-400">{item.unit}</td>
                  <td className="py-3 text-right text-slate-600 dark:text-slate-300">{formatCurrency(item.labor_cost)}</td>
                  <td className="py-3 text-right text-slate-600 dark:text-slate-300">{formatCurrency(item.material_cost)}</td>
                  <td className="py-3 text-right font-semibold text-slate-900 dark:text-white">{formatCurrency(item.total)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-200 dark:border-slate-700">
                <td colSpan={6} className="pt-3 text-right font-bold text-slate-900 dark:text-white">Subtotal</td>
                <td className="pt-3 text-right font-bold text-slate-900 dark:text-white">{formatCurrency(est.subtotal)}</td>
              </tr>
              <tr>
                <td colSpan={6} className="pt-1 text-right text-sm text-slate-500">Markup ({est.markup_percent}%)</td>
                <td className="pt-1 text-right text-sm font-medium text-orange-500">{formatCurrency(markupAmount)}</td>
              </tr>
              <tr>
                <td colSpan={6} className="pt-1 text-right font-bold text-slate-900 dark:text-white">Total</td>
                <td className="pt-1 text-right font-bold text-lg text-orange-600">{formatCurrency(est.total)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Convert Button */}
        <div className="mt-6 flex justify-end">
          <Button size="md">
            <FileText className="h-4 w-4" />
            Convert to Project
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function EstimatesPage() {
  const [showNew, setShowNew] = useState(false);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Estimates</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{mockEstimates.length} estimates</p>
        </div>
        <Button size="md" onClick={() => setShowNew(true)}>
          <Plus className="h-4 w-4" />
          New Estimate
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Total Estimates", val: mockEstimates.length },
          { label: "Sent", val: mockEstimates.filter(e => e.status === "sent").length },
          { label: "Approved", val: mockEstimates.filter(e => e.status === "approved").length },
          { label: "Total Value", val: formatCurrency(mockEstimates.reduce((a, e) => a + e.total, 0)) },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className="p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{s.label}</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{s.val}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Estimates */}
      {mockEstimates.map(est => (
        <EstimateDetail key={est.id} est={est} />
      ))}

      {mockEstimates.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <FileText className="h-12 w-12 text-slate-200 dark:text-slate-700 mx-auto mb-4" />
            <p className="text-slate-500 dark:text-slate-400">No estimates yet. Create your first one.</p>
            <Button className="mt-4" size="md">
              <Plus className="h-4 w-4" />
              New Estimate
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

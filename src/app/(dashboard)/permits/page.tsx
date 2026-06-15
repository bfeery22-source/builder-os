"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate, getDaysUntil } from "@/lib/utils";
import { mockPermits, mockProjects } from "@/lib/mock-data";
import { Plus, ClipboardList, AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import type { PermitStatus } from "@/types";

const statusConfig: Record<PermitStatus, { label: string; variant: "default" | "info" | "warning" | "success" | "danger" | "purple" }> = {
  draft: { label: "Draft", variant: "default" },
  submitted: { label: "Submitted", variant: "info" },
  under_review: { label: "Under Review", variant: "warning" },
  approved: { label: "Approved", variant: "success" },
  denied: { label: "Denied", variant: "danger" },
};

const permitTypes = [
  "Building Permit", "Electrical Permit", "Plumbing Permit",
  "Mechanical Permit", "Septic Permit", "Zoning Permit"
];

export default function PermitsPage() {
  const approved = mockPermits.filter(p => p.status === "approved").length;
  const pending = mockPermits.filter(p => p.status === "submitted" || p.status === "under_review").length;
  const denied = mockPermits.filter(p => p.status === "denied").length;

  const expiringSoon = mockPermits.filter(p => {
    if (!p.expiration_date) return false;
    return getDaysUntil(p.expiration_date) < 90 && p.status === "approved";
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Permits</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Track all project permits and approvals</p>
        </div>
        <Button size="md">
          <Plus className="h-4 w-4" />
          Add Permit
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Total", val: mockPermits.length, icon: ClipboardList },
          { label: "Approved", val: approved, icon: CheckCircle2, color: "text-green-600" },
          { label: "Pending", val: pending, icon: Clock, color: "text-yellow-600" },
          { label: "Denied", val: denied, icon: AlertTriangle, color: "text-red-600" },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className="p-4 flex items-center gap-3">
              <s.icon className={`h-8 w-8 ${s.color ?? "text-slate-400"}`} />
              <div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{s.val}</p>
                <p className="text-xs text-slate-400">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Expiring Soon Alert */}
      {expiringSoon.length > 0 && (
        <div className="flex items-center gap-3 rounded-xl border border-yellow-200 bg-yellow-50 p-4 dark:border-yellow-800/50 dark:bg-yellow-900/20">
          <AlertTriangle className="h-5 w-5 text-yellow-600 shrink-0" />
          <p className="text-sm text-yellow-800 dark:text-yellow-200">
            <span className="font-semibold">{expiringSoon.length} permit(s) expiring within 90 days</span> — review and renew as needed.
          </p>
        </div>
      )}

      {/* Permits Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Permits</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800">
                  {["Project", "Permit Type", "Permit #", "Submitted", "Approved", "Expires", "Status"].map(h => (
                    <th key={h} className="pb-2.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {mockPermits.map(p => {
                  const project = mockProjects.find(proj => proj.id === p.project_id);
                  const cfg = statusConfig[p.status];
                  const expiringSoon = p.expiration_date && getDaysUntil(p.expiration_date) < 90;

                  return (
                    <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="py-3 font-medium text-slate-900 dark:text-white">{project?.name ?? "—"}</td>
                      <td className="py-3 text-slate-600 dark:text-slate-300">{p.type}</td>
                      <td className="py-3 text-slate-500 dark:text-slate-400 font-mono text-xs">{p.permit_number || "—"}</td>
                      <td className="py-3 text-slate-500 dark:text-slate-400">{p.submission_date ? formatDate(p.submission_date) : "—"}</td>
                      <td className="py-3 text-slate-500 dark:text-slate-400">{p.approval_date ? formatDate(p.approval_date) : "—"}</td>
                      <td className={`py-3 ${expiringSoon ? "text-yellow-600 font-medium" : "text-slate-500 dark:text-slate-400"}`}>
                        {p.expiration_date ? formatDate(p.expiration_date) : "—"}
                        {expiringSoon && <span className="ml-1 text-xs">(soon)</span>}
                      </td>
                      <td className="py-3">
                        <Badge variant={cfg.variant}>{cfg.label}</Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Permit Types Reference */}
      <Card>
        <CardHeader>
          <CardTitle>Permit Checklist by Type</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {permitTypes.map(type => {
              const existing = mockPermits.filter(p => p.type === type);
              const hasApproved = existing.some(p => p.status === "approved");
              const hasPending = existing.some(p => p.status === "submitted" || p.status === "under_review");

              return (
                <div key={type} className={`flex items-center gap-2.5 p-3 rounded-xl border text-sm ${hasApproved ? "border-green-200 bg-green-50 dark:border-green-800/50 dark:bg-green-900/10" : hasPending ? "border-yellow-200 bg-yellow-50 dark:border-yellow-800/50 dark:bg-yellow-900/10" : "border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-900"}`}>
                  {hasApproved ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
                  ) : hasPending ? (
                    <Clock className="h-4 w-4 text-yellow-600 shrink-0" />
                  ) : (
                    <div className="h-4 w-4 rounded-full border-2 border-slate-200 dark:border-slate-700 shrink-0" />
                  )}
                  <span className={hasApproved ? "text-green-700 dark:text-green-400 font-medium" : hasPending ? "text-yellow-700 dark:text-yellow-400 font-medium" : "text-slate-500 dark:text-slate-400"}>
                    {type}
                  </span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

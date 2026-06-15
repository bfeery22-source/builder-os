"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { mockSubcontractors } from "@/lib/mock-data";
import { Plus, Phone, Mail, Star, Shield, Hammer } from "lucide-react";
import { formatDate } from "@/lib/utils";

function StarRating({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <Star key={s} className={`h-3.5 w-3.5 ${s <= Math.round(value) ? "fill-yellow-400 text-yellow-400" : "text-slate-200 dark:text-slate-700"}`} />
      ))}
      <span className="ml-1 text-xs text-slate-500 dark:text-slate-400">{value.toFixed(1)}</span>
    </div>
  );
}

export default function SubcontractorsPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Subcontractors</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{mockSubcontractors.length} contractors on roster</p>
        </div>
        <Button size="md">
          <Plus className="h-4 w-4" />
          Add Contractor
        </Button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Contractors", val: mockSubcontractors.length },
          { label: "Avg Rating", val: (mockSubcontractors.reduce((a, s) => a + s.rating, 0) / mockSubcontractors.length).toFixed(1) + " / 5.0" },
          { label: "Avg On-Time", val: Math.round(mockSubcontractors.reduce((a, s) => a + s.on_time_percent, 0) / mockSubcontractors.length) + "%" },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className="p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{s.label}</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{s.val}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Contractor Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {mockSubcontractors.map(sub => {
          const insuranceExpired = sub.insurance_expiration ? new Date(sub.insurance_expiration) < new Date() : false;
          const insuranceSoon = sub.insurance_expiration
            ? (new Date(sub.insurance_expiration).getTime() - Date.now()) < 1000 * 60 * 60 * 24 * 60
            : false;

          return (
            <Card key={sub.id} className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">{sub.company_name}</h3>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <Hammer className="h-3.5 w-3.5 text-orange-500" />
                      <span className="text-sm text-slate-500 dark:text-slate-400">{sub.trade}</span>
                    </div>
                  </div>
                  <Badge variant={insuranceExpired ? "danger" : insuranceSoon ? "warning" : "success"}>
                    {insuranceExpired ? "Expired" : insuranceSoon ? "Renew Soon" : "Active"}
                  </Badge>
                </div>

                <div className="space-y-1.5 mb-4">
                  <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                    <Phone className="h-3.5 w-3.5 shrink-0" />
                    <span>{sub.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{sub.email}</span>
                  </div>
                  {sub.insurance_expiration && (
                    <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                      <Shield className="h-3.5 w-3.5 shrink-0" />
                      <span>Ins. expires {formatDate(sub.insurance_expiration)}</span>
                    </div>
                  )}
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 pt-3 grid grid-cols-3 gap-2 text-center">
                  <div>
                    <p className="text-xs text-slate-400 dark:text-slate-500">Jobs</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">{sub.jobs_completed}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 dark:text-slate-500">On-Time</p>
                    <p className={`text-lg font-bold ${sub.on_time_percent >= 90 ? "text-green-600" : sub.on_time_percent >= 75 ? "text-yellow-600" : "text-red-600"}`}>
                      {sub.on_time_percent}%
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 dark:text-slate-500">Rating</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">{sub.rating}</p>
                  </div>
                </div>

                <div className="mt-2">
                  <StarRating value={sub.rating} />
                </div>

                <div className="mt-3 flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1">Schedule</Button>
                  <Button variant="ghost" size="sm" className="flex-1">View Jobs</Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

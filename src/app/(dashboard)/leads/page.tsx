"use client";

import { useState } from "react";
import { LeadModal } from "@/components/modals/lead-modal";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import { useLeadStore } from "@/stores/leadStore";
import type { Lead, LeadStatus } from "@/types";
import { Plus, Phone, Mail, MapPin, MoreHorizontal, Pencil, Trash2, Users } from "lucide-react";

const columns: { status: LeadStatus; label: string; color: string; dot: string }[] = [
  { status: "new_lead", label: "New Lead", color: "bg-slate-50 dark:bg-slate-900/50", dot: "bg-slate-400" },
  { status: "site_visit", label: "Site Visit", color: "bg-blue-50 dark:bg-blue-900/20", dot: "bg-blue-400" },
  { status: "estimate_in_progress", label: "Estimating", color: "bg-purple-50 dark:bg-purple-900/20", dot: "bg-purple-400" },
  { status: "estimate_sent", label: "Estimate Sent", color: "bg-indigo-50 dark:bg-indigo-900/20", dot: "bg-indigo-400" },
  { status: "negotiation", label: "Negotiation", color: "bg-yellow-50 dark:bg-yellow-900/20", dot: "bg-yellow-400" },
  { status: "won", label: "Won", color: "bg-green-50 dark:bg-green-900/20", dot: "bg-green-400" },
  { status: "lost", label: "Lost", color: "bg-red-50 dark:bg-red-900/20", dot: "bg-red-400" },
];

const sourceColor: Record<string, string> = {
  Referral: "bg-green-100 text-green-700",
  Google: "bg-blue-100 text-blue-700",
  Houzz: "bg-orange-100 text-orange-700",
  Instagram: "bg-pink-100 text-pink-700",
  Facebook: "bg-blue-100 text-blue-700",
  Yelp: "bg-red-100 text-red-700",
};

function LeadCard({ lead, onEdit, onDelete, onMove }: { lead: Lead; onEdit: () => void; onDelete: () => void; onMove: (s: LeadStatus) => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-3.5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-2">
        <p className="font-semibold text-sm text-slate-900 dark:text-white">{lead.name}</p>
        <div className="relative">
          <button onClick={() => setMenuOpen(v => !v)} className="text-slate-300 hover:text-slate-500 dark:text-slate-600 dark:hover:text-slate-400">
            <MoreHorizontal className="h-4 w-4" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-6 z-10 w-36 rounded-lg border border-slate-200 bg-white dark:bg-slate-900 dark:border-slate-700 shadow-lg py-1" onMouseLeave={() => setMenuOpen(false)}>
              <button onClick={() => { onEdit(); setMenuOpen(false); }} className="w-full text-left px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800 flex items-center gap-2"><Pencil className="h-3 w-3" />Edit</button>
              {columns.map(c => c.status !== lead.status && (
                <button key={c.status} onClick={() => { onMove(c.status); setMenuOpen(false); }} className="w-full text-left px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800">→ {c.label}</button>
              ))}
              <button onClick={() => { onDelete(); setMenuOpen(false); }} className="w-full text-left px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"><Trash2 className="h-3 w-3" />Delete</button>
            </div>
          )}
        </div>
      </div>
      <div className="space-y-1 mb-2.5">
        {lead.address && <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"><MapPin className="h-3 w-3 shrink-0" /><span className="truncate">{lead.address}</span></div>}
        {lead.phone && <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"><Phone className="h-3 w-3 shrink-0" /><span>{lead.phone}</span></div>}
        {lead.email && <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"><Mail className="h-3 w-3 shrink-0" /><span className="truncate">{lead.email}</span></div>}
      </div>
      <div className="flex items-center justify-between">
        {lead.source ? <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${sourceColor[lead.source] ?? "bg-slate-100 text-slate-600"}`}>{lead.source}</span> : <span />}
        {lead.estimated_value > 0 && <span className="text-sm font-bold text-slate-900 dark:text-white">{formatCurrency(lead.estimated_value)}</span>}
      </div>
      {lead.notes && <p className="mt-2 text-xs text-slate-400 dark:text-slate-500 line-clamp-2 border-t border-slate-50 dark:border-slate-700 pt-2">{lead.notes}</p>}
    </div>
  );
}

export default function LeadsPage() {
  const { leads, updateLead, deleteLead } = useLeadStore();
  const [modal, setModal] = useState<{ open: boolean; lead: Lead | null; defaultStatus?: LeadStatus }>({ open: false, lead: null });

  const totalValue = leads.filter(l => l.status !== "lost").reduce((a, l) => a + l.estimated_value, 0);
  const wonValue = leads.filter(l => l.status === "won").reduce((a, l) => a + l.estimated_value, 0);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Leads Pipeline</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {leads.length} leads{totalValue > 0 && ` · ${formatCurrency(totalValue)} pipeline`}{wonValue > 0 && ` · ${formatCurrency(wonValue)} won`}
          </p>
        </div>
        <Button size="md" onClick={() => setModal({ open: true, lead: null })}><Plus className="h-4 w-4" />Add Lead</Button>
      </div>

      {leads.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Users className="h-12 w-12 text-slate-200 dark:text-slate-700 mb-3" />
          <p className="text-slate-500 dark:text-slate-400 mb-4">No leads yet. Start tracking your pipeline.</p>
          <Button size="md" onClick={() => setModal({ open: true, lead: null })}><Plus className="h-4 w-4" />Add First Lead</Button>
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {columns.map(col => {
            const colLeads = leads.filter(l => l.status === col.status);
            const colValue = colLeads.reduce((a, l) => a + l.estimated_value, 0);
            return (
              <div key={col.status} className="shrink-0 w-60">
                <div className="flex items-center gap-2 mb-2">
                  <div className={`h-2 w-2 rounded-full ${col.dot}`} />
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{col.label}</span>
                  <span className="ml-auto text-xs bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-full px-2 py-0.5 font-medium">{colLeads.length}</span>
                </div>
                {colValue > 0 && <p className="text-xs text-slate-400 dark:text-slate-500 mb-2 ml-4">{formatCurrency(colValue)}</p>}
                <div className={`space-y-2 min-h-20 rounded-xl p-2 border border-slate-100 dark:border-slate-800 ${col.color}`}>
                  {colLeads.map(lead => (
                    <LeadCard key={lead.id} lead={lead}
                      onEdit={() => setModal({ open: true, lead })}
                      onDelete={() => { if (confirm("Delete this lead?")) deleteLead(lead.id); }}
                      onMove={(s) => updateLead(lead.id, { status: s })}
                    />
                  ))}
                  {colLeads.length === 0 && <div className="h-12 flex items-center justify-center"><p className="text-xs text-slate-300 dark:text-slate-600">Empty</p></div>}
                </div>
                <button onClick={() => setModal({ open: true, lead: null, defaultStatus: col.status })}
                  className="mt-2 w-full text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 flex items-center justify-center gap-1 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                  <Plus className="h-3.5 w-3.5" />Add
                </button>
              </div>
            );
          })}
        </div>
      )}

      <LeadModal open={modal.open} onClose={() => setModal({ open: false, lead: null })} lead={modal.lead} defaultStatus={modal.defaultStatus} />
    </div>
  );
}

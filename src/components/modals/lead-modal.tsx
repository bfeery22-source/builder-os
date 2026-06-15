"use client";
import { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input, SelectField, TextareaField } from "@/components/ui/form-field";
import { useLeadStore } from "@/stores/leadStore";
import type { Lead, LeadStatus } from "@/types";

const STATUS_OPTS = [
  { value: "new_lead", label: "New Lead" },
  { value: "site_visit", label: "Site Visit Scheduled" },
  { value: "estimate_in_progress", label: "Estimate In Progress" },
  { value: "estimate_sent", label: "Estimate Sent" },
  { value: "negotiation", label: "Negotiation" },
  { value: "won", label: "Won" },
  { value: "lost", label: "Lost" },
];

const SOURCE_OPTS = ["Referral","Google","Houzz","Instagram","Facebook","Yelp","Drive By","Past Client","Other"].map(s => ({ value: s, label: s }));

interface Props {
  open: boolean;
  onClose: () => void;
  lead?: Lead | null;
  defaultStatus?: LeadStatus;
}

const blank = { name: "", phone: "", email: "", address: "", source: "", status: "new_lead" as LeadStatus, estimated_value: "", notes: "" };

export function LeadModal({ open, onClose, lead, defaultStatus }: Props) {
  const { addLead, updateLead } = useLeadStore();
  const [form, setForm] = useState({ ...blank, status: defaultStatus ?? "new_lead" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (lead) {
      setForm({ name: lead.name, phone: lead.phone, email: lead.email, address: lead.address, source: lead.source, status: lead.status, estimated_value: String(lead.estimated_value), notes: lead.notes ?? "" });
    } else {
      setForm({ ...blank, status: defaultStatus ?? "new_lead" });
    }
    setErrors({});
  }, [lead, open, defaultStatus]);

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Required";
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    const data = { name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim(), address: form.address.trim(), source: form.source, status: form.status, estimated_value: Number(form.estimated_value) || 0, notes: form.notes.trim() };
    if (lead) { updateLead(lead.id, data); } else { addLead(data); }
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={lead ? "Edit Lead" : "New Lead"} size="md">
      <div className="space-y-4">
        <Input label="Name" required value={form.name} onChange={e => set("name", e.target.value)} error={errors.name} />
        <div className="grid grid-cols-2 gap-4">
          <Input label="Phone" type="tel" value={form.phone} onChange={e => set("phone", e.target.value)} />
          <Input label="Email" type="email" value={form.email} onChange={e => set("email", e.target.value)} />
        </div>
        <Input label="Address" value={form.address} onChange={e => set("address", e.target.value)} />
        <div className="grid grid-cols-2 gap-4">
          <SelectField label="Lead Source" value={form.source} onChange={e => set("source", e.target.value)} options={SOURCE_OPTS} />
          <SelectField label="Status" value={form.status} onChange={e => set("status", e.target.value)} options={STATUS_OPTS} />
        </div>
        <Input label="Estimated Project Value ($)" type="number" value={form.estimated_value} onChange={e => set("estimated_value", e.target.value)} />
        <TextareaField label="Notes" value={form.notes} onChange={e => set("notes", e.target.value)} />
        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <Button variant="outline" size="md" onClick={onClose}>Cancel</Button>
          <Button size="md" onClick={submit}>{lead ? "Save" : "Add Lead"}</Button>
        </div>
      </div>
    </Modal>
  );
}

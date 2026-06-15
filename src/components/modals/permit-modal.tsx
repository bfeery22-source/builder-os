"use client";
import { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input, SelectField, TextareaField } from "@/components/ui/form-field";
import { useProjectStore } from "@/stores/projectStore";
import type { Permit, PermitStatus } from "@/types";

const TYPES = ["Building Permit","Electrical Permit","Plumbing Permit","Mechanical Permit","Septic Permit","Zoning Permit","Demo Permit","Other"].map(t => ({ value: t, label: t }));
const STATUSES = [
  { value: "draft", label: "Draft" },
  { value: "submitted", label: "Submitted" },
  { value: "under_review", label: "Under Review" },
  { value: "approved", label: "Approved" },
  { value: "denied", label: "Denied" },
];

interface Props { open: boolean; onClose: () => void; projectId: string; permit?: Permit | null; }
const blank = { type: "", status: "draft" as PermitStatus, permit_number: "", submission_date: "", approval_date: "", expiration_date: "", notes: "" };

export function PermitModal({ open, onClose, projectId, permit }: Props) {
  const { addPermit, updatePermit } = useProjectStore();
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (permit) { setForm({ type: permit.type, status: permit.status, permit_number: permit.permit_number ?? "", submission_date: permit.submission_date ?? "", approval_date: permit.approval_date ?? "", expiration_date: permit.expiration_date ?? "", notes: permit.notes ?? "" }); }
    else { setForm(blank); }
    setErrors({});
  }, [permit, open]);

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = () => {
    const e: Record<string, string> = {};
    if (!form.type) e.type = "Required";
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    const data: Omit<Permit, "id"> = { project_id: projectId, type: form.type, status: form.status, permit_number: form.permit_number || undefined, submission_date: form.submission_date || undefined, approval_date: form.approval_date || undefined, expiration_date: form.expiration_date || undefined, notes: form.notes || undefined };
    if (permit) { updatePermit(permit.id, data); } else { addPermit(data); }
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={permit ? "Edit Permit" : "Add Permit"} size="md">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <SelectField label="Permit Type" required value={form.type} onChange={e => set("type", e.target.value)} options={TYPES} error={errors.type} />
          <SelectField label="Status" value={form.status} onChange={e => set("status", e.target.value)} options={STATUSES} />
          <Input label="Permit Number" value={form.permit_number} onChange={e => set("permit_number", e.target.value)} placeholder="Assigned by town" />
          <Input label="Submission Date" type="date" value={form.submission_date} onChange={e => set("submission_date", e.target.value)} />
          <Input label="Approval Date" type="date" value={form.approval_date} onChange={e => set("approval_date", e.target.value)} />
          <Input label="Expiration Date" type="date" value={form.expiration_date} onChange={e => set("expiration_date", e.target.value)} />
        </div>
        <TextareaField label="Notes" value={form.notes} onChange={e => set("notes", e.target.value)} />
        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <Button variant="outline" size="md" onClick={onClose}>Cancel</Button>
          <Button size="md" onClick={submit}>{permit ? "Save" : "Add Permit"}</Button>
        </div>
      </div>
    </Modal>
  );
}

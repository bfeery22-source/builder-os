"use client";
import { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input, SelectField, TextareaField } from "@/components/ui/form-field";
import { useSubStore } from "@/stores/subStore";
import type { Subcontractor, Vendor } from "@/types";

const TRADES = ["Excavation","Concrete","Framing","Roofing","Siding","Electrical","Plumbing","HVAC","Insulation","Drywall","Flooring","Painting","Finish Carpentry","Landscaping","General","Other"];
const VENDOR_CATS = ["Lumber","Building Materials","Electrical Supplies","Plumbing Supplies","Roofing","Flooring","Cabinets","Hardware","Equipment Rental","Other"];

interface SubProps { open: boolean; onClose: () => void; sub?: Subcontractor | null; }
interface VendorProps { open: boolean; onClose: () => void; vendor?: Vendor | null; }

const blankSub = { company_name: "", trade: "", contact_name: "", phone: "", email: "", insurance_expiration: "", rating: "5", jobs_completed: "0", on_time_percent: "100", notes: "" };
const blankVendor = { name: "", category: "", contact: "", phone: "", email: "", notes: "" };

export function SubcontractorModal({ open, onClose, sub }: SubProps) {
  const { addSub, updateSub } = useSubStore();
  const [form, setForm] = useState(blankSub);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (sub) {
      setForm({ company_name: sub.company_name, trade: sub.trade, contact_name: sub.contact_name, phone: sub.phone, email: sub.email, insurance_expiration: sub.insurance_expiration ?? "", rating: String(sub.rating), jobs_completed: String(sub.jobs_completed), on_time_percent: String(sub.on_time_percent), notes: sub.notes ?? "" });
    } else { setForm(blankSub); }
    setErrors({});
  }, [sub, open]);

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = () => {
    const e: Record<string, string> = {};
    if (!form.company_name.trim()) e.company_name = "Required";
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    const data: Omit<Subcontractor, "id"> = { company_name: form.company_name.trim(), trade: form.trade, contact_name: form.contact_name.trim(), phone: form.phone.trim(), email: form.email.trim(), insurance_expiration: form.insurance_expiration || undefined, rating: Number(form.rating) || 5, jobs_completed: Number(form.jobs_completed) || 0, on_time_percent: Number(form.on_time_percent) || 100, notes: form.notes.trim() };
    if (sub) { updateSub(sub.id, data); } else { addSub(data); }
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={sub ? "Edit Subcontractor" : "Add Subcontractor"} size="md">
      <div className="space-y-4">
        <Input label="Company Name" required value={form.company_name} onChange={e => set("company_name", e.target.value)} error={errors.company_name} />
        <div className="grid grid-cols-2 gap-4">
          <SelectField label="Trade" value={form.trade} onChange={e => set("trade", e.target.value)} options={TRADES.map(t => ({ value: t, label: t }))} />
          <Input label="Contact Name" value={form.contact_name} onChange={e => set("contact_name", e.target.value)} />
          <Input label="Phone" type="tel" value={form.phone} onChange={e => set("phone", e.target.value)} />
          <Input label="Email" type="email" value={form.email} onChange={e => set("email", e.target.value)} />
          <Input label="Insurance Expiration" type="date" value={form.insurance_expiration} onChange={e => set("insurance_expiration", e.target.value)} />
          <Input label="Rating (1–5)" type="number" min="1" max="5" step="0.1" value={form.rating} onChange={e => set("rating", e.target.value)} />
          <Input label="Jobs Completed" type="number" value={form.jobs_completed} onChange={e => set("jobs_completed", e.target.value)} />
          <Input label="On-Time %" type="number" min="0" max="100" value={form.on_time_percent} onChange={e => set("on_time_percent", e.target.value)} />
        </div>
        <TextareaField label="Notes" value={form.notes} onChange={e => set("notes", e.target.value)} />
        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <Button variant="outline" size="md" onClick={onClose}>Cancel</Button>
          <Button size="md" onClick={submit}>{sub ? "Save" : "Add Contractor"}</Button>
        </div>
      </div>
    </Modal>
  );
}

export function VendorModal({ open, onClose, vendor }: VendorProps) {
  const { addVendor, updateVendor } = useSubStore();
  const [form, setForm] = useState(blankVendor);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (vendor) { setForm({ name: vendor.name, category: vendor.category, contact: vendor.contact, phone: vendor.phone, email: vendor.email, notes: vendor.notes ?? "" }); }
    else { setForm(blankVendor); }
    setErrors({});
  }, [vendor, open]);

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Required";
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    const data: Omit<Vendor, "id"> = { name: form.name.trim(), category: form.category, contact: form.contact.trim(), phone: form.phone.trim(), email: form.email.trim(), notes: form.notes.trim() };
    if (vendor) { updateVendor(vendor.id, data); } else { addVendor(data); }
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={vendor ? "Edit Vendor" : "Add Vendor"} size="md">
      <div className="space-y-4">
        <Input label="Vendor Name" required value={form.name} onChange={e => set("name", e.target.value)} error={errors.name} />
        <div className="grid grid-cols-2 gap-4">
          <SelectField label="Category" value={form.category} onChange={e => set("category", e.target.value)} options={VENDOR_CATS.map(c => ({ value: c, label: c }))} />
          <Input label="Contact Name" value={form.contact} onChange={e => set("contact", e.target.value)} />
          <Input label="Phone" type="tel" value={form.phone} onChange={e => set("phone", e.target.value)} />
          <Input label="Email" type="email" value={form.email} onChange={e => set("email", e.target.value)} />
        </div>
        <TextareaField label="Notes" value={form.notes} onChange={e => set("notes", e.target.value)} />
        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <Button variant="outline" size="md" onClick={onClose}>Cancel</Button>
          <Button size="md" onClick={submit}>{vendor ? "Save" : "Add Vendor"}</Button>
        </div>
      </div>
    </Modal>
  );
}

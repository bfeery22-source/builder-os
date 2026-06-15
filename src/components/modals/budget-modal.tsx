"use client";
import { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input, SelectField } from "@/components/ui/form-field";
import { useProjectStore } from "@/stores/projectStore";
import type { BudgetItem } from "@/types";

const CATEGORIES = ["Demolition","Excavation","Foundation","Framing","Roofing","Siding","Electrical","Plumbing","HVAC","Insulation","Drywall","Flooring","Paint","Cabinets","Finish Trim","Landscaping","Other"];
const TRADES = ["Excavation","Concrete","Carpentry","Roofing","Electrical","Plumbing","Mechanical","Insulation","Drywall","Flooring","Painting","Millwork","Landscaping","General","Other"];

interface Props {
  open: boolean;
  onClose: () => void;
  projectId: string;
  item?: BudgetItem | null;
}

const blank = { category: "", trade: "", budgeted: "", actual: "", completion_percent: "0" };

export function BudgetModal({ open, onClose, projectId, item }: Props) {
  const { addBudgetItem, updateBudgetItem } = useProjectStore();
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (item) {
      setForm({ category: item.category, trade: item.trade, budgeted: String(item.budgeted), actual: String(item.actual), completion_percent: String(item.completion_percent) });
    } else {
      setForm(blank);
    }
    setErrors({});
  }, [item, open]);

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = () => {
    const e: Record<string, string> = {};
    if (!form.category) e.category = "Required";
    if (!form.budgeted || isNaN(Number(form.budgeted))) e.budgeted = "Enter amount";
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    const data = { project_id: projectId, category: form.category, trade: form.trade, budgeted: Number(form.budgeted), actual: Number(form.actual) || 0, completion_percent: Number(form.completion_percent) || 0 };
    if (item) { updateBudgetItem(item.id, data); } else { addBudgetItem(data); }
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={item ? "Edit Budget Line" : "Add Budget Line"} size="md">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <SelectField label="Category" required value={form.category} onChange={e => set("category", e.target.value)} options={CATEGORIES.map(c => ({ value: c, label: c }))} error={errors.category} />
          <SelectField label="Trade" value={form.trade} onChange={e => set("trade", e.target.value)} options={TRADES.map(t => ({ value: t, label: t }))} />
          <Input label="Budgeted Amount ($)" required type="number" value={form.budgeted} onChange={e => set("budgeted", e.target.value)} error={errors.budgeted} />
          <Input label="Actual Spent ($)" type="number" value={form.actual} onChange={e => set("actual", e.target.value)} />
          <Input label="% Complete" type="number" min="0" max="100" value={form.completion_percent} onChange={e => set("completion_percent", e.target.value)} wrapperClass="col-span-2" />
        </div>
        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <Button variant="outline" size="md" onClick={onClose}>Cancel</Button>
          <Button size="md" onClick={submit}>{item ? "Save" : "Add Line"}</Button>
        </div>
      </div>
    </Modal>
  );
}

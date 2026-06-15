"use client";
import { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input, SelectField, TextareaField } from "@/components/ui/form-field";
import { useProjectStore } from "@/stores/projectStore";
import type { Task, TaskStatus } from "@/types";

const TRADES = ["Excavation","Concrete","Carpentry","Roofing","Electrical","Plumbing","HVAC","Insulation","Drywall","Flooring","Painting","Finish Work","Landscaping","General","Other"];
const STATUS_OPTS = [
  { value: "not_started", label: "Not Started" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
];

interface Props {
  open: boolean;
  onClose: () => void;
  projectId: string;
  task?: Task | null;
}

const blank = { title: "", trade: "", status: "not_started" as TaskStatus, planned_start: "", planned_finish: "", actual_start: "", actual_finish: "", assigned_to: "", notes: "" };

export function TaskModal({ open, onClose, projectId, task }: Props) {
  const { addTask, updateTask } = useProjectStore();
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (task) {
      setForm({ title: task.title, trade: task.trade, status: task.status, planned_start: task.planned_start, planned_finish: task.planned_finish, actual_start: task.actual_start ?? "", actual_finish: task.actual_finish ?? "", assigned_to: task.assigned_to ?? "", notes: task.notes ?? "" });
    } else {
      setForm(blank);
    }
    setErrors({});
  }, [task, open]);

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = "Required";
    if (!form.planned_start) e.planned_start = "Required";
    if (!form.planned_finish) e.planned_finish = "Required";
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    const data: Omit<Task, "id"> = {
      project_id: projectId,
      title: form.title.trim(),
      trade: form.trade,
      status: form.status,
      planned_start: form.planned_start,
      planned_finish: form.planned_finish,
      actual_start: form.actual_start || undefined,
      actual_finish: form.actual_finish || undefined,
      assigned_to: form.assigned_to || undefined,
      notes: form.notes || undefined,
    };
    if (task) { updateTask(task.id, data); } else { addTask(data); }
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={task ? "Edit Task" : "Add Task"} size="md">
      <div className="space-y-4">
        <Input label="Task Name" required value={form.title} onChange={e => set("title", e.target.value)} error={errors.title} />
        <div className="grid grid-cols-2 gap-4">
          <SelectField label="Trade" value={form.trade} onChange={e => set("trade", e.target.value)} options={TRADES.map(t => ({ value: t, label: t }))} />
          <SelectField label="Status" value={form.status} onChange={e => set("status", e.target.value)} options={STATUS_OPTS} />
          <Input label="Planned Start" required type="date" value={form.planned_start} onChange={e => set("planned_start", e.target.value)} error={errors.planned_start} />
          <Input label="Planned Finish" required type="date" value={form.planned_finish} onChange={e => set("planned_finish", e.target.value)} error={errors.planned_finish} />
          <Input label="Actual Start" type="date" value={form.actual_start} onChange={e => set("actual_start", e.target.value)} />
          <Input label="Actual Finish" type="date" value={form.actual_finish} onChange={e => set("actual_finish", e.target.value)} />
        </div>
        <Input label="Assigned To" value={form.assigned_to} onChange={e => set("assigned_to", e.target.value)} />
        <TextareaField label="Notes" value={form.notes} onChange={e => set("notes", e.target.value)} />
        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <Button variant="outline" size="md" onClick={onClose}>Cancel</Button>
          <Button size="md" onClick={submit}>{task ? "Save" : "Add Task"}</Button>
        </div>
      </div>
    </Modal>
  );
}

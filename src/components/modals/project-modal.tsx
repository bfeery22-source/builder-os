"use client";
import { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input, SelectField, TextareaField } from "@/components/ui/form-field";
import { useProjectStore } from "@/stores/projectStore";
import type { Project, ProjectStatus } from "@/types";

const STATUS_OPTS = [
  { value: "not_started", label: "Not Started" },
  { value: "permitting", label: "Permitting" },
  { value: "in_progress", label: "In Progress" },
  { value: "punch_list", label: "Punch List" },
  { value: "completed", label: "Completed" },
];

interface Props {
  open: boolean;
  onClose: () => void;
  project?: Project | null;
}

const blank = {
  name: "", client_name: "", address: "", contract_amount: "",
  start_date: "", target_completion: "", project_manager: "",
  status: "not_started" as ProjectStatus, budget_total: "", description: "",
};

export function ProjectModal({ open, onClose, project }: Props) {
  const { addProject, updateProject } = useProjectStore();
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (project) {
      setForm({
        name: project.name,
        client_name: project.client_name,
        address: project.address,
        contract_amount: String(project.contract_amount),
        start_date: project.start_date,
        target_completion: project.target_completion,
        project_manager: project.project_manager,
        status: project.status,
        budget_total: String(project.budget_total),
        description: project.description ?? "",
      });
    } else {
      setForm(blank);
    }
    setErrors({});
  }, [project, open]);

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Required";
    if (!form.client_name.trim()) e.client_name = "Required";
    if (!form.contract_amount || isNaN(Number(form.contract_amount))) e.contract_amount = "Enter a valid amount";
    if (!form.start_date) e.start_date = "Required";
    if (!form.target_completion) e.target_completion = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = () => {
    if (!validate()) return;
    const data = {
      name: form.name.trim(),
      client_name: form.client_name.trim(),
      address: form.address.trim(),
      contract_amount: Number(form.contract_amount),
      start_date: form.start_date,
      target_completion: form.target_completion,
      project_manager: form.project_manager.trim(),
      status: form.status,
      budget_total: Number(form.budget_total) || Number(form.contract_amount),
      description: form.description.trim(),
    };
    if (project) {
      updateProject(project.id, data);
    } else {
      addProject(data);
    }
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={project ? "Edit Project" : "New Project"} size="lg">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Input label="Project Name" required value={form.name} onChange={e => set("name", e.target.value)} error={errors.name} wrapperClass="col-span-2" />
          <Input label="Client Name" required value={form.client_name} onChange={e => set("client_name", e.target.value)} error={errors.client_name} />
          <Input label="Project Manager" value={form.project_manager} onChange={e => set("project_manager", e.target.value)} />
          <Input label="Property Address" value={form.address} onChange={e => set("address", e.target.value)} wrapperClass="col-span-2" />
          <Input label="Contract Amount ($)" required type="number" value={form.contract_amount} onChange={e => set("contract_amount", e.target.value)} error={errors.contract_amount} />
          <Input label="Total Budget ($)" type="number" placeholder="Defaults to contract amount" value={form.budget_total} onChange={e => set("budget_total", e.target.value)} />
          <Input label="Start Date" required type="date" value={form.start_date} onChange={e => set("start_date", e.target.value)} error={errors.start_date} />
          <Input label="Target Completion" required type="date" value={form.target_completion} onChange={e => set("target_completion", e.target.value)} error={errors.target_completion} />
          <SelectField label="Status" value={form.status} onChange={e => set("status", e.target.value)} options={STATUS_OPTS} wrapperClass="col-span-2" />
          <TextareaField label="Notes" value={form.description} onChange={e => set("description", e.target.value)} wrapperClass="col-span-2" />
        </div>
        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <Button variant="outline" size="md" onClick={onClose}>Cancel</Button>
          <Button size="md" onClick={submit}>{project ? "Save Changes" : "Create Project"}</Button>
        </div>
      </div>
    </Modal>
  );
}

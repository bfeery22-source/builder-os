export type ProjectStatus = "not_started" | "permitting" | "in_progress" | "punch_list" | "completed";
export type LeadStatus = "new_lead" | "site_visit" | "estimate_in_progress" | "estimate_sent" | "negotiation" | "won" | "lost";
export type PermitStatus = "draft" | "submitted" | "under_review" | "approved" | "denied";
export type TaskStatus = "not_started" | "in_progress" | "completed";

export interface Project {
  id: string;
  name: string;
  client_name: string;
  address: string;
  contract_amount: number;
  start_date: string;
  target_completion: string;
  actual_completion?: string;
  status: ProjectStatus;
  project_manager: string;
  description?: string;
  budget_total: number;
  budget_spent: number;
  completion_percentage: number;
  created_at: string;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  source: string;
  status: LeadStatus;
  estimated_value: number;
  notes?: string;
  created_at: string;
}

export interface Estimate {
  id: string;
  project_id?: string;
  lead_id?: string;
  client_name: string;
  title: string;
  status: "draft" | "sent" | "approved" | "rejected";
  subtotal: number;
  markup_percent: number;
  total: number;
  notes?: string;
  created_at: string;
  items: EstimateItem[];
}

export interface EstimateItem {
  id: string;
  estimate_id: string;
  category: string;
  description: string;
  quantity: number;
  unit: string;
  unit_cost: number;
  labor_cost: number;
  material_cost: number;
  total: number;
}

export interface BudgetItem {
  id: string;
  project_id: string;
  category: string;
  trade: string;
  budgeted: number;
  actual: number;
  variance: number;
  variance_percent: number;
  completion_percent: number;
}

export interface Task {
  id: string;
  project_id: string;
  title: string;
  trade: string;
  status: TaskStatus;
  planned_start: string;
  planned_finish: string;
  actual_start?: string;
  actual_finish?: string;
  assigned_to?: string;
  notes?: string;
}

export interface Subcontractor {
  id: string;
  company_name: string;
  trade: string;
  contact_name: string;
  phone: string;
  email: string;
  insurance_expiration?: string;
  notes?: string;
  rating: number;
  jobs_completed: number;
  on_time_percent: number;
}

export interface Vendor {
  id: string;
  name: string;
  category: string;
  contact: string;
  phone: string;
  email: string;
  notes?: string;
}

export interface Permit {
  id: string;
  project_id: string;
  type: string;
  status: PermitStatus;
  permit_number?: string;
  submission_date?: string;
  approval_date?: string;
  expiration_date?: string;
  notes?: string;
}

export interface DailyLog {
  id: string;
  project_id: string;
  date: string;
  weather: string;
  workers_on_site: number;
  deliveries?: string;
  issues?: string;
  notes?: string;
}

export interface ChangeOrder {
  id: string;
  project_id: string;
  description: string;
  cost_increase: number;
  cost_decrease: number;
  additional_days: number;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

export interface KPIData {
  active_projects: number;
  total_contract_value: number;
  total_budget: number;
  total_spend: number;
  projected_profit: number;
  avg_completion: number;
}

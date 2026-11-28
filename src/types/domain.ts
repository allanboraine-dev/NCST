export type UserRole =
  | "ceo"
  | "programme_manager"
  | "edo"
  | "finance"
  | "kiosk_operator"
  | "smme_owner"
  | "smme_staff";

export type Sector = "Manufacturing" | "ICT" | "Renewable Energy" | "Other";

export type RobodtStage =
  | "Recruit"
  | "Onboard"
  | "Build"
  | "Operate"
  | "Deploy"
  | "Track";

export const ROBODT_STAGES: RobodtStage[] = [
  "Recruit",
  "Onboard",
  "Build",
  "Operate",
  "Deploy",
  "Track",
];

export const GROWTH_WHEEL_DIMENSIONS = [
  "Governance",
  "Finance",
  "Market",
  "Operations",
  "People",
  "Product",
  "Technology",
  "Strategy",
  "Funding",
  "Legal",
  "Impact",
  "Sustainability",
] as const;

export type GrowthWheelDimension = (typeof GROWTH_WHEEL_DIMENSIONS)[number];

export type GrowthWheelScores = Record<GrowthWheelDimension, number>;

export interface UserProfile {
  id: string;
  tenant_id: string;
  smme_id: string | null;
  full_name: string;
  email: string;
  role: UserRole;
  facility: string | null;
  active: boolean;
}

export interface SmmeRecord {
  id: string;
  tenant_id: string;
  legal_name: string;
  trading_name: string;
  cipc_reg_no: string;
  tax_no: string;
  vat_no: string | null;
  bbbee_level: number;
  bbbee_expiry: string;
  tax_clearance_expiry: string;
  sector: Sector;
  facility: "Kimberley Hub A" | "Kimberley Hub B" | "Rural Field Outreach";
  unit_no: string | null;
  district: string;
  assigned_edo_id: string | null;
  assigned_edo_name: string;
  robodt_stage: RobodtStage;
  stage_entered_at: string;
  syb_tier: "Pre-Incubation" | "Foundation" | "Growth" | "Scale-Ready";
  syb_score: number;
  is_pdi_owned: boolean;
  is_women_owned: boolean;
  is_youth_owned: boolean;
  is_disability_owned: boolean;
  owner_name: string;
  owner_id_number: string; // Masked for unauthorized roles via POPIA helper
  bank_account_number: string; // Masked for unauthorized roles via POPIA helper
  popia_consent_at: string;
  monthly_revenue_zar: number;
  employees_count: number;
  status: "Active" | "At Risk" | "Graduated" | "Suspended";
  created_at: string;
}

export interface GrowthWheelAssessment {
  id: string;
  tenant_id: string;
  smme_id: string;
  version: number;
  assessed_by: string;
  assessed_at: string;
  scores: GrowthWheelScores;
  average_score: number;
  notes: string;
  synced_from_offline?: boolean;
}

export interface InterventionTask {
  id: string;
  tenant_id: string;
  smme_id: string;
  smme_name: string;
  assigned_edo_id: string;
  assigned_edo_name: string;
  title: string;
  source: "Growth Wheel Auto-Trigger" | "ROBODT Stage Gate" | "Manual EDO" | "AI Early Warning";
  dimension?: GrowthWheelDimension;
  priority: "Low" | "Medium" | "High" | "Critical";
  status: "Open" | "In Progress" | "Completed";
  due_date: string;
  created_at: string;
}

export interface SybDiagnostic {
  id: string;
  tenant_id: string;
  smme_id: string;
  completed_at: string;
  answers: Record<string, number | boolean | string>;
  total_score: number;
  recommended_tier: "Pre-Incubation" | "Foundation" | "Growth" | "Scale-Ready";
  baseline_summary: string;
}

export interface KioskEnquiry {
  id: string;
  tenant_id: string;
  visitor_name: string;
  enterprise_name: string;
  phone: string;
  channel: "Walk-In" | "Phone" | "Email" | "WhatsApp";
  sector: Sector;
  facility: "Kimberley Hub A" | "Kimberley Hub B";
  purpose: string;
  routed_edo_name: string;
  status: "Waiting" | "In Consultation" | "Resolved";
  created_at: string;
}

export interface CalendarSession {
  id: string;
  tenant_id: string;
  smme_id: string | null;
  smme_name: string;
  edo_name: string;
  title: string;
  facility: string;
  start_time: string;
  end_time: string;
  hours: number;
  billing_type: "Billable" | "Funded" | "Internal";
  status: "Scheduled" | "Completed" | "Cancelled";
}

export interface UsageLedgerEntry {
  id: string;
  tenant_id: string;
  smme_id: string | null;
  module: "ai_diagnosis" | "ai_marketing" | "whatsapp_sms";
  model_name: string;
  input_tokens: number;
  output_tokens: number;
  cost_zar: number;
  created_by: string;
  created_at: string;
}

export interface AuditLogEntry {
  id: string;
  tenant_id: string;
  actor_name: string;
  actor_role: UserRole;
  action: string;
  entity_type: string;
  entity_id: string;
  details: string;
  created_at: string;
}

export interface OfflineQueueItem {
  id: string;
  type: "field_note" | "growth_wheel";
  smme_id: string;
  smme_name: string;
  payload: Record<string, unknown>;
  captured_at: string;
  synced: boolean;
}

-- ============================================================================
-- NCST Enterprise Incubation & Operations Platform
-- Portable Standard PostgreSQL 16+ Schema & Row-Level Security (RLS)
-- Stage 1: Supabase (Synthetic Demo Data)
-- Stage 2: AWS Cape Town (af-south-1) RDS PostgreSQL via pg_dump / pg_restore
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Tenants
CREATE TABLE IF NOT EXISTS public.tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  reg_no TEXT NOT NULL,
  ai_monthly_cap_zar NUMERIC(12, 2) NOT NULL DEFAULT 15000.00,
  ai_throttle_pct INTEGER NOT NULL DEFAULT 85,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. User Profiles & RBAC
CREATE TYPE public.ncst_role AS ENUM (
  'ceo',
  'programme_manager',
  'edo',
  'finance',
  'kiosk_operator',
  'smme_owner',
  'smme_staff'
);

CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE,
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  smme_id UUID NULL,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role public.ncst_role NOT NULL,
  facility TEXT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Portable session context helpers (works on Supabase Auth AND standalone RDS Postgres)
CREATE OR REPLACE FUNCTION public.app_current_user_id()
RETURNS UUID
LANGUAGE SQL
STABLE
AS $$
  SELECT COALESCE(
    NULLIF(current_setting('app.current_user_id', TRUE), '')::UUID,
    NULLIF(current_setting('request.jwt.claim.sub', TRUE), '')::UUID
  );
$$;

CREATE OR REPLACE FUNCTION public.app_current_tenant_id()
RETURNS UUID
LANGUAGE SQL
STABLE
AS $$
  SELECT tenant_id FROM public.user_profiles WHERE id = public.app_current_user_id() OR auth_user_id = public.app_current_user_id() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.app_current_role()
RETURNS public.ncst_role
LANGUAGE SQL
STABLE
AS $$
  SELECT role FROM public.user_profiles WHERE id = public.app_current_user_id() OR auth_user_id = public.app_current_user_id() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.app_current_smme_id()
RETURNS UUID
LANGUAGE SQL
STABLE
AS $$
  SELECT smme_id FROM public.user_profiles WHERE id = public.app_current_user_id() OR auth_user_id = public.app_current_user_id() LIMIT 1;
$$;

-- 3. SMME Master Register & CRM
CREATE TABLE IF NOT EXISTS public.smmes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  legal_name TEXT NOT NULL,
  trading_name TEXT NOT NULL,
  cipc_reg_no TEXT NOT NULL,
  tax_no TEXT NOT NULL,
  vat_no TEXT NULL,
  bbbee_level INTEGER NOT NULL CHECK (bbbee_level BETWEEN 1 AND 8),
  bbbee_expiry DATE NOT NULL,
  tax_clearance_expiry DATE NOT NULL,
  sector TEXT NOT NULL CHECK (sector IN ('Manufacturing', 'ICT', 'Renewable Energy', 'Other')),
  facility TEXT NOT NULL CHECK (facility IN ('Kimberley Hub A', 'Kimberley Hub B', 'Rural Field Outreach')),
  unit_no TEXT NULL,
  district TEXT NOT NULL,
  assigned_edo_id UUID NULL REFERENCES public.user_profiles(id),
  robodt_stage TEXT NOT NULL CHECK (robodt_stage IN ('Recruit', 'Onboard', 'Build', 'Operate', 'Deploy', 'Track')),
  stage_entered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  syb_tier TEXT NOT NULL CHECK (syb_tier IN ('Pre-Incubation', 'Foundation', 'Growth', 'Scale-Ready')),
  syb_score INTEGER NOT NULL CHECK (syb_score BETWEEN 0 AND 100),
  is_pdi_owned BOOLEAN NOT NULL DEFAULT TRUE,
  is_women_owned BOOLEAN NOT NULL DEFAULT FALSE,
  is_youth_owned BOOLEAN NOT NULL DEFAULT FALSE,
  is_disability_owned BOOLEAN NOT NULL DEFAULT FALSE,
  owner_name TEXT NOT NULL,
  owner_id_number TEXT NOT NULL,
  bank_account_number TEXT NOT NULL,
  popia_consent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  popia_anonymised_at TIMESTAMPTZ NULL,
  monthly_revenue_zar NUMERIC(14, 2) NOT NULL DEFAULT 0,
  employees_count INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'At Risk', 'Graduated', 'Suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. ILO Start Your Business (SYB) Diagnostics
CREATE TABLE IF NOT EXISTS public.syb_diagnostics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  smme_id UUID NOT NULL REFERENCES public.smmes(id) ON DELETE CASCADE,
  answers JSONB NOT NULL,
  total_score INTEGER NOT NULL CHECK (total_score BETWEEN 0 AND 100),
  recommended_tier TEXT NOT NULL,
  baseline_summary TEXT NOT NULL,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Elements of Growth Wheel (12 Dimensions, 1-5 Scale, Versioned)
CREATE TABLE IF NOT EXISTS public.growth_wheel_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  smme_id UUID NOT NULL REFERENCES public.smmes(id) ON DELETE CASCADE,
  version INTEGER NOT NULL DEFAULT 1,
  assessed_by UUID NULL REFERENCES public.user_profiles(id),
  scores JSONB NOT NULL,
  average_score NUMERIC(4, 2) NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  synced_from_offline BOOLEAN NOT NULL DEFAULT FALSE,
  assessed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. ROBODT Stage Transitions & Manager Overrides
CREATE TABLE IF NOT EXISTS public.robodt_stage_transitions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  smme_id UUID NOT NULL REFERENCES public.smmes(id) ON DELETE CASCADE,
  from_stage TEXT NOT NULL,
  to_stage TEXT NOT NULL,
  is_override BOOLEAN NOT NULL DEFAULT FALSE,
  override_reason TEXT NULL,
  checklist_snapshot JSONB NOT NULL DEFAULT '{}'::JSONB,
  transitioned_by UUID NULL REFERENCES public.user_profiles(id),
  transitioned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. EDO Intervention Tasks (Auto-created by Growth Wheel & ROBODT)
CREATE TABLE IF NOT EXISTS public.intervention_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  smme_id UUID NOT NULL REFERENCES public.smmes(id) ON DELETE CASCADE,
  assigned_edo_id UUID NULL REFERENCES public.user_profiles(id),
  title TEXT NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('Growth Wheel Auto-Trigger', 'ROBODT Stage Gate', 'Manual EDO', 'AI Early Warning')),
  dimension TEXT NULL,
  priority TEXT NOT NULL DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High', 'Critical')),
  status TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'In Progress', 'Completed')),
  due_date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Facility Walk-In Kiosk & Service Desk
CREATE TABLE IF NOT EXISTS public.kiosk_enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  visitor_name TEXT NOT NULL,
  enterprise_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  channel TEXT NOT NULL CHECK (channel IN ('Walk-In', 'Phone', 'Email', 'WhatsApp')),
  sector TEXT NOT NULL,
  facility TEXT NOT NULL,
  purpose TEXT NOT NULL,
  routed_edo_id UUID NULL REFERENCES public.user_profiles(id),
  status TEXT NOT NULL DEFAULT 'Waiting' CHECK (status IN ('Waiting', 'In Consultation', 'Resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Master Calendar & Billable/Funded/Internal Hours
CREATE TABLE IF NOT EXISTS public.calendar_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  smme_id UUID NULL REFERENCES public.smmes(id) ON DELETE SET NULL,
  edo_id UUID NULL REFERENCES public.user_profiles(id),
  title TEXT NOT NULL,
  facility TEXT NOT NULL,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  hours NUMERIC(5, 2) NOT NULL,
  billing_type TEXT NOT NULL CHECK (billing_type IN ('Billable', 'Funded', 'Internal')),
  status TEXT NOT NULL DEFAULT 'Scheduled' CHECK (status IN ('Scheduled', 'Completed', 'Cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Metered AI & Messaging Usage Ledger
CREATE TABLE IF NOT EXISTS public.usage_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  smme_id UUID NULL REFERENCES public.smmes(id) ON DELETE SET NULL,
  module TEXT NOT NULL CHECK (module IN ('ai_diagnosis', 'ai_marketing', 'whatsapp_sms')),
  model_name TEXT NOT NULL,
  input_tokens INTEGER NOT NULL DEFAULT 0,
  output_tokens INTEGER NOT NULL DEFAULT 0,
  cost_zar NUMERIC(10, 4) NOT NULL DEFAULT 0,
  created_by UUID NULL REFERENCES public.user_profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Immutable POPIA & Governance Audit Logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  actor_id UUID NULL,
  actor_name TEXT NOT NULL,
  actor_role public.ncst_role NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  details TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for 5,000+ SMME scale
CREATE INDEX IF NOT EXISTS idx_smmes_tenant_sector ON public.smmes(tenant_id, sector);
CREATE INDEX IF NOT EXISTS idx_smmes_tenant_stage ON public.smmes(tenant_id, robodt_stage);
CREATE INDEX IF NOT EXISTS idx_smmes_assigned_edo ON public.smmes(assigned_edo_id);
CREATE INDEX IF NOT EXISTS idx_tasks_tenant_status ON public.intervention_tasks(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_usage_tenant_created ON public.usage_ledger(tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_tenant_created ON public.audit_logs(tenant_id, created_at DESC);

-- ============================================================================
-- ROW-LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.smmes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.syb_diagnostics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.growth_wheel_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.robodt_stage_transitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.intervention_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kiosk_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usage_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Tenant isolation + SMME strict isolation (SMMEs can NEVER see other SMMEs)
CREATE POLICY smmes_tenant_isolation ON public.smmes
  FOR SELECT
  USING (
    tenant_id = public.app_current_tenant_id()
    AND (
      public.app_current_role() IN ('ceo', 'programme_manager', 'edo', 'finance', 'kiosk_operator')
      OR id = public.app_current_smme_id()
    )
  );

CREATE POLICY smmes_staff_write ON public.smmes
  FOR ALL
  USING (
    tenant_id = public.app_current_tenant_id()
    AND public.app_current_role() IN ('ceo', 'programme_manager', 'edo', 'finance')
  )
  WITH CHECK (
    tenant_id = public.app_current_tenant_id()
    AND public.app_current_role() IN ('ceo', 'programme_manager', 'edo', 'finance')
  );

-- Child tables inherit strict SMME & tenant isolation
CREATE POLICY growth_wheel_isolation ON public.growth_wheel_assessments
  FOR SELECT
  USING (
    tenant_id = public.app_current_tenant_id()
    AND (
      public.app_current_role() IN ('ceo', 'programme_manager', 'edo', 'finance')
      OR smme_id = public.app_current_smme_id()
    )
  );

CREATE POLICY syb_isolation ON public.syb_diagnostics
  FOR SELECT
  USING (
    tenant_id = public.app_current_tenant_id()
    AND (
      public.app_current_role() IN ('ceo', 'programme_manager', 'edo', 'finance')
      OR smme_id = public.app_current_smme_id()
    )
  );

CREATE POLICY tasks_isolation ON public.intervention_tasks
  FOR SELECT
  USING (
    tenant_id = public.app_current_tenant_id()
    AND (
      public.app_current_role() IN ('ceo', 'programme_manager', 'edo', 'finance')
      OR smme_id = public.app_current_smme_id()
    )
  );

CREATE POLICY usage_ledger_tenant_read ON public.usage_ledger
  FOR SELECT
  USING (
    tenant_id = public.app_current_tenant_id()
    AND public.app_current_role() IN ('ceo', 'programme_manager', 'edo', 'finance')
  );

-- Audit logs: readable by leadership/finance, append-only
CREATE POLICY audit_logs_read ON public.audit_logs
  FOR SELECT
  USING (
    tenant_id = public.app_current_tenant_id()
    AND public.app_current_role() IN ('ceo', 'programme_manager', 'finance')
  );

CREATE POLICY audit_logs_insert ON public.audit_logs
  FOR INSERT
  WITH CHECK (tenant_id = public.app_current_tenant_id());

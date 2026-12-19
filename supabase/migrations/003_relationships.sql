-- ==============================================================================
-- InfraVision AI - PostgreSQL / Supabase Database Schema Migration
-- Migration: 003_relationships.sql
-- Description: Automated updated_at triggers, secure security-invoker views,
--              and hardened Row Level Security (RLS) policies.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Trigger Function to automatically update 'updated_at' timestamps
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply triggers to tables containing updated_at
DROP TRIGGER IF EXISTS trigger_profiles_updated_at ON profiles;
CREATE TRIGGER trigger_profiles_updated_at
BEFORE UPDATE ON profiles
FOR EACH ROW EXECUTE FUNCTION set_updated_at_timestamp();

DROP TRIGGER IF EXISTS trigger_districts_updated_at ON districts;
CREATE TRIGGER trigger_districts_updated_at
BEFORE UPDATE ON districts
FOR EACH ROW EXECUTE FUNCTION set_updated_at_timestamp();

DROP TRIGGER IF EXISTS trigger_contractors_updated_at ON contractors;
CREATE TRIGGER trigger_contractors_updated_at
BEFORE UPDATE ON contractors
FOR EACH ROW EXECUTE FUNCTION set_updated_at_timestamp();

DROP TRIGGER IF EXISTS trigger_projects_updated_at ON projects;
CREATE TRIGGER trigger_projects_updated_at
BEFORE UPDATE ON projects
FOR EACH ROW EXECUTE FUNCTION set_updated_at_timestamp();

DROP TRIGGER IF EXISTS trigger_milestones_updated_at ON milestones;
CREATE TRIGGER trigger_milestones_updated_at
BEFORE UPDATE ON milestones
FOR EACH ROW EXECUTE FUNCTION set_updated_at_timestamp();

DROP TRIGGER IF EXISTS trigger_risks_updated_at ON risks;
CREATE TRIGGER trigger_risks_updated_at
BEFORE UPDATE ON risks
FOR EACH ROW EXECUTE FUNCTION set_updated_at_timestamp();

-- ------------------------------------------------------------------------------
-- 2. VIEW: v_district_project_metrics (Security-Invoker)
-- Aggregates real-time project statistics for GIS and district analytics.
-- Uses security_invoker = true so queries enforce caller RLS permissions.
-- ------------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_district_project_metrics
WITH (security_invoker = true) AS
SELECT 
    d.id AS district_id,
    d.name AS district_name,
    d.division,
    d.district_code,
    d.latitude,
    d.longitude,
    COUNT(p.id) AS total_projects,
    COALESCE(SUM(p.approved_budget), 0.00) AS total_budget_cr,
    COALESCE(SUM(p.spent_amount), 0.00) AS total_spent_cr,
    COALESCE(ROUND(AVG(p.progress), 1), 0.0) AS avg_progress_pct,
    COALESCE(ROUND(AVG(p.risk_score), 0), 0) AS avg_risk_score,
    COUNT(CASE WHEN p.risk_level IN ('High', 'Critical') THEN 1 END) AS high_risk_projects_count,
    COUNT(CASE WHEN p.status = 'Delayed' THEN 1 END) AS delayed_projects_count,
    COUNT(CASE WHEN p.status = 'Completed' THEN 1 END) AS completed_projects_count
FROM districts d
LEFT JOIN projects p ON d.id = p.district_id
GROUP BY d.id, d.name, d.division, d.district_code, d.latitude, d.longitude;

-- ------------------------------------------------------------------------------
-- 3. VIEW: v_project_details (Security-Invoker)
-- Full relational projection joining project with district and contractor metadata.
-- Uses security_invoker = true so queries enforce caller RLS permissions.
-- ------------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_project_details
WITH (security_invoker = true) AS
SELECT 
    p.id,
    p.project_code,
    p.name,
    p.description,
    p.category,
    p.sector,
    p.department,
    p.district_id,
    d.name AS district_name,
    d.division AS district_division,
    p.location_name,
    p.latitude,
    p.longitude,
    p.estimated_cost,
    p.approved_budget,
    p.spent_amount,
    p.progress,
    p.status,
    p.priority,
    p.start_date,
    p.expected_completion_date,
    p.actual_completion_date,
    p.contractor_id,
    c.company_name AS contractor_name,
    c.rating AS contractor_rating,
    p.project_director,
    p.project_manager,
    p.risk_level,
    p.risk_score,
    p.predicted_delay_days,
    p.predicted_final_cost,
    p.created_at,
    p.updated_at,
    (SELECT COUNT(*) FROM milestones m WHERE m.project_id = p.id) AS total_milestones,
    (SELECT COUNT(*) FROM milestones m WHERE m.project_id = p.id AND m.status = 'completed') AS completed_milestones,
    (SELECT COUNT(*) FROM risks r WHERE r.project_id = p.id AND r.status != 'Closed') AS active_risks_count,
    (SELECT COUNT(*) FROM alerts a WHERE a.project_id = p.id AND a.status = 'active') AS active_alerts_count
FROM projects p
LEFT JOIN districts d ON p.district_id = d.id
LEFT JOIN contractors c ON p.contractor_id = c.id;

-- ------------------------------------------------------------------------------
-- 4. Enable Row Level Security (RLS) on all 10 core tables
-- ------------------------------------------------------------------------------
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE contractors ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE inspections ENABLE ROW LEVEL SECURITY;
ALTER TABLE risks ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------------------------
-- 5. Teardown legacy / permissive policies (Idempotency)
-- ------------------------------------------------------------------------------
-- Drop legacy public read policies
DROP POLICY IF EXISTS "Public read access for districts" ON districts;
DROP POLICY IF EXISTS "Public read access for projects" ON projects;
DROP POLICY IF EXISTS "Public read access for milestones" ON milestones;
DROP POLICY IF EXISTS "Public read access for contractors" ON contractors;
DROP POLICY IF EXISTS "Public read access for risks" ON risks;
DROP POLICY IF EXISTS "Public read access for alerts" ON alerts;
DROP POLICY IF EXISTS "Public read access for inspections" ON inspections;
DROP POLICY IF EXISTS "Public read access for documents" ON project_documents;

-- Drop legacy unrestricted authenticated write policies
DROP POLICY IF EXISTS "Authenticated full access for projects" ON projects;
DROP POLICY IF EXISTS "Authenticated full access for milestones" ON milestones;
DROP POLICY IF EXISTS "Authenticated full access for risks" ON risks;
DROP POLICY IF EXISTS "Authenticated full access for alerts" ON alerts;
DROP POLICY IF EXISTS "Authenticated full access for inspections" ON inspections;
DROP POLICY IF EXISTS "Authenticated full access for audit_logs" ON audit_logs;

-- Drop new policies if already existing (allows safe re-running)
DROP POLICY IF EXISTS "profiles_select_own" ON profiles;
DROP POLICY IF EXISTS "districts_select_authenticated" ON districts;
DROP POLICY IF EXISTS "contractors_select_authenticated" ON contractors;
DROP POLICY IF EXISTS "projects_select_authenticated" ON projects;
DROP POLICY IF EXISTS "milestones_select_authenticated" ON milestones;
DROP POLICY IF EXISTS "inspections_select_authenticated" ON inspections;
DROP POLICY IF EXISTS "risks_select_authenticated" ON risks;
DROP POLICY IF EXISTS "alerts_select_authenticated" ON alerts;
DROP POLICY IF EXISTS "project_documents_select_authenticated" ON project_documents;

-- ------------------------------------------------------------------------------
-- 6. Hardened Row Level Security Policies
-- Architecture Rule: Direct PostgREST/client access is read-only for verified users.
-- All mutations (INSERT, UPDATE, DELETE) and privileged administrative workflows
-- are handled via Express backend using the Supabase Service Role Key.
-- ------------------------------------------------------------------------------

-- [PROFILES]
-- Authenticated users can view only their own user profile record.
-- Direct UPDATE/INSERT/DELETE is blocked to prevent role escalation,
-- tampering with account state (is_active), or administrative designation modification.
CREATE POLICY "profiles_select_own"
ON profiles
FOR SELECT
TO authenticated
USING (auth.uid() = id);

-- [DISTRICTS]
-- Master administrative boundary and centroid data readable by authenticated officers.
-- Modifications strictly managed through backend administrative endpoints.
CREATE POLICY "districts_select_authenticated"
ON districts
FOR SELECT
TO authenticated
USING (true);

-- [CONTRACTORS]
-- Registered infrastructure agency directory readable by authenticated officers.
-- Vendor onboarding, rating updates, and blacklisting managed via backend.
CREATE POLICY "contractors_select_authenticated"
ON contractors
FOR SELECT
TO authenticated
USING (true);

-- [PROJECTS]
-- Government infrastructure projects readable by authenticated officers.
-- Project creation, budget adjustments, and status changes are managed via backend
-- routes enforcing role validation ('Project Director', 'Super Admin').
CREATE POLICY "projects_select_authenticated"
ON projects
FOR SELECT
TO authenticated
USING (true);

-- [MILESTONES]
-- Project deliverable milestones viewable by authenticated officers.
-- Milestone completion updates and progress logs managed via backend.
CREATE POLICY "milestones_select_authenticated"
ON milestones
FOR SELECT
TO authenticated
USING (true);

-- [INSPECTIONS]
-- Quality audits, drone surveys, and compliance reports viewable by authenticated officers.
-- Creation and scoring validated via backend inspection controllers.
CREATE POLICY "inspections_select_authenticated"
ON inspections
FOR SELECT
TO authenticated
USING (true);

-- [RISKS]
-- AI-predicted and officer-logged risk matrices viewable by authenticated officers.
-- Mitigation plan updates and score reassessments routed through backend.
CREATE POLICY "risks_select_authenticated"
ON risks
FOR SELECT
TO authenticated
USING (true);

-- [ALERTS]
-- Early warning system notifications readable by authenticated officers.
-- Alert lifecycle triggers and acknowledgement status updates handled via backend.
CREATE POLICY "alerts_select_authenticated"
ON alerts
FOR SELECT
TO authenticated
USING (true);

-- [PROJECT_DOCUMENTS]
-- DPRs, structural drawings, and clearances viewable by authenticated officers.
-- Upload registration and storage pointer management handled via backend.
CREATE POLICY "project_documents_select_authenticated"
ON project_documents
FOR SELECT
TO authenticated
USING (true);

-- [AUDIT_LOGS]
-- Zero policies granted for public (anon) or standard authenticated roles.
-- With RLS enabled, all direct client queries return empty results / access denied.
-- Immutable audit records can only be written and read by the Express backend
-- using the privileged Service Role Key.

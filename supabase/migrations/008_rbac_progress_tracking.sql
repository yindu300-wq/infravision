-- ==============================================================================
-- InfraVision AI - Migration 008
-- Role-Based Access Control (Admin, Project Manager, Monitoring Officer),
-- Project Assignments, Planned vs Actual Progress, and Progress Updates
-- ==============================================================================

-- 1. Update profiles role constraint to support canonical RBAC roles + legacy aliases
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS chk_profile_role;
ALTER TABLE public.profiles
    ADD CONSTRAINT chk_profile_role CHECK (role IN (
        'admin', 'project_manager', 'monitoring_officer',
        'Super Admin', 'Project Director', 'Project Manager', 'Department Officer', 'Field Officer', 'Auditor'
    ));

-- 2. Extend projects table with planned/actual progress, deadline, and assigned manager/officer
ALTER TABLE public.projects
    ADD COLUMN IF NOT EXISTS planned_progress NUMERIC(5, 2) NOT NULL DEFAULT 0.00 CHECK (planned_progress >= 0.0 AND planned_progress <= 100.0),
    ADD COLUMN IF NOT EXISTS actual_progress NUMERIC(5, 2) NOT NULL DEFAULT 0.00 CHECK (actual_progress >= 0.0 AND actual_progress <= 100.0),
    ADD COLUMN IF NOT EXISTS deadline DATE,
    ADD COLUMN IF NOT EXISTS project_manager_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS monitoring_officer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL;

-- Backfill actual_progress / deadline from existing columns when null/zero
UPDATE public.projects
SET actual_progress = progress
WHERE actual_progress = 0 AND progress > 0;

UPDATE public.projects
SET deadline = expected_completion_date
WHERE deadline IS NULL AND expected_completion_date IS NOT NULL;

-- 3. Create progress_updates table (audit trail of on-site progress submissions)
CREATE TABLE IF NOT EXISTS public.progress_updates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    actual_progress NUMERIC(5, 2) NOT NULL CHECK (actual_progress >= 0.0 AND actual_progress <= 100.0),
    planned_progress NUMERIC(5, 2) DEFAULT 0.00 CHECK (planned_progress >= 0.0 AND planned_progress <= 100.0),
    completed_work TEXT NOT NULL,
    pending_work TEXT NOT NULL,
    remarks TEXT,
    issues_delays TEXT,
    attachments JSONB NOT NULL DEFAULT '[]'::jsonb,
    update_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_progress_updates_project_id ON public.progress_updates(project_id, update_date DESC);
CREATE INDEX IF NOT EXISTS idx_progress_updates_user_id ON public.progress_updates(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_monitoring_officer_id ON public.projects(monitoring_officer_id);
CREATE INDEX IF NOT EXISTS idx_projects_project_manager_id ON public.projects(project_manager_id);

-- 4. Enable RLS on progress_updates (aligns with project_members from migration 006/007)
ALTER TABLE public.progress_updates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS progress_updates_select ON public.progress_updates;
CREATE POLICY progress_updates_select
    ON public.progress_updates
    FOR SELECT
    TO authenticated
    USING (
        user_id = auth.uid()
        OR EXISTS (
            SELECT 1 FROM public.projects p
            WHERE p.id = progress_updates.project_id
              AND (p.monitoring_officer_id = auth.uid() OR p.project_manager_id = auth.uid())
        )
        OR EXISTS (
            SELECT 1 FROM public.project_members pm
            WHERE pm.project_id = progress_updates.project_id
              AND pm.user_id = auth.uid()
              AND pm.status = 'active'
        )
        OR (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('admin', 'Super Admin', 'project_manager', 'Project Director')
    );

DROP POLICY IF EXISTS progress_updates_insert_officer ON public.progress_updates;
CREATE POLICY progress_updates_insert_officer
    ON public.progress_updates
    FOR INSERT
    TO authenticated
    WITH CHECK (
        user_id = auth.uid()
        AND (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('monitoring_officer', 'Department Officer', 'Field Officer')
        AND (
            EXISTS (
                SELECT 1 FROM public.projects p
                WHERE p.id = project_id AND p.monitoring_officer_id = auth.uid()
            )
            OR EXISTS (
                SELECT 1 FROM public.project_members pm
                WHERE pm.project_id = project_id
                  AND pm.user_id = auth.uid()
                  AND pm.project_role IN ('monitoring_officer', 'field_engineer')
                  AND pm.status = 'active'
            )
        )
    );

GRANT SELECT, INSERT ON TABLE public.progress_updates TO authenticated;

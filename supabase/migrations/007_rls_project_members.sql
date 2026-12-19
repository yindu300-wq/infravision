-- ======================================================================
-- InfraVision AI – Supabase Migration 007
-- RLS policies for the `project_members` table (project‑based team access)
-- ======================================================================

-- 1️⃣ Enable Row‑Level Security on the table
ALTER TABLE public.project_members ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------
-- 2️⃣ SELECT policy – who can view team rows?
-- ----------------------------------------------------------------------
--   * The user can read his own membership row (user_id = auth.uid())
--   * The owner of the project can read every row for that project
--   * Global admins (Super Admin) can read everything
DROP POLICY IF EXISTS project_members_select ON project_members;
CREATE POLICY project_members_select
    ON project_members
    FOR SELECT
    TO authenticated
    USING (
        user_id = auth.uid()
        OR EXISTS (
            SELECT 1 FROM project_members pm
            WHERE pm.project_id = project_members.project_id
              AND pm.user_id   = auth.uid()
              AND pm.project_role = 'owner'
        )
        OR (SELECT role FROM profiles WHERE id = auth.uid()) = 'Super Admin'
    );

-- ----------------------------------------------------------------------
-- 3️⃣ INSERT policy – who can add a member?
-- ----------------------------------------------------------------------
-- Only the project owner or a global admin may insert rows.
DROP POLICY IF EXISTS project_members_insert ON project_members;
CREATE POLICY project_members_insert
    ON project_members
    FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM project_members pm
            WHERE pm.project_id = NEW.project_id
              AND pm.user_id   = auth.uid()
              AND pm.project_role = 'owner'
        )
        OR (SELECT role FROM profiles WHERE id = auth.uid()) = 'Super Admin'
    );

-- ----------------------------------------------------------------------
-- 4️⃣ UPDATE policy – who can change a membership row?
-- ----------------------------------------------------------------------
-- Same rule as INSERT – only the project owner or a global admin.
DROP POLICY IF EXISTS project_members_update ON project_members;
CREATE POLICY project_members_update
    ON project_members
    FOR UPDATE
    TO authenticated
    USING (
        user_id = auth.uid()
        OR EXISTS (
            SELECT 1 FROM project_members pm
            WHERE pm.project_id = project_members.project_id
              AND pm.user_id   = auth.uid()
              AND pm.project_role = 'owner'
        )
        OR (SELECT role FROM profiles WHERE id = auth.uid()) = 'Super Admin'
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM project_members pm
            WHERE pm.project_id = NEW.project_id
              AND pm.user_id   = auth.uid()
              AND pm.project_role = 'owner'
        )
        OR (SELECT role FROM profiles WHERE id = auth.uid()) = 'Super Admin'
    );

-- ----------------------------------------------------------------------
-- 5️⃣ DELETE policy – who can remove a membership row?
-- ----------------------------------------------------------------------
DROP POLICY IF EXISTS project_members_delete ON project_members;
CREATE POLICY project_members_delete
    ON project_members
    FOR DELETE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM project_members pm
            WHERE pm.project_id = project_members.project_id
              AND pm.user_id   = auth.uid()
              AND pm.project_role = 'owner'
        )
        OR (SELECT role FROM profiles WHERE id = auth.uid()) = 'Super Admin'
    );

-- ----------------------------------------------------------------------
-- 6️⃣ SAFEGUARD: prevent a non‑admin from assigning himself a higher role
-- ----------------------------------------------------------------------
DROP CONSTRAINT IF EXISTS project_members_role_hierarchy ON project_members;
ALTER TABLE public.project_members
    ADD CONSTRAINT project_members_role_hierarchy
    CHECK (
        (auth.uid() = user_id) -- user editing his own row
        AND (SELECT role FROM profiles WHERE id = auth.uid()) <> 'Super Admin'
        => project_role <> 'owner'
    );

-- ----------------------------------------------------------------------
-- 7️⃣ Grant permissions to Supabase API role groups
-- ----------------------------------------------------------------------
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.project_members
    TO anon, authenticated;

-- ----------------------------------------------------------------------
-- 8️⃣ Note: This migration is idempotent – re‑running it will drop any
-- existing policies/constraint and recreate them safely.
-- ----------------------------------------------------------------------
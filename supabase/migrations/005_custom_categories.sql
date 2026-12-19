-- ==============================================================================
-- InfraVision AI - PostgreSQL / Supabase Database Schema Migration
-- Migration: 005_custom_categories.sql
-- Description: Relax fixed-list category CHECK constraint on projects table
--              to allow user-defined dynamic categories.
-- ==============================================================================

-- Drop the legacy hardcoded category CHECK constraint if present
ALTER TABLE projects DROP CONSTRAINT IF EXISTS chk_project_category;

-- Enforce that project category is a non-empty, trimmed string
ALTER TABLE projects ADD CONSTRAINT chk_project_category CHECK (length(trim(category)) > 0);

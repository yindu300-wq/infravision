-- ==============================================================================
-- InfraVision AI - PostgreSQL / Supabase Database Schema Migration
-- Migration: 001_initial_schema.sql
-- Description: Creates the 10 core normalized tables for InfraVision AI platform.
-- ==============================================================================

-- Enable UUID extension for cryptographic primary keys
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ------------------------------------------------------------------------------
-- 1. TABLE: profiles
-- User account profiles and officer governance metadata
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'Department Officer',
    department VARCHAR(150),
    designation VARCHAR(150),
    phone VARCHAR(25),
    avatar_url TEXT,
    password_hash TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_profile_role CHECK (role IN (
        'Super Admin', 'Project Director', 'Department Officer', 'Field Officer', 'Auditor'
    ))
);

-- ------------------------------------------------------------------------------
-- 2. TABLE: districts
-- Verified master data for all 55 Districts of Madhya Pradesh
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS districts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) UNIQUE NOT NULL,
    state VARCHAR(50) NOT NULL DEFAULT 'Madhya Pradesh',
    division VARCHAR(100) NOT NULL,
    district_code VARCHAR(20) UNIQUE NOT NULL,
    latitude NUMERIC(9, 6) NOT NULL,
    longitude NUMERIC(9, 6) NOT NULL,
    boundary_geojson JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 3. TABLE: contractors
-- Registered engineering firms and public infrastructure contractors
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS contractors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_name VARCHAR(200) NOT NULL,
    contact_person VARCHAR(150),
    email VARCHAR(255),
    phone VARCHAR(25),
    address TEXT,
    registration_number VARCHAR(100) UNIQUE NOT NULL,
    rating NUMERIC(3, 2) DEFAULT 4.50 CHECK (rating >= 1.0 AND rating <= 5.0),
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_contractor_status CHECK (status IN ('Active', 'Probation', 'Blacklisted', 'Inactive'))
);

-- ------------------------------------------------------------------------------
-- 4. TABLE: projects
-- Core infrastructure projects monitored by government authorities
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100) NOT NULL,
    sector VARCHAR(100) NOT NULL DEFAULT 'Transportation',
    department VARCHAR(150) NOT NULL,
    district_id UUID REFERENCES districts(id) ON DELETE SET NULL,
    location_name VARCHAR(255) NOT NULL,
    latitude NUMERIC(9, 6),
    longitude NUMERIC(9, 6),
    estimated_cost NUMERIC(14, 2) NOT NULL DEFAULT 0.00, -- in Crore INR
    approved_budget NUMERIC(14, 2) NOT NULL DEFAULT 0.00, -- in Crore INR
    spent_amount NUMERIC(14, 2) NOT NULL DEFAULT 0.00,    -- in Crore INR
    progress NUMERIC(5, 2) NOT NULL DEFAULT 0.00 CHECK (progress >= 0.0 AND progress <= 100.0),
    status VARCHAR(50) NOT NULL DEFAULT 'On Track',
    priority VARCHAR(20) NOT NULL DEFAULT 'Medium',
    start_date DATE,
    expected_completion_date DATE,
    actual_completion_date DATE,
    contractor_id UUID REFERENCES contractors(id) ON DELETE SET NULL,
    project_director VARCHAR(150),
    project_manager VARCHAR(150),
    risk_level VARCHAR(20) NOT NULL DEFAULT 'Low',
    risk_score INTEGER NOT NULL DEFAULT 0 CHECK (risk_score >= 0 AND risk_score <= 100),
    predicted_delay_days INTEGER NOT NULL DEFAULT 0,
    predicted_final_cost NUMERIC(14, 2), -- in Crore INR
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_project_status CHECK (status IN ('On Track', 'At Risk', 'Delayed', 'Completed', 'On Hold')),
    CONSTRAINT chk_project_priority CHECK (priority IN ('Low', 'Medium', 'High', 'Critical')),
    CONSTRAINT chk_project_risk CHECK (risk_level IN ('Low', 'Medium', 'High', 'Critical')),
    CONSTRAINT chk_project_category CHECK (category IN (
        'Highway', 'Bridge', 'Railway', 'Public Building', 'Smart Road', 'Flyover',
        'Water & Irrigation', 'Healthcare Infrastructure', 'Education Infrastructure', 'Metro Corridor'
    ))
);

-- ------------------------------------------------------------------------------
-- 5. TABLE: milestones
-- Structured delivery milestones with timeline progress tracking
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS milestones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    sequence_number INTEGER NOT NULL DEFAULT 1,
    due_date DATE,
    completed_date DATE,
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    progress NUMERIC(5, 2) NOT NULL DEFAULT 0.00 CHECK (progress >= 0.0 AND progress <= 100.0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_milestone_status CHECK (status IN ('completed', 'in-progress', 'pending', 'delayed'))
);

-- ------------------------------------------------------------------------------
-- 6. TABLE: inspections
-- Field audits, drone GIS surveys, and engineering compliance reports
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS inspections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    inspector_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    inspector_name VARCHAR(150),
    inspection_date DATE NOT NULL DEFAULT CURRENT_DATE,
    inspection_type VARCHAR(100) NOT NULL,
    findings TEXT,
    quality_score NUMERIC(4, 2) CHECK (quality_score >= 0.0 AND quality_score <= 100.0),
    remarks TEXT,
    latitude NUMERIC(9, 6),
    longitude NUMERIC(9, 6),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 7. TABLE: risks
-- AI-predicted and officer-logged risk items with mitigation workflows
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS risks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    risk_title VARCHAR(255) NOT NULL,
    risk_description TEXT,
    risk_category VARCHAR(100) NOT NULL,
    severity VARCHAR(20) NOT NULL DEFAULT 'Medium',
    probability VARCHAR(20) NOT NULL DEFAULT 'Medium',
    risk_score INTEGER NOT NULL DEFAULT 50 CHECK (risk_score >= 0 AND risk_score <= 100),
    status VARCHAR(50) NOT NULL DEFAULT 'Identified',
    mitigation_plan TEXT,
    assigned_to VARCHAR(150),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_risk_severity CHECK (severity IN ('Low', 'Medium', 'High', 'Critical')),
    CONSTRAINT chk_risk_probability CHECK (probability IN ('Low', 'Medium', 'High')),
    CONSTRAINT chk_risk_status CHECK (status IN ('Identified', 'Under Review', 'Mitigated', 'Closed'))
);

-- ------------------------------------------------------------------------------
-- 8. TABLE: alerts
-- Real-time early warnings, AI anomalies, and departmental notifications
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    alert_type VARCHAR(50) NOT NULL DEFAULT 'warning',
    severity VARCHAR(20) NOT NULL DEFAULT 'Medium',
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    recipient_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    factors JSONB DEFAULT '[]'::jsonb,
    recommendation TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    read_at TIMESTAMPTZ,
    CONSTRAINT chk_alert_type CHECK (alert_type IN ('danger', 'warning', 'success', 'info')),
    CONSTRAINT chk_alert_severity CHECK (severity IN ('Low', 'Medium', 'High', 'Critical')),
    CONSTRAINT chk_alert_status CHECK (status IN ('active', 'acknowledged', 'resolved', 'dismissed'))
);

-- ------------------------------------------------------------------------------
-- 9. TABLE: project_documents
-- Formal government approvals, DPRs, structural drawings, and audit documents
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS project_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    document_name VARCHAR(255) NOT NULL,
    document_type VARCHAR(100) NOT NULL,
    storage_path TEXT NOT NULL,
    uploaded_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 10. TABLE: audit_logs
-- Immutable compliance and security ledger tracking government actions
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id VARCHAR(100),
    description TEXT,
    metadata JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

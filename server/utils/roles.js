/**
 * Canonical Role Utilities for InfraVision AI RBAC
 * Three canonical roles:
 * - admin: Read-Only Monitoring Role
 * - project_manager: Project Creation & Management Role
 * - monitoring_officer: Progress Update / Site Supervisor Role
 */

export const CANONICAL_ROLES = {
  ADMIN: 'admin',
  PROJECT_MANAGER: 'project_manager',
  MONITORING_OFFICER: 'monitoring_officer',
};

const ROLE_ALIASES = {
  admin: CANONICAL_ROLES.ADMIN,
  super_admin: CANONICAL_ROLES.ADMIN,
  'super admin': CANONICAL_ROLES.ADMIN,
  'super administrator': CANONICAL_ROLES.ADMIN,

  project_manager: CANONICAL_ROLES.PROJECT_MANAGER,
  'project manager': CANONICAL_ROLES.PROJECT_MANAGER,
  project_director: CANONICAL_ROLES.PROJECT_MANAGER,
  'project director': CANONICAL_ROLES.PROJECT_MANAGER,

  monitoring_officer: CANONICAL_ROLES.MONITORING_OFFICER,
  'monitoring officer': CANONICAL_ROLES.MONITORING_OFFICER,
  'project monitoring officer': CANONICAL_ROLES.MONITORING_OFFICER,
  'site supervisor': CANONICAL_ROLES.MONITORING_OFFICER,
  'department officer': CANONICAL_ROLES.MONITORING_OFFICER,
  department_officer: CANONICAL_ROLES.MONITORING_OFFICER,
  'field officer': CANONICAL_ROLES.MONITORING_OFFICER,
  field_officer: CANONICAL_ROLES.MONITORING_OFFICER,
  contractor_auditor: CANONICAL_ROLES.MONITORING_OFFICER,
  auditor: CANONICAL_ROLES.MONITORING_OFFICER,
  viewer: CANONICAL_ROLES.ADMIN,
};

export function normalizeRole(role) {
  if (!role || typeof role !== 'string') return CANONICAL_ROLES.MONITORING_OFFICER;
  const key = role.trim().toLowerCase();
  return ROLE_ALIASES[key] || CANONICAL_ROLES.MONITORING_OFFICER;
}

export function getRoleLabel(role) {
  const canonical = normalizeRole(role);
  if (canonical === CANONICAL_ROLES.ADMIN) return 'Admin';
  if (canonical === CANONICAL_ROLES.PROJECT_MANAGER) return 'Project Manager';
  return 'Project Monitoring Officer';
}

export function isValidCanonicalRole(role) {
  return Object.values(CANONICAL_ROLES).includes(role);
}

import { UserRole } from '../types';

export function normalizeRole(role?: string | null): UserRole {
  if (!role) return 'monitoring_officer';
  const key = role.trim().toLowerCase();
  if (key === 'admin' || key === 'super_admin' || key === 'super admin' || key === 'super administrator' || key === 'viewer') {
    return 'admin';
  }
  if (key === 'project_manager' || key === 'project manager' || key === 'project_director' || key === 'project director') {
    return 'project_manager';
  }
  return 'monitoring_officer';
}

export function getRoleDisplayLabel(role?: string | null): string {
  const canonical = normalizeRole(role);
  if (canonical === 'admin') return 'Admin (Read-Only Monitor)';
  if (canonical === 'project_manager') return 'Project Manager';
  return 'Project Monitoring Officer';
}

export function getDefaultDashboardPage(role?: string | null): string {
  const canonical = normalizeRole(role);
  if (canonical === 'admin') return 'admin-dashboard';
  if (canonical === 'project_manager') return 'manager-dashboard';
  return 'monitoring-dashboard';
}

export const ALLOWED_PAGES_BY_ROLE: Record<UserRole, string[]> = {
  admin: [
    'admin-dashboard',
    'projects',
    'project-details',
    'geo-intelligence',
    'ai-predictions',
    'risks',
    'analytics',
    'reports',
    'settings',
  ],
  project_manager: [
    'manager-dashboard',
    'projects',
    'project-details',
    'geo-intelligence',
    'ai-predictions',
    'risks',
    'analytics',
    'reports',
    'settings',
  ],
  monitoring_officer: [
    'monitoring-dashboard',
    'submit-progress',
    'projects',
    'project-details',
    'risks',
    'settings',
  ],
};

export function canAccessPage(role: string | undefined | null, page: string): boolean {
  const canonical = normalizeRole(role);
  return ALLOWED_PAGES_BY_ROLE[canonical].includes(page);
}

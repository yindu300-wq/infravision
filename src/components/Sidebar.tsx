import React from 'react';
import {
  Building2,
  LayoutDashboard,
  FolderKanban,
  Compass,
  BrainCircuit,
  AlertTriangle,
  BarChart3,
  FileText,
  Settings,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Shield,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getRoleDisplayLabel, normalizeRole } from '../utils/roles';

interface SidebarProps {
  currentPage: string;
  setCurrentPage: (page: string) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  alertCount?: number;
}

interface NavItemConfig {
  id: string;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
  badge?: string;
}

const Sidebar: React.FC<SidebarProps> = ({
  currentPage,
  setCurrentPage,
  collapsed,
  setCollapsed,
  alertCount,
}) => {
  const { user } = useAuth();
  const role = normalizeRole(user?.role);

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'MP';
  const displayName = user?.name || 'Authorized Officer';
  const displayRole = getRoleDisplayLabel(role);

  const badgeStr = alertCount && alertCount > 0 ? String(alertCount) : undefined;

  const navByRole: Record<string, NavItemConfig[]> = {
    admin: [
      { id: 'admin-dashboard', label: 'Admin Dashboard', icon: Shield },
      { id: 'projects', label: 'All Projects', icon: FolderKanban },
      { id: 'geo-intelligence', label: 'Geo-Intelligence', icon: Compass },
      { id: 'ai-predictions', label: 'AI Predictions', icon: BrainCircuit },
      { id: 'risks', label: 'Risk & Alerts', icon: AlertTriangle, badge: badgeStr },
      { id: 'analytics', label: 'Analytics', icon: BarChart3 },
      { id: 'reports', label: 'Reports', icon: FileText },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
    project_manager: [
      { id: 'manager-dashboard', label: 'Manager Dashboard', icon: LayoutDashboard },
      { id: 'projects', label: 'Manage Projects', icon: FolderKanban },
      { id: 'geo-intelligence', label: 'Geo-Intelligence', icon: Compass },
      { id: 'ai-predictions', label: 'AI Predictions', icon: BrainCircuit },
      { id: 'risks', label: 'Risk & Alerts', icon: AlertTriangle, badge: badgeStr },
      { id: 'analytics', label: 'Analytics', icon: BarChart3 },
      { id: 'reports', label: 'Reports', icon: FileText },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
    monitoring_officer: [
      { id: 'monitoring-dashboard', label: 'Monitoring Dashboard', icon: LayoutDashboard },
      { id: 'projects', label: 'Assigned Projects', icon: FolderKanban },
      { id: 'submit-progress', label: 'Submit Progress Update', icon: ClipboardCheck },
      { id: 'risks', label: 'Issues & Alerts', icon: AlertTriangle, badge: badgeStr },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  };

  const navItems = navByRole[role] || navByRole.monitoring_officer;

  return (
    <aside className={`sidebar${collapsed ? ' collapsed' : ''}`}>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <Building2 size={22} />
        </div>
        <div className="sidebar-logo-text">
          <h1>InfraVision AI</h1>
          <p>Government Project Intelligence</p>
        </div>
      </div>

      {/* Role Context Pill */}
      {!collapsed && (
        <div style={{ padding: '10px 16px 4px 16px' }}>
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              padding: '5px 10px',
              borderRadius: 8,
              background:
                role === 'admin'
                  ? 'var(--light-blue)'
                  : role === 'project_manager'
                  ? 'var(--light-green)'
                  : 'var(--pale-yellow)',
              color:
                role === 'admin'
                  ? 'var(--blue-accent)'
                  : role === 'project_manager'
                  ? 'var(--primary-green)'
                  : '#92710a',
              textAlign: 'center',
              letterSpacing: '0.2px',
            }}
          >
            {displayRole}
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="sidebar-nav">
        <div className="nav-label">Navigation</div>
        {navItems.map(({ id, label, icon: Icon, badge }) => (
          <button
            key={id}
            className={`nav-item${currentPage === id ? ' active' : ''}`}
            onClick={() => setCurrentPage(id)}
            title={collapsed ? label : undefined}
          >
            <span className="nav-icon">
              <Icon size={18} />
            </span>
            <span className="nav-text">{label}</span>
            {badge && <span className="nav-badge">{badge}</span>}
          </button>
        ))}
      </nav>

      {/* Collapse toggle */}
      <div style={{ padding: '4px 12px 10px 12px' }}>
        <button
          className="collapse-btn"
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <ChevronRight size={16} />
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 500 }}>
              <ChevronLeft size={15} />
              <span>Collapse Sidebar</span>
            </div>
          )}
        </button>
      </div>

      {/* Footer / User */}
      <div className="sidebar-footer">
        <div
          className="user-profile"
          onClick={() => setCurrentPage('settings')}
          title="Account Settings"
        >
          <div className="user-avatar">{initials}</div>
          <div className="user-info">
            <div className="user-name">{displayName}</div>
            <div className="user-role">{displayRole}</div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

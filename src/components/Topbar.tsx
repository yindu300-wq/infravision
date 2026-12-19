import React, { useState, useRef, useEffect } from 'react';
import { Search, Bell, Calendar, ChevronDown, X, LogOut } from 'lucide-react';
import { Alert, Project } from '../types';
import { useAuth } from '../context/AuthContext';
import { getRoleDisplayLabel } from '../utils/roles';

interface TopbarProps {
  currentPage: string;
  projects: Project[];
  alerts?: Alert[];
  onSelectProject?: (id: string) => void;
  onNavigate?: (page: string) => void;
}

const PAGE_TITLES: Record<string, string> = {
  'admin-dashboard': 'Admin Monitoring Dashboard (Read-Only)',
  'manager-dashboard': 'Project Manager Dashboard',
  'monitoring-dashboard': 'Project Monitoring Officer Dashboard',
  'submit-progress': 'Submit Site Progress Update',
  overview: 'Executive Overview',
  projects: 'Infrastructure Projects',
  'geo-intelligence': 'Geo-Intelligence & Spatial Monitoring',
  'project-details': 'Project Diagnostics & Details',
  'ai-predictions': 'AI Predictive Intelligence',
  risks: 'Risk & Early Warnings',
  analytics: 'Analytics & Insights',
  reports: 'Reports & Compliance',
  settings: 'Settings & Administration',
};

const Topbar: React.FC<TopbarProps> = ({ currentPage, projects, alerts = [], onSelectProject, onNavigate }) => {
  const { user, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'MP';
  const userName = user?.name || 'Authorized Officer';
  const userRole = getRoleDisplayLabel(user?.role);
  const userOrg = user?.organization || 'MPRDC';

  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const pageTitle = PAGE_TITLES[currentPage] ?? 'Overview';

  const formattedDate = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const filteredProjects = searchQuery.trim()
    ? projects.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.projectId.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearchResults(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSelectSearchItem = (id: string) => {
    if (onSelectProject) {
      onSelectProject(id);
    }
    setSearchQuery('');
    setShowSearchResults(false);
  };

  return (
    <header className="topbar">
      {/* Left: breadcrumb + title */}
      <div className="topbar-left">
        <div className="topbar-breadcrumb">
          <span>InfraVision AI</span>
          <span>&rsaquo;</span>
          <span>{pageTitle}</span>
        </div>
        <h1 className="topbar-title">{pageTitle}</h1>
      </div>

      {/* Center: search */}
      <div className="topbar-search" ref={searchRef}>
        <Search size={15} className="search-icon" />
        <input
          type="text"
          placeholder="Search projects, IDs, locations…"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setShowSearchResults(true);
          }}
          onFocus={() => setShowSearchResults(true)}
        />
        {searchQuery && (
          <button
            onClick={() => {
              setSearchQuery('');
              setShowSearchResults(false);
            }}
            style={{
              position: 'absolute',
              right: 8,
              top: '50%',
              transform: 'translateY(-50%)',
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              display: 'flex',
            }}
          >
            <X size={14} />
          </button>
        )}

        {/* Search Results Dropdown */}
        {showSearchResults && filteredProjects.length > 0 && (
          <div
            style={{
              position: 'absolute',
              top: 'calc(100% + 6px)',
              left: 0,
              right: 0,
              background: 'white',
              border: '1px solid var(--border-grey)',
              borderRadius: 'var(--radius-sm)',
              boxShadow: 'var(--shadow-lg)',
              zIndex: 160,
              maxHeight: 280,
              overflowY: 'auto',
            }}
          >
            {filteredProjects.map((p) => (
              <div
                key={p.id}
                onClick={() => handleSelectSearchItem(p.id)}
                style={{
                  padding: '10px 14px',
                  borderBottom: '1px solid var(--border-grey)',
                  cursor: 'pointer',
                  transition: 'background 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--light-grey)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'white')}
              >
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-dark)' }}>{p.name}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                  {p.projectId} &bull; {p.location} &bull; <strong style={{ color: 'var(--primary-green)' }}>₹{p.budget} Cr</strong>
                </div>
              </div>
            ))}
          </div>
        )}

        {showSearchResults && searchQuery.trim() && filteredProjects.length === 0 && (
          <div
            style={{
              position: 'absolute',
              top: 'calc(100% + 6px)',
              left: 0,
              right: 0,
              background: 'white',
              border: '1px solid var(--border-grey)',
              borderRadius: 'var(--radius-sm)',
              boxShadow: 'var(--shadow-lg)',
              padding: '12px 14px',
              fontSize: 12,
              color: 'var(--text-muted)',
              textAlign: 'center',
              zIndex: 160,
            }}
          >
            No matching infrastructure projects found.
          </div>
        )}
      </div>

      {/* Right: date, notifications, user */}
      <div className="topbar-actions">
        {/* Date Display */}
        <div className="topbar-date" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Calendar size={13} color="var(--text-muted)" />
          <span>{formattedDate}</span>
        </div>

        {/* Notifications Bell */}
        <div style={{ position: 'relative' }} ref={notifRef}>
          <button
            className="icon-btn"
            onClick={() => setShowNotifications((v) => !v)}
            title="Notifications"
          >
            <Bell size={17} />
            <span className="notification-dot" />
          </button>

          {showNotifications && (
            <div
              className="notification-panel"
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                right: 0,
                width: 320,
              }}
            >
              <div
                style={{
                  padding: '12px 16px',
                  borderBottom: '1px solid var(--border-grey)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: 'var(--light-grey)',
                }}
              >
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-dark)' }}>
                  System Notifications
                </span>
                <span className="badge badge-danger" style={{ fontSize: 10 }}>{alerts.length} Active</span>
              </div>

              <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                {alerts.length === 0 ? (
                  <div style={{ padding: '16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>
                    No active alerts for your assigned portfolio.
                  </div>
                ) : (
                  alerts.slice(0, 6).map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        if (onSelectProject && n.projectId) onSelectProject(n.projectId);
                        setShowNotifications(false);
                      }}
                      style={{
                        padding: '12px 14px',
                        borderBottom: '1px solid var(--border-grey)',
                        cursor: 'pointer',
                        transition: 'background 0.15s ease',
                        display: 'flex',
                        gap: 10,
                        alignItems: 'flex-start',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--light-grey)')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'white')}
                    >
                      <span
                        className={`alert-dot ${
                          n.riskLevel === 'Critical' ? 'dot-red' : n.riskLevel === 'High' || n.riskLevel === 'Medium' ? 'dot-yellow' : 'dot-green'
                        }`}
                        style={{ marginTop: 4, flexShrink: 0 }}
                      />
                      <div>
                        <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-dark)' }}>
                          {n.title || n.projectName}
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 2, lineHeight: 1.4 }}>
                          {n.description}
                        </div>
                        <div style={{ fontSize: 10.5, color: 'var(--text-muted)', marginTop: 4 }}>
                          {n.date}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User avatar & dropdown */}
        <div style={{ position: 'relative' }} ref={userRef}>
          <button
            onClick={() => setShowUserMenu((v) => !v)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: 0,
            }}
          >
            <div className="user-avatar" style={{ width: 34, height: 34, fontSize: 12 }}>
              {initials}
            </div>
            <ChevronDown size={13} color="var(--text-muted)" />
          </button>

          {showUserMenu && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                right: 0,
                width: 230,
                background: 'white',
                border: '1px solid var(--border-grey)',
                borderRadius: 'var(--radius-sm)',
                boxShadow: 'var(--shadow-lg)',
                zIndex: 160,
                overflow: 'hidden',
              }}
            >
              <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border-grey)', background: 'var(--light-grey)' }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-dark)' }}>{userName}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{userRole} &bull; {userOrg}</div>
              </div>
              <div style={{ padding: '6px 0' }}>
                <button
                  onClick={() => {
                    if (onNavigate) onNavigate('settings');
                    setShowUserMenu(false);
                  }}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '8px 14px',
                    fontSize: 12.5,
                    border: 'none',
                    background: 'transparent',
                    cursor: 'pointer',
                    color: 'var(--text-dark)',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--light-grey)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  Platform Settings
                </button>
                <button
                  onClick={() => {
                    if (onNavigate) onNavigate('reports');
                    setShowUserMenu(false);
                  }}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '8px 14px',
                    fontSize: 12.5,
                    border: 'none',
                    background: 'transparent',
                    cursor: 'pointer',
                    color: 'var(--text-dark)',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--light-grey)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  Compliance Reports
                </button>
                <div style={{ height: 1, background: 'var(--border-grey)', margin: '4px 0' }} />
                <button
                  onClick={async () => {
                    setShowUserMenu(false);
                    await logout();
                  }}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '8px 14px',
                    fontSize: 12.5,
                    border: 'none',
                    background: 'transparent',
                    cursor: 'pointer',
                    color: 'var(--red-accent)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--soft-red)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <LogOut size={14} />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;

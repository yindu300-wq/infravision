import React, { useEffect, useState } from 'react';
import { Project, Alert } from './types';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Overview from './pages/Overview';
import AdminDashboard from './pages/AdminDashboard';
import ManagerDashboard from './pages/ManagerDashboard';
import MonitoringDashboard from './pages/MonitoringDashboard';
import Projects from './pages/Projects';
import ProjectDetails from './pages/ProjectDetails';
import AIPredictions from './pages/AIPredictions';
import Risks from './pages/Risks';
import Analytics from './pages/Analytics';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import GeoIntelligence from './pages/GeoIntelligence';
import ProgressUpdateForm from './components/ProgressUpdateModal';
import { AuthProvider, useAuth } from './context/AuthContext';
import projectService from './services/projectService';
import alertService from './services/alertService';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import { canAccessPage, getDefaultDashboardPage, normalizeRole } from './utils/roles';
import { Building2, ShieldCheck } from 'lucide-react';

const MainApp: React.FC = () => {
  const { user, isAuthenticated, loading } = useAuth();
  const role = normalizeRole(user?.role);

  const [currentPage, setCurrentPage] = useState<string>('admin-dashboard');
  const [authPage, setAuthPage] = useState<string>('login');
  const [resetToken, setResetToken] = useState<string>('');
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [collapsedSidebar, setCollapsedSidebar] = useState<boolean>(false);

  const [projects, setProjects] = useState<Project[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const tokenParam = searchParams.get('token');
      if (tokenParam) {
        setResetToken(tokenParam);
        setAuthPage('reset-password');
      }
    } catch {
      // ignore
    }
  }, []);

  // Redirect authenticated user to their role-specific dashboard automatically
  useEffect(() => {
    if (isAuthenticated && user) {
      const defaultPage = getDefaultDashboardPage(user.role);
      setCurrentPage((prev) => (canAccessPage(user.role, prev) ? prev : defaultPage));
    }
  }, [isAuthenticated, user?.id, user?.role]);

  const refreshDatabaseData = async () => {
    if (!isAuthenticated) {
      setProjects([]);
      setAlerts([]);
      return;
    }
    try {
      const [projRes, alertRes] = await Promise.allSettled([
        projectService.fetchProjects({ limit: 100 }),
        alertService.fetchAlerts({ limit: 50 }),
      ]);

      if (projRes.status === 'fulfilled' && projRes.value?.data) {
        setProjects(projRes.value.data);
      }
      if (alertRes.status === 'fulfilled' && alertRes.value?.data) {
        setAlerts(alertRes.value.data);
      }
    } catch (err) {
      console.warn('[Database Sync] Notice:', err);
    }
  };

  useEffect(() => {
    refreshDatabaseData();
    if (!isAuthenticated) return;
    const intervalId = window.setInterval(refreshDatabaseData, 15000);
    return () => window.clearInterval(intervalId);
  }, [isAuthenticated, user?.id, role]);

  const sidebarWidth = collapsedSidebar ? 72 : 260;

  const navigateSafely = (targetPage: string) => {
    if (canAccessPage(role, targetPage)) {
      setCurrentPage(targetPage);
    } else {
      setCurrentPage(getDefaultDashboardPage(role));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewProject = (id: string) => {
    setSelectedProjectId(id);
    navigateSafely('project-details');
  };

  const handleBackToProjects = () => {
    navigateSafely('projects');
  };

  const handleProjectUpdated = (updated: Project) => {
    setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    refreshDatabaseData();
  };

  const handleAuthNavigation = (target: string) => {
    if (target.startsWith('reset-password')) {
      const parts = target.split('?token=');
      if (parts[1]) setResetToken(parts[1]);
      setAuthPage('reset-password');
    } else {
      setAuthPage(target);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#f8faf9',
          fontFamily: "'Figtree', 'Plus Jakarta Sans', sans-serif",
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 16,
            background: 'linear-gradient(135deg, #2E8B57 0%, #1e613b 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            boxShadow: '0 8px 24px rgba(46, 139, 87, 0.25)',
            marginBottom: 20,
          }}
        >
          <Building2 size={28} />
        </div>
        <div style={{ fontSize: 18, fontWeight: 800, color: '#1a2621', marginBottom: 6 }}>
          InfraVision AI
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#65776c' }}>
          <ShieldCheck size={16} color="#2E8B57" />
          <span>Verifying Role-Based Access Credentials...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    switch (authPage) {
      case 'register':
        return <Register onNavigate={handleAuthNavigation} />;
      case 'forgot-password':
        return (
          <ForgotPassword
            onNavigate={handleAuthNavigation}
            onSetResetToken={(tok) => setResetToken(tok)}
          />
        );
      case 'reset-password':
        return <ResetPassword token={resetToken} onNavigate={handleAuthNavigation} />;
      case 'login':
      default:
        return <Login onNavigate={handleAuthNavigation} />;
    }
  }

  const effectivePage = canAccessPage(role, currentPage)
    ? currentPage
    : getDefaultDashboardPage(role);

  const renderCurrentPage = () => {
    switch (effectivePage) {
      case 'admin-dashboard':
        return (
          <AdminDashboard
            projects={projects}
            alerts={alerts}
            onViewProject={handleViewProject}
            onNavigate={navigateSafely}
          />
        );
      case 'manager-dashboard':
        return (
          <ManagerDashboard
            projects={projects}
            onViewProject={handleViewProject}
            onNavigate={navigateSafely}
            onProjectUpdated={handleProjectUpdated}
          />
        );
      case 'monitoring-dashboard':
        return (
          <MonitoringDashboard
            projects={projects}
            alerts={alerts}
            onViewProject={handleViewProject}
            onProjectUpdated={handleProjectUpdated}
          />
        );
      case 'submit-progress':
        return (
          <ProgressUpdateForm
            projects={projects}
            onSuccess={(updated) => {
              handleProjectUpdated(updated);
              navigateSafely('monitoring-dashboard');
            }}
          />
        );
      case 'overview':
        return (
          <Overview
            projects={projects}
            alerts={alerts}
            onViewProject={handleViewProject}
          />
        );
      case 'projects':
        return (
          <Projects
            projects={projects}
            setProjects={setProjects}
            onViewProject={handleViewProject}
            onRefreshProjects={refreshDatabaseData}
          />
        );
      case 'geo-intelligence':
        return (
          <GeoIntelligence
            projects={projects}
            onViewProject={handleViewProject}
          />
        );
      case 'project-details':
        return (
          <ProjectDetails
            projectId={selectedProjectId || projects[0]?.id || ''}
            projects={projects}
            onBack={handleBackToProjects}
            onProjectUpdated={handleProjectUpdated}
          />
        );
      case 'ai-predictions':
        return <AIPredictions projects={projects} onProjectUpdated={handleProjectUpdated} />;
      case 'risks':
        return (
          <Risks
            alerts={alerts}
            projects={projects}
            onViewProject={handleViewProject}
          />
        );
      case 'analytics':
        return <Analytics projects={projects} />;
      case 'reports':
        return <Reports projects={projects} />;
      case 'settings':
        return <Settings />;
      default:
        return (
          <AdminDashboard
            projects={projects}
            alerts={alerts}
            onViewProject={handleViewProject}
            onNavigate={navigateSafely}
          />
        );
    }
  };

  return (
    <div className="app-layout">
      <Sidebar
        currentPage={effectivePage}
        setCurrentPage={navigateSafely}
        collapsed={collapsedSidebar}
        setCollapsed={setCollapsedSidebar}
        alertCount={alerts.length}
      />

      <div className="main-content" style={{ marginLeft: sidebarWidth }}>
        <Topbar
          currentPage={effectivePage}
          projects={projects}
          alerts={alerts}
          onSelectProject={handleViewProject}
          onNavigate={navigateSafely}
        />
        <main className="page-content">{renderCurrentPage()}</main>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
};

export default App;

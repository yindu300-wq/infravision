import React, { useState } from 'react';
import {
  ClipboardCheck,
  FolderKanban,
  AlertTriangle,
  Calendar,
  MapPin,
  Eye,
  Lock,
} from 'lucide-react';
import { Alert, Project } from '../types';
import StatCard from '../components/StatCard';
import PlannedVsActualCard from '../components/PlannedVsActualCard';
import RiskBadge from '../components/RiskBadge';
import ProgressUpdateForm from '../components/ProgressUpdateModal';
import MaterialsPanel from '../components/MaterialsPanel';

interface MonitoringDashboardProps {
  projects: Project[];
  alerts: Alert[];
  onViewProject: (id: string) => void;
  onProjectUpdated: (updated: Project) => void;
}

const MonitoringDashboard: React.FC<MonitoringDashboardProps> = ({
  projects,
  alerts,
  onViewProject,
  onProjectUpdated,
}) => {
  const [modalProjectId, setModalProjectId] = useState<string | null>(null);

  const behindCount = projects.filter(
    (p) => (p.actualProgress ?? p.progress) < (p.plannedProgress ?? 0)
  ).length;
  const totalSubmissions = projects.reduce(
    (sum, p) => sum + (p.progressUpdates?.length || 0),
    0
  );
  const completedCount = projects.filter((p) => p.status === 'Completed').length;

  return (
    <div>
      {/* Header */}
      <div
        className="page-header"
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}
      >
        <div>
          <h2>Project Monitoring Officer Dashboard</h2>
          <p>View your assigned site projects, track planned milestones, and submit real-time on-site progress updates.</p>
        </div>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 14px',
            borderRadius: 10,
            background: 'var(--pale-yellow)',
            color: '#92710a',
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          <Lock size={14} />
          <span>Assigned Projects Only &bull; Budget &amp; Deadline Read-Only</span>
        </div>
      </div>

      {/* KPIs */}
      <div className="stats-grid">
        <StatCard
          title="Assigned Projects"
          value={projects.length}
          subtitle="Active site assignments"
          icon={<FolderKanban size={20} color="#2E8B57" />}
          iconBg="#E7F4E9"
        />
        <StatCard
          title="Behind Schedule"
          value={behindCount}
          subtitle="Need catch-up action"
          icon={<AlertTriangle size={20} color="#F59E0B" />}
          iconBg="#FFF4D6"
        />
        <StatCard
          title="Updates Submitted"
          value={totalSubmissions}
          subtitle="Logged progress reports"
          icon={<ClipboardCheck size={20} color="#3B82F6" />}
          iconBg="#EAF2FB"
        />
        <StatCard
          title="Active Site Alerts"
          value={alerts.length}
          subtitle={`${completedCount} projects completed`}
          icon={<Calendar size={20} color="#EF4444" />}
          iconBg="#FCE8E6"
        />
      </div>

      {/* Assigned Projects Grid */}
      {projects.length === 0 ? (
        <div className="card card-body" style={{ textAlign: 'center', padding: 48 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>No Projects Assigned Yet</h3>
          <p className="text-muted text-sm">
            Once a Project Manager assigns an infrastructure project to your account, it will appear here.
          </p>
        </div>
      ) : (
        <div className="two-col-grid">
          {projects.map((p) => {
            const pendingMilestones = (p.milestones || []).filter((m) => m.status !== 'completed').length;
            const latestUpdate = p.progressUpdates?.[0];
            return (
              <div className="card" key={p.id} style={{ display: 'flex', flexDirection: 'column' }}>
                <div className="card-body" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div>
                      <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-dark)' }}>{p.name}</h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                        <MapPin size={12} />
                        <span>{p.location}</span>
                        <span>&bull;</span>
                        <span>{p.projectId}</span>
                      </div>
                    </div>
                    <RiskBadge level={p.riskLevel} />
                  </div>

                  {/* Planned vs Actual */}
                  <div
                    style={{
                      padding: '10px 12px',
                      borderRadius: 8,
                      background: 'var(--light-grey)',
                      border: '1px solid var(--border-grey)',
                    }}
                  >
                    <PlannedVsActualCard
                      plannedProgress={p.plannedProgress ?? 0}
                      actualProgress={p.actualProgress ?? p.progress ?? 0}
                    />
                  </div>

                  {/* Read-only Baseline Info */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, fontSize: 12 }}>
                    <div>
                      <span className="text-muted" style={{ fontSize: 11 }}>Manager</span>
                      <div style={{ fontWeight: 600 }}>{p.projectManager}</div>
                    </div>
                    <div>
                      <span className="text-muted" style={{ fontSize: 11 }}>Deadline</span>
                      <div style={{ fontWeight: 600 }}>{p.deadline || p.plannedEnd}</div>
                    </div>
                    <div>
                      <span className="text-muted" style={{ fontSize: 11 }}>Pending Milestones</span>
                      <div style={{ fontWeight: 600 }}>{pendingMilestones} / {p.milestones?.length || 0}</div>
                    </div>
                  </div>

                  {latestUpdate && (
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', borderTop: '1px solid var(--border-grey)', paddingTop: 8 }}>
                      <strong>Last Update ({latestUpdate.updateDate}):</strong> {latestUpdate.completedWork}
                    </div>
                  )}

                  <MaterialsPanel project={p} onSaved={onProjectUpdated} />

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 6 }}>
                    <button
                      className="btn btn-primary btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => setModalProjectId(p.id)}
                    >
                      <ClipboardCheck size={14} /> Update Progress
                    </button>
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() => onViewProject(p.id)}
                    >
                      <Eye size={14} /> Milestones &amp; Details
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalProjectId && (
        <ProgressUpdateForm
          projects={projects}
          initialProjectId={modalProjectId}
          isModal
          onCancel={() => setModalProjectId(null)}
          onSuccess={(updated) => {
            onProjectUpdated(updated);
            setModalProjectId(null);
          }}
        />
      )}
    </div>
  );
};

export default MonitoringDashboard;

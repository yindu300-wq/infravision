import React, { useEffect, useState } from 'react';
import {
  FolderKanban,
  Plus,
  UserCheck,
  AlertTriangle,
  Clock,
  FileText,
  Edit3,
  Eye,
  TrendingUp,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { MonitoringOfficerSummary, Project } from '../types';
import StatCard from '../components/StatCard';
import PlannedVsActualCard from '../components/PlannedVsActualCard';
import RiskBadge from '../components/RiskBadge';
import MaterialsPanel from '../components/MaterialsPanel';
import projectService from '../services/projectService';

interface ManagerDashboardProps {
  projects: Project[];
  onViewProject: (id: string) => void;
  onNavigate: (page: string) => void;
  onProjectUpdated: (updated: Project) => void;
}

const ManagerDashboard: React.FC<ManagerDashboardProps> = ({
  projects,
  onViewProject,
  onNavigate,
  onProjectUpdated,
}) => {
  const [officers, setOfficers] = useState<MonitoringOfficerSummary[]>([]);
  const [assigningId, setAssigningId] = useState<string | null>(null);

  useEffect(() => {
    projectService
      .fetchMonitoringOfficers()
      .then((res) => {
        if (res?.officers) setOfficers(res.officers);
      })
      .catch(() => {});
  }, []);

  const handleAssignOfficer = async (projectId: string, officerId: string) => {
    setAssigningId(projectId);
    try {
      const res = await projectService.assignMonitoringOfficer(projectId, officerId || null);
      if (res?.project) {
        onProjectUpdated(res.project);
      }
    } finally {
      setAssigningId(null);
    }
  };

  const unassignedCount = projects.filter((p) => !p.monitoringOfficerId).length;
  const behindCount = projects.filter(
    (p) => (p.actualProgress ?? p.progress) < (p.plannedProgress ?? 0)
  ).length;
  const allRecentUpdates = projects
    .flatMap((p) =>
      (p.progressUpdates || []).map((u) => ({
        ...u,
        projectName: p.name,
        projectCode: p.projectId,
      }))
    )
    .sort((a, b) => new Date(b.createdAt || b.updateDate).getTime() - new Date(a.createdAt || a.updateDate).getTime())
    .slice(0, 6);

  const chartData = projects.slice(0, 7).map((p) => ({
    name: p.projectId,
    'Planned %': p.plannedProgress ?? 0,
    'Actual %': p.actualProgress ?? p.progress ?? 0,
  }));

  return (
    <div>
      {/* Header */}
      <div
        className="page-header"
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}
      >
        <div>
          <h2>Project Manager Control Dashboard</h2>
          <p>Create projects, configure planned schedules &amp; milestones, assign monitoring officers, and track site reports.</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => onNavigate('projects')}>
            <Plus size={15} /> Create / Manage Projects
          </button>
          <button className="btn btn-secondary" onClick={() => onNavigate('reports')}>
            <FileText size={15} /> Generate Reports
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="stats-grid">
        <StatCard
          title="Total Projects"
          value={projects.length}
          subtitle="Under active management"
          icon={<FolderKanban size={20} color="#2E8B57" />}
          iconBg="#E7F4E9"
        />
        <StatCard
          title="Behind Schedule"
          value={behindCount}
          subtitle="Actual < Planned progress"
          icon={<Clock size={20} color="#F59E0B" />}
          iconBg="#FFF4D6"
        />
        <StatCard
          title="Site Progress Reports"
          value={projects.reduce((s, p) => s + (p.progressUpdates?.length || 0), 0)}
          subtitle="Submitted by officers"
          icon={<TrendingUp size={20} color="#3B82F6" />}
          iconBg="#EAF2FB"
        />
        <StatCard
          title="Unassigned Projects"
          value={unassignedCount}
          subtitle="Need monitoring officer"
          icon={<AlertTriangle size={20} color="#EF4444" />}
          iconBg="#FCE8E6"
        />
      </div>

      {/* Chart + Recent Field Updates */}
      <div className="charts-grid" style={{ marginBottom: 20 }}>
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Planned vs Actual Progress</div>
              <div className="card-subtitle">Compare manager schedule baseline vs supervisor updates</div>
            </div>
          </div>
          <div className="card-body">
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E9E5" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="Planned %" fill="#64748b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Actual %" fill="#2E8B57" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Latest Monitoring Officer Submissions</div>
              <div className="card-subtitle">Real-time field progress feed</div>
            </div>
          </div>
          <div className="card-body" style={{ maxHeight: 300, overflowY: 'auto' }}>
            {allRecentUpdates.length === 0 ? (
              <p className="text-muted text-sm">No progress updates submitted yet.</p>
            ) : (
              allRecentUpdates.map((u) => (
                <div
                  key={u.id}
                  onClick={() => onViewProject(u.projectId)}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: '1px solid var(--border-grey)',
                    marginBottom: 10,
                    cursor: 'pointer',
                    background: 'var(--light-grey)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <strong style={{ fontSize: 12.5 }}>{u.projectName}</strong>
                    <span className="badge badge-success" style={{ fontSize: 10.5 }}>
                      {u.actualProgress}% Reported
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    <strong>Completed:</strong> {u.completedWork}
                  </div>
                  {u.issues && (
                    <div style={{ fontSize: 11.5, color: 'var(--red-accent)', marginTop: 3 }}>
                      <strong>Obstacle:</strong> {u.issues}
                    </div>
                  )}
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                    By {u.userName} &bull; {u.updateDate}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header"><div className="card-title">Project Material Availability</div></div>
        <div className="card-body">
          {projects.length === 0 && <p className="text-muted">No projects available.</p>}
          {projects.map(p => <details key={p.id} style={{ marginBottom: 12 }}>
            <summary style={{ cursor: 'pointer', fontWeight: 700 }}>{p.name}</summary>
            <MaterialsPanel project={p} onSaved={onProjectUpdated} readOnly />
          </details>)}
        </div>
      </div>

      {/* Quick Assignment & Management Table */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Project Assignment &amp; Progress Control</div>
            <div className="card-subtitle">Assign a Monitoring Officer directly or open project details to edit schedule &amp; milestones</div>
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Project</th>
                <th style={{ minWidth: 220 }}>Assign Monitoring Officer</th>
                <th style={{ minWidth: 220 }}>Planned vs Actual</th>
                <th>AI Prediction</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div style={{ fontWeight: 700 }}>{p.name}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      {p.projectId} &bull; Budget ₹{p.budget} Cr &bull; Deadline {p.deadline || p.plannedEnd}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <UserCheck size={14} color="var(--primary-green)" />
                      <select
                        className="form-input form-select"
                        style={{ padding: '6px 10px', fontSize: 12 }}
                        value={p.monitoringOfficerId || ''}
                        disabled={assigningId === p.id}
                        onChange={(e) => handleAssignOfficer(p.id, e.target.value)}
                      >
                        <option value="">-- Unassigned --</option>
                        {officers.map((off) => (
                          <option key={off.id} value={off.id}>
                            {off.name} ({off.email})
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                  <td>
                    <PlannedVsActualCard
                      plannedProgress={p.plannedProgress ?? 0}
                      actualProgress={p.actualProgress ?? p.progress ?? 0}
                      compact
                    />
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <RiskBadge level={p.riskLevel} />
                      <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        {p.predictedDelay > 0 ? `+${p.predictedDelay}d delay` : 'On time'}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-sm btn-outline" onClick={() => onViewProject(p.id)}>
                        <Eye size={13} /> Details &amp; Milestones
                      </button>
                      <button className="btn btn-sm btn-secondary" onClick={() => onNavigate('projects')}>
                        <Edit3 size={13} /> Manage
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManagerDashboard;

import React from 'react';
import {
  FolderKanban,
  CheckCircle2,
  AlertTriangle,
  IndianRupee,
  Eye,
  Shield,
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
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Alert, Project } from '../types';
import StatCard from '../components/StatCard';
import RiskBadge from '../components/RiskBadge';
import PlannedVsActualCard from '../components/PlannedVsActualCard';

interface AdminDashboardProps {
  projects: Project[];
  alerts: Alert[];
  onViewProject: (id: string) => void;
  onNavigate: (page: string) => void;
}

const statusBadgeClass = (status: string) => {
  if (status === 'On Track' || status === 'Completed') return 'badge badge-success';
  if (status === 'At Risk') return 'badge badge-warning';
  if (status === 'Delayed') return 'badge badge-danger';
  return 'badge badge-grey';
};

const AdminDashboard: React.FC<AdminDashboardProps> = ({
  projects,
  alerts,
  onViewProject,
  onNavigate,
}) => {
  const totalProjects = projects.length;
  const avgPlanned =
    totalProjects > 0
      ? Math.round(projects.reduce((s, p) => s + (p.plannedProgress ?? 0), 0) / totalProjects)
      : 0;
  const avgActual =
    totalProjects > 0
      ? Math.round(projects.reduce((s, p) => s + (p.actualProgress ?? p.progress ?? 0), 0) / totalProjects)
      : 0;
  const delayedOrAtRisk = projects.filter(
    (p) => p.status === 'Delayed' || p.status === 'At Risk'
  ).length;
  const totalBudget = projects.reduce((s, p) => s + (p.budget || 0), 0);
  const totalPredictedCost = projects.reduce((s, p) => s + (p.predictedFinalCost || p.budget || 0), 0);
  const escalationCr = Math.max(0, Math.round((totalPredictedCost - totalBudget) * 10) / 10);

  const comparisonData = projects.slice(0, 8).map((p) => ({
    name: p.projectId,
    'Planned %': p.plannedProgress ?? 0,
    'Actual %': p.actualProgress ?? p.progress ?? 0,
  }));

  const statusCounts = [
    { name: 'On Track', value: projects.filter((p) => p.status === 'On Track').length, fill: '#2E8B57' },
    { name: 'At Risk', value: projects.filter((p) => p.status === 'At Risk').length, fill: '#F59E0B' },
    { name: 'Delayed', value: projects.filter((p) => p.status === 'Delayed').length, fill: '#EF4444' },
    { name: 'Completed', value: projects.filter((p) => p.status === 'Completed').length, fill: '#3B82F6' },
  ].filter((x) => x.value > 0);

  return (
    <div>
      {/* Header with Read-Only Notice */}
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2>Admin Centralized Monitoring Dashboard</h2>
          <p>State-wide read-only oversight of planned vs actual progress, risk predictions, and officer assignments.</p>
        </div>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 14px',
            borderRadius: 10,
            background: 'var(--light-blue)',
            color: 'var(--blue-accent)',
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          <Shield size={15} />
          <span>Read-Only Monitoring Mode (No Edits Allowed)</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="stats-grid">
        <StatCard
          title="Registered Projects"
          value={totalProjects}
          subtitle="All state portfolios"
          icon={<FolderKanban size={20} color="#2E8B57" />}
          iconBg="#E7F4E9"
        />
        <StatCard
          title="Avg Actual vs Planned"
          value={`${avgActual}% / ${avgPlanned}%`}
          subtitle={avgActual < avgPlanned ? `${avgPlanned - avgActual}% avg lag` : 'On or ahead of schedule'}
          icon={<TrendingUp size={20} color="#3B82F6" />}
          iconBg="#EAF2FB"
        />
        <StatCard
          title="Delayed / At Risk"
          value={delayedOrAtRisk}
          subtitle={`${alerts.length} active alerts`}
          icon={<AlertTriangle size={20} color="#F59E0B" />}
          iconBg="#FFF4D6"
        />
        <StatCard
          title="Est. Cost Escalation"
          value={`₹${escalationCr} Cr`}
          subtitle={`Total budget: ₹${Math.round(totalBudget)} Cr`}
          icon={<IndianRupee size={20} color="#EF4444" />}
          iconBg="#FCE8E6"
        />
      </div>

      {/* Charts */}
      <div className="charts-grid" style={{ marginBottom: 20 }}>
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Planned vs Actual Progress Comparison</div>
              <div className="card-subtitle">Schedule baseline vs latest monitoring officer reports</div>
            </div>
            <button className="btn btn-sm btn-outline" onClick={() => onNavigate('analytics')}>
              Full Analytics
            </button>
          </div>
          <div className="card-body">
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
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
              <div className="card-title">Portfolio Status Distribution</div>
              <div className="card-subtitle">Real-time health across all projects</div>
            </div>
            <button className="btn btn-sm btn-outline" onClick={() => onNavigate('reports')}>
              View Reports
            </button>
          </div>
          <div className="card-body">
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusCounts}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={3}
                  >
                    {statusCounts.map((entry, idx) => (
                      <Cell key={idx} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Complete Monitoring Ledger Table */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">All Registered Projects &amp; Assigned Leadership</div>
            <div className="card-subtitle">Monitor Project Manager, Monitoring Officer, Variance &amp; AI Predictions</div>
          </div>
          <button className="btn btn-sm btn-secondary" onClick={() => onNavigate('ai-predictions')}>
            <CheckCircle2 size={14} /> AI Predictions
          </button>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Project Manager</th>
                <th>Monitoring Officer</th>
                <th style={{ minWidth: 230 }}>Planned vs Actual</th>
                <th>AI Delay / Cost</th>
                <th>Risk</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--text-dark)' }}>{p.name}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      {p.projectId} &bull; {p.location}
                    </div>
                  </td>
                  <td style={{ fontWeight: 600 }}>{p.projectManager}</td>
                  <td>
                    <span className="badge badge-info">
                      {p.monitoringOfficerName || 'Unassigned'}
                    </span>
                  </td>
                  <td>
                    <PlannedVsActualCard
                      plannedProgress={p.plannedProgress ?? 0}
                      actualProgress={p.actualProgress ?? p.progress ?? 0}
                      compact
                    />
                  </td>
                  <td>
                    <div style={{ fontSize: 12, fontWeight: 600 }}>
                      {p.predictedDelay > 0 ? `+${p.predictedDelay} days` : 'On Time'}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      Est. ₹{p.predictedFinalCost} Cr (Budget: ₹{p.budget} Cr)
                    </div>
                  </td>
                  <td>
                    <RiskBadge level={p.riskLevel} />
                  </td>
                  <td>
                    <span className={statusBadgeClass(p.status)}>{p.status}</span>
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-outline"
                      onClick={() => onViewProject(p.id)}
                    >
                      <Eye size={13} /> View
                    </button>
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

export default AdminDashboard;

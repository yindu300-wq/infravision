import React from 'react';
import {
  FolderKanban,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  BrainCircuit,
  TrendingUp,
  TrendingDown,
  Minus,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from 'recharts';
import { Project, Alert } from '../types';
import StatCard from '../components/StatCard';
import RiskBadge from '../components/RiskBadge';
import ProgressBar from '../components/ProgressBar';
import { COMPLETION_TREND } from '../data';

interface OverviewProps {
  projects: Project[];
  alerts: Alert[];
  onViewProject: (id: string) => void;
}

const statusBadgeClass = (status: string) => {
  if (status === 'On Track' || status === 'Completed') return 'badge badge-success';
  if (status === 'At Risk') return 'badge badge-warning';
  if (status === 'Delayed') return 'badge badge-danger';
  if (status === 'On Hold') return 'badge badge-grey';
  return 'badge badge-grey';
};

const alertDotClass = (riskLevel: string) => {
  if (riskLevel === 'Critical' || riskLevel === 'High') return 'alert-dot dot-red';
  if (riskLevel === 'Medium') return 'alert-dot dot-yellow';
  return 'alert-dot dot-green';
};

const Overview: React.FC<OverviewProps> = ({ projects, alerts, onViewProject }) => {
  const totalProjects = projects.length;
  const onTrackCount = projects.filter(
    (p) => p.status === 'On Track' || p.status === 'Completed'
  ).length;
  const atRiskCount = projects.filter(
    (p) => p.status === 'At Risk' || p.status === 'Delayed'
  ).length;
  const criticalCount = projects.filter((p) => p.riskScore >= 70).length;

  // Donut chart data
  const pieData = [
    {
      name: 'On Track',
      value: projects.filter((p) => p.status === 'On Track' || p.status === 'Completed').length,
      fill: '#2E8B57',
    },
    {
      name: 'At Risk',
      value: projects.filter((p) => p.status === 'At Risk').length,
      fill: '#F59E0B',
    },
    {
      name: 'Critical',
      value: projects.filter((p) => p.riskScore >= 70).length,
      fill: '#EF4444',
    },
  ];

  const recentProjects = projects.slice(0, 5);
  const recentAlerts = alerts.slice(0, 4);

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <h2>Infrastructure Intelligence Dashboard</h2>
        <p>Monitor project performance, predict risks and make informed decisions.</p>
      </div>

      {/* KPI Stats Grid */}
      <div className="stats-grid">
        <StatCard
          title="Total Projects"
          value={totalProjects}
          subtitle="Active infrastructure projects"
          icon={<FolderKanban size={20} color="#2E8B57" />}
          iconBg="#E7F4E9"
          trend="up"
          trendValue="+12"
          trendLabel="this year"
        />
        <StatCard
          title="On Track"
          value={onTrackCount}
          subtitle="On track or completed"
          icon={<CheckCircle2 size={20} color="#2E8B57" />}
          iconBg="#E7F4E9"
          trend="up"
          trendValue={`${Math.round((onTrackCount / totalProjects) * 100)}%`}
          trendLabel="of total"
        />
        <StatCard
          title="At Risk"
          value={atRiskCount}
          subtitle="At risk or delayed"
          icon={<AlertCircle size={20} color="#F59E0B" />}
          iconBg="#FFF4D6"
          trend="neutral"
          trendValue={`${atRiskCount}`}
          trendLabel="need attention"
        />
        <StatCard
          title="Critical"
          value={criticalCount}
          subtitle="Risk score ≥ 70"
          icon={<AlertTriangle size={20} color="#EF4444" />}
          iconBg="#FCE8E6"
          trend="down"
          trendValue={`${criticalCount}`}
          trendLabel="high risk"
        />
      </div>

      {/* Charts Row */}
      <div className="charts-grid">
        {/* Area Chart */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Project Progress Overview</div>
              <div className="card-subtitle">Planned vs Actual completion trend</div>
            </div>
          </div>
          <div className="card-body">
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={COMPLETION_TREND} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E9E5" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend iconSize={10} wrapperStyle={{ fontSize: 12 }} />
                  <Area
                    type="monotone"
                    dataKey="planned"
                    stroke="#2E8B57"
                    fill="#E7F4E9"
                    strokeWidth={2}
                    name="Planned"
                  />
                  <Area
                    type="monotone"
                    dataKey="actual"
                    stroke="#3B82F6"
                    fill="#EAF2FB"
                    strokeWidth={2}
                    name="Actual"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Donut Chart */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Project Health Distribution</div>
              <div className="card-subtitle">By current status</div>
            </div>
          </div>
          <div className="card-body">
            <div className="chart-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    dataKey="value"
                    paddingAngle={3}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              {/* Custom Legend */}
              <div className="flex gap-16" style={{ marginTop: 8 }}>
                {pieData.map((entry) => (
                  <div key={entry.name} className="flex items-center gap-4">
                    <span
                      style={{
                        display: 'inline-block',
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        background: entry.fill,
                      }}
                    />
                    <span className="text-sm text-muted">
                      {entry.name} ({entry.value})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="charts-grid">
        {/* Recent Projects Table */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Recent Projects</div>
            <span className="badge badge-grey">{recentProjects.length} shown</span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Project Name</th>
                  <th>Location</th>
                  <th>Type</th>
                  <th>Budget</th>
                  <th>Progress</th>
                  <th>Risk</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentProjects.map((project) => (
                  <tr key={project.id}>
                    <td>
                      <span className="font-semibold" style={{ fontSize: 13 }}>
                        {project.name}
                      </span>
                    </td>
                    <td className="text-muted text-sm">{project.location}</td>
                    <td>
                      <span className="badge badge-info">{project.category}</span>
                    </td>
                    <td className="font-semibold">₹{project.budget} Cr</td>
                    <td style={{ minWidth: 120 }}>
                      <div className="flex items-center gap-8">
                        <div style={{ flex: 1 }}>
                          <ProgressBar value={project.progress} />
                        </div>
                        <span className="text-sm text-muted">{project.progress}%</span>
                      </div>
                    </td>
                    <td>
                      <RiskBadge level={project.riskLevel} />
                    </td>
                    <td>
                      <span className={statusBadgeClass(project.status)}>{project.status}</span>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline"
                        onClick={() => onViewProject(project.id)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* AI Early Warning Panel */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center gap-8">
              <BrainCircuit size={18} color="#2E8B57" />
              <div className="card-title">AI Early Warning Panel</div>
            </div>
          </div>
          <div className="card-body" style={{ padding: '12px 20px' }}>
            {recentAlerts.map((alert, idx) => (
              <div
                key={alert.id}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 10,
                  paddingTop: idx === 0 ? 0 : 12,
                  paddingBottom: 12,
                  borderBottom:
                    idx < recentAlerts.length - 1 ? '1px solid var(--border-grey)' : 'none',
                }}
              >
                <span
                  className={alertDotClass(alert.riskLevel)}
                  style={{ marginTop: 4, flexShrink: 0 }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="flex items-center gap-8 mb-4">
                    <span className="font-semibold text-sm" style={{ fontSize: 12.5 }}>
                      {alert.projectName}
                    </span>
                    <RiskBadge level={alert.riskLevel} />
                  </div>
                  <p
                    className="text-muted text-sm"
                    style={{
                      fontSize: 11.5,
                      overflow: 'hidden',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      lineHeight: 1.4,
                    }}
                  >
                    {alert.description}
                  </p>
                  <span className="text-muted" style={{ fontSize: 11, marginTop: 4, display: 'block' }}>
                    {alert.date}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Overview;

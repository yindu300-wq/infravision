import React, { useState } from 'react';
import {
  AlertTriangle,
  ShieldCheck,
  AlertCircle,
  Filter,
  Search,
  ArrowRight,
  TrendingUp,
  Clock,
  Sparkles,
  CheckCircle,
  Calendar,
  Layers,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { Alert, Project, RiskLevel } from '../types';
import RiskBadge from '../components/RiskBadge';

interface RisksProps {
  alerts: Alert[];
  projects: Project[];
  onViewProject: (id: string) => void;
}

const Risks: React.FC<RisksProps> = ({ alerts, projects, onViewProject }) => {
  const [levelFilter, setLevelFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const criticalAlerts = alerts.filter((a) => a.riskLevel === 'Critical');
  const highAlerts = alerts.filter((a) => a.riskLevel === 'High');
  const mediumAlerts = alerts.filter((a) => a.riskLevel === 'Medium');
  const healthyProjects = alerts.filter((a) => a.riskLevel === 'Low');

  // Filtered alerts
  const filteredAlerts = alerts.filter((alert) => {
    const matchesLevel =
      levelFilter === 'All'
        ? true
        : levelFilter === 'Red'
        ? alert.riskLevel === 'Critical'
        : levelFilter === 'Amber'
        ? alert.riskLevel === 'High' || alert.riskLevel === 'Medium'
        : alert.riskLevel === 'Low';

    const matchesCategory =
      categoryFilter === 'All' ? true : alert.category === categoryFilter;

    const matchesSearch =
      searchQuery.trim() === ''
        ? true
        : alert.projectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          alert.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          alert.location.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesLevel && matchesCategory && matchesSearch;
  });

  const categories = Array.from(new Set(alerts.map((a) => a.category)));

  // Risk Distribution data
  const pieData = [
    { name: 'Critical (Red)', value: criticalAlerts.length, fill: '#EF4444' },
    { name: 'Attention (Amber)', value: highAlerts.length + mediumAlerts.length, fill: '#F59E0B' },
    { name: 'Healthy (Green)', value: healthyProjects.length, fill: '#2E8B57' },
  ];

  // Category breakdown data
  const categoryChartData = categories.map((cat) => ({
    name: cat,
    count: alerts.filter((a) => a.category === cat).length,
  }));

  return (
    <div>
      {/* Header */}
      <div className="page-header" style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-dark)', letterSpacing: '-0.5px' }}>
          Risk Monitoring &amp; Early Warnings
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 13.5, marginTop: 4 }}>
          Real-time algorithmic risk detection, early hazard alerts, and preventive action advisories for leadership.
        </p>
      </div>

      {/* 3 Summary Risk Indicator Cards */}
      <div className="three-col-grid" style={{ marginBottom: 24 }}>
        {/* RED */}
        <div
          className="card"
          onClick={() => setLevelFilter('Red')}
          style={{
            cursor: 'pointer',
            padding: 20,
            background: 'var(--soft-red)',
            borderColor: '#f5c6c2',
            borderLeftWidth: 4,
            borderLeftColor: 'var(--red-accent)',
            boxShadow: levelFilter === 'Red' ? '0 0 0 2px var(--red-accent)' : 'none',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--red-accent)', letterSpacing: '0.5px' }}>
                RED ALERTS &bull; CRITICAL INTERVENTION
              </div>
              <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--red-accent)', marginTop: 4 }}>
                {criticalAlerts.length}
              </div>
            </div>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                background: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AlertTriangle size={22} color="var(--red-accent)" />
            </div>
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 10 }}>
            Requires immediate inter-ministerial or contractor escalation.
          </div>
        </div>

        {/* AMBER */}
        <div
          className="card"
          onClick={() => setLevelFilter('Amber')}
          style={{
            cursor: 'pointer',
            padding: 20,
            background: 'var(--pale-yellow)',
            borderColor: '#f5e0a0',
            borderLeftWidth: 4,
            borderLeftColor: '#F59E0B',
            boxShadow: levelFilter === 'Amber' ? '0 0 0 2px #F59E0B' : 'none',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#92710a', letterSpacing: '0.5px' }}>
                AMBER ALERTS &bull; REQUIRES ATTENTION
              </div>
              <div style={{ fontSize: 32, fontWeight: 800, color: '#92710a', marginTop: 4 }}>
                {highAlerts.length + mediumAlerts.length}
              </div>
            </div>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                background: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AlertCircle size={22} color="#F59E0B" />
            </div>
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 10 }}>
            Moderate schedule friction or preliminary budget variance detected.
          </div>
        </div>

        {/* GREEN */}
        <div
          className="card"
          onClick={() => setLevelFilter('Green')}
          style={{
            cursor: 'pointer',
            padding: 20,
            background: 'var(--light-green)',
            borderColor: '#c3e6cb',
            borderLeftWidth: 4,
            borderLeftColor: 'var(--primary-green)',
            boxShadow: levelFilter === 'Green' ? '0 0 0 2px var(--primary-green)' : 'none',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--primary-green)', letterSpacing: '0.5px' }}>
                GREEN STATUS &bull; HEALTHY PROJECTS
              </div>
              <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--primary-green)', marginTop: 4 }}>
                {healthyProjects.length}
              </div>
            </div>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                background: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ShieldCheck size={22} color="var(--primary-green)" />
            </div>
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 10 }}>
            Proceeding according to approved timeline and allocated milestone budgets.
          </div>
        </div>
      </div>

      {/* Charts Section: Risk Distribution & Category Breakdown */}
      <div className="two-col-grid" style={{ marginBottom: 24 }}>
        {/* Risk Level Donut */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Risk Severity Distribution</div>
              <div className="card-subtitle">Active alerts categorized by critical threshold</div>
            </div>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ width: '100%', height: 190 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    dataKey="value"
                    paddingAngle={4}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ display: 'flex', gap: 16, marginTop: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
              {pieData.map((d) => (
                <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: d.fill }} />
                  <span style={{ color: 'var(--text-muted)' }}>{d.name} ({d.value})</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Category Breakdown Bar Chart */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Early Warnings by Risk Category</div>
              <div className="card-subtitle">Aggregated root causes triggering alerts</div>
            </div>
          </div>
          <div className="card-body">
            <div style={{ width: '100%', height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryChartData} layout="vertical" margin={{ top: 5, right: 20, left: 70, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E9E5" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#F59E0B" radius={[0, 4, 4, 0]} name="Alerts" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div
        className="card card-body mb-20"
        style={{
          display: 'flex',
          gap: 12,
          flexWrap: 'wrap',
          alignItems: 'center',
          padding: '14px 18px',
          marginBottom: 20,
        }}
      >
        {/* Search */}
        <div style={{ position: 'relative', flex: '1 1 240px' }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-muted)' }} />
          <input
            className="form-input"
            style={{ paddingLeft: 34 }}
            type="text"
            placeholder="Search alerts by project, location, or keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Risk Level Filter Buttons */}
        <div style={{ display: 'flex', gap: 6 }}>
          {['All', 'Red', 'Amber', 'Green'].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setLevelFilter(lvl)}
              className="btn btn-sm"
              style={{
                background: levelFilter === lvl ? 'var(--primary-green)' : 'var(--light-grey)',
                color: levelFilter === lvl ? 'white' : 'var(--text-dark)',
                border: '1px solid var(--border-grey)',
              }}
            >
              {lvl === 'All' ? 'All Alerts' : `${lvl}`}
            </button>
          ))}
        </div>

        {/* Category Dropdown */}
        <select
          className="form-input form-select"
          style={{ width: 190 }}
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="All">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <span className="text-muted text-sm" style={{ marginLeft: 'auto' }}>
          Showing {filteredAlerts.length} of {alerts.length}
        </span>
      </div>

      {/* Detailed Alert Cards Feed */}
      <div>
        {filteredAlerts.length === 0 ? (
          <div className="card card-body" style={{ textAlign: 'center', padding: 48 }}>
            <p className="text-muted">No alerts match the selected criteria.</p>
          </div>
        ) : (
          filteredAlerts.map((alert) => {
            const isRed = alert.riskLevel === 'Critical';
            const isAmber = alert.riskLevel === 'High' || alert.riskLevel === 'Medium';
            const borderCol = isRed ? '#f5c6c2' : isAmber ? '#f5e0a0' : '#c3e6cb';
            const bgCol = isRed ? 'var(--soft-red)' : isAmber ? 'var(--pale-yellow)' : 'var(--light-green)';

            return (
              <div
                key={alert.id}
                className="card"
                style={{
                  marginBottom: 16,
                  borderColor: borderCol,
                  borderLeft: `4px solid ${isRed ? 'var(--red-accent)' : isAmber ? 'var(--yellow-accent)' : 'var(--primary-green)'}`,
                }}
              >
                <div className="card-body" style={{ padding: '20px 22px' }}>
                  {/* Top Bar of Alert Card */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      flexWrap: 'wrap',
                      gap: 12,
                      marginBottom: 10,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span
                        className={`alert-dot ${isRed ? 'dot-red' : isAmber ? 'dot-yellow' : 'dot-green'}`}
                        style={{ width: 12, height: 12 }}
                      />
                      <div>
                        <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-dark)' }}>
                          {alert.projectName}
                        </h3>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                          {alert.location} &bull; Alert Issued: <strong>{alert.date}</strong>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className="badge badge-grey">{alert.category}</span>
                      <RiskBadge level={alert.riskLevel} />
                      <div
                        className={`risk-ring ${alert.riskScore >= 70 ? 'risk-high' : alert.riskScore >= 45 ? 'risk-medium' : 'risk-low'}`}
                        style={{ width: 38, height: 38, fontSize: 13 }}
                      >
                        {alert.riskScore}
                      </div>
                      <button
                        className="btn btn-sm btn-outline"
                        onClick={() => onViewProject(alert.projectId)}
                        style={{ display: 'flex', alignItems: 'center', gap: 4 }}
                      >
                        View Project
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>

                  {/* Description */}
                  <p style={{ fontSize: 13.5, color: 'var(--text-dark)', lineHeight: 1.6, marginBottom: 14 }}>
                    {alert.description}
                  </p>

                  {/* Two boxes: Predicted Impact vs Recommended Action */}
                  <div className="two-col-grid" style={{ gap: 12, marginBottom: 14 }}>
                    <div
                      style={{
                        padding: '12px 14px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--soft-red)',
                        border: '1px solid #f5c6c2',
                      }}
                    >
                      <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--red-accent)', marginBottom: 4, textTransform: 'uppercase' }}>
                        Predicted Operational &amp; Financial Impact
                      </div>
                      <div style={{ fontSize: 12.5, color: 'var(--text-dark)', lineHeight: 1.5 }}>
                        {alert.predictedImpact}
                      </div>
                    </div>

                    <div
                      style={{
                        padding: '12px 14px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--pale-yellow)',
                        border: '1px solid #f5e0a0',
                      }}
                    >
                      <div style={{ fontSize: 11.5, fontWeight: 700, color: '#92710a', marginBottom: 4, textTransform: 'uppercase' }}>
                        Recommended Preventive Action
                      </div>
                      <div style={{ fontSize: 12.5, color: 'var(--text-dark)', lineHeight: 1.5 }}>
                        {alert.recommendation}
                      </div>
                    </div>
                  </div>

                  {/* Contributing Factors Pills */}
                  {alert.factors && alert.factors.length > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 11.5, color: 'var(--text-muted)', fontWeight: 600 }}>
                        Key Contributing Factors:
                      </span>
                      {alert.factors.map((f, i) => (
                        <span
                          key={i}
                          style={{
                            fontSize: 11.5,
                            background: 'var(--light-grey)',
                            border: '1px solid var(--border-grey)',
                            padding: '2px 9px',
                            borderRadius: 16,
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Risks;


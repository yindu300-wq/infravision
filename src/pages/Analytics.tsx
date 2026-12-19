import React, { useState } from 'react';
import {
  ComposedChart, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer
} from 'recharts';
import { Project } from '../types';
import { MONTHLY_EXPENDITURE, COMPLETION_TREND, REGION_DATA } from '../data';

interface AnalyticsProps {
  projects: Project[];
}

const COLORS = ['#2E8B57', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];
const PIE_COLORS = {
  'On Track': '#2E8B57',
  'Completed': '#3B82F6',
  'At Risk': '#F59E0B',
  'Delayed': '#EF4444',
  'On Hold': '#8B5CF6',
  'Critical': '#EF4444',
  'High': '#F59E0B',
  'Medium': '#3B82F6',
  'Low': '#2E8B57',
};

type TabKey = 'Expenditure' | 'Completion' | 'Risk Analysis' | 'Regional';

const TABS: TabKey[] = ['Expenditure', 'Completion', 'Risk Analysis', 'Regional'];

const Analytics: React.FC<AnalyticsProps> = ({ projects }) => {
  const [activeTab, setActiveTab] = useState<TabKey>('Expenditure');

  // Computed data
  const totalBudget = projects.reduce((s, p) => s + p.budget, 0);
  const totalExpenditure = projects.reduce((s, p) => s + p.expenditure, 0);
  const predictedOverspend = projects.reduce((s, p) => s + Math.max(0, p.predictedFinalCost - p.budget), 0);

  // Budget vs actual by project
  const budgetVsActual = projects.map(p => ({
    name: p.name.length > 15 ? p.name.slice(0, 15) + '…' : p.name,
    'Planned Budget': p.budget,
    'Actual Expenditure': p.expenditure,
  }));

  // Budget utilization by category
  const categoryMap: Record<string, { total: number; count: number }> = {};
  projects.forEach(p => {
    const util = Math.round((p.expenditure / p.budget) * 100);
    if (!categoryMap[p.category]) categoryMap[p.category] = { total: 0, count: 0 };
    categoryMap[p.category].total += util;
    categoryMap[p.category].count += 1;
  });
  const categoryUtilization = Object.entries(categoryMap).map(([cat, { total, count }]) => ({
    name: cat,
    'Avg Utilization (%)': Math.round(total / count),
  }));

  // Status distribution for pie
  const statusCounts: Record<string, number> = {};
  projects.forEach(p => {
    statusCounts[p.status] = (statusCounts[p.status] || 0) + 1;
  });
  const statusPie = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));

  // Completion rate by month (from COMPLETION_TREND - use actual)
  const completionByMonth = COMPLETION_TREND.map(d => ({
    name: d.month,
    'Completion %': d.actual,
  }));

  // Risk score by project
  const riskScores = projects.map(p => ({
    name: p.name.length > 15 ? p.name.slice(0, 15) + '…' : p.name,
    'Risk Score': p.riskScore,
  }));

  // Risk level distribution
  const riskLevelCounts: Record<string, number> = {};
  projects.forEach(p => {
    riskLevelCounts[p.riskLevel] = (riskLevelCounts[p.riskLevel] || 0) + 1;
  });
  const riskPie = Object.entries(riskLevelCounts).map(([name, value]) => ({ name, value }));

  // Risk factors frequency (from project updates + data)
  const riskFactors = [
    { name: 'Labour Shortage', count: 3 },
    { name: 'Budget Overrun', count: 2 },
    { name: 'Material Delay', count: 2 },
    { name: 'Weather Issues', count: 1 },
    { name: 'Land Disputes', count: 1 },
  ];

  // Projects by location
  const locationMap: Record<string, number> = {};
  projects.forEach(p => {
    const city = p.location.split(',')[0].trim();
    locationMap[city] = (locationMap[city] || 0) + 1;
  });
  const locationPie = Object.entries(locationMap).map(([name, value]) => ({ name, value }));

  // Regional budget distribution
  const regionalBudget = projects.reduce<Record<string, number>>((acc, p) => {
    const city = p.location.split(',')[0].trim();
    acc[city] = (acc[city] || 0) + p.budget;
    return acc;
  }, {});
  const regionalBudgetData = Object.entries(regionalBudget).map(([name, budget]) => ({
    name,
    'Budget (₹ Cr)': budget,
  }));

  const renderExpenditureTab = () => (
    <div>
      <div className="three-col-grid" style={{ marginBottom: '24px' }}>
        <div className="stat-card">
          <div className="stat-label">Total Budget</div>
          <div className="stat-number">₹{totalBudget.toLocaleString()} Cr</div>
          <div className="stat-label" style={{ marginTop: '4px' }}>Across all projects</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Expenditure</div>
          <div className="stat-number" style={{ color: '#3B82F6' }}>₹{totalExpenditure.toLocaleString()} Cr</div>
          <div className="stat-label" style={{ marginTop: '4px' }}>
            {Math.round((totalExpenditure / totalBudget) * 100)}% of budget utilized
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Predicted Overspend</div>
          <div className="stat-number" style={{ color: '#EF4444' }}>₹{Math.round(predictedOverspend).toLocaleString()} Cr</div>
          <div className="stat-label" style={{ marginTop: '4px' }}>AI forecast</div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '24px' }}>
        <h3 className="card-title">Monthly Expenditure Trends</h3>
        <ResponsiveContainer width="100%" height={300}>
          <ComposedChart data={MONTHLY_EXPENDITURE}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E9E5" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip formatter={(val: number) => [`₹${val} Cr`]} />
            <Legend />
            <Area type="monotone" dataKey="planned" name="Planned" fill="#E7F4E9" stroke="#2E8B57" strokeWidth={2} />
            <Area type="monotone" dataKey="actual" name="Actual" fill="#EAF2FB" stroke="#3B82F6" strokeWidth={2} />
            <Line type="monotone" dataKey="predicted" name="Predicted" stroke="#F59E0B" strokeWidth={2} strokeDasharray="5 5" dot={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="two-col-grid">
        <div className="card">
          <h3 className="card-title">Budget vs Actual by Project</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={budgetVsActual} margin={{ top: 5, right: 10, left: 0, bottom: 50 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E9E5" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" interval={0} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(val: number) => [`₹${val} Cr`]} />
              <Legend />
              <Bar dataKey="Planned Budget" fill="#2E8B57" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Actual Expenditure" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 className="card-title">Budget Utilization by Category</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={categoryUtilization} layout="vertical" margin={{ top: 5, right: 20, left: 60, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E9E5" />
              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} />
              <Tooltip formatter={(val: number) => [`${val}%`]} />
              <Bar dataKey="Avg Utilization (%)" fill="#8B5CF6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  const renderCompletionTab = () => (
    <div>
      <div className="card" style={{ marginBottom: '24px' }}>
        <h3 className="card-title">Project Completion Trends</h3>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={COMPLETION_TREND}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E9E5" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} unit="%" />
            <Tooltip formatter={(val: number) => [`${val}%`]} />
            <Legend />
            <Area type="monotone" dataKey="planned" name="Planned %" fill="#E7F4E9" stroke="#2E8B57" strokeWidth={2} />
            <Area type="monotone" dataKey="actual" name="Actual %" fill="#EAF2FB" stroke="#3B82F6" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="two-col-grid">
        <div className="card">
          <h3 className="card-title">Project Status Distribution</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={statusPie} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {statusPie.map((entry, i) => (
                  <Cell key={i} fill={PIE_COLORS[entry.name as keyof typeof PIE_COLORS] || COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 className="card-title">Completion Rate by Month</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={completionByMonth}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E9E5" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} unit="%" />
              <Tooltip formatter={(val: number) => [`${val}%`]} />
              <Bar dataKey="Completion %" fill="#2E8B57" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  const renderRiskTab = () => (
    <div>
      <div className="card" style={{ marginBottom: '24px' }}>
        <h3 className="card-title">Risk Score Distribution</h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={riskScores} margin={{ top: 5, right: 10, left: 0, bottom: 40 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E9E5" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-20} textAnchor="end" interval={0} />
            <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
            <Tooltip />
            <Bar dataKey="Risk Score" radius={[4, 4, 0, 0]}>
              {riskScores.map((entry, i) => {
                const score = entry['Risk Score'];
                const fill = score >= 70 ? '#EF4444' : score >= 50 ? '#F59E0B' : '#2E8B57';
                return <Cell key={i} fill={fill} />;
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="two-col-grid">
        <div className="card">
          <h3 className="card-title">Risk Level Distribution</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={riskPie} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {riskPie.map((entry, i) => (
                  <Cell key={i} fill={PIE_COLORS[entry.name as keyof typeof PIE_COLORS] || COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 className="card-title">Risk Factors Frequency</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={riskFactors} layout="vertical" margin={{ top: 5, right: 20, left: 90, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E9E5" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" name="Occurrences" fill="#EF4444" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  const renderRegionalTab = () => (
    <div>
      <div className="card" style={{ marginBottom: '24px' }}>
        <h3 className="card-title">Regional Project Performance</h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={REGION_DATA}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E9E5" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="projects" name="Total Projects" fill="#2E8B57" radius={[4, 4, 0, 0]} />
            <Bar dataKey="completed" name="Completed" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            <Bar dataKey="atRisk" name="At Risk" fill="#EF4444" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="two-col-grid">
        <div className="card">
          <h3 className="card-title">Projects by Location</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={locationPie} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {locationPie.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 className="card-title">Regional Budget Distribution</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={regionalBudgetData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E9E5" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(val: number) => [`₹${val} Cr`]} />
              <Bar dataKey="Budget (₹ Cr)" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      {/* Page Header */}
      <div className="page-header" style={{ marginBottom: '24px' }}>
        <h2 className="page-title">Analytics &amp; Insights</h2>
        <p className="page-subtitle">Comprehensive infrastructure project performance analytics.</p>
      </div>

      {/* Tab Navigation */}
      <div className="tabs" style={{ marginBottom: '24px' }}>
        {TABS.map(tab => (
          <button
            key={tab}
            className={`tab-btn${activeTab === tab ? ' active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'Expenditure' && renderExpenditureTab()}
      {activeTab === 'Completion' && renderCompletionTab()}
      {activeTab === 'Risk Analysis' && renderRiskTab()}
      {activeTab === 'Regional' && renderRegionalTab()}
    </div>
  );
};

export default Analytics;

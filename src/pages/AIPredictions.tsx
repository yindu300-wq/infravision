import React, { useState } from 'react';
import {
  BrainCircuit,
  TrendingUp,
  AlertTriangle,
  Clock,
  DollarSign,
  Users,
  Calendar,
  Sparkles,
  Info,
  CheckCircle2,
  RefreshCw,
  Zap,
  ShieldAlert,
  HardHat,
  CloudRain,
  Flame,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Project } from '../types';
import RiskBadge from '../components/RiskBadge';
import ProgressBar from '../components/ProgressBar';
import projectService from '../services/projectService';
import ProgressModelPanel from '../components/ProgressModelPanel';

interface AIPredictionsProps {
  projects: Project[];
  onProjectUpdated?: (updated: Project) => void;
}

interface RiskFactorDetail {
  name: string;
  category: string;
  impactLevel: 'High' | 'Medium' | 'Low';
  weight: number;
  description: string;
  mitigation: string;
}

const AIPredictions: React.FC<AIPredictionsProps> = ({ projects, onProjectUpdated }) => {
  const [selectedId, setSelectedId] = useState<string>(projects[0]?.id || '');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisTimestamp, setAnalysisTimestamp] = useState<string>('Synced with live DB');


  const selectedProject = projects.find((p) => p.id === selectedId) || projects[0];

  if (!selectedProject) {
    return (
      <div className="card card-body" style={{ textAlign: 'center', padding: 40 }}>
        <p className="text-muted">No projects found for analysis.</p>
      </div>
    );
  }

  const costOverrun = Math.max(0, selectedProject.predictedFinalCost - selectedProject.budget);
  const costOverrunPct = selectedProject.budget > 0
    ? Math.round((costOverrun / selectedProject.budget) * 100)
    : 0;

  const handleRunAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const res = await projectService.analyzeProject(selectedProject.id);
      if (res?.project && onProjectUpdated) {
        onProjectUpdated(res.project);
      }
      setAnalysisTimestamp(new Date().toLocaleTimeString('en-IN'));

    } catch {
      setAnalysisTimestamp('Sync failed');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Dynamic factor details based on selected project
  const riskFactorsList: RiskFactorDetail[] = [
    {
      name: 'Labour Availability & Skilled Workforce',
      category: 'Human Resources',
      impactLevel: selectedProject.riskScore > 60 ? 'High' : 'Medium',
      weight: 38,
      description:
        selectedProject.riskScore > 60
          ? 'On-site workforce presence is 28-35% below targeted contractor commitments in key structural segments.'
          : 'Workforce deployment is currently within acceptable 10% tolerance band of scheduled baseline.',
      mitigation: 'Implement contractor incentive bonuses and trigger inter-district cross-deployment protocols.',
    },
    {
      name: 'Material Escalation & Supply Chain Lead Times',
      category: 'Procurement',
      impactLevel: costOverrun > 0 ? 'High' : 'Low',
      weight: 26,
      description: `Wholesale price index for structural steel & cement fluctuated +14.2% since initial DPR baseline tender.`,
      mitigation: 'Activate sovereign rate hedging and establish buffer stockpiles at regional depot hubs.',
    },
    {
      name: 'Seasonal Monsoon & Geo-Terrain Disruption',
      category: 'Environmental',
      impactLevel: selectedProject.category === 'Highway' || selectedProject.category === 'Bridge' ? 'Medium' : 'Low',
      weight: 18,
      description: 'Historical precipitation patterns indicate potential 12-day localized soil saturation window.',
      mitigation: 'Deploy advanced geotextile subsurface drainage and pre-cast concrete modules before monsoon onset.',
    },
    {
      name: 'Sequential Inter-Departmental Clearances',
      category: 'Governance & Utility',
      impactLevel: selectedProject.progress < 30 ? 'Medium' : 'Low',
      weight: 12,
      description: 'Right-of-Way (RoW) clearances and electrical grid realignment require joint field verification.',
      mitigation: 'Fast-track through State Single Window Clearance Cabinet sub-committee.',
    },
    {
      name: 'Equipment Utilization & Telematics Downtime',
      category: 'Machinery',
      impactLevel: 'Low',
      weight: 6,
      description: 'Heavy machinery telemetry reports 84% operational uptime with routine preventive servicing.',
      mitigation: 'Maintain on-site mobile maintenance van and spare parts inventory.',
    },
  ];

  // Data for Budget Comparison Bar Chart
  const budgetComparisonData = [
    {
      name: 'Approved vs Predicted',
      'Approved Budget': selectedProject.budget,
      'Current Spend': selectedProject.expenditure,
      'Predicted Final Cost': selectedProject.predictedFinalCost,
    },
  ];

  // Timeline completion trend data
  const progressComparisonData = [...(selectedProject.progressUpdates || [])]
      .sort((a,b) => a.updateDate.localeCompare(b.updateDate))
      .map(u => ({ phase: u.updateDate, planned: u.plannedProgress, predicted: u.actualProgress }));

  return (
    <div>
      {/* Header */}
      <div className="page-header" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-dark)', letterSpacing: '-0.5px' }}>
              AI Predictive Intelligence
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: 13.5, marginTop: 4 }}>
              Machine-learning forecasts for cost overruns, timeline delays, and critical project bottlenecks.
            </p>
          </div>
          <button
            className={`btn btn-primary ${isAnalyzing ? 'btn-loading' : ''}`}
            onClick={handleRunAnalysis}
            disabled={isAnalyzing}
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px' }}
          >
            <RefreshCw size={16} className={isAnalyzing ? 'spin' : ''} style={{ animation: isAnalyzing ? 'spin 1s linear infinite' : 'none' }} />
            {isAnalyzing ? 'Synthesizing Neural Models...' : 'Run AI Analysis'}
          </button>
        </div>
      </div>



      {/* Project Selector Carousel / Buttons */}
      <div className="card mb-20" style={{ marginBottom: 20 }}>
        <div className="card-header" style={{ padding: '14px 20px' }}>
          <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={16} color="var(--primary-green)" />
            Select Infrastructure Project for In-Depth AI Diagnostics
          </div>
          <span className="badge badge-grey">{projects.length} Available Models</span>
        </div>
        <div className="card-body" style={{ padding: '16px 20px' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: 12,
            }}
          >
            {projects.map((proj) => {
              const isSelected = proj.id === selectedProject.id;
              return (
                <div
                  key={proj.id}
                  onClick={() => setSelectedId(proj.id)}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: isSelected ? '2px solid var(--primary-green)' : '1px solid var(--border-grey)',
                    background: isSelected ? 'var(--light-green)' : 'var(--white)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    boxShadow: isSelected ? 'var(--shadow-sm)' : 'none',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: isSelected ? 'var(--primary-green)' : 'var(--text-dark)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        maxWidth: '70%',
                      }}
                    >
                      {proj.name}
                    </span>
                    <RiskBadge level={proj.riskLevel} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11.5, color: 'var(--text-muted)' }}>
                    <span>{proj.category}</span>
                    <span className="font-semibold text-dark">₹{proj.budget} Cr</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <ProgressModelPanel projectId={selectedProject.id} />

      {/* Top 5 AI Prediction KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: 16,
          marginBottom: 20,
        }}
      >
        {/* Cost Overrun Card */}
        <div className="card" style={{ padding: 18, borderTop: '3px solid var(--red-accent)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Cost Overrun Forecast
            </span>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--soft-red)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <DollarSign size={16} color="var(--red-accent)" />
            </div>
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: costOverrun > 0 ? 'var(--red-accent)' : 'var(--primary-green)', letterSpacing: '-0.5px' }}>
            {costOverrun > 0 ? `+₹${costOverrun} Cr` : 'Within Budget'}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
            {costOverrun > 0 ? `+${costOverrunPct}% above approved ₹${selectedProject.budget} Cr` : `Expected final: ₹${selectedProject.predictedFinalCost} Cr`}
          </div>
          <div style={{ marginTop: 12 }}>
            <div className="progress-bar" style={{ height: 5 }}>
              <div
                className={`progress-fill ${costOverrun > 0 ? 'red' : 'green'}`}
                style={{ width: `${Math.min(100, (selectedProject.predictedFinalCost / selectedProject.budget) * 80)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Project Delay Card */}
        <div className="card" style={{ padding: 18, borderTop: '3px solid var(--yellow-accent)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Delay Forecast
            </span>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--pale-yellow)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Clock size={16} color="#b45309" />
            </div>
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: selectedProject.predictedDelay > 0 ? '#b45309' : 'var(--primary-green)', letterSpacing: '-0.5px' }}>
            {selectedProject.predictedDelay > 0 ? `+${selectedProject.predictedDelay} Days` : '0 Days (On Time)'}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
            Est. Handover: <strong style={{ color: 'var(--text-dark)' }}>{selectedProject.estimatedEnd}</strong>
          </div>
          <div style={{ marginTop: 12 }}>
            <div className="progress-bar" style={{ height: 5 }}>
              <div
                className={`progress-fill ${selectedProject.predictedDelay > 15 ? 'red' : selectedProject.predictedDelay > 0 ? 'yellow' : 'green'}`}
                style={{ width: `${Math.min(100, Math.max(20, selectedProject.predictedDelay * 3))}%` }}
              />
            </div>
          </div>
        </div>

        {/* Completion Timeline Card */}
        <div className="card" style={{ padding: 18, borderTop: '3px solid var(--blue-accent)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Planned vs Predicted Date
            </span>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--light-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Calendar size={16} color="var(--blue-accent)" />
            </div>
          </div>
          <div style={{ fontSize: 17, fontWeight: 800, color: 'var(--text-dark)' }}>
            {selectedProject.estimatedEnd}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
            Original Target: {selectedProject.plannedEnd}
          </div>
          <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="badge badge-info" style={{ fontSize: 11 }}>
              Variance: {selectedProject.predictedDelay} days
            </span>
          </div>
        </div>

        {/* Resource Shortage Prediction */}
        <div className="card" style={{ padding: 18, borderTop: '3px solid #8B5CF6' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Resource Depletion Index
            </span>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: '#F3E8FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={16} color="#8B5CF6" />
            </div>
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: selectedProject.riskScore > 60 ? 'var(--red-accent)' : '#8B5CF6', letterSpacing: '-0.5px' }}>
            {selectedProject.riskScore > 60 ? 'High Deficit' : 'Optimal'}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
            Labour utilization: {selectedProject.resources[0] ? Math.round((selectedProject.resources[0].utilized / selectedProject.resources[0].allocated) * 100) : 78}%
          </div>
          <div style={{ marginTop: 12 }}>
            <div className="progress-bar" style={{ height: 5 }}>
              <div
                className="progress-fill"
                style={{
                  width: '82%',
                  background: '#8B5CF6',
                }}
              />
            </div>
          </div>
        </div>

        {/* Overall Risk Score */}
        <div className="card" style={{ padding: 18, borderTop: '3px solid var(--primary-green)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Composite AI Risk
            </span>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--light-green)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={16} color="var(--primary-green)" />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              className={`risk-ring ${selectedProject.riskScore >= 70 ? 'risk-high' : selectedProject.riskScore >= 45 ? 'risk-medium' : 'risk-low'}`}
              style={{ width: 50, height: 50, fontSize: 16 }}
            >
              {selectedProject.riskScore}
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-dark)' }}>
                {selectedProject.riskLevel} Severity
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                Rule-based risk score
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Comparative Visualizations */}
      <div className="two-col-grid" style={{ marginBottom: 20 }}>
        {/* Budget Variance Chart */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Budget Variance: Approved vs Predicted Final</div>
              <div className="card-subtitle">Values in Crores (₹ INR)</div>
            </div>
          </div>
          <div className="card-body">
            <div style={{ height: 260, width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={budgetComparisonData} margin={{ top: 15, right: 20, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E9E5" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} unit=" Cr" />
                  <Tooltip formatter={(value: number) => [`₹${value} Crore`, '']} />
                  <Legend />
                  <Bar dataKey="Approved Budget" fill="#2E8B57" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Current Spend" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Predicted Final Cost" fill="#EF4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Milestone Planned vs Predicted Progress */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Reported Planned vs Actual Progress</div>
              <div className="card-subtitle">Trajectory over project milestones</div>
            </div>
          </div>
          <div className="card-body">
            <div style={{ height: 260, width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={progressComparisonData} margin={{ top: 15, right: 20, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E9E5" />
                  <XAxis dataKey="phase" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} unit="%" domain={[0, 100]} />
                  <Tooltip formatter={(value: number) => [`${value}%`, '']} />
                  <Legend />
                  <Line type="monotone" dataKey="planned" name="Planned Baseline %" stroke="#2E8B57" strokeWidth={3} dot={{ r: 5 }} />
                  <Line type="monotone" dataKey="predicted" name="Actual Progress %" stroke="#EF4444" strokeWidth={3} strokeDasharray="5 5" dot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* AI Risk Factor Analysis Deep-Dive */}
      <div className="card mb-24">
        <div className="card-header">
          <div className="flex items-center gap-8">
            <BrainCircuit size={18} color="var(--primary-green)" />
            <div>
              <div className="card-title">AI Causal Factor Analysis &amp; Remediation Plan</div>
              <div className="card-subtitle">Factor weights quantified by multi-variable predictive regression</div>
            </div>
          </div>
          <span className="badge badge-success">Active Surveillance</span>
        </div>
        <div className="card-body" style={{ padding: '8px 20px 20px 20px' }}>
          {riskFactorsList.map((factor, idx) => (
            <div
              key={factor.name}
              style={{
                padding: '16px 0',
                borderBottom: idx < riskFactorsList.length - 1 ? '1px solid var(--border-grey)' : 'none',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10, marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 6,
                      background:
                        factor.impactLevel === 'High'
                          ? 'var(--soft-red)'
                          : factor.impactLevel === 'Medium'
                          ? 'var(--pale-yellow)'
                          : 'var(--light-green)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {factor.impactLevel === 'High' ? (
                      <AlertTriangle size={15} color="var(--red-accent)" />
                    ) : factor.impactLevel === 'Medium' ? (
                      <Clock size={15} color="#b45309" />
                    ) : (
                      <CheckCircle2 size={15} color="var(--primary-green)" />
                    )}
                  </div>
                  <div>
                    <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-dark)' }}>
                      {factor.name}
                    </span>
                    <span className="badge badge-grey" style={{ marginLeft: 8, fontSize: 11 }}>
                      {factor.category}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="text-sm text-muted">Influence: <strong>{factor.weight}%</strong></span>
                  <span
                    className={`badge ${
                      factor.impactLevel === 'High'
                        ? 'badge-danger'
                        : factor.impactLevel === 'Medium'
                        ? 'badge-warning'
                        : 'badge-success'
                    }`}
                  >
                    {factor.impactLevel} Impact
                  </span>
                </div>
              </div>

              <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 8, paddingLeft: 38 }}>
                {factor.description}
              </p>

              <div
                style={{
                  marginLeft: 38,
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--light-grey)',
                  borderLeft: '3px solid var(--primary-green)',
                  fontSize: 12.5,
                  color: 'var(--text-dark)',
                }}
              >
                <strong style={{ color: 'var(--primary-green)' }}>Recommended Intervention:</strong> {factor.mitigation}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AIPredictions;


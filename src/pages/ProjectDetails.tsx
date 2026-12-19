import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  TrendingUp,
  AlertTriangle,
  Plus,
  ClipboardCheck,
  UserCheck,
  FileText,
  BrainCircuit,
  Loader2,
} from 'lucide-react';
import { MonitoringOfficerSummary, Project } from '../types';
import { useAuth } from '../context/AuthContext';
import { normalizeRole } from '../utils/roles';
import PlannedVsActualCard from '../components/PlannedVsActualCard';
import ProgressUpdateForm from '../components/ProgressUpdateModal';
import MaterialsPanel from '../components/MaterialsPanel';
import projectService from '../services/projectService';

interface ProjectDetailsProps {
  projectId: string;
  projects: Project[];
  onBack: () => void;
  onProjectUpdated: (updated: Project) => void;
}

function getRiskClass(score: number): string {
  if (score >= 70) return 'risk-high';
  if (score >= 40) return 'risk-medium';
  return 'risk-low';
}

function getRiskBadgeClass(level: string): string {
  if (level === 'Critical' || level === 'High') return 'badge-danger';
  if (level === 'Medium') return 'badge-warning';
  return 'badge-success';
}

function getStatusBadgeClass(status: string): string {
  if (status === 'On Track' || status === 'Completed') return 'badge-success';
  if (status === 'At Risk') return 'badge-warning';
  if (status === 'Delayed') return 'badge-danger';
  return 'badge-grey';
}

function getMilestoneBadgeClass(status: string): string {
  if (status === 'completed') return 'badge-success';
  if (status === 'in-progress') return 'badge-info';
  if (status === 'delayed') return 'badge-danger';
  return 'badge-grey';
}

function formatCrore(val: number): string {
  return `₹${val.toLocaleString('en-IN')} Cr`;
}

function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function daysRemaining(endDate: string): number {
  if (!endDate) return 0;
  const end = new Date(endDate);
  const now = new Date();
  return Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

const InfoRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div
    style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '10px 0',
      borderBottom: '1px solid var(--border-grey)',
    }}
  >
    <span style={{ fontSize: '12.5px', color: 'var(--text-muted)', fontWeight: 500 }}>{label}</span>
    <span style={{ fontSize: '13px', color: 'var(--text-dark)', fontWeight: 600, textAlign: 'right', maxWidth: '58%' }}>
      {value}
    </span>
  </div>
);

const ProjectDetails: React.FC<ProjectDetailsProps> = ({
  projectId,
  projects,
  onBack,
  onProjectUpdated,
}) => {
  const { user } = useAuth();
  const role = normalizeRole(user?.role);
  const isManager = role === 'project_manager';
  const isMonitoring = role === 'monitoring_officer';

  const project = projects.find((p) => p.id === projectId);

  const [officers, setOfficers] = useState<MonitoringOfficerSummary[]>([]);
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [newMilestoneName, setNewMilestoneName] = useState('');
  const [newMilestoneDate, setNewMilestoneDate] = useState('');
  const [addingMilestone, setAddingMilestone] = useState(false);
  const [plannedInput, setPlannedInput] = useState<string>('');
  const [savingPlan, setSavingPlan] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    if (project) {
      setPlannedInput(String(project.plannedProgress ?? 0));
    }
  }, [project?.id, project?.plannedProgress]);

  useEffect(() => {
    if (isManager) {
      projectService
        .fetchMonitoringOfficers()
        .then((res) => {
          if (res?.officers) setOfficers(res.officers);
        })
        .catch(() => {});
    }
  }, [isManager]);

  if (!project) {
    return (
      <div className="page-content">
        <button className="btn btn-secondary" onClick={onBack}>
          <ArrowLeft size={16} /> Back to Projects
        </button>
        <p style={{ marginTop: 24, color: 'var(--text-muted)' }}>
          Project not found or not assigned to your account.
        </p>
      </div>
    );
  }

  const budgetUsedPct = project.budget > 0 ? Math.round((project.expenditure / project.budget) * 100) : 0;
  const remaining = project.budget - project.expenditure;
  const days = daysRemaining(project.deadline || project.estimatedEnd);
  const predictedOverspend = Math.round((project.predictedFinalCost - project.budget) * 10) / 10;

  const handleAssignOfficer = async (officerId: string) => {
    if (!isManager) return;
    const res = await projectService.assignMonitoringOfficer(project.id, officerId || null);
    if (res?.project) onProjectUpdated(res.project);
  };

  const handleSavePlannedProgress = async () => {
    if (!isManager) return;
    const val = Number(plannedInput);
    if (Number.isNaN(val) || val < 0 || val > 100) return;
    setSavingPlan(true);
    try {
      const res = await projectService.updateProject(project.id, { plannedProgress: val });
      if (res?.project) onProjectUpdated(res.project);
    } finally {
      setSavingPlan(false);
    }
  };

  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isManager || !newMilestoneName.trim()) return;
    setAddingMilestone(true);
    try {
      const res = await projectService.addMilestone(project.id, {
        name: newMilestoneName.trim(),
        planned: newMilestoneDate || project.deadline || project.plannedEnd,
        status: 'pending',
      });
      if (res?.project) {
        onProjectUpdated(res.project);
        setNewMilestoneName('');
        setNewMilestoneDate('');
      }
    } finally {
      setAddingMilestone(false);
    }
  };

  const handleToggleMilestoneStatus = async (milestoneId: string | undefined, status: 'completed' | 'in-progress' | 'pending' | 'delayed') => {
    if (!isManager || !milestoneId) return;
    const res = await projectService.updateMilestone(project.id, milestoneId, {
      status,
      actual: status === 'completed' ? new Date().toISOString().split('T')[0] : null,
    });
    if (res?.project) onProjectUpdated(res.project);
  };

  const handleRunAIAnalysis = async () => {
    setAnalyzing(true);
    try {
      const res = await projectService.analyzeProject(project.id);
      if (res?.project) onProjectUpdated(res.project);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div>
      {/* Top Action Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <button className="btn btn-secondary" onClick={onBack}>
          <ArrowLeft size={16} /> Back to Projects
        </button>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {isMonitoring && (
            <button className="btn btn-primary" onClick={() => setShowProgressModal(true)}>
              <ClipboardCheck size={15} /> Submit Progress Update
            </button>
          )}
          <button className="btn btn-outline" onClick={handleRunAIAnalysis} disabled={analyzing}>
            {analyzing ? <Loader2 size={15} className="animate-spin" /> : <BrainCircuit size={15} />}
            <span>{analyzing ? 'Analyzing...' : 'Refresh AI Delay & Risk Analysis'}</span>
          </button>
        </div>
      </div>

      {/* Hero Card */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
            <div style={{ flex: 1, minWidth: 260 }}>
              <h2 style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-dark)', letterSpacing: '-0.5px', marginBottom: 10 }}>
                {project.name}
              </h2>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                <span className="badge badge-grey">{project.projectId}</span>
                <span className="badge badge-info">{project.category}</span>
                <span className={`badge ${getStatusBadgeClass(project.status)}`}>{project.status}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', fontSize: 13 }}>
                <MapPin size={14} />
                <span>{project.location}</span>
              </div>
              <p style={{ marginTop: 10, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                {project.description}
              </p>
            </div>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ textAlign: 'center', background: 'var(--light-grey)', borderRadius: 'var(--radius-md)', padding: '14px 18px', minWidth: 96 }}>
                <div style={{ fontSize: 24, fontWeight: 800, color: '#475569' }}>{project.plannedProgress ?? 0}%</div>
                <div style={{ fontSize: 11, color: '#475569', fontWeight: 600 }}>Planned</div>
              </div>
              <div style={{ textAlign: 'center', background: 'var(--light-green)', borderRadius: 'var(--radius-md)', padding: '14px 18px', minWidth: 96 }}>
                <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--primary-green)' }}>
                  {project.actualProgress ?? project.progress}%
                </div>
                <div style={{ fontSize: 11, color: 'var(--primary-green)', fontWeight: 600 }}>Actual</div>
              </div>
              <div style={{ textAlign: 'center', background: days < 0 ? 'var(--soft-red)' : 'var(--light-blue)', borderRadius: 'var(--radius-md)', padding: '14px 18px', minWidth: 96 }}>
                <div style={{ fontSize: 24, fontWeight: 800, color: days < 0 ? 'var(--red-accent)' : 'var(--blue-accent)' }}>
                  {Math.abs(days)}
                </div>
                <div style={{ fontSize: 11, color: days < 0 ? 'var(--red-accent)' : 'var(--blue-accent)', fontWeight: 600 }}>
                  {days < 0 ? 'Days Overdue' : 'Days Left'}
                </div>
              </div>
            </div>
          </div>

          {/* Planned vs Actual Comparison Bar */}
          <div style={{ marginTop: 20 }}>
            <PlannedVsActualCard
              plannedProgress={project.plannedProgress ?? 0}
              actualProgress={project.actualProgress ?? project.progress ?? 0}
            />
          </div>

          {/* Manager Quick Controls for Planned Progress & Officer Assignment */}
          {isManager && (
            <div
              style={{
                marginTop: 16,
                padding: '12px 14px',
                borderRadius: 10,
                background: 'var(--light-grey)',
                border: '1px solid var(--border-grey)',
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 700 }}>Update Planned %:</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  className="form-input"
                  style={{ width: 80, padding: '5px 8px', fontSize: 12 }}
                  value={plannedInput}
                  onChange={(e) => setPlannedInput(e.target.value)}
                />
                <button
                  className="btn btn-sm btn-primary"
                  onClick={handleSavePlannedProgress}
                  disabled={savingPlan}
                >
                  {savingPlan ? 'Saving...' : 'Save Planned %'}
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
                <UserCheck size={14} color="var(--primary-green)" />
                <span style={{ fontSize: 12, fontWeight: 700 }}>Monitoring Officer:</span>
                <select
                  className="form-input form-select"
                  style={{ width: 220, padding: '5px 10px', fontSize: 12 }}
                  value={project.monitoringOfficerId || ''}
                  onChange={(e) => handleAssignOfficer(e.target.value)}
                >
                  <option value="">-- Unassigned --</option>
                  {officers.map((off) => (
                    <option key={off.id} value={off.id}>
                      {off.name} ({off.email})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-body">
          <MaterialsPanel project={project} onSaved={onProjectUpdated} readOnly={!isMonitoring} />
        </div>
      </div>

      {/* Info Grid */}
      <div className="two-col-grid" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="card-header">
            <div className="card-title">Project Information &amp; Assignments</div>
          </div>
          <div className="card-body">
            <InfoRow label="Project ID" value={project.projectId} />
            <InfoRow label="Contractor" value={project.contractorName} />
            <InfoRow label="Project Manager" value={project.projectManager} />
            <InfoRow label="Monitoring Officer" value={project.monitoringOfficerName || 'Unassigned'} />
            <InfoRow label="Start Date" value={formatDate(project.plannedStart || project.actualStart)} />
            <InfoRow label="Expected Completion" value={formatDate(project.plannedEnd)} />
            <InfoRow label="Deadline" value={formatDate(project.deadline || project.plannedEnd)} />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Budget &amp; Expenditure</div>
          </div>
          <div className="card-body">
            <InfoRow label="Total Budget" value={formatCrore(project.budget)} />
            <InfoRow label="Current Expenditure" value={formatCrore(project.expenditure)} />
            <InfoRow label="Remaining Budget" value={formatCrore(remaining)} />

            <div style={{ marginTop: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 12.5, color: 'var(--text-muted)', fontWeight: 500 }}>Budget Utilization</span>
                <span style={{ fontSize: 12.5, fontWeight: 700 }}>{budgetUsedPct}%</span>
              </div>
              <div className="progress-bar">
                <div
                  className={`progress-fill ${budgetUsedPct > 90 ? 'red' : budgetUsedPct > 70 ? 'yellow' : 'green'}`}
                  style={{ width: `${Math.min(budgetUsedPct, 100)}%` }}
                />
              </div>
            </div>

            <div style={{ marginTop: 14, background: predictedOverspend > 0 ? 'var(--soft-red)' : 'var(--light-green)', borderRadius: 'var(--radius-sm)', padding: '12px 14px' }}>
              <div style={{ fontSize: 11.5, color: predictedOverspend > 0 ? 'var(--red-accent)' : 'var(--primary-green)', fontWeight: 600, marginBottom: 4 }}>
                AI Predicted Final Cost
              </div>
              <div style={{ fontSize: 18, fontWeight: 800, color: predictedOverspend > 0 ? 'var(--red-accent)' : 'var(--primary-green)' }}>
                {formatCrore(project.predictedFinalCost)}
              </div>
              {predictedOverspend > 0 && (
                <div style={{ fontSize: 12, color: 'var(--red-accent)', marginTop: 4 }}>
                  Predicted Escalation: +{formatCrore(predictedOverspend)}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* AI Risk Assessment */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header">
          <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertTriangle size={18} color="var(--red-accent)" />
            AI Delay &amp; Risk Assessment
          </div>
        </div>
        <div className="card-body">
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 24, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <div className={`risk-ring ${getRiskClass(project.riskScore)}`} style={{ width: 72, height: 72, fontSize: 18 }}>
                {project.riskScore}
              </div>
              <span className={`badge ${getRiskBadgeClass(project.riskLevel)}`}>{project.riskLevel} Risk</span>
            </div>

            <div style={{ flex: 1, minWidth: 220 }}>
              <div style={{ marginBottom: 12 }}>
                <span style={{ fontSize: 12.5, color: 'var(--text-muted)', fontWeight: 500 }}>Predicted Delay: </span>
                <span className={`badge ${project.predictedDelay > 0 ? 'badge-danger' : 'badge-success'}`}>
                  {project.predictedDelay > 0 ? `+${project.predictedDelay} days` : 'No Delay'}
                </span>
              </div>

              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 6 }}>
                  Analyzed Schedule &amp; Risk Factors
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {(project.aiInsights?.factors || []).map((f, idx) => (
                    <span
                      key={idx}
                      style={{
                        background: project.riskScore >= 55 ? 'var(--soft-red)' : 'var(--pale-yellow)',
                        color: project.riskScore >= 55 ? 'var(--red-accent)' : '#92710a',
                        borderRadius: 20,
                        padding: '4px 10px',
                        fontSize: 11.5,
                        fontWeight: 600,
                      }}
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ background: 'var(--pale-yellow)', borderRadius: 'var(--radius-sm)', padding: '12px 14px' }}>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: '#92710a', marginBottom: 4 }}>
                  AI Recommended Action
                </div>
                <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  {project.aiInsights?.recommendation || 'Monitor execution milestones closely.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Milestones & Resource Utilization */}
      <div className="two-col-grid" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="card-header">
            <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Calendar size={16} />
              Planned Activities &amp; Milestones
            </div>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Milestone</th>
                  <th>Planned Date</th>
                  <th>Actual</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {project.milestones.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                      No milestones added yet.
                    </td>
                  </tr>
                ) : (
                  project.milestones.map((m, i) => (
                    <tr key={m.id || i}>
                      <td style={{ fontWeight: 500 }}>{m.name}</td>
                      <td>{formatDate(m.planned)}</td>
                      <td>{m.actual ? formatDate(m.actual) : '—'}</td>
                      <td>
                        {isManager && m.id ? (
                          <select
                            className="form-input form-select"
                            style={{ padding: '4px 8px', fontSize: 11.5 }}
                            value={m.status}
                            onChange={(e) =>
                              handleToggleMilestoneStatus(
                                m.id,
                                e.target.value as 'completed' | 'in-progress' | 'pending' | 'delayed'
                              )
                            }
                          >
                            <option value="pending">Pending</option>
                            <option value="in-progress">In Progress</option>
                            <option value="completed">Completed</option>
                            <option value="delayed">Delayed</option>
                          </select>
                        ) : (
                          <span className={`badge ${getMilestoneBadgeClass(m.status)}`}>
                            {m.status.charAt(0).toUpperCase() + m.status.slice(1).replace('-', ' ')}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {isManager && (
            <form
              onSubmit={handleAddMilestone}
              style={{
                padding: '12px 16px',
                borderTop: '1px solid var(--border-grey)',
                display: 'flex',
                gap: 8,
                flexWrap: 'wrap',
              }}
            >
              <input
                type="text"
                className="form-input"
                style={{ flex: 1, minWidth: 160, padding: '6px 10px', fontSize: 12 }}
                placeholder="Add new planned milestone..."
                value={newMilestoneName}
                onChange={(e) => setNewMilestoneName(e.target.value)}
                required
              />
              <input
                type="date"
                className="form-input"
                style={{ width: 140, padding: '6px 10px', fontSize: 12 }}
                value={newMilestoneDate}
                onChange={(e) => setNewMilestoneDate(e.target.value)}
              />
              <button type="submit" className="btn btn-sm btn-primary" disabled={addingMilestone}>
                <Plus size={13} /> Add
              </button>
            </form>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <TrendingUp size={16} />
              Resource Utilization
            </div>
          </div>
          <div className="card-body">
            {project.resources.map((r, i) => {
              const pct = Math.round((r.utilized / r.allocated) * 100);
              return (
                <div key={i} style={{ marginBottom: i < project.resources.length - 1 ? 18 : 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-dark)' }}>{r.name}</span>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {r.utilized.toLocaleString('en-IN')} / {r.allocated.toLocaleString('en-IN')} {r.unit}
                    </span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className={`progress-fill ${pct > 90 ? 'red' : pct > 70 ? 'yellow' : 'green'}`}
                      style={{ width: `${Math.min(pct, 100)}%` }}
                    />
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 3 }}>{pct}% utilized</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Monitoring Officer Progress Update History */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">Site Progress Updates Ledger</div>
          <span className="badge badge-grey">
            {(project.progressUpdates || []).length} submitted updates
          </span>
        </div>
        <div className="card-body">
          {(project.progressUpdates || []).length === 0 ? (
            <p className="text-muted text-sm">No monitoring officer progress reports logged yet.</p>
          ) : (
            (project.progressUpdates || []).map((u) => (
              <div
                key={u.id}
                style={{
                  padding: '14px 16px',
                  borderRadius: 10,
                  border: '1px solid var(--border-grey)',
                  background: 'var(--light-grey)',
                  marginBottom: 12,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                  <div>
                    <strong style={{ fontSize: 13.5, color: 'var(--text-dark)' }}>
                      Actual Progress: {u.actualProgress}%
                    </strong>{' '}
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      (Planned at submission: {u.plannedProgress}%)
                    </span>
                  </div>
                  <span className="badge badge-info" style={{ fontSize: 11 }}>
                    {formatDate(u.updateDate)} &bull; By {u.userName}
                  </span>
                </div>

                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  <div><strong>Completed Work:</strong> {u.completedWork}</div>
                  <div style={{ marginTop: 4 }}><strong>Pending Work:</strong> {u.pendingWork}</div>
                  {u.remarks && <div style={{ marginTop: 4 }}><strong>Remarks:</strong> {u.remarks}</div>}
                  {u.issues && (
                    <div style={{ marginTop: 4, color: 'var(--red-accent)' }}>
                      <strong>Issues / Obstacles:</strong> {u.issues}
                    </div>
                  )}
                </div>

                {u.attachments && u.attachments.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                    {u.attachments.map((att, idx) => (
                      <a
                        key={idx}
                        href={att.url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-sm btn-outline"
                        style={{ fontSize: 11.5 }}
                      >
                        <FileText size={12} /> {att.name}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Monitoring Officer Progress Update Modal */}
      {showProgressModal && isMonitoring && (
        <ProgressUpdateForm
          projects={[project]}
          initialProjectId={project.id}
          isModal
          onCancel={() => setShowProgressModal(false)}
          onSuccess={(updated) => {
            onProjectUpdated(updated);
            setShowProgressModal(false);
          }}
        />
      )}
    </div>
  );
};

export default ProjectDetails;

import React, { useEffect, useState } from 'react';
import {
  MapPin,
  Plus,
  Search,
  X,
  Loader2,
  Edit3,
  ClipboardCheck,
  UserCheck,
  Trash2,
} from 'lucide-react';
import {
  MonitoringOfficerSummary,
  Project,
  ProjectStatus,
  RiskLevel,
} from '../types';
import RiskBadge from '../components/RiskBadge';
import PlannedVsActualCard from '../components/PlannedVsActualCard';
import ProgressUpdateForm from '../components/ProgressUpdateModal';
import projectService from '../services/projectService';
import { useAuth } from '../context/AuthContext';
import { normalizeRole } from '../utils/roles';

interface ProjectsProps {
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  onViewProject: (id: string) => void;
  onRefreshProjects: () => Promise<void>;
}

const PREDEFINED_CATEGORIES: string[] = [
  'Highway',
  'Bridge',
  'Railway',
  'Public Building',
  'Smart Road',
  'Flyover',
];

const STATUS_OPTIONS: ProjectStatus[] = ['On Track', 'At Risk', 'Delayed', 'Completed', 'On Hold'];

const statusBadgeClass = (status: string) => {
  if (status === 'On Track' || status === 'Completed') return 'badge badge-success';
  if (status === 'At Risk') return 'badge badge-warning';
  if (status === 'Delayed') return 'badge badge-danger';
  return 'badge badge-grey';
};

const categoryBadgeClass = (category: string) => {
  const map: Record<string, string> = {
    Highway: 'badge badge-info',
    Bridge: 'badge badge-grey',
    Railway: 'badge badge-warning',
    'Public Building': 'badge badge-success',
    'Smart Road': 'badge badge-info',
    Flyover: 'badge badge-grey',
  };
  return map[category] ?? 'badge badge-grey';
};

const riskRingClass = (riskLevel: RiskLevel) => {
  if (riskLevel === 'Low') return 'risk-ring risk-low';
  if (riskLevel === 'Medium') return 'risk-ring risk-medium';
  return 'risk-ring risk-high';
};

interface ProjectFormState {
  name: string;
  projectId: string;
  location: string;
  category: string;
  customCategory?: string;
  budget: string;
  expenditure: string;
  plannedStart: string;
  plannedEnd: string;
  deadline: string;
  plannedProgress: string;
  contractorName: string;
  projectManager: string;
  monitoringOfficerId: string;
  description: string;
  initialMilestonesText: string;
}

const defaultForm: ProjectFormState = {
  name: '',
  projectId: '',
  location: '',
  category: 'Highway',
  customCategory: '',
  budget: '',
  expenditure: '0',
  plannedStart: new Date().toISOString().split('T')[0],
  plannedEnd: '',
  deadline: '',
  plannedProgress: '0',
  contractorName: '',
  projectManager: '',
  monitoringOfficerId: '',
  description: '',
  initialMilestonesText: '',
};

const Projects: React.FC<ProjectsProps> = ({
  projects,
  setProjects,
  onViewProject,
  onRefreshProjects,
}) => {
  const { user } = useAuth();
  const role = normalizeRole(user?.role);
  const isManager = role === 'project_manager';
  const isMonitoring = role === 'monitoring_officer';

  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [progressModalProjectId, setProgressModalProjectId] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All Status');
  const [categoryFilter, setCategoryFilter] = useState<string>('All Types');
  const [form, setForm] = useState<ProjectFormState>(defaultForm);
  const [categories, setCategories] = useState<string[]>(PREDEFINED_CATEGORIES);
  const [officers, setOfficers] = useState<MonitoringOfficerSummary[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (isManager || role === 'admin') {
      projectService
        .fetchMonitoringOfficers()
        .then((res) => {
          if (res?.officers) setOfficers(res.officers);
        })
        .catch(() => {});
    }
  }, [isManager, role]);

  const filtered = projects.filter((p) => {
    const matchSearch =
      search === '' ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.location.toLowerCase().includes(search.toLowerCase()) ||
      p.projectId.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'All Status' || p.status === statusFilter;
    const matchCategory = categoryFilter === 'All Types' || p.category === categoryFilter;
    return matchSearch && matchStatus && matchCategory;
  });

  const openCreateModal = () => {
    setEditingProject(null);
    setSubmitError(null);
    setForm({
      ...defaultForm,
      projectManager: user?.name || '',
    });
    setShowModal(true);
  };

  const openEditModal = (project: Project) => {
    setEditingProject(project);
    setSubmitError(null);
    const isPredefined = categories.includes(project.category);
    setForm({
      name: project.name,
      projectId: project.projectId,
      location: project.location,
      category: isPredefined ? project.category : '__custom__',
      customCategory: isPredefined ? '' : project.category,
      budget: String(project.budget),
      expenditure: String(project.expenditure || 0),
      plannedStart: project.plannedStart || '',
      plannedEnd: project.plannedEnd || '',
      deadline: project.deadline || project.plannedEnd || '',
      plannedProgress: String(project.plannedProgress ?? 0),
      contractorName: project.contractorName || '',
      projectManager: project.projectManager || '',
      monitoringOfficerId: project.monitoringOfficerId || '',
      description: project.description || '',
      initialMilestonesText: '',
    });
    setShowModal(true);
  };

  const handleFormChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isManager) return;

    setSubmitting(true);
    setSubmitError(null);

    const finalCategory =
      form.category === '__custom__' && form.customCategory?.trim()
        ? form.customCategory.trim()
        : form.category;

    if (!form.name.trim()) {
      setSubmitError('Project name is required.');
      setSubmitting(false);
      return;
    }

    if (form.category === '__custom__' && (!form.customCategory || !form.customCategory.trim())) {
      setSubmitError('Custom category cannot be empty.');
      setSubmitting(false);
      return;
    }

    const plannedNum = Number(form.plannedProgress || 0);
    if (Number.isNaN(plannedNum) || plannedNum < 0 || plannedNum > 100) {
      setSubmitError('Planned progress must be between 0 and 100.');
      setSubmitting(false);
      return;
    }

    if (form.category === '__custom__') {
      const exists = categories.some((c) => c.toLowerCase() === finalCategory.toLowerCase());
      if (!exists) setCategories((prev) => [...prev, finalCategory]);
    }

    try {
      if (editingProject) {
        const response = await projectService.updateProject(editingProject.id, {
          name: form.name.trim(),
          location: form.location.trim(),
          category: finalCategory,
          budget: parseFloat(form.budget) || 0,
          expenditure: parseFloat(form.expenditure) || 0,
          plannedStart: form.plannedStart,
          plannedEnd: form.plannedEnd,
          deadline: form.deadline || form.plannedEnd,
          plannedProgress: plannedNum,
          contractorName: form.contractorName.trim(),
          projectManager: form.projectManager.trim(),
          monitoringOfficerId: form.monitoringOfficerId || null,
          description: form.description.trim(),
        });
        if (response?.project) {
          setProjects((prev) =>
            prev.map((p) => (p.id === response.project.id ? response.project : p))
          );
        }
      } else {
        const parsedMilestones = form.initialMilestonesText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
          .map((line) => {
            const [titlePart, datePart] = line.split('|').map((s) => s.trim());
            return {
              name: titlePart,
              planned: datePart || form.deadline || form.plannedEnd,
              actual: null,
              status: 'pending' as const,
            };
          });

        const response = await projectService.createProject({
          name: form.name.trim(),
          projectId: form.projectId.trim() || undefined,
          location: form.location.trim() || 'Madhya Pradesh',
          category: finalCategory,
          budget: parseFloat(form.budget) || 0,
          expenditure: parseFloat(form.expenditure) || 0,
          plannedStart: form.plannedStart,
          plannedEnd: form.plannedEnd || form.deadline,
          deadline: form.deadline || form.plannedEnd,
          plannedProgress: plannedNum,
          contractorName: form.contractorName.trim() || 'Registered State Contractor',
          projectManager: form.projectManager.trim() || user?.name || 'Project Manager',
          monitoringOfficerId: form.monitoringOfficerId || null,
          description: form.description.trim(),
          milestones: parsedMilestones,
        });

        if (response?.project) {
          setProjects((prev) => [response.project, ...prev]);
        }
      }

      await onRefreshProjects();
      setForm(defaultForm);
      setEditingProject(null);
      setShowModal(false);
    } catch (err: any) {
      setSubmitError(err?.message || 'Failed to save project.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (project: Project) => {
    if (!isManager) return;
    if (!window.confirm(`Remove "${project.name}" from monitoring ledger?`)) return;
    try {
      await projectService.deleteProject(project.id);
      setProjects((prev) => prev.filter((p) => p.id !== project.id));
    } catch (err: any) {
      alert(err?.message || 'Unable to delete project.');
    }
  };

  const expenditurePct = (project: Project) =>
    project.budget > 0 ? Math.round((project.expenditure / project.budget) * 100) : 0;

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <h2>{isMonitoring ? 'Assigned Infrastructure Projects' : 'Infrastructure Projects'}</h2>
        <p>
          {role === 'admin'
            ? 'Read-only monitoring of all state infrastructure projects, planned vs actual progress, and assigned officers.'
            : isManager
            ? 'Create projects, manage planned schedules & milestones, and assign Monitoring Officers.'
            : 'Projects assigned to you for on-site progress tracking and reporting.'}
        </p>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-8 mb-20" style={{ flexWrap: 'wrap' }}>
        {isManager && (
          <button className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={15} /> Add Project
          </button>
        )}

        <div className="topbar-search" style={{ flex: '1 1 200px', maxWidth: 320 }}>
          <Search size={14} className="search-icon" />
          <input
            type="text"
            placeholder="Search by name, code, or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input"
          />
        </div>

        <select
          className="form-input form-select"
          style={{ width: 160 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option>All Status</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          className="form-input form-select"
          style={{ width: 160 }}
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option>All Types</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <span className="text-muted text-sm" style={{ marginLeft: 'auto' }}>
          {filtered.length} project{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Project Cards Grid */}
      {filtered.length === 0 ? (
        <div className="card card-body" style={{ textAlign: 'center', padding: 48 }}>
          <p className="text-muted">
            {isMonitoring && projects.length === 0
              ? 'No projects are assigned to your Monitoring Officer account yet.'
              : 'No projects match your filters.'}
          </p>
        </div>
      ) : (
        <div className="two-col-grid">
          {filtered.map((project) => {
            const pct = expenditurePct(project);
            return (
              <div className="card" key={project.id} style={{ display: 'flex', flexDirection: 'column' }}>
                <div className="card-body" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div className="flex items-center gap-8 mb-8" style={{ flexWrap: 'wrap' }}>
                    <span className="font-bold" style={{ fontSize: 14, flex: 1 }}>
                      {project.name}
                    </span>
                    <span className="badge badge-grey">{project.projectId}</span>
                    <span className={categoryBadgeClass(project.category)}>{project.category}</span>
                  </div>

                  <div className="flex items-center gap-4 mb-12 text-muted text-sm">
                    <MapPin size={12} />
                    <span>{project.location}</span>
                  </div>

                  {/* Assigned Leadership */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 8,
                      flexWrap: 'wrap',
                      fontSize: 12,
                      padding: '8px 10px',
                      borderRadius: 8,
                      background: 'var(--light-grey)',
                      marginBottom: 12,
                    }}
                  >
                    <span>
                      <strong>Manager:</strong> {project.projectManager}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <UserCheck size={12} color="var(--primary-green)" />
                      <strong>Monitor:</strong> {project.monitoringOfficerName || 'Unassigned'}
                    </span>
                  </div>

                  {/* Budget */}
                  <div className="mb-12">
                    <div className="flex justify-between mb-4">
                      <span className="text-muted text-sm">Total Budget</span>
                      <span className="font-semibold text-sm">₹{project.budget} Cr</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted text-sm">
                        Spent: ₹{project.expenditure} Cr ({pct}%)
                      </span>
                      <span className="text-muted text-sm">
                        Est. Final: ₹{project.predictedFinalCost} Cr
                      </span>
                    </div>
                  </div>

                  {/* Planned vs Actual Progress */}
                  <div className="mb-16">
                    <PlannedVsActualCard
                      plannedProgress={project.plannedProgress ?? 0}
                      actualProgress={project.actualProgress ?? project.progress ?? 0}
                    />
                  </div>

                  {/* Completion Dates & Risk */}
                  <div className="flex items-center justify-between gap-12 mb-16" style={{ flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', gap: 16 }}>
                      <div>
                        <span className="text-muted text-sm" style={{ fontSize: 11 }}>
                          Deadline
                        </span>
                        <div className="text-sm font-semibold">{project.deadline || project.plannedEnd}</div>
                      </div>
                      <div>
                        <span className="text-muted text-sm" style={{ fontSize: 11 }}>
                          AI Delay Forecast
                        </span>
                        <div
                          className="text-sm font-semibold"
                          style={{
                            color: project.predictedDelay > 0 ? 'var(--red-accent)' : 'var(--primary-green)',
                          }}
                        >
                          {project.predictedDelay > 0 ? `+${project.predictedDelay} days` : 'On Time'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-8">
                      <div className={riskRingClass(project.riskLevel)}>{project.riskScore}</div>
                      <RiskBadge level={project.riskLevel} />
                    </div>
                  </div>

                  {/* Footer Actions (Role-Based) */}
                  <div className="flex items-center justify-between gap-8" style={{ marginTop: 'auto', flexWrap: 'wrap' }}>
                    <div className="flex items-center gap-6" style={{ flexWrap: 'wrap' }}>
                      <button className="btn btn-sm btn-outline" onClick={() => onViewProject(project.id)}>
                        View Details
                      </button>
                      {isManager && (
                        <>
                          <button className="btn btn-sm btn-secondary" onClick={() => openEditModal(project)}>
                            <Edit3 size={12} /> Edit
                          </button>
                          <button
                            className="btn btn-sm"
                            style={{ background: 'var(--soft-red)', color: 'var(--red-accent)' }}
                            onClick={() => handleDelete(project)}
                            title="Delete Project"
                          >
                            <Trash2 size={12} />
                          </button>
                        </>
                      )}
                      {isMonitoring && (
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() => setProgressModalProjectId(project.id)}
                        >
                          <ClipboardCheck size={12} /> Update Progress
                        </button>
                      )}
                    </div>
                    <span className={statusBadgeClass(project.status)}>{project.status}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Project Manager Create / Edit Modal */}
      {showModal && isManager && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: 740 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingProject ? 'Edit Project & Planned Schedule' : 'Add New Infrastructure Project'}</h3>
              <button className="icon-btn" onClick={() => setShowModal(false)} style={{ border: 'none' }}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {submitError && (
                  <div
                    style={{
                      padding: '10px 12px',
                      borderRadius: 8,
                      background: 'var(--soft-red)',
                      color: 'var(--red-accent)',
                      fontSize: 12.5,
                      fontWeight: 600,
                      marginBottom: 12,
                    }}
                  >
                    {submitError}
                  </div>
                )}

                <div className="two-col-grid" style={{ gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">
                      Project Name <span style={{ color: 'var(--red-accent)' }}>*</span>
                    </label>
                    <input
                      className="form-input"
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleFormChange}
                      placeholder="e.g. NH-52 Expansion"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Project Code</label>
                    <input
                      className="form-input"
                      type="text"
                      name="projectId"
                      value={form.projectId}
                      onChange={handleFormChange}
                      placeholder="Auto-generated if blank"
                      disabled={Boolean(editingProject)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Location *</label>
                    <input
                      className="form-input"
                      type="text"
                      name="location"
                      value={form.location}
                      onChange={handleFormChange}
                      placeholder="e.g. Indore, Madhya Pradesh"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select
                      className="form-input form-select"
                      name="category"
                      value={form.category}
                      onChange={handleFormChange}
                    >
                      {categories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                      <option value="__custom__">+ Add Custom Category</option>
                    </select>
                    {form.category === '__custom__' && (
                      <input
                        className="form-input mt-2"
                        type="text"
                        name="customCategory"
                        placeholder="Enter custom project category..."
                        value={form.customCategory || ''}
                        onChange={handleFormChange}
                        required
                      />
                    )}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Approved Budget (Crore INR) *</label>
                    <input
                      className="form-input"
                      type="number"
                      name="budget"
                      value={form.budget}
                      onChange={handleFormChange}
                      placeholder="e.g. 500"
                      min={0}
                      step="0.1"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Planned Progress (%)</label>
                    <input
                      className="form-input"
                      type="number"
                      name="plannedProgress"
                      value={form.plannedProgress}
                      onChange={handleFormChange}
                      min={0}
                      max={100}
                      step="0.5"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Start Date *</label>
                    <input
                      className="form-input"
                      type="date"
                      name="plannedStart"
                      value={form.plannedStart}
                      onChange={handleFormChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Expected Completion Date *</label>
                    <input
                      className="form-input"
                      type="date"
                      name="plannedEnd"
                      value={form.plannedEnd}
                      onChange={handleFormChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Hard Deadline</label>
                    <input
                      className="form-input"
                      type="date"
                      name="deadline"
                      value={form.deadline}
                      onChange={handleFormChange}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Assign Project Monitoring Officer</label>
                    <select
                      className="form-input form-select"
                      name="monitoringOfficerId"
                      value={form.monitoringOfficerId}
                      onChange={handleFormChange}
                    >
                      <option value="">-- Select Monitoring Officer --</option>
                      {officers.map((off) => (
                        <option key={off.id} value={off.id}>
                          {off.name} ({off.email})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Contractor Name</label>
                    <input
                      className="form-input"
                      type="text"
                      name="contractorName"
                      value={form.contractorName}
                      onChange={handleFormChange}
                      placeholder="e.g. Bharat Road Works Pvt. Ltd."
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Project Manager Name</label>
                    <input
                      className="form-input"
                      type="text"
                      name="projectManager"
                      value={form.projectManager}
                      onChange={handleFormChange}
                      placeholder="e.g. Rahul Saxena"
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginTop: 10 }}>
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-input"
                    name="description"
                    value={form.description}
                    onChange={handleFormChange}
                    placeholder="Scope, corridor details, and key infrastructure deliverables..."
                    rows={2}
                  />
                </div>

                {!editingProject && (
                  <div className="form-group" style={{ marginTop: 10 }}>
                    <label className="form-label">
                      Planned Milestones (Optional — one per line: Milestone Name | YYYY-MM-DD)
                    </label>
                    <textarea
                      className="form-input"
                      name="initialMilestonesText"
                      value={form.initialMilestonesText}
                      onChange={handleFormChange}
                      placeholder={'Land Clearance | 2026-06-30\nFoundation & Piers | 2026-10-15'}
                      rows={3}
                    />
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                  {submitting
                    ? 'Saving...'
                    : editingProject
                    ? 'Save Project Updates'
                    : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Monitoring Officer Quick Progress Modal */}
      {progressModalProjectId && isMonitoring && (
        <ProgressUpdateForm
          projects={projects}
          initialProjectId={progressModalProjectId}
          isModal
          onCancel={() => setProgressModalProjectId(null)}
          onSuccess={(updated) => {
            setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
            setProgressModalProjectId(null);
          }}
        />
      )}
    </div>
  );
};

export default Projects;

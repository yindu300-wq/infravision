import { getSupabaseClient, isSupabaseConfigured } from '../config/supabase.js';
import { readProjectStore, writeProjectStore } from '../models/projectStore.js';
import { analyzeProjectPrediction } from './aiPredictionService.js';
import { CANONICAL_ROLES, normalizeRole } from '../utils/roles.js';

export const projectService = {
  isUserAssigned(project, userId) {
    if (!project || !userId) return false;
    return project.monitoring_officer_id === userId;
  },

  async filterByUserAccess(projects, user) {
    if (!user) return [];
    const role = normalizeRole(user.role);
    if (role === CANONICAL_ROLES.ADMIN || role === CANONICAL_ROLES.PROJECT_MANAGER) {
      return projects;
    }
    const store = await readProjectStore();
    const assignedIds = new Set(
      (store.assignments || [])
        .filter((a) => a.monitoring_officer_id === user.id && a.status === 'active')
        .map((a) => a.project_id)
    );
    return projects.filter(
      (p) => p.monitoring_officer_id === user.id || assignedIds.has(p.id)
    );
  },

  async getAllProjects(filters = {}, user = null) {
    const {
      search = '',
      district = '',
      category = '',
      status = '',
      risk = '',
      page = 1,
      limit = 50,
      sortBy = 'created_at',
      sortOrder = 'desc',
    } = filters;

    const store = await readProjectStore();
    let result = await this.filterByUserAccess([...store.projects], user);

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.project_code?.toLowerCase().includes(q) ||
          p.location_name?.toLowerCase().includes(q)
      );
    }

    if (district && district !== 'All' && district !== 'All Districts') {
      result = result.filter(
        (p) => p.district_name?.toLowerCase() === district.toLowerCase()
      );
    }

    if (category && category !== 'All' && category !== 'All Types') {
      result = result.filter(
        (p) => p.category?.toLowerCase() === category.toLowerCase()
      );
    }

    if (status && status !== 'All' && status !== 'All Status') {
      result = result.filter((p) => p.status === status);
    }

    if (risk && risk !== 'All' && risk !== 'All Risks') {
      result = result.filter((p) => p.risk_level === risk);
    }

    result.sort((a, b) => {
      const valA = a[sortBy] ?? a.created_at ?? '';
      const valB = b[sortBy] ?? b.created_at ?? '';
      if (sortOrder === 'asc') return valA > valB ? 1 : -1;
      return valA < valB ? 1 : -1;
    });

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 50;
    const startIndex = (pageNum - 1) * limitNum;
    const paginated = result.slice(startIndex, startIndex + limitNum);

    return {
      projects: paginated.map((p) => this.hydrateAndFormat(p, store)),
      pagination: {
        total: result.length,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(result.length / limitNum) || 1,
      },
    };
  },

  async getProjectById(id) {
    const store = await readProjectStore();
    const p = store.projects.find((x) => x.id === id || x.project_code === id);
    if (!p) return null;
    return this.hydrateAndFormat(p, store);
  },

  async createProject(projectInput, managerUser) {
    const store = await readProjectStore();
    const year = new Date().getFullYear();
    const randomCode = `PRJ-${year}-${Math.floor(100 + Math.random() * 900)}`;

    const projectId =
      projectInput.id || `p_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const budget = parseFloat(projectInput.approved_budget ?? projectInput.budget ?? 0) || 0;
    const startDate =
      projectInput.start_date ||
      projectInput.plannedStart ||
      new Date().toISOString().split('T')[0];
    const expectedEnd =
      projectInput.expected_completion_date ||
      projectInput.plannedEnd ||
      projectInput.deadline ||
      new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const deadline = projectInput.deadline || expectedEnd;
    const plannedProgress = Math.max(
      0,
      Math.min(100, parseFloat(projectInput.plannedProgress ?? projectInput.planned_progress ?? 0) || 0)
    );
    const actualProgress = Math.max(
      0,
      Math.min(100, parseFloat(projectInput.actualProgress ?? projectInput.actual_progress ?? projectInput.progress ?? 0) || 0)
    );

    const newProjectRecord = {
      id: projectId,
      project_code: projectInput.project_code || projectInput.projectId || randomCode,
      name: projectInput.name.trim(),
      description: projectInput.description || '',
      category: projectInput.category || 'Highway',
      sector: projectInput.sector || 'Transportation',
      department: projectInput.department || managerUser?.organization || 'Public Works Department (PWD MP)',
      district_id: projectInput.district_id || null,
      district_name: projectInput.district || projectInput.district_name || 'Bhopal',
      location_name: projectInput.location || projectInput.location_name || 'Madhya Pradesh',
      latitude: parseFloat(projectInput.latitude || projectInput.coordinates?.lat || 23.2599),
      longitude: parseFloat(projectInput.longitude || projectInput.coordinates?.lng || 77.4126),
      estimated_cost: budget,
      approved_budget: budget,
      spent_amount: parseFloat(projectInput.spent_amount ?? projectInput.expenditure ?? 0) || 0,
      progress: actualProgress,
      actual_progress: actualProgress,
      planned_progress: plannedProgress,
      status: projectInput.status || 'On Track',
      priority: projectInput.priority || 'Medium',
      start_date: startDate,
      expected_completion_date: expectedEnd,
      deadline,
      actual_completion_date: null,
      contractor_id: projectInput.contractor_id || null,
      contractor_name: projectInput.contractor_name || projectInput.contractorName || 'Registered State Contractor',
      project_director: projectInput.project_director || managerUser?.name || 'Rahul Saxena',
      project_manager_id: managerUser?.id || 'usr_default_admin_01',
      project_manager: projectInput.project_manager || projectInput.projectManager || managerUser?.name || 'Project Manager',
      monitoring_officer_id: projectInput.monitoringOfficerId || projectInput.monitoring_officer_id || null,
      monitoring_officer_name: projectInput.monitoringOfficerName || projectInput.monitoring_officer_name || 'Unassigned',
      risk_level: 'Low',
      risk_score: 20,
      predicted_delay_days: 0,
      predicted_final_cost: budget,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Run deterministic prediction baseline on new project
    const analysis = analyzeProjectPrediction(newProjectRecord, [], []);
    newProjectRecord.status = analysis.status;
    newProjectRecord.risk_level = analysis.riskLevel;
    newProjectRecord.risk_score = analysis.riskScore;
    newProjectRecord.predicted_delay_days = analysis.predictedDelayDays;
    newProjectRecord.predicted_final_cost = analysis.predictedFinalCost;

    // Optional initial milestones
    const incomingMilestones = Array.isArray(projectInput.milestones) ? projectInput.milestones : [];
    const createdMilestones = incomingMilestones
      .filter((m) => m && (m.name || m.title))
      .map((m, idx) => ({
        id: `m_${Date.now()}_${idx}`,
        project_id: projectId,
        title: (m.title || m.name).trim(),
        description: m.description || '',
        sequence_number: idx + 1,
        due_date: m.planned || m.due_date || deadline,
        completed_date: m.actual || null,
        status: m.status || 'pending',
        progress: m.status === 'completed' ? 100 : Number(m.progress || 0),
      }));

    if (newProjectRecord.monitoring_officer_id) {
      store.assignments = [
        ...(store.assignments || []).filter((a) => a.project_id !== projectId),
        {
          id: `asg_${projectId}`,
          project_id: projectId,
          monitoring_officer_id: newProjectRecord.monitoring_officer_id,
          assigned_by: managerUser?.id || null,
          assigned_at: new Date().toISOString(),
          status: 'active',
        },
      ];
    }

    store.projects = [newProjectRecord, ...store.projects];
    store.milestones = [...store.milestones, ...createdMilestones];
    await writeProjectStore(store);

    // Best-effort Supabase mirror
    if (isSupabaseConfigured()) {
      try {
        const supabase = getSupabaseClient();
        await supabase.from('projects').insert([{
          id: newProjectRecord.id,
          project_code: newProjectRecord.project_code,
          name: newProjectRecord.name,
          description: newProjectRecord.description,
          category: newProjectRecord.category,
          sector: newProjectRecord.sector,
          department: newProjectRecord.department,
          location_name: newProjectRecord.location_name,
          approved_budget: newProjectRecord.approved_budget,
          estimated_cost: newProjectRecord.estimated_cost,
          spent_amount: newProjectRecord.spent_amount,
          progress: newProjectRecord.progress,
          status: newProjectRecord.status,
          start_date: newProjectRecord.start_date,
          expected_completion_date: newProjectRecord.expected_completion_date,
          project_manager: newProjectRecord.project_manager,
        }]);
      } catch {
        // Local store already persisted
      }
    }

    return this.hydrateAndFormat(newProjectRecord, store);
  },

  async updateProject(id, updateData) {
    const store = await readProjectStore();
    const index = store.projects.findIndex((p) => p.id === id || p.project_code === id);
    if (index === -1) return null;

    const current = store.projects[index];
    const budget =
      updateData.budget !== undefined
        ? parseFloat(updateData.budget)
        : updateData.approved_budget !== undefined
        ? parseFloat(updateData.approved_budget)
        : current.approved_budget;

    const plannedProgress =
      updateData.plannedProgress !== undefined
        ? Math.max(0, Math.min(100, parseFloat(updateData.plannedProgress)))
        : updateData.planned_progress !== undefined
        ? Math.max(0, Math.min(100, parseFloat(updateData.planned_progress)))
        : current.planned_progress;

    const next = {
      ...current,
      ...(updateData.name !== undefined && { name: updateData.name.trim() }),
      ...(updateData.description !== undefined && { description: updateData.description }),
      ...(updateData.location !== undefined && { location_name: updateData.location }),
      ...(updateData.location_name !== undefined && { location_name: updateData.location_name }),
      ...(updateData.category !== undefined && { category: updateData.category }),
      ...(updateData.contractorName !== undefined && { contractor_name: updateData.contractorName }),
      ...(updateData.projectManager !== undefined && { project_manager: updateData.projectManager }),
      ...(updateData.plannedStart !== undefined && { start_date: updateData.plannedStart }),
      ...(updateData.start_date !== undefined && { start_date: updateData.start_date }),
      ...(updateData.plannedEnd !== undefined && { expected_completion_date: updateData.plannedEnd }),
      ...(updateData.expected_completion_date !== undefined && { expected_completion_date: updateData.expected_completion_date }),
      ...(updateData.deadline !== undefined && { deadline: updateData.deadline }),
      ...(updateData.expenditure !== undefined && { spent_amount: parseFloat(updateData.expenditure) || 0 }),
      ...(updateData.monitoringOfficerId !== undefined && { monitoring_officer_id: updateData.monitoringOfficerId || null }),
      ...(updateData.monitoringOfficerName !== undefined && { monitoring_officer_name: updateData.monitoringOfficerName || 'Unassigned' }),
      ...(updateData.status !== undefined && { status: updateData.status }),
      approved_budget: Number.isNaN(budget) ? current.approved_budget : budget,
      estimated_cost: Number.isNaN(budget) ? current.estimated_cost : budget,
      planned_progress: Number.isNaN(plannedProgress) ? current.planned_progress : plannedProgress,
      updated_at: new Date().toISOString(),
    };

    const projectUpdates = (store.progressUpdates || []).filter((u) => u.project_id === current.id);
    const projectRisks = (store.risks || []).filter((r) => r.project_id === current.id);
    const analysis = analyzeProjectPrediction(next, projectUpdates, projectRisks);
    next.status = updateData.status === 'On Hold' ? 'On Hold' : analysis.status;
    next.risk_level = analysis.riskLevel;
    next.risk_score = analysis.riskScore;
    next.predicted_delay_days = analysis.predictedDelayDays;
    next.predicted_final_cost = analysis.predictedFinalCost;

    store.projects[index] = next;

    if (updateData.monitoringOfficerId !== undefined) {
      store.assignments = [
        ...(store.assignments || []).filter((a) => a.project_id !== current.id),
        ...(updateData.monitoringOfficerId
          ? [
              {
                id: `asg_${current.id}`,
                project_id: current.id,
                monitoring_officer_id: updateData.monitoringOfficerId,
                assigned_at: new Date().toISOString(),
                status: 'active',
              },
            ]
          : []),
      ];
    }

    await writeProjectStore(store);
    return this.hydrateAndFormat(next, store);
  },

  async updateMaterials(projectId, materials) {
    const store = await readProjectStore();
    const project = store.projects.find(p => p.id === projectId || p.project_code === projectId);
    if (!project) return null;
    project.materials = materials;
    project.materials_updated_at = new Date().toISOString();
    await writeProjectStore(store);
    return this.hydrateAndFormat(project, store);
  },

  async assignMonitoringOfficer(projectId, officer, assignedById) {
    return this.updateProject(projectId, {
      monitoringOfficerId: officer ? officer.id : null,
      monitoringOfficerName: officer ? officer.name : 'Unassigned',
      assignedBy: assignedById,
    });
  },

  async addMilestone(projectId, milestoneInput) {
    const store = await readProjectStore();
    const project = store.projects.find((p) => p.id === projectId || p.project_code === projectId);
    if (!project) return null;

    const existingForProject = store.milestones.filter((m) => m.project_id === project.id);
    const newMilestone = {
      id: `m_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
      project_id: project.id,
      title: (milestoneInput.title || milestoneInput.name || '').trim(),
      description: milestoneInput.description || '',
      sequence_number: existingForProject.length + 1,
      due_date: milestoneInput.planned || milestoneInput.due_date || project.expected_completion_date,
      completed_date: milestoneInput.actual || null,
      status: milestoneInput.status || 'pending',
      progress: milestoneInput.status === 'completed' ? 100 : Number(milestoneInput.progress || 0),
    };

    store.milestones = [...store.milestones, newMilestone];
    await writeProjectStore(store);
    return this.hydrateAndFormat(project, store);
  },

  async updateMilestone(projectId, milestoneId, updateInput) {
    const store = await readProjectStore();
    const project = store.projects.find((p) => p.id === projectId || p.project_code === projectId);
    if (!project) return null;

    const mIdx = store.milestones.findIndex(
      (m) => m.id === milestoneId && m.project_id === project.id
    );
    if (mIdx === -1) return null;

    const current = store.milestones[mIdx];
    const nextStatus = updateInput.status ?? current.status;
    store.milestones[mIdx] = {
      ...current,
      ...(updateInput.name !== undefined && { title: updateInput.name }),
      ...(updateInput.title !== undefined && { title: updateInput.title }),
      ...(updateInput.planned !== undefined && { due_date: updateInput.planned }),
      ...(updateInput.due_date !== undefined && { due_date: updateInput.due_date }),
      ...(updateInput.actual !== undefined && { completed_date: updateInput.actual }),
      status: nextStatus,
      progress:
        nextStatus === 'completed'
          ? 100
          : updateInput.progress !== undefined
          ? Number(updateInput.progress)
          : current.progress,
    };

    await writeProjectStore(store);
    return this.hydrateAndFormat(project, store);
  },

  async submitProgressUpdate(projectId, officerUser, payload) {
    const store = await readProjectStore();
    const pIdx = store.projects.findIndex((p) => p.id === projectId || p.project_code === projectId);
    if (pIdx === -1) return null;

    const project = store.projects[pIdx];
    const actualProgress = Math.max(0, Math.min(100, Number(payload.actualProgress)));
    const updateDate = payload.updateDate || new Date().toISOString().split('T')[0];

    const labels = { rainfall: 'Rainfall', labour_shortage: 'Labour shortage', material_shortage: 'Material shortage', other: 'Other delay' };
    const delayReasons = Array.isArray(payload.delayReasons)
      ? [...new Set(payload.delayReasons.filter(r => Object.hasOwn(labels, r)))] : [];
    const workStopped = payload.workStopped === true;
    const issueText = (payload.issues || payload.issuesDelays || '').trim();
    const reportedIssues = [workStopped ? 'Work stopped' : '', ...delayReasons.map(r => labels[r]), issueText].filter(Boolean).join(' · ');
    const newUpdate = {
      id: `pu_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      project_id: project.id,
      user_id: officerUser.id,
      user_name: officerUser.name,
      actual_progress: actualProgress,
      planned_progress: Number(project.planned_progress ?? project.progress ?? 0),
      completed_work: (payload.completedWork || '').trim(),
      pending_work: (payload.pendingWork || '').trim(),
      remarks: (payload.remarks || '').trim(),
      issues_delays: reportedIssues,
      delay_reasons: delayReasons,
      work_stopped: workStopped,
      attachments: Array.isArray(payload.attachments) ? payload.attachments : [],
      update_date: updateDate,
      created_at: new Date().toISOString(),
    };

    store.progressUpdates = [newUpdate, ...(store.progressUpdates || [])];

    // Update milestone statuses if provided by monitoring officer
    if (Array.isArray(payload.completedMilestoneIds) && payload.completedMilestoneIds.length > 0) {
      store.milestones = store.milestones.map((m) => {
        if (m.project_id === project.id && payload.completedMilestoneIds.includes(m.id)) {
          return {
            ...m,
            status: 'completed',
            progress: 100,
            completed_date: m.completed_date || updateDate,
          };
        }
        return m;
      });
    }

    // Update project actual progress and run deterministic AI prediction
    const updatedProject = {
      ...project,
      progress: actualProgress,
      actual_progress: actualProgress,
      actual_completion_date: actualProgress >= 100 ? updateDate : project.actual_completion_date,
      updated_at: new Date().toISOString(),
    };

    const projectUpdates = store.progressUpdates.filter((u) => u.project_id === project.id);
    const projectRisks = (store.risks || []).filter((r) => r.project_id === project.id);
    const analysis = analyzeProjectPrediction(updatedProject, projectUpdates, projectRisks);

    updatedProject.status = analysis.status;
    updatedProject.risk_level = analysis.riskLevel;
    updatedProject.risk_score = analysis.riskScore;
    updatedProject.predicted_delay_days = analysis.predictedDelayDays;
    updatedProject.predicted_final_cost = analysis.predictedFinalCost;
    store.projects[pIdx] = updatedProject;

    // Auto-create an early warning alert when issues are reported or project falls behind schedule
    if (newUpdate.issues_delays || analysis.variance <= -10) {
      const severity =
        analysis.riskLevel === 'Critical' || analysis.variance <= -15 ? 'Critical' : 'High';
      const alertRecord = {
        id: `a_${Date.now()}`,
        project_id: project.id,
        title: newUpdate.issues_delays
          ? `Site Obstacle Reported: ${project.name}`
          : `Schedule Variance Alert (${analysis.varianceLabel})`,
        message: newUpdate.issues_delays
          ? `${officerUser.name} reported: ${newUpdate.issues_delays} (Actual: ${actualProgress}% vs Planned: ${analysis.plannedProgress}%)`
          : `${project.name} is ${analysis.varianceLabel}. AI predicts ${analysis.predictedDelayDays} days delay.`,
        alert_type: severity === 'Critical' ? 'danger' : 'warning',
        severity,
        status: 'active',
        factors: analysis.factors,
        recommendation: analysis.recommendation,
        created_at: new Date().toISOString(),
      };
      store.alerts = [alertRecord, ...(store.alerts || [])];
    }

    if (newUpdate.issues_delays) {
      const riskRecord = {
        id: `r_${Date.now()}`,
        project_id: project.id,
        risk_title: `Site Issue (${updateDate}): ${newUpdate.issues_delays.slice(0, 60)}`,
        risk_description: newUpdate.issues_delays,
        risk_category: 'Site Execution & Obstacles',
        severity: analysis.riskLevel === 'Critical' ? 'Critical' : 'High',
        probability: 'High',
        risk_score: analysis.riskScore,
        status: 'Identified',
        mitigation_plan: analysis.recommendation,
        assigned_to: updatedProject.project_manager || 'Project Manager',
        created_at: new Date().toISOString(),
      };
      store.risks = [riskRecord, ...(store.risks || [])];
    }

    await writeProjectStore(store);

    return {
      progressUpdate: this.formatProgressUpdate(newUpdate),
      project: this.hydrateAndFormat(updatedProject, store),
      analysis,
    };
  },

  async getProgressUpdates(projectId) {
    const store = await readProjectStore();
    const project = store.projects.find((p) => p.id === projectId || p.project_code === projectId);
    if (!project) return null;
    return (store.progressUpdates || [])
      .filter((u) => u.project_id === project.id)
      .sort((a, b) => new Date(b.created_at || b.update_date) - new Date(a.created_at || a.update_date))
      .map(this.formatProgressUpdate);
  },

  async analyzeProject(projectId) {
    const store = await readProjectStore();
    const pIdx = store.projects.findIndex((p) => p.id === projectId || p.project_code === projectId);
    if (pIdx === -1) return null;

    const project = store.projects[pIdx];
    const projectUpdates = (store.progressUpdates || []).filter((u) => u.project_id === project.id);
    const projectRisks = (store.risks || []).filter((r) => r.project_id === project.id);
    const analysis = analyzeProjectPrediction(project, projectUpdates, projectRisks);

    store.projects[pIdx] = {
      ...project,
      planned_progress: analysis.plannedProgress,
      actual_progress: analysis.actualProgress,
      progress: analysis.actualProgress,
      status: project.status === 'On Hold' ? 'On Hold' : analysis.status,
      risk_level: analysis.riskLevel,
      risk_score: analysis.riskScore,
      predicted_delay_days: analysis.predictedDelayDays,
      predicted_final_cost: analysis.predictedFinalCost,
      updated_at: new Date().toISOString(),
    };

    await writeProjectStore(store);
    return {
      project: this.hydrateAndFormat(store.projects[pIdx], store),
      analysis,
    };
  },

  async deleteProject(id) {
    const store = await readProjectStore();
    const initialLen = store.projects.length;
    const target = store.projects.find((p) => p.id === id || p.project_code === id);
    if (!target) return false;

    store.projects = store.projects.filter((p) => p.id !== target.id);
    store.milestones = store.milestones.filter((m) => m.project_id !== target.id);
    store.assignments = (store.assignments || []).filter((a) => a.project_id !== target.id);
    store.progressUpdates = (store.progressUpdates || []).filter((u) => u.project_id !== target.id);
    await writeProjectStore(store);
    return store.projects.length < initialLen;
  },

  async getProjectStats(user = null) {
    const { projects } = await this.getAllProjects({ limit: 500 }, user);
    const totalProjects = projects.length;
    const totalBudget = projects.reduce((sum, p) => sum + (p.budget || 0), 0);
    const totalSpent = projects.reduce((sum, p) => sum + (p.expenditure || 0), 0);
    const avgProgress =
      totalProjects > 0
        ? Math.round((projects.reduce((sum, p) => sum + (p.actualProgress ?? p.progress ?? 0), 0) / totalProjects) * 10) / 10
        : 0;
    const avgPlannedProgress =
      totalProjects > 0
        ? Math.round((projects.reduce((sum, p) => sum + (p.plannedProgress || 0), 0) / totalProjects) * 10) / 10
        : 0;
    const avgRiskScore =
      totalProjects > 0
        ? Math.round(projects.reduce((sum, p) => sum + (p.riskScore || 0), 0) / totalProjects)
        : 0;

    return {
      totalProjects,
      totalBudgetCr: Math.round(totalBudget * 10) / 10,
      totalSpentCr: Math.round(totalSpent * 10) / 10,
      avgProgress,
      avgPlannedProgress,
      avgRiskScore,
      criticalCount: projects.filter((p) => p.riskLevel === 'Critical' || p.riskLevel === 'High').length,
      delayedCount: projects.filter((p) => p.status === 'Delayed').length,
      atRiskCount: projects.filter((p) => p.status === 'At Risk').length,
      onTrackCount: projects.filter((p) => p.status === 'On Track').length,
      completedCount: projects.filter((p) => p.status === 'Completed').length,
    };
  },

  formatProgressUpdate(u) {
    return {
      id: u.id,
      projectId: u.project_id,
      userId: u.user_id,
      userName: u.user_name,
      actualProgress: Number(u.actual_progress ?? 0),
      plannedProgress: Number(u.planned_progress ?? 0),
      completedWork: u.completed_work || '',
      pendingWork: u.pending_work || '',
      remarks: u.remarks || '',
      issues: u.issues_delays || '',
      delayReasons: Array.isArray(u.delay_reasons) ? u.delay_reasons : [],
      workStopped: u.work_stopped === true,
      attachments: Array.isArray(u.attachments) ? u.attachments : [],
      updateDate: u.update_date,
      createdAt: u.created_at,
    };
  },

  hydrateAndFormat(raw, store) {
    const milestones = (store.milestones || []).filter((m) => m.project_id === raw.id);
    const risks = (store.risks || []).filter((r) => r.project_id === raw.id);
    const alerts = (store.alerts || []).filter((a) => a.project_id === raw.id);
    const progressUpdates = (store.progressUpdates || [])
      .filter((u) => u.project_id === raw.id)
      .sort((a, b) => new Date(b.created_at || b.update_date) - new Date(a.created_at || a.update_date));

    return this.formatPostgresProject({
      ...raw,
      milestones,
      risks,
      alerts,
      progressUpdates,
    });
  },

  formatPostgresProject(raw) {
    if (!raw) return null;
    const districtName = raw.district?.name || raw.district_name || 'Madhya Pradesh';
    const contractorName = raw.contractor?.company_name || raw.contractor_name || 'State Contractor';
    const progressUpdates = (raw.progressUpdates || []).map((u) => this.formatProgressUpdate(u));
    const risks = raw.risks || [];
    const analysis = analyzeProjectPrediction(raw, raw.progressUpdates || [], risks);

    const timelineUpdates = progressUpdates.map((u) => ({
      date: u.updateDate,
      title: `Field Progress Report — ${u.actualProgress}% Completed`,
      description: [
        `Completed: ${u.completedWork}`,
        `Pending: ${u.pendingWork}`,
        u.remarks ? `Remarks: ${u.remarks}` : '',
        u.issues ? `Issues/Obstacles: ${u.issues}` : '',
      ]
        .filter(Boolean)
        .join(' | '),
      author: u.userName || 'Monitoring Officer',
      type: u.issues ? 'alert' : 'report',
    }));

    return {
      id: raw.id,
      projectId: raw.project_code || raw.projectId || raw.id,
      name: raw.name,
      description: raw.description || '',
      materials: Array.isArray(raw.materials) ? raw.materials : [],
      category: raw.category,
      sector: raw.sector || 'Transportation',
      department: raw.department || 'Public Works Department (PWD MP)',
      location: raw.location_name || raw.location || 'Madhya Pradesh',
      district: districtName,
      district_id: raw.district_id,
      coordinates:
        raw.latitude && raw.longitude
          ? { lat: parseFloat(raw.latitude), lng: parseFloat(raw.longitude) }
          : undefined,
      latitude: raw.latitude ? parseFloat(raw.latitude) : undefined,
      longitude: raw.longitude ? parseFloat(raw.longitude) : undefined,

      budget: parseFloat(raw.approved_budget || raw.budget || raw.estimated_cost || 0),
      expenditure: parseFloat(raw.spent_amount || raw.expenditure || 0),
      estimatedCost: parseFloat(raw.estimated_cost || 0),

      plannedStart: raw.start_date || raw.plannedStart || '',
      plannedEnd: raw.expected_completion_date || raw.plannedEnd || '',
      deadline: raw.deadline || raw.expected_completion_date || raw.plannedEnd || '',
      actualStart: raw.start_date || raw.actualStart || '',
      estimatedEnd: raw.expected_completion_date || raw.estimatedEnd || '',

      progress: analysis.actualProgress,
      actualProgress: analysis.actualProgress,
      plannedProgress: analysis.plannedProgress,
      progressVariance: analysis.variance,
      varianceLabel: analysis.varianceLabel,
      status: raw.status === 'On Hold' ? 'On Hold' : analysis.status,
      priority: raw.priority || 'Medium',

      contractorName,
      contractor_id: raw.contractor_id,
      projectDirector: raw.project_director || 'Rahul Saxena',
      projectManagerId: raw.project_manager_id || null,
      projectManager: raw.project_manager || 'Project Manager',
      monitoringOfficerId: raw.monitoring_officer_id || null,
      monitoringOfficerName: raw.monitoring_officer_name || 'Unassigned',

      riskScore: raw.risk_score !== undefined ? parseInt(raw.risk_score, 10) : analysis.riskScore,
      riskLevel: raw.risk_level || analysis.riskLevel,
      predictedDelay:
        raw.predicted_delay_days !== undefined
          ? parseInt(raw.predicted_delay_days, 10)
          : analysis.predictedDelayDays,
      predictedFinalCost:
        raw.predicted_final_cost !== undefined
          ? parseFloat(raw.predicted_final_cost)
          : analysis.predictedFinalCost,
      aiInsights: {
        factors: analysis.factors,
        recommendation: analysis.recommendation,
        budgetUsedPct: analysis.budgetUsedPct,
        analyzedAt: analysis.analyzedAt,
      },

      milestones: (raw.milestones || []).map((m) => ({
        id: m.id,
        name: m.title || m.name,
        description: m.description || '',
        planned: m.due_date || m.planned || '',
        actual: m.completed_date || m.actual || null,
        status: m.status || 'pending',
        progress: m.progress || 0,
      })),
      risks,
      alerts: raw.alerts || [],
      progressUpdates,
      updates:
        timelineUpdates.length > 0
          ? timelineUpdates
          : [
              {
                date: (raw.updated_at || new Date().toISOString()).split('T')[0],
                title: 'Project Baseline Active',
                description: `Planned progress baseline set at ${analysis.plannedProgress}%. Awaiting next field progress update.`,
                author: raw.project_manager || 'Project Manager',
                type: 'update',
              },
            ],
      resources: raw.resources || [
        { name: 'Labour Force', allocated: 450, utilized: 380, unit: 'workers' },
        { name: 'Heavy Machinery', allocated: 24, utilized: 20, unit: 'units' },
        { name: 'Structural Steel', allocated: 4500, utilized: 3200, unit: 'MT' },
      ],
    };
  },
};

export default projectService;

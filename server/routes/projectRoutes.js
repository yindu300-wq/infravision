import express from 'express';
import { projectService } from '../services/projectService.js';
import { modelStatus, trainModel, forecastProgress } from '../services/progressModelService.js';
import { protect, restrictTo } from '../middleware/auth.js';
import { UserModel } from '../models/User.js';
import { CANONICAL_ROLES, normalizeRole } from '../utils/roles.js';

const router = express.Router();

// All project endpoints require authentication
router.use(protect);

// GET /api/projects/stats - Role-scoped aggregate dashboard metrics
router.get('/stats', async (req, res, next) => {
  try {
    const stats = await projectService.getProjectStats(req.user);
    res.status(200).json({ success: true, stats });
  } catch (err) {
    next(err);
  }
});

// GET /api/projects - Role-scoped project listing (Monitoring Officer sees only assigned projects)
router.get('/', async (req, res, next) => {
  try {
    const {
      search,
      district,
      category,
      status,
      risk,
      page,
      limit,
      sortBy,
      sortOrder,
    } = req.query;

    const result = await projectService.getAllProjects(
      {
        search,
        district,
        category,
        status,
        risk,
        page,
        limit,
        sortBy,
        sortOrder,
      },
      req.user
    );

    res.status(200).json({
      success: true,
      count: result.projects.length,
      pagination: result.pagination,
      data: result.projects,
    });
  } catch (err) {
    next(err);
  }
});

// Helper to verify Monitoring Officer assignment for single-project access
async function verifyProjectAccess(req, res, projectId) {
  const project = await projectService.getProjectById(projectId);
  if (!project) {
    res.status(404).json({
      success: false,
      message: `Project with code or ID '${projectId}' not found.`,
    });
    return null;
  }

  if (normalizeRole(req.user.role) === CANONICAL_ROLES.MONITORING_OFFICER) {
    if (project.monitoringOfficerId !== req.user.id) {
      res.status(403).json({
        success: false,
        message: 'Forbidden: You are only authorized to access projects assigned to you.',
      });
      return null;
    }
  }
  return project;
}

router.get('/progress-model/status', restrictTo('admin', 'project_manager'), async (req, res, next) => {
  try { res.json(await modelStatus()); } catch (err) { next(err); }
});
router.post('/progress-model/train', restrictTo('project_manager'), async (req, res, next) => {
  try { res.json(await trainModel()); } catch (err) { next(err); }
});
router.get('/:id/progress-forecast', async (req, res, next) => {
  try {
    const project = await verifyProjectAccess(req, res, req.params.id);
    if (!project) return;
    const { readProjectStore } = await import('../models/projectStore.js');
    const store = await readProjectStore();
    const raw = store.projects.find(p => p.id === project.id);
    const updates = (store.progressUpdates || []).filter(u => u.project_id === project.id);
    res.json(await forecastProgress(raw, updates));
  } catch (err) { next(err); }
});

// GET /api/projects/:id - Single project details (role-scoped)
router.get('/:id', async (req, res, next) => {
  try {
    const project = await verifyProjectAccess(req, res, req.params.id);
    if (!project) return;
    res.status(200).json({ success: true, project });
  } catch (err) {
    next(err);
  }
});

// GET /api/projects/:id/progress - View progress update history for a project
router.get('/:id/progress', async (req, res, next) => {
  try {
    const project = await verifyProjectAccess(req, res, req.params.id);
    if (!project) return;
    const updates = await projectService.getProgressUpdates(req.params.id);
    res.status(200).json({ success: true, count: updates.length, data: updates });
  } catch (err) {
    next(err);
  }
});

// POST /api/projects - Create new project (Project Manager ONLY; Admin is read-only)
router.post('/', restrictTo('project_manager'), async (req, res, next) => {
  try {
    const { name, budget, location } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Project name is mandatory.' });
    }
    if (budget !== undefined && (Number.isNaN(Number(budget)) || Number(budget) < 0)) {
      return res.status(400).json({ success: false, message: 'Budget must be a valid non-negative number.' });
    }
    if (location !== undefined && !String(location).trim()) {
      return res.status(400).json({ success: false, message: 'Location cannot be empty.' });
    }

    let officerName = req.body.monitoringOfficerName;
    if (req.body.monitoringOfficerId) {
      const officer = await UserModel.findById(req.body.monitoringOfficerId);
      if (!officer || normalizeRole(officer.role) !== CANONICAL_ROLES.MONITORING_OFFICER) {
        return res.status(400).json({
          success: false,
          message: 'Selected user is not a valid Project Monitoring Officer.',
        });
      }
      officerName = officer.name;
    }

    const created = await projectService.createProject(
      { ...req.body, monitoringOfficerName: officerName },
      req.user
    );
    res.status(201).json({
      success: true,
      message: 'Infrastructure project created and registered successfully.',
      project: created,
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/projects/:id & PATCH /api/projects/:id - Edit project details & planned progress (Project Manager ONLY)
const handleUpdate = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (payload.monitoringOfficerId) {
      const officer = await UserModel.findById(payload.monitoringOfficerId);
      if (!officer || normalizeRole(officer.role) !== CANONICAL_ROLES.MONITORING_OFFICER) {
        return res.status(400).json({
          success: false,
          message: 'Selected user is not a valid Project Monitoring Officer.',
        });
      }
      payload.monitoringOfficerName = officer.name;
    }

    const updated = await projectService.updateProject(req.params.id, payload);
    if (!updated) {
      return res.status(404).json({
        success: false,
        message: `Project '${req.params.id}' not found for update.`,
      });
    }
    res.status(200).json({
      success: true,
      message: 'Project information updated successfully.',
      project: updated,
    });
  } catch (err) {
    next(err);
  }
};

router.put('/:id', restrictTo('project_manager'), handleUpdate);
router.patch('/:id', restrictTo('project_manager'), handleUpdate);

// PATCH /api/projects/:id/assign - Assign Monitoring Officer to project (Project Manager ONLY)
router.patch('/:id/assign', restrictTo('project_manager'), async (req, res, next) => {
  try {
    const { monitoringOfficerId } = req.body;
    let officer = null;
    if (monitoringOfficerId) {
      officer = await UserModel.findById(monitoringOfficerId);
      if (!officer || normalizeRole(officer.role) !== CANONICAL_ROLES.MONITORING_OFFICER) {
        return res.status(400).json({
          success: false,
          message: 'Invalid Monitoring Officer ID specified.',
        });
      }
      officer.id = officer._id || officer.id;
    }

    const updated = await projectService.assignMonitoringOfficer(req.params.id, officer, req.user.id);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }
    res.status(200).json({
      success: true,
      message: officer
        ? `Assigned ${officer.name} as Project Monitoring Officer.`
        : 'Removed Monitoring Officer assignment.',
      project: updated,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/projects/:id/milestones - Add planned milestone (Project Manager ONLY)
router.post('/:id/milestones', restrictTo('project_manager'), async (req, res, next) => {
  try {
    const name = req.body.name || req.body.title;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Milestone name is required.' });
    }
    const updated = await projectService.addMilestone(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }
    res.status(201).json({
      success: true,
      message: 'Planned milestone added successfully.',
      project: updated,
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/projects/:id/milestones/:milestoneId - Update planned milestone (Project Manager ONLY)
router.patch('/:id/milestones/:milestoneId', restrictTo('project_manager'), async (req, res, next) => {
  try {
    const updated = await projectService.updateMilestone(
      req.params.id,
      req.params.milestoneId,
      req.body
    );
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Project or milestone not found.' });
    }
    res.status(200).json({
      success: true,
      message: 'Milestone updated successfully.',
      project: updated,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/projects/:id/progress - Submit actual progress update (Assigned Monitoring Officer ONLY)
router.post('/:id/progress', restrictTo('monitoring_officer'), async (req, res, next) => {
  try {
    const project = await verifyProjectAccess(req, res, req.params.id);
    if (!project) return;

    const { actualProgress, completedWork, pendingWork, updateDate } = req.body;
    const progressNum = Number(actualProgress);
    if (actualProgress === undefined || actualProgress === null || Number.isNaN(progressNum) || progressNum < 0 || progressNum > 100) {
      return res.status(400).json({
        success: false,
        message: 'Actual progress percentage must be a number between 0 and 100.',
      });
    }
    if (!completedWork || !String(completedWork).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Completed work details are mandatory.',
      });
    }
    if (!pendingWork || !String(pendingWork).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Pending work details are mandatory.',
      });
    }
    if (!updateDate) {
      return res.status(400).json({
        success: false,
        message: 'Progress update date is mandatory.',
      });
    }

    const allowedReasons = ['rainfall', 'labour_shortage', 'material_shortage', 'other'];
    const reasons = req.body.delayReasons;
    if ((reasons !== undefined && (!Array.isArray(reasons) || reasons.some(r => !allowedReasons.includes(r)))) ||
        (req.body.workStopped !== undefined && typeof req.body.workStopped !== 'boolean')) {
      return res.status(400).json({ success: false, message: 'Invalid delay reason or work status.' });
    }
    if ((req.body.workStopped || reasons?.includes('other')) &&
        !(reasons || []).some(r => r !== 'other') && !String(req.body.issues || req.body.issuesDelays || '').trim()) {
      return res.status(400).json({ success: false, message: 'Describe the reason for the stoppage or other delay.' });
    }
    const result = await projectService.submitProgressUpdate(req.params.id, req.user, req.body);
    res.status(201).json({
      success: true,
      message: 'Site progress update submitted and AI risk analysis refreshed.',
      progressUpdate: result.progressUpdate,
      project: result.project,
      analysis: result.analysis,
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/projects/:id/materials - Assigned Monitoring Officer only
router.patch('/:id/materials', restrictTo('monitoring_officer'), async (req, res, next) => {
  try {
    const project = await verifyProjectAccess(req, res, req.params.id);
    if (!project) return;
    const definitions = [
      ['bricks', 'Bricks', 'nos'], ['cement', 'Cement', 'bags'],
      ['sand', 'Sand', 'm³'], ['aggregate', 'Aggregate', 'm³']
    ];
    const input = req.body.materials;
    if (!Array.isArray(input) || input.length !== definitions.length ||
        new Set(input.map(m => m?.key)).size !== definitions.length) {
      return res.status(400).json({ success: false, message: 'Provide all four material rows.' });
    }
    const materials = [];
    for (const [key, name, unit] of definitions) {
      const row = input.find(m => m?.key === key);
      const valid = v => v === null || (typeof v === 'number' && Number.isFinite(v) && v >= 0);
      if (!row || !valid(row.required) || !valid(row.available) ||
          ((row.required === null) !== (row.available === null))) {
        return res.status(400).json({ success: false, message: 'Enter both non-negative quantities for each recorded material.' });
      }
      materials.push({ key, name, unit, required: row.required, available: row.available });
    }
    const updated = await projectService.updateMaterials(project.id, materials);
    res.json({ success: true, project: updated });
  } catch (err) { next(err); }
});

// POST /api/projects/:id/analyze - Run deterministic AI delay/risk/cost analysis on latest progress
router.post('/:id/analyze', async (req, res, next) => {
  try {
    const project = await verifyProjectAccess(req, res, req.params.id);
    if (!project) return;
    const result = await projectService.analyzeProject(req.params.id);
    res.status(200).json({
      success: true,
      message: 'AI schedule & risk analysis completed from live progress data.',
      project: result.project,
      analysis: result.analysis,
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/projects/:id - Delete project (Project Manager ONLY; Admin is read-only)
router.delete('/:id', restrictTo('project_manager'), async (req, res, next) => {
  try {
    const deleted = await projectService.deleteProject(req.params.id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: `Project '${req.params.id}' not found for deletion.`,
      });
    }
    res.status(200).json({
      success: true,
      message: `Project '${req.params.id}' removed from active monitoring ledger.`,
    });
  } catch (err) {
    next(err);
  }
});

export default router;

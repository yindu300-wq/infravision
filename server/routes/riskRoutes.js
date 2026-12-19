import express from 'express';
import { riskService } from '../services/riskService.js';
import { protect, restrictTo } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

// GET /api/risks - Role-scoped list of risks
router.get('/', async (req, res, next) => {
  try {
    const { projectId, severity, status } = req.query;
    const risks = await riskService.getAllRisks({ projectId, severity, status }, req.user);
    res.status(200).json({ success: true, count: risks.length, data: risks });
  } catch (err) {
    next(err);
  }
});

// POST /api/risks - Create new risk item (Project Manager & Monitoring Officer; Admin is read-only)
router.post('/', restrictTo('project_manager', 'monitoring_officer'), async (req, res, next) => {
  try {
    const created = await riskService.createRisk(req.body);
    res.status(201).json({ success: true, message: 'Risk registered.', data: created });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/risks/:id - Update risk status or mitigation plan (Project Manager only)
router.patch('/:id', restrictTo('project_manager'), async (req, res, next) => {
  try {
    const updated = await riskService.updateRisk(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Risk item not found.' });
    }
    res.status(200).json({ success: true, message: 'Risk updated.', data: updated });
  } catch (err) {
    next(err);
  }
});

export default router;

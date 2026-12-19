import express from 'express';
import { alertService } from '../services/alertService.js';
import { protect, restrictTo } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

// GET /api/alerts - Role-scoped list of alerts
router.get('/', async (req, res, next) => {
  try {
    const { projectId, status, limit } = req.query;
    const alerts = await alertService.getAllAlerts(
      {
        projectId,
        status,
        limit: limit ? parseInt(limit, 10) : 50,
      },
      req.user
    );
    res.status(200).json({ success: true, count: alerts.length, data: alerts });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/alerts/:id/read - Acknowledge / mark alert as read (Project Manager & Monitoring Officer; Admin is read-only)
router.patch('/:id/read', restrictTo('project_manager', 'monitoring_officer'), async (req, res, next) => {
  try {
    const updated = await alertService.markAlertRead(req.params.id);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Alert not found.' });
    }
    res.status(200).json({ success: true, message: 'Alert acknowledged.', data: updated });
  } catch (err) {
    next(err);
  }
});

// POST /api/alerts - Create alert (Project Manager & Monitoring Officer; Admin is read-only)
router.post('/', restrictTo('project_manager', 'monitoring_officer'), async (req, res, next) => {
  try {
    const created = await alertService.createAlert(req.body);
    res.status(201).json({ success: true, message: 'Early warning alert dispatched.', data: created });
  } catch (err) {
    next(err);
  }
});

export default router;

import express from 'express';
import { districtService } from '../services/districtService.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

// GET /api/districts - List all 55 MP districts
router.get('/', async (req, res, next) => {
  try {
    const districts = await districtService.getAllDistricts();
    res.status(200).json({
      success: true,
      count: districts.length,
      data: districts,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/districts/metrics - GIS analytical metrics per district
router.get('/metrics', async (req, res, next) => {
  try {
    const metrics = await districtService.getDistrictMetrics();
    res.status(200).json({
      success: true,
      count: metrics.length,
      data: metrics,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/districts/:id - District by ID or name
router.get('/:id', async (req, res, next) => {
  try {
    const district = await districtService.getDistrictById(req.params.id);
    if (!district) {
      return res.status(404).json({ success: false, message: 'District not found.' });
    }
    res.status(200).json({ success: true, data: district });
  } catch (err) {
    next(err);
  }
});

export default router;

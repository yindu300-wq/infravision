import express from 'express';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { protect, restrictTo } from '../middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_DIR = path.join(__dirname, '../uploads');

const ALLOWED_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.pdf', '.doc', '.docx', '.txt']);

const router = express.Router();

// POST /api/uploads - Upload supporting site progress photograph or document (base64 payload)
router.post('/', protect, restrictTo('monitoring_officer', 'project_manager'), async (req, res, next) => {
  try {
    const { fileName, mimeType, dataBase64 } = req.body;
    if (!fileName || !dataBase64) {
      return res.status(400).json({
        success: false,
        message: 'fileName and dataBase64 are required.',
      });
    }

    const ext = path.extname(fileName).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return res.status(400).json({
        success: false,
        message: 'Unsupported file format. Allowed: PNG, JPG, WEBP, PDF, DOC, DOCX, TXT.',
      });
    }

    const base64Clean = dataBase64.includes(',') ? dataBase64.split(',')[1] : dataBase64;
    const buffer = Buffer.from(base64Clean, 'base64');
    if (buffer.length > 5 * 1024 * 1024) {
      return res.status(400).json({
        success: false,
        message: 'File exceeds maximum allowed size of 5 MB.',
      });
    }

    await fs.mkdir(UPLOADS_DIR, { recursive: true });
    const safeBase = path.basename(fileName, ext).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40);
    const storedName = `${Date.now()}_${safeBase}${ext}`;
    const targetPath = path.join(UPLOADS_DIR, storedName);
    await fs.writeFile(targetPath, buffer);

    res.status(201).json({
      success: true,
      file: {
        name: fileName,
        url: `/uploads/${storedName}`,
        mimeType: mimeType || 'application/octet-stream',
        size: buffer.length,
        uploadedAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;

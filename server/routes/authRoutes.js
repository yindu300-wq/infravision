import express from 'express';
import rateLimit from 'express-rate-limit';
import {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  listUsers,
  listMonitoringOfficers,
  updateUserRole,
} from '../controllers/authController.js';
import { protect, restrictTo } from '../middleware/auth.js';

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: {
    success: false,
    message: 'Too many authentication attempts from this IP. Please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: {
    success: false,
    message: 'Too many password reset requests. Please wait before retrying.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Public Authentication Endpoints
router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/logout', logout);
router.post('/forgot-password', passwordResetLimiter, forgotPassword);
router.post('/reset-password/:token', passwordResetLimiter, resetPassword);

// Protected User Endpoints
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);

// Role-Based User Directory Endpoints
router.get('/monitoring-officers', protect, restrictTo('admin', 'project_manager'), listMonitoringOfficers);
router.get('/users', protect, restrictTo('admin', 'project_manager'), listUsers);
router.patch('/users/:id/role', protect, restrictTo('admin'), updateUserRole);

export default router;

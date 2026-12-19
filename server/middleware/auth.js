import jwt from 'jsonwebtoken';
import { UserModel } from '../models/User.js';
import { normalizeRole } from '../utils/roles.js';

export const protect = async (req, res, next) => {
  try {
    let token;

    if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token || token === 'none') {
      return res.status(401).json({
        success: false,
        message: 'You are not logged in. Please log in to access this resource.',
      });
    }

    const secret = process.env.JWT_SECRET || 'infravision_sovereign_intelligence_jwt_secret_key_2026_secured';
    let decoded;
    try {
      decoded = jwt.verify(token, secret);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Your session has expired. Please log in again.',
        });
      }
      return res.status(401).json({
        success: false,
        message: 'Invalid session token. Please authenticate.',
      });
    }

    const currentUser = await UserModel.findById(decoded.id);
    if (!currentUser) {
      return res.status(401).json({
        success: false,
        message: 'The user belonging to this session token no longer exists.',
      });
    }

    if (!currentUser.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact an administrator.',
      });
    }

    currentUser.id = currentUser._id || currentUser.id;
    currentUser.role = normalizeRole(currentUser.role);
    req.user = currentUser;
    next();
  } catch (error) {
    console.error('[Auth Middleware] Error in protect:', error);
    return res.status(500).json({
      success: false,
      message: 'Authentication processing error.',
    });
  }
};

export const restrictTo = (...roles) => {
  const normalizedAllowed = roles.map((r) => normalizeRole(r));
  return (req, res, next) => {
    const userRole = req.user ? normalizeRole(req.user.role) : null;
    if (!req.user || !normalizedAllowed.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Role '${userRole || 'Guest'}' is not authorized to perform this operation.`,
      });
    }
    next();
  };
};

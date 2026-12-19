import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { UserModel } from '../models/User.js';
import { CANONICAL_ROLES, getRoleLabel, isValidCanonicalRole, normalizeRole } from '../utils/roles.js';

// Password complexity regex: minimum 8 characters, at least 1 uppercase, 1 lowercase, 1 digit, 1 special character
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+={}[\]:;"'<>,.?/~`|\\/])[A-Za-z\d@$!%*?&#^()_\-+={}[\]:;"'<>,.?/~`|\\/]{8,}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_REGEX = /^[+]?[\d\s-]{10,15}$/;

const signToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'infravision_sovereign_intelligence_jwt_secret_key_2026_secured',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const sendTokenResponse = (user, statusCode, res, rememberMe = false) => {
  const token = signToken(user._id || user.id);

  // Cookie expiration: 30 days if rememberMe, else 7 days
  const days = rememberMe ? 30 : 7;
  const cookieOptions = {
    expires: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
    httpOnly: true,
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
    secure: process.env.NODE_ENV === 'production',
  };

  res.cookie('token', token, cookieOptions);

  const canonicalRole = normalizeRole(user.role);
  const userSafe = {
    id: user._id || user.id,
    name: user.name,
    email: user.email,
    mobile: user.mobile,
    organization: user.organization,
    designation: user.designation,
    role: canonicalRole,
    roleLabel: getRoleLabel(canonicalRole),
    isActive: user.isActive,
    createdAt: user.createdAt,
  };

  res.status(statusCode).json({
    success: true,
    token,
    user: userSafe,
  });
};

/**
 * Register User
 * POST /api/auth/register
 */
export const register = async (req, res) => {
  try {
    const { name, email, mobile, organization, designation, password } = req.body;
    const confirmPassword = req.body.confirmPassword || password;

    // 1. Validate required fields
    if (!name || !email || !mobile || !organization || !designation || !password) {
      return res.status(400).json({
        success: false,
        message: 'All fields are mandatory for government personnel registration.',
      });
    }

    // 2. Validate email format
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid official email address.',
      });
    }

    // 3. Validate mobile format
    if (!MOBILE_REGEX.test(mobile)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid 10-digit mobile number.',
      });
    }

    // 4. Validate password complexity
    if (!PASSWORD_REGEX.test(password)) {
      return res.status(400).json({
        success: false,
        message:
          'Password must have at least 8 characters, including 1 uppercase, 1 lowercase, 1 number, and 1 special character.',
      });
    }

    // 5. Passwords match
    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match.',
      });
    }

    // 6. Check duplicate email
    const normalizedEmail = email.toLowerCase().trim();
    const existing = await UserModel.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account is already registered with this official email address.',
      });
    }

    // 7. Hash password (bcrypt with work factor 12)
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(password, salt);

    // 8. Enforce non-admin self-registration role (Monitoring Officer or Project Manager only)
    const requestedRole = req.body.role ? normalizeRole(req.body.role) : CANONICAL_ROLES.MONITORING_OFFICER;
    if (requestedRole === CANONICAL_ROLES.ADMIN) {
      return res.status(403).json({
        success: false,
        message: 'Admin accounts cannot be self-registered. Please register as Project Manager or Monitoring Officer.',
      });
    }

    const user = await UserModel.create({
      name: name.trim(),
      email: normalizedEmail,
      mobile: mobile.trim(),
      organization: organization.trim(),
      designation: designation.trim(),
      passwordHash,
      role: requestedRole,
      isActive: true,
    });

    console.log(`[Auth] Registered new user: ${user.email} (${user.role})`);
    sendTokenResponse(user, 201, res, false);
  } catch (error) {
    console.error('[Auth] Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process registration. Please try again.',
    });
  }
};

/**
 * Login User
 * POST /api/auth/login
 */
export const login = async (req, res) => {
  try {
    const { email, password, rememberMe } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email address and password.',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await UserModel.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid official email or credentials.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your access credentials have been deactivated by administration.',
      });
    }

    // Compare password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid official email or credentials.',
      });
    }

    console.log(`[Auth] Successful login: ${user.email} (${user.role})`);
    sendTokenResponse(user, 200, res, rememberMe);
  } catch (error) {
    console.error('[Auth] Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Authentication service encountered an error. Please retry.',
    });
  }
};

/**
 * Logout User
 * POST /api/auth/logout
 */
export const logout = (req, res) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 2 * 1000),
    httpOnly: true,
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully. Secure session terminated.',
  });
};

/**
 * Get Current User
 * GET /api/auth/me
 */
export const getMe = async (req, res) => {
  const user = req.user;
  const canonicalRole = normalizeRole(user.role);
  res.status(200).json({
    success: true,
    user: {
      id: user._id || user.id,
      name: user.name,
      email: user.email,
      mobile: user.mobile,
      organization: user.organization,
      designation: user.designation,
      role: canonicalRole,
      roleLabel: getRoleLabel(canonicalRole),
      isActive: user.isActive,
      createdAt: user.createdAt,
    },
  });
};

/**
 * Update Profile
 * PUT /api/auth/profile
 */
export const updateProfile = async (req, res) => {
  try {
    const { name, mobile, organization, designation } = req.body;
    const user = req.user;

    if (name) user.name = name.trim();
    if (mobile) user.mobile = mobile.trim();
    if (organization) user.organization = organization.trim();
    if (designation) user.designation = designation.trim();

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile details updated successfully.',
      user: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        organization: user.organization,
        designation: user.designation,
        role: user.role,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    console.error('[Auth] Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Could not update profile information.',
    });
  }
};

/**
 * Change Password
 * PUT /api/auth/change-password
 */
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const confirmNewPassword = req.body.confirmNewPassword || newPassword;
    const user = req.user;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide current password and new password confirmation.',
      });
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    if (!PASSWORD_REGEX.test(newPassword)) {
      return res.status(400).json({
        success: false,
        message:
          'New password must have at least 8 characters, uppercase, lowercase, digit, and special symbol.',
      });
    }

    if (newPassword !== confirmNewPassword) {
      return res.status(400).json({
        success: false,
        message: 'New passwords do not match.',
      });
    }

    const salt = await bcrypt.genSalt(12);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully. Please use your new password on next login.',
    });
  } catch (error) {
    console.error('[Auth] Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating password credentials.',
    });
  }
};

/**
 * Forgot Password
 * POST /api/auth/forgot-password
 */
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an official email address.',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await UserModel.findOne({ email: normalizedEmail });

    // Response message is constant to prevent email enumeration
    const genericResponse = {
      success: true,
      message:
        'If an account is associated with this official email, password recovery instructions have been processed.',
    };

    if (!user) {
      return res.status(200).json(genericResponse);
    }

    // Generate single-use token
    const resetToken = user.createPasswordResetToken();
    await user.save();

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const resetUrl = `${clientUrl}/?page=reset-password&token=${resetToken}`;

    console.log('----------------------------------------------------');
    console.log(`[PASSWORD RESET REQUEST] User: ${user.email}`);
    console.log(`Single-Use Reset Token: ${resetToken}`);
    console.log(`Reset URL: ${resetUrl}`);
    console.log('Token expires in 1 hour.');
    console.log('----------------------------------------------------');

    // In development mode (or if SMTP is unconfigured), provide the reset token in the response payload for easy testing
    const responsePayload = {
      ...genericResponse,
      ...(process.env.NODE_ENV !== 'production' && {
        devModeNotice: 'Development Mode: Single-use reset link generated below (or check terminal console).',
        resetToken: resetToken,
        devResetToken: resetToken,
        devResetUrl: resetUrl,
      }),
    };

    res.status(200).json(responsePayload);
  } catch (error) {
    console.error('[Auth] Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to initiate password recovery. Please try again.',
    });
  }
};

/**
 * Reset Password
 * POST /api/auth/reset-password/:token
 */
export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;
    const confirmPassword = req.body.confirmPassword || password;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Reset token parameter is required.',
      });
    }

    if (!password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a new password and confirmation.',
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match.',
      });
    }

    if (!PASSWORD_REGEX.test(password)) {
      return res.status(400).json({
        success: false,
        message:
          'Password must have at least 8 characters, uppercase, lowercase, number, and special character.',
      });
    }

    // Hash the token to compare with stored hash
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await UserModel.findOne({
      resetPasswordToken: hashedToken,
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Password reset token is invalid, unrecognized, or has already been used.',
      });
    }

    // Check expiration
    const expiryTime = new Date(user.resetPasswordExpires).getTime();
    if (Date.now() > expiryTime) {
      return res.status(400).json({
        success: false,
        message: 'Password reset token has expired. Please request a new recovery link.',
      });
    }

    // Update password
    const salt = await bcrypt.genSalt(12);
    user.passwordHash = await bcrypt.hash(password, salt);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    console.log(`[Auth] Password successfully reset for user: ${user.email}`);

    // Auto-login user with new token response
    sendTokenResponse(user, 200, res, false);
  } catch (error) {
    console.error('[Auth] Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reset password credentials.',
    });
  }
};

/**
 * List Personnel (Admin only)
 * GET /api/auth/users
 */
export const listUsers = async (req, res) => {
  try {
    const users = await UserModel.find();
    res.status(200).json({
      success: true,
      count: users.length,
      users: users.map((u) => {
        const canonicalRole = normalizeRole(u.role);
        return {
          id: u._id || u.id,
          name: u.name,
          email: u.email,
          mobile: u.mobile,
          organization: u.organization,
          designation: u.designation,
          role: canonicalRole,
          roleLabel: getRoleLabel(canonicalRole),
          isActive: u.isActive,
        };
      }),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Could not retrieve users list.' });
  }
};

/**
 * List Active Monitoring Officers (for Project Manager assignment dropdown & Admin)
 * GET /api/auth/monitoring-officers
 */
export const listMonitoringOfficers = async (req, res) => {
  try {
    const officers = await UserModel.find({
      role: CANONICAL_ROLES.MONITORING_OFFICER,
      isActive: true,
    });
    res.status(200).json({
      success: true,
      count: officers.length,
      officers: officers.map((o) => ({
        id: o._id || o.id,
        name: o.name,
        email: o.email,
        designation: o.designation,
        organization: o.organization,
      })),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Could not retrieve monitoring officers.' });
  }
};

/**
 * Update Role (Admin only)
 * PATCH /api/auth/users/:id/role
 */
export const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const canonicalRole = normalizeRole(req.body.role);

    if (!isValidCanonicalRole(canonicalRole)) {
      return res.status(400).json({ success: false, message: 'Invalid role specified.' });
    }

    const user = await UserModel.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    user.role = canonicalRole;
    await user.save();

    res.status(200).json({
      success: true,
      message: `Role updated to ${getRoleLabel(canonicalRole)} for ${user.email}.`,
      user: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        role: canonicalRole,
        roleLabel: getRoleLabel(canonicalRole),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Could not update user role.' });
  }
};

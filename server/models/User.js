import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { readUsersFromFile, writeUsersToFile } from './dataStore.js';
import { CANONICAL_ROLES, normalizeRole } from '../utils/roles.js';

const ROLES = [
  'admin',
  'project_manager',
  'monitoring_officer',
  'Super Admin',
  'Project Director',
  'Department Officer',
  'Field Officer',
  'Viewer',
];

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a full name'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Please provide an official email address'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    mobile: {
      type: String,
      required: [true, 'Please provide a mobile number'],
      trim: true,
    },
    organization: {
      type: String,
      required: [true, 'Please specify your department or organization'],
      trim: true,
    },
    designation: {
      type: String,
      required: [true, 'Please specify your designation'],
      trim: true,
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
    },
    role: {
      type: String,
      enum: ROLES,
      default: CANONICAL_ROLES.MONITORING_OFFICER,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    resetPasswordToken: String,
    resetPasswordExpires: Date,
  },
  {
    timestamps: true,
  }
);

userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.passwordHash);
};

userSchema.methods.createPasswordResetToken = function () {
  const resetToken = crypto.randomBytes(32).toString('hex');
  this.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  this.resetPasswordExpires = Date.now() + 60 * 60 * 1000;
  return resetToken;
};

const MongooseUser = mongoose.models.User || mongoose.model('User', userSchema);

export const UserModel = {
  isMongooseActive() {
    return mongoose.connection.readyState === 1;
  },

  async findOne(filter) {
    if (this.isMongooseActive()) {
      const doc = await MongooseUser.findOne(filter);
      if (doc) doc.role = normalizeRole(doc.role);
      return doc;
    }
    const users = await readUsersFromFile();
    const user = users.find((u) => {
      for (const [key, val] of Object.entries(filter)) {
        if (key === 'email' && u.email?.toLowerCase() !== val?.toLowerCase()) return false;
        if (key === 'resetPasswordToken' && u.resetPasswordToken !== val) return false;
        if (key === '_id' && u._id !== val) return false;
      }
      return true;
    });

    if (!user) return null;
    return this.wrapDoc(user);
  },

  async findById(id) {
    if (this.isMongooseActive()) {
      const doc = await MongooseUser.findById(id);
      if (doc) doc.role = normalizeRole(doc.role);
      return doc;
    }
    const users = await readUsersFromFile();
    const user = users.find((u) => u._id === id || u.id === id);
    if (!user) return null;
    return this.wrapDoc(user);
  },

  async find(filter = {}) {
    if (this.isMongooseActive()) {
      const docs = await MongooseUser.find(filter).select('-passwordHash');
      return docs.map((d) => ({ ...d.toObject(), role: normalizeRole(d.role) }));
    }
    const users = await readUsersFromFile();
    const targetRole = filter.role ? normalizeRole(filter.role) : null;
    return users
      .filter((u) => {
        if (targetRole && normalizeRole(u.role) !== targetRole) return false;
        if (filter.isActive !== undefined && u.isActive !== filter.isActive) return false;
        return true;
      })
      .map((u) => {
        const { passwordHash, ...safe } = u;
        return { ...safe, id: safe._id || safe.id, role: normalizeRole(safe.role) };
      });
  },

  async create(userData) {
    const canonicalRole = normalizeRole(userData.role || CANONICAL_ROLES.MONITORING_OFFICER);
    if (this.isMongooseActive()) {
      return await MongooseUser.create({ ...userData, role: canonicalRole });
    }
    const users = await readUsersFromFile();
    const existing = users.find((u) => u.email.toLowerCase() === userData.email.toLowerCase());
    if (existing) {
      const err = new Error('Email address already registered');
      err.code = 11000;
      throw err;
    }
    const newUser = {
      _id: 'usr_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      ...userData,
      email: userData.email.toLowerCase().trim(),
      isActive: userData.isActive !== undefined ? userData.isActive : true,
      role: canonicalRole,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    users.push(newUser);
    await writeUsersToFile(users);
    return this.wrapDoc(newUser);
  },

  wrapDoc(rawUser) {
    const doc = {
      ...rawUser,
      role: normalizeRole(rawUser.role),
      async save() {
        const users = await readUsersFromFile();
        const index = users.findIndex((u) => u._id === this._id || u.id === this._id);
        this.updatedAt = new Date().toISOString();
        this.role = normalizeRole(this.role);
        const { save, comparePassword, createPasswordResetToken, ...plainData } = this;
        if (index >= 0) {
          users[index] = { ...users[index], ...plainData };
        } else {
          users.push(plainData);
        }
        await writeUsersToFile(users);
        return this;
      },
      async comparePassword(candidatePassword) {
        return await bcrypt.compare(candidatePassword, this.passwordHash);
      },
      createPasswordResetToken() {
        const resetToken = crypto.randomBytes(32).toString('hex');
        this.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
        this.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000).toISOString();
        return resetToken;
      },
    };
    return doc;
  },
};

export default MongooseUser;

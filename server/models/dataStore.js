import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import { CANONICAL_ROLES, normalizeRole } from '../utils/roles.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '../data');
const DATA_FILE = path.join(DATA_DIR, 'users.json');

// Initialize with verified accounts for all 3 RBAC roles (Admin, Project Manager, Monitoring Officer)
export const initializeFileStore = async () => {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    let existingUsers = [];
    let fileExists = false;

    try {
      const content = await fs.readFile(DATA_FILE, 'utf-8');
      existingUsers = JSON.parse(content);
      fileExists = Array.isArray(existingUsers);
    } catch {
      fileExists = false;
    }

    const salt = await bcrypt.genSalt(12);
    const managerHash = await bcrypt.hash('Admin@1234', salt);
    const adminHash = await bcrypt.hash('SuperAdmin@1234', salt);
    const monitorHash = await bcrypt.hash('Monitor@1234', salt);

    const requiredSeeds = [
      {
        _id: 'usr_super_admin_01',
        name: 'Admin Secretariat',
        email: 'admin@infravision.mp.gov.in',
        mobile: '+91 98111 22233',
        organization: 'Ministry of Infrastructure & Public Works',
        designation: 'System Admin (Read-Only Monitor)',
        passwordHash: adminHash,
        role: CANONICAL_ROLES.ADMIN,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        _id: 'usr_default_admin_01',
        name: 'Rahul Saxena',
        email: 'rahul.saxena@mp.gov.in',
        mobile: '+91 98765 43210',
        organization: 'Madhya Pradesh Road Development Corporation',
        designation: 'Project Manager',
        passwordHash: managerHash,
        role: CANONICAL_ROLES.PROJECT_MANAGER,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        _id: 'usr_monitor_officer_01',
        name: 'Vikram Patel',
        email: 'monitor@infravision.mp.gov.in',
        mobile: '+91 98260 44556',
        organization: 'Public Works Department (PWD MP)',
        designation: 'Project Monitoring Officer',
        passwordHash: monitorHash,
        role: CANONICAL_ROLES.MONITORING_OFFICER,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];

    if (!fileExists) {
      await fs.writeFile(DATA_FILE, JSON.stringify(requiredSeeds, null, 2), 'utf-8');
      console.log('[FileStore] Initialized 3-role seed users in server/data/users.json');
      return;
    }

    // Normalize legacy role values and ensure the 3 canonical seed accounts exist
    let changed = false;
    const normalized = existingUsers.map((u) => {
      const canonical = normalizeRole(u.role);
      if (u.role !== canonical) {
        changed = true;
        return { ...u, role: canonical };
      }
      return u;
    });

    for (const seed of requiredSeeds) {
      const found = normalized.find((u) => u.email?.toLowerCase() === seed.email.toLowerCase());
      if (!found) {
        normalized.push(seed);
        changed = true;
      }
    }

    if (changed) {
      await fs.writeFile(DATA_FILE, JSON.stringify(normalized, null, 2), 'utf-8');
      console.log('[FileStore] Synchronized canonical RBAC roles in server/data/users.json');
    }
  } catch (err) {
    console.error('[FileStore] Initialization error:', err);
  }
};

export const readUsersFromFile = async () => {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const content = await fs.readFile(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(content);
    return parsed.map((u) => ({ ...u, role: normalizeRole(u.role) }));
  } catch {
    await initializeFileStore();
    const content = await fs.readFile(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(content);
    return parsed.map((u) => ({ ...u, role: normalizeRole(u.role) }));
  }
};

export const writeUsersToFile = async (users) => {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const normalized = users.map((u) => ({ ...u, role: normalizeRole(u.role) }));
  await fs.writeFile(DATA_FILE, JSON.stringify(normalized, null, 2), 'utf-8');
};

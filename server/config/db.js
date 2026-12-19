import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { initializeFileStore } from '../models/dataStore.js';
import MongooseUser from '../models/User.js';

let isMongooseConnected = false;

const seedMongoDBAccounts = async () => {
  try {
    const salt = await bcrypt.genSalt(12);
    const directorHash = await bcrypt.hash('Admin@1234', salt);
    const adminHash = await bcrypt.hash('SuperAdmin@1234', salt);

    const defaultUsers = [
      {
        name: 'Rahul Saxena',
        email: 'rahul.saxena@mp.gov.in',
        mobile: '+91 98765 43210',
        organization: 'Madhya Pradesh Road Development Corporation',
        designation: 'Project Manager',
        passwordHash: directorHash,
        role: 'project_manager',
        isActive: true,
      },
      {
        name: 'Admin Secretariat',
        email: 'admin@infravision.mp.gov.in',
        mobile: '+91 98111 22233',
        organization: 'Ministry of Infrastructure & Public Works',
        designation: 'System Admin (Read-Only Monitor)',
        passwordHash: adminHash,
        role: 'admin',
        isActive: true,
      },
    ];

    for (const u of defaultUsers) {
      const exists = await MongooseUser.findOne({ email: u.email });
      if (!exists) {
        await MongooseUser.create(u);
        console.log(`[Database] Seeded evaluation user in MongoDB: ${u.email}`);
      }
    }
  } catch (err) {
    console.warn('[Database] Seed account warning:', err.message);
  }
};

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/infravision';
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000, // Quick check
    });
    isMongooseConnected = true;
    console.log(`[Database] MongoDB Connected successfully: ${conn.connection.host}`);
    await seedMongoDBAccounts();
    return true;
  } catch (error) {
    console.warn(`[Database] MongoDB not reachable at ${uri} (${error.message}).`);
    console.log(`[Database] Activating sovereign file-based persistent store at server/data/users.json.`);
    console.log(`[Database] To use MongoDB, run: brew services start mongodb-community OR mongod --dbpath <path>`);
    isMongooseConnected = false;
    await initializeFileStore();
    return false;
  }
};

export const getDBStatus = () => ({
  connected: isMongooseConnected,
  type: isMongooseConnected ? 'MongoDB (Mongoose)' : 'Local Secure File Store (Fallback Active)',
  uri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/infravision'
});

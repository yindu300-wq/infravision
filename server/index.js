import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB, getDBStatus } from './config/db.js';
import { getSupabaseStatus } from './config/supabase.js';
import { initializeFileStore } from './models/dataStore.js';
import { readProjectStore } from './models/projectStore.js';
import authRoutes from './routes/authRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import districtRoutes from './routes/districtRoutes.js';
import riskRoutes from './routes/riskRoutes.js';
import alertRoutes from './routes/alertRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5001;

// Body Parsers & Cookie Parser (10mb supports supporting site photos/docs uploads)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser(process.env.COOKIE_SECRET || 'infravision_cookie_signing_secret_mp_gov_2026'));

// CORS Configuration
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  })
);

// Serve uploaded progress photos & supporting documents
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health & System Info Route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ONLINE',
    service: 'InfraVision AI Sovereign Backend API',
    version: '2.1.0 (RBAC & Progress Tracking)',
    timestamp: new Date().toISOString(),
    supabase: getSupabaseStatus(),
    database: getDBStatus(),
  });
});

// Primary Domain Routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/districts', districtRoutes);
app.use('/api/risks', riskRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/uploads', uploadRoutes);

// 404 Route Handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API Route ${req.originalUrl} not found on InfraVision server.`,
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Global Error]', err);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal sovereign server error.',
  });
});

const startServer = async () => {
  await connectDB();
  await initializeFileStore();
  await readProjectStore();
  app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`[InfraVision AI] Sovereign Backend API Server Live`);
    console.log(`[InfraVision AI] Port: ${PORT}`);
    console.log(`[InfraVision AI] Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`[InfraVision AI] Supabase: ${JSON.stringify(getSupabaseStatus())}`);
    console.log(`[InfraVision AI] RBAC Roles: admin (Read-Only), project_manager, monitoring_officer`);
    console.log(`=======================================================`);
  });
};

startServer();

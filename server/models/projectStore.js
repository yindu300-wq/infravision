import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  PROJECTS_SEED_DATA,
  MILESTONES_SEED_DATA,
  RISKS_SEED_DATA,
  ALERTS_SEED_DATA,
} from '../data/seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '../data');
const STORE_FILE = path.join(DATA_DIR, 'projects_store.json');

// Initial planned vs actual progress and role assignments for seeded projects
const INITIAL_PROJECT_OVERRIDES = {
  '4d9f98c4-f007-5b61-b7a8-bc3491950710': {
    planned_progress: 82,
    actual_progress: 68,
    project_manager_id: 'usr_default_admin_01',
    project_manager: 'Rahul Saxena',
    monitoring_officer_id: 'usr_monitor_officer_01',
    monitoring_officer_name: 'Vikram Patel',
  },
  '830a7d56-78b1-591a-96e6-eaee14ff9408': {
    planned_progress: 70,
    actual_progress: 54,
    project_manager_id: 'usr_default_admin_01',
    project_manager: 'Rahul Saxena',
    monitoring_officer_id: 'usr_monitor_officer_01',
    monitoring_officer_name: 'Vikram Patel',
  },
  'be3b64bc-b17a-5ae0-b986-1ca09eb2c525': {
    planned_progress: 45,
    actual_progress: 48,
    project_manager_id: 'usr_default_admin_01',
    project_manager: 'Rahul Saxena',
    monitoring_officer_id: 'usr_1795361234643_ieesq',
    monitoring_officer_name: 'Er. Sunita Verma',
  },
  '1febe7ec-b0c6-5bf9-b223-2fc5d7e174b0': {
    planned_progress: 75,
    actual_progress: 76,
    project_manager_id: 'usr_default_admin_01',
    project_manager: 'Rahul Saxena',
    monitoring_officer_id: 'usr_monitor_officer_01',
    monitoring_officer_name: 'Vikram Patel',
  },
  'bb1e9444-2ee6-5684-a159-299f0be5ce94': {
    planned_progress: 60,
    actual_progress: 58,
    project_manager_id: 'usr_default_admin_01',
    project_manager: 'Rahul Saxena',
    monitoring_officer_id: 'usr_1795743640402_32qfq',
    monitoring_officer_name: 'Jatin Shrinag',
  },
  '35b7e0bb-802c-5674-8848-0ca1a876a38d': {
    planned_progress: 52,
    actual_progress: 32,
    project_manager_id: 'usr_default_admin_01',
    project_manager: 'Rahul Saxena',
    monitoring_officer_id: 'usr_1795361234643_ieesq',
    monitoring_officer_name: 'Er. Sunita Verma',
  },
};

const INITIAL_PROGRESS_UPDATES = [
  {
    id: 'pu_seed_01',
    project_id: '4d9f98c4-f007-5b61-b7a8-bc3491950710',
    user_id: 'usr_monitor_officer_01',
    user_name: 'Vikram Patel',
    actual_progress: 68,
    planned_progress: 82,
    completed_work: 'Section 1-3 bituminous laying completed (48 km). Dewas Naka flyover pier caps and 65% of Section 4-7 sub-grade compaction completed.',
    pending_work: 'Remaining 35% of Section 4-7 wearing coat, Dewas Naka pre-stressed girder erection, and toll plaza electrical commissioning.',
    remarks: 'Site work active in 2 shifts; steel delivery delay impacted flyover girder schedule by ~14 days.',
    issues_delays: '38% deficit in skilled asphalt machine operators and 12-day delay in structural steel consignment.',
    attachments: [],
    update_date: '2026-11-28',
    created_at: '2026-11-28T10:30:00.000Z',
  },
  {
    id: 'pu_seed_02',
    project_id: '830a7d56-78b1-591a-96e6-eaee14ff9408',
    user_id: 'usr_monitor_officer_01',
    user_name: 'Vikram Patel',
    actual_progress: 54,
    planned_progress: 70,
    completed_work: '24 deep-well reinforced caissons completed; Main Pylon A & B concrete towers reached 55% elevation.',
    pending_work: 'Remaining pylon upper deck lift, stay cable installation & tensioning, and approach viaduct expansion joints.',
    remarks: 'Hydraulic safety audit passed. Awaiting stay cable shipment clearance.',
    issues_delays: 'Stay cable import consignment delayed by maritime congestion.',
    attachments: [],
    update_date: '2026-11-26',
    created_at: '2026-11-26T14:15:00.000Z',
  },
  {
    id: 'pu_seed_03',
    project_id: 'be3b64bc-b17a-5ae0-b986-1ca09eb2c525',
    user_id: 'usr_1795361234643_ieesq',
    user_name: 'Er. Sunita Verma',
    actual_progress: 48,
    planned_progress: 45,
    completed_work: 'Zone 1 & 2 multi-utility underground ducting and IoT traffic sensor conduit installation completed.',
    pending_work: 'Zone 3 cycle track paving, solar LED pole installation, and central command integration.',
    remarks: 'Work progressing 3% ahead of schedule with zero safety incidents.',
    issues_delays: '',
    attachments: [],
    update_date: '2026-11-25',
    created_at: '2026-11-25T11:00:00.000Z',
  },
];

function buildInitialState() {
  const projects = PROJECTS_SEED_DATA.map((p) => {
    const ov = INITIAL_PROJECT_OVERRIDES[p.id] || {};
    return {
      ...p,
      deadline: p.deadline || p.expected_completion_date,
      planned_progress: ov.planned_progress ?? p.progress,
      actual_progress: ov.actual_progress ?? p.progress,
      project_manager_id: ov.project_manager_id || 'usr_default_admin_01',
      project_manager: ov.project_manager || p.project_manager || 'Rahul Saxena',
      monitoring_officer_id: ov.monitoring_officer_id || null,
      monitoring_officer_name: ov.monitoring_officer_name || 'Unassigned',
    };
  });

  const assignments = projects
    .filter((p) => p.monitoring_officer_id)
    .map((p) => ({
      id: `asg_${p.id}`,
      project_id: p.id,
      monitoring_officer_id: p.monitoring_officer_id,
      assigned_by: p.project_manager_id,
      assigned_at: p.created_at || new Date().toISOString(),
      status: 'active',
    }));

  return {
    projects,
    milestones: [...MILESTONES_SEED_DATA],
    risks: [...RISKS_SEED_DATA],
    alerts: [...ALERTS_SEED_DATA],
    assignments,
    progressUpdates: [...INITIAL_PROGRESS_UPDATES],
  };
}

let cachedState = null;

export async function readProjectStore() {
  if (cachedState) return cachedState;
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const content = await fs.readFile(STORE_FILE, 'utf-8');
    cachedState = JSON.parse(content);
    return cachedState;
  } catch {
    cachedState = buildInitialState();
    await fs.writeFile(STORE_FILE, JSON.stringify(cachedState, null, 2), 'utf-8');
    console.log('[ProjectStore] Initialized persistent store at server/data/projects_store.json');
    return cachedState;
  }
}

export async function writeProjectStore(nextState) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  cachedState = nextState;
  await fs.writeFile(STORE_FILE, JSON.stringify(cachedState, null, 2), 'utf-8');
  return cachedState;
}

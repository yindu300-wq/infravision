// Types for InfraVision AI

export type UserRole = 'admin' | 'project_manager' | 'monitoring_officer';

export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';
export type ProjectStatus = 'On Track' | 'At Risk' | 'Delayed' | 'Completed' | 'On Hold';
export type ProjectCategory = string;

export interface ProjectCoordinates {
  lat: number;
  lng: number;
}

export interface ProgressAttachment {
  name: string;
  url: string;
  mimeType?: string;
  size?: number;
  uploadedAt?: string;
}

export type DelayReason = 'rainfall' | 'labour_shortage' | 'material_shortage' | 'other';

export interface ProgressUpdateEntry {
  delayReasons?: DelayReason[];
  workStopped?: boolean;
  id: string;
  projectId: string;
  userId: string;
  userName: string;
  actualProgress: number;
  plannedProgress: number;
  completedWork: string;
  pendingWork: string;
  remarks: string;
  issues: string;
  attachments: ProgressAttachment[];
  updateDate: string;
  createdAt: string;
}

export interface AIInsights {
  factors: string[];
  recommendation: string;
  budgetUsedPct: number;
  analyzedAt: string;
}

export interface MonitoringOfficerSummary {
  id: string;
  name: string;
  email: string;
  designation?: string;
  organization?: string;
}

export interface ProjectMaterial {
  key: string;
  name: string;
  unit: string;
  required: number | null;
  available: number | null;
}

export interface Project {
  materials?: ProjectMaterial[];
  id: string;
  name: string;
  projectId: string;
  location: string;
  district?: string;
  coordinates?: ProjectCoordinates;
  category: ProjectCategory;
  budget: number; // in crore INR
  expenditure: number; // in crore INR
  plannedStart: string;
  plannedEnd: string;
  deadline?: string;
  actualStart: string;
  estimatedEnd: string;
  progress: number; // 0-100 (actual progress)
  actualProgress?: number; // 0-100
  plannedProgress?: number; // 0-100
  progressVariance?: number; // actualProgress - plannedProgress
  varianceLabel?: string;
  riskScore: number; // 0-100
  riskLevel: RiskLevel;
  status: ProjectStatus;
  contractorName: string;
  projectManager: string;
  projectManagerId?: string | null;
  monitoringOfficerId?: string | null;
  monitoringOfficerName?: string;
  description: string;
  predictedDelay: number; // days
  predictedFinalCost: number; // crore INR
  aiInsights?: AIInsights;
  progressUpdates?: ProgressUpdateEntry[];
  updates: ProjectUpdate[];
  milestones: Milestone[];
  resources: ResourceData[];
}

export interface ProjectUpdate {
  date: string;
  title: string;
  description: string;
  author: string;
  type: 'update' | 'alert' | 'milestone' | 'report';
}

export interface Milestone {
  id?: string;
  name: string;
  description?: string;
  planned: string;
  actual: string | null;
  status: 'completed' | 'in-progress' | 'pending' | 'delayed';
  progress?: number;
}

export interface ResourceData {
  name: string;
  allocated: number;
  utilized: number;
  unit: string;
}

export interface Alert {
  id: string;
  projectId: string;
  projectName: string;
  location: string;
  title?: string;
  riskLevel: RiskLevel;
  category: string;
  riskScore: number;
  description: string;
  predictedImpact: string;
  recommendation: string;
  date: string;
  factors: string[];
}

export interface MonthlyData {
  month: string;
  planned: number;
  actual: number;
  predicted?: number;
}

export interface ChartDataPoint {
  name: string;
  value: number;
  fill?: string;
}

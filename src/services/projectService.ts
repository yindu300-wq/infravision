import apiClient from './api';
import {
  Milestone,
  MonitoringOfficerSummary,
  ProgressAttachment,
  ProgressUpdateEntry,
  Project,
} from '../types';

export interface ProjectQueryParams {
  search?: string;
  district?: string;
  category?: string;
  status?: string;
  risk?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface ProjectsResponse {
  success: boolean;
  count: number;
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  data: Project[];
}

export interface SingleProjectResponse {
  success: boolean;
  message?: string;
  project: Project;
}

export interface ProjectStatsResponse {
  success: boolean;
  stats: {
    totalProjects: number;
    totalBudgetCr: number;
    totalSpentCr: number;
    avgProgress: number;
    avgPlannedProgress?: number;
    avgRiskScore: number;
    criticalCount: number;
    delayedCount: number;
    atRiskCount: number;
    onTrackCount: number;
    completedCount: number;
  };
}

export interface ProgressUpdatePayload {
  delayReasons?: import('../types').DelayReason[];
  workStopped?: boolean;
  actualProgress: number;
  completedWork: string;
  pendingWork: string;
  updateDate: string;
  remarks?: string;
  issues?: string;
  completedMilestoneIds?: string[];
  attachments?: ProgressAttachment[];
}

export interface ProgressSubmitResponse {
  success: boolean;
  message: string;
  progressUpdate: ProgressUpdateEntry;
  project: Project;
}

export const projectService = {
  async fetchProjects(params?: ProjectQueryParams): Promise<ProjectsResponse> {
    return apiClient<ProjectsResponse>('/projects', {
      params: params as Record<string, string | number>,
    });
  },

  async fetchProjectById(id: string): Promise<SingleProjectResponse> {
    return apiClient<SingleProjectResponse>(`/projects/${id}`);
  },

  async fetchProjectStats(): Promise<ProjectStatsResponse> {
    return apiClient<ProjectStatsResponse>('/projects/stats');
  },

  async createProject(projectData: Partial<Project>): Promise<SingleProjectResponse> {
    return apiClient<SingleProjectResponse>('/projects', {
      method: 'POST',
      body: JSON.stringify(projectData),
    });
  },

  async updateProject(id: string, projectData: Partial<Project>): Promise<SingleProjectResponse> {
    return apiClient<SingleProjectResponse>(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(projectData),
    });
  },

  async assignMonitoringOfficer(
    projectId: string,
    monitoringOfficerId: string | null
  ): Promise<SingleProjectResponse> {
    return apiClient<SingleProjectResponse>(`/projects/${projectId}/assign`, {
      method: 'PATCH',
      body: JSON.stringify({ monitoringOfficerId }),
    });
  },

  async addMilestone(
    projectId: string,
    milestone: Partial<Milestone>
  ): Promise<SingleProjectResponse> {
    return apiClient<SingleProjectResponse>(`/projects/${projectId}/milestones`, {
      method: 'POST',
      body: JSON.stringify(milestone),
    });
  },

  async updateMilestone(
    projectId: string,
    milestoneId: string,
    milestone: Partial<Milestone>
  ): Promise<SingleProjectResponse> {
    return apiClient<SingleProjectResponse>(`/projects/${projectId}/milestones/${milestoneId}`, {
      method: 'PATCH',
      body: JSON.stringify(milestone),
    });
  },

  async submitProgressUpdate(
    projectId: string,
    payload: ProgressUpdatePayload
  ): Promise<ProgressSubmitResponse> {
    return apiClient<ProgressSubmitResponse>(`/projects/${projectId}/progress`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async fetchProgressUpdates(
    projectId: string
  ): Promise<{ success: boolean; count: number; data: ProgressUpdateEntry[] }> {
    return apiClient(`/projects/${projectId}/progress`);
  },

  async analyzeProject(projectId: string): Promise<SingleProjectResponse> {
    return apiClient<SingleProjectResponse>(`/projects/${projectId}/analyze`, {
      method: 'POST',
    });
  },

  async deleteProject(id: string): Promise<{ success: boolean; message: string }> {
    return apiClient<{ success: boolean; message: string }>(`/projects/${id}`, {
      method: 'DELETE',
    });
  },

  async fetchMonitoringOfficers(): Promise<{
    success: boolean;
    count: number;
    officers: MonitoringOfficerSummary[];
  }> {
    return apiClient('/auth/monitoring-officers');
  },

  async uploadFile(
    fileName: string,
    mimeType: string,
    dataBase64: string
  ): Promise<{ success: boolean; file: ProgressAttachment }> {
    return apiClient('/uploads', {
      method: 'POST',
      body: JSON.stringify({ fileName, mimeType, dataBase64 }),
    });
  },
};

export default projectService;

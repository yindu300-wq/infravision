import apiClient from './api';
import { Alert } from '../types';

export const alertService = {
  async fetchAlerts(params?: { projectId?: string; status?: string; limit?: number }): Promise<{ success: boolean; data: Alert[] }> {
    return apiClient<{ success: boolean; data: Alert[] }>('/alerts', {
      params: params as Record<string, string | number>,
    });
  },

  async markAsRead(id: string): Promise<{ success: boolean; data: Alert }> {
    return apiClient<{ success: boolean; data: Alert }>(`/alerts/${id}/read`, {
      method: 'PATCH',
    });
  },

  async createAlert(data: Partial<Alert>): Promise<{ success: boolean; data: Alert }> {
    return apiClient<{ success: boolean; data: Alert }>('/alerts', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};

export default alertService;

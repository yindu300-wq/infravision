import apiClient from './api';

export interface DistrictItem {
  id: string;
  name: string;
  state: string;
  division: string;
  district_code: string;
  latitude: number;
  longitude: number;
}

export interface DistrictMetricItem {
  district_id: string;
  district_name: string;
  division: string;
  district_code: string;
  latitude: number;
  longitude: number;
  total_projects: number;
  total_budget_cr: number;
  total_spent_cr: number;
  avg_progress_pct: number;
  avg_risk_score: number;
  high_risk_projects_count: number;
  delayed_projects_count: number;
  completed_projects_count: number;
}

export const districtService = {
  async fetchDistricts(): Promise<{ success: boolean; data: DistrictItem[] }> {
    return apiClient<{ success: boolean; data: DistrictItem[] }>('/districts');
  },

  async fetchDistrictMetrics(): Promise<{ success: boolean; data: DistrictMetricItem[] }> {
    return apiClient<{ success: boolean; data: DistrictMetricItem[] }>('/districts/metrics');
  },
};

export default districtService;

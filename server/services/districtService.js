import { getSupabaseClient, isSupabaseConfigured } from '../config/supabase.js';
import { MP_55_DISTRICTS_DATA } from '../data/seedData.js';

let localDistricts = [...MP_55_DISTRICTS_DATA];

export const districtService = {
  async getAllDistricts() {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('districts')
        .select('*')
        .order('name', { ascending: true });

      if (!error && data && data.length > 0) {
        return data;
      }
      if (error) {
        console.warn('[Supabase DistrictService] Query error, falling back:', error.message);
      }
    }
    return localDistricts;
  },

  async getDistrictById(id) {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('districts')
        .select('*')
        .eq('id', id)
        .single();

      if (!error && data) return data;
    }
    return localDistricts.find(d => d.id === id || d.name.toLowerCase() === id.toLowerCase()) || null;
  },

  async getDistrictMetrics() {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('v_district_project_metrics')
        .select('*');

      if (!error && data && data.length > 0) {
        return data;
      }
    }
    // Aggregate from local seed data
    return localDistricts.map(d => ({
      district_id: d.id,
      district_name: d.name,
      division: d.division,
      district_code: d.district_code,
      latitude: d.latitude,
      longitude: d.longitude,
      total_projects: d.name === 'Indore' || d.name === 'Bhopal' ? 2 : (['Narmadapuram', 'Ujjain', 'Gwalior', 'Jabalpur'].includes(d.name) ? 1 : 0),
      total_budget_cr: d.name === 'Indore' ? 1240.0 : (d.name === 'Bhopal' ? 345.0 : (d.name === 'Narmadapuram' ? 680.0 : 0.0)),
      avg_progress_pct: d.name === 'Indore' ? 68.0 : (d.name === 'Bhopal' ? 48.0 : 50.0),
      avg_risk_score: d.name === 'Indore' ? 72 : (d.name === 'Bhopal' ? 28 : 40),
      high_risk_projects_count: d.name === 'Indore' ? 1 : 0,
      delayed_projects_count: d.name === 'Jabalpur' ? 1 : 0,
      completed_projects_count: 0
    }));
  }
};

export default districtService;

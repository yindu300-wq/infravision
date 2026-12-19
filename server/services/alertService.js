import { readProjectStore, writeProjectStore } from '../models/projectStore.js';
import { CANONICAL_ROLES, normalizeRole } from '../utils/roles.js';

export const alertService = {
  async getAllAlerts(filters = {}, user = null) {
    const { projectId, status = 'active', limit = 50 } = filters;
    const store = await readProjectStore();
    let result = [...(store.alerts || [])];

    if (user && normalizeRole(user.role) === CANONICAL_ROLES.MONITORING_OFFICER) {
      const allowedIds = new Set(
        store.projects
          .filter((p) => p.monitoring_officer_id === user.id)
          .map((p) => p.id)
      );
      result = result.filter((a) => allowedIds.has(a.project_id));
    }

    if (projectId) result = result.filter((a) => a.project_id === projectId);
    if (status && status !== 'All') result = result.filter((a) => a.status === status);

    const projectMap = new Map(store.projects.map((p) => [p.id, p]));
    return result.slice(0, limit).map((a) => this.formatAlert(a, projectMap.get(a.project_id)));
  },

  async markAlertRead(id) {
    const store = await readProjectStore();
    const idx = (store.alerts || []).findIndex((a) => a.id === id);
    if (idx === -1) return null;

    store.alerts[idx].status = 'acknowledged';
    store.alerts[idx].read_at = new Date().toISOString();
    await writeProjectStore(store);

    const project = store.projects.find((p) => p.id === store.alerts[idx].project_id);
    return this.formatAlert(store.alerts[idx], project);
  },

  async createAlert(alertData) {
    const store = await readProjectStore();
    const newAlert = {
      id: alertData.id || `a_${Date.now()}`,
      project_id: alertData.project_id || alertData.projectId,
      title: alertData.title,
      message: alertData.message || alertData.description,
      alert_type: alertData.alert_type || alertData.type || 'warning',
      severity: alertData.severity || 'Medium',
      status: 'active',
      factors: alertData.factors || [],
      recommendation: alertData.recommendation || '',
      created_at: new Date().toISOString(),
    };

    store.alerts = [newAlert, ...(store.alerts || [])];
    await writeProjectStore(store);

    const project = store.projects.find((p) => p.id === newAlert.project_id);
    return this.formatAlert(newAlert, project);
  },

  formatAlert(raw, project = null) {
    return {
      id: raw.id,
      projectId: raw.project_id,
      projectName: project?.name || raw.project?.name || 'State Infrastructure Project',
      location: project?.location_name || raw.project?.location_name || 'Madhya Pradesh',
      title: raw.title,
      description: raw.message || raw.description || '',
      message: raw.message || raw.description || '',
      type: raw.alert_type || 'warning',
      alertType: raw.alert_type || 'warning',
      category: project?.category || 'Infrastructure',
      severity: raw.severity || 'Medium',
      riskLevel: raw.severity || 'Medium',
      riskScore: project?.risk_score || (raw.severity === 'Critical' ? 85 : raw.severity === 'High' ? 68 : 40),
      predictedImpact:
        project?.predicted_delay_days > 0
          ? `Estimated +${project.predicted_delay_days} days delay`
          : 'Monitoring required',
      status: raw.status || 'active',
      factors: raw.factors || [],
      recommendation: raw.recommendation || '',
      date: raw.created_at ? new Date(raw.created_at).toISOString().split('T')[0] : '',
      createdAt: raw.created_at,
    };
  },
};

export default alertService;

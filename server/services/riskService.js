import { readProjectStore, writeProjectStore } from '../models/projectStore.js';
import { CANONICAL_ROLES, normalizeRole } from '../utils/roles.js';

export const riskService = {
  async getAllRisks(filters = {}, user = null) {
    const { projectId, severity, status } = filters;
    const store = await readProjectStore();
    let result = [...(store.risks || [])];

    if (user && normalizeRole(user.role) === CANONICAL_ROLES.MONITORING_OFFICER) {
      const allowedIds = new Set(
        store.projects
          .filter((p) => p.monitoring_officer_id === user.id)
          .map((p) => p.id)
      );
      result = result.filter((r) => allowedIds.has(r.project_id));
    }

    if (projectId) result = result.filter((r) => r.project_id === projectId);
    if (severity && severity !== 'All') result = result.filter((r) => r.severity === severity);
    if (status && status !== 'All') result = result.filter((r) => r.status === status);
    return result;
  },

  async createRisk(riskData) {
    const store = await readProjectStore();
    const newRisk = {
      id: riskData.id || `r_${Date.now()}`,
      project_id: riskData.project_id || riskData.projectId,
      risk_title: riskData.risk_title || riskData.title,
      risk_description: riskData.risk_description || riskData.description || '',
      risk_category: riskData.risk_category || riskData.category || 'Operational',
      severity: riskData.severity || 'Medium',
      probability: riskData.probability || 'Medium',
      risk_score: parseInt(riskData.risk_score || riskData.riskScore || 50, 10),
      status: riskData.status || 'Identified',
      mitigation_plan: riskData.mitigation_plan || riskData.mitigationPlan || '',
      assigned_to: riskData.assigned_to || riskData.assignedTo || 'Site Officer',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    store.risks = [newRisk, ...(store.risks || [])];
    await writeProjectStore(store);
    return newRisk;
  },

  async updateRisk(id, updateData) {
    const store = await readProjectStore();
    const idx = (store.risks || []).findIndex((r) => r.id === id);
    if (idx === -1) return null;
    store.risks[idx] = {
      ...store.risks[idx],
      ...updateData,
      updated_at: new Date().toISOString(),
    };
    await writeProjectStore(store);
    return store.risks[idx];
  },
};

export default riskService;

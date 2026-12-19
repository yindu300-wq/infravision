import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readProjectStore } from '../models/projectStore.js';

const modelFile = path.join(path.dirname(fileURLToPath(import.meta.url)), '../data/progress_model.json');
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const day = 86400000;
const features = (actual, planned) => [1, actual / 100, (planned - actual) / 100];

function examples(store) {
  const projects = new Set(store.projects.filter(p =>
    !p.project_code?.startsWith('DEMO-') && !p.description?.includes('DEMO/SAMPLE DATA')
  ).map(p => p.id));
  const groups = new Map();
  for (const u of store.progressUpdates || []) {
    if (!projects.has(u.project_id) || typeof u.actual_progress !== 'number' ||
        typeof u.planned_progress !== 'number' || u.actual_progress < 0 || u.actual_progress > 100 ||
        u.planned_progress < 0 || u.planned_progress > 100) continue;
    const date = Date.parse(u.update_date);
    if (!Number.isFinite(date)) continue;
    if (!groups.has(u.project_id)) groups.set(u.project_id, new Map());
    groups.get(u.project_id).set(date, { date, actual: u.actual_progress, planned: u.planned_progress });
  }
  const result = [];
  for (const [projectId, dates] of groups) {
    const rows = [...dates.values()].sort((a,b) => a.date-b.date);
    for (let i=1; i<rows.length; i++) {
      const a=rows[i-1], b=rows[i], days=(b.date-a.date)/day;
      if (days < 1 || b.actual < a.actual || a.actual >= 100) continue;
      result.push({ projectId, date: b.date, days, actual: a.actual, planned: a.planned,
        target: (b.actual-a.actual)*7/days, nextActual: b.actual });
    }
  }
  return result.sort((a,b) => a.date-b.date);
}

function fit(rows) {
  const m = Array.from({length:3}, (_,i) => Array.from({length:4}, (_,j) => i===j ? 0.01 : 0));
  for (const row of rows) {
    const x=features(row.actual,row.planned);
    for (let i=0;i<3;i++) {
      for (let j=0;j<3;j++) m[i][j]+=x[i]*x[j];
      m[i][3]+=x[i]*row.target;
    }
  }
  for (let i=0;i<3;i++) {
    const pivot=m[i][i];
    for(let j=i;j<4;j++) m[i][j]/=pivot;
    for(let k=0;k<3;k++) if(k!==i) {
      const f=m[k][i];
      for(let j=i;j<4;j++) m[k][j]-=f*m[i][j];
    }
  }
  return m.map(r=>r[3]);
}
const rate = (weights, actual, planned) =>
  clamp(features(actual,planned).reduce((sum,x,i)=>sum+x*weights[i],0),0,100);

async function savedModel() {
  try { return JSON.parse(await fs.readFile(modelFile,'utf8')); }
  catch(e) { if(e.code==='ENOENT') return null; throw e; }
}

export async function modelStatus() {
  const rows=examples(await readProjectStore());
  const model=await savedModel();
  return { trained: Boolean(model), availableTransitions: rows.length, minimumTransitions: 6,
    trainedAt: model?.trainedAt || null, trainingCount: model?.trainingCount || 0,
    validationCount: model?.validationCount || 0, validationMae: model?.validationMae ?? null };
}

export async function trainModel() {
  const rows=examples(await readProjectStore());
  if(rows.length<6) return { insufficient: true, availableTransitions: rows.length, minimumTransitions: 6 };
  const split=Math.max(4,Math.floor(rows.length*0.75));
  // Keep identical observation dates on the same side of the temporal split.
  const cutoff=rows[split].date;
  const train=rows.filter(r=>r.date<cutoff), test=rows.filter(r=>r.date>=cutoff);
  if(train.length<4 || test.length<2) return { insufficient: true, availableTransitions: rows.length,
    minimumTransitions: 6, reason: 'Need at least four earlier and two later transitions on distinct dates.' };
  const weights=fit(train);
  const mae=test.reduce((s,r)=>s+Math.abs(clamp(r.actual+rate(weights,r.actual,r.planned)*r.days/7,0,100)-r.nextActual),0)/test.length;
  const model={ version:1, weights, trainedAt:new Date().toISOString(), trainingCount:train.length,
    validationCount:test.length, validationMae:Math.round(mae*100)/100 };
  await fs.writeFile(modelFile,JSON.stringify(model,null,2));
  return modelStatus();
}

export async function forecastProgress(project, updates) {
  const model=await savedModel();
  if(!model) return { available:false, reason:'Model not trained' };
  const latest=[...updates].filter(u=>Number.isFinite(u.actual_progress) && Number.isFinite(Date.parse(u.update_date)))
    .sort((a,b)=>Date.parse(b.update_date)-Date.parse(a.update_date))[0];
  if(!latest) return { available:false, reason:'No dated progress update' };
  const actual=latest.actual_progress, planned=latest.planned_progress;
  if(!Number.isFinite(planned)) return { available:false, reason:'Planned progress missing' };
  const estimate=clamp(actual+rate(model.weights,actual,planned)*30/7,0,100);
  return { available:true, horizonDays:30, fromDate:latest.update_date, actual, planned,
    variance:Math.round((actual-planned)*10)/10, estimatedProgress:Math.round(estimate*10)/10,
    validationMae:model.validationMae, trainedAt:model.trainedAt };
}

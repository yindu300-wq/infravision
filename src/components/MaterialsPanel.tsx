import React, { useState, useEffect } from 'react';
import apiClient from '../services/api';
import { Project, ProjectMaterial } from '../types';

const defaults: ProjectMaterial[] = [
  { key: 'bricks', name: 'Bricks', unit: 'nos', required: null, available: null },
  { key: 'cement', name: 'Cement', unit: 'bags', required: null, available: null },
  { key: 'sand', name: 'Sand', unit: 'm³', required: null, available: null },
  { key: 'aggregate', name: 'Aggregate', unit: 'm³', required: null, available: null },
];

export default function MaterialsPanel({ project, onSaved, readOnly = false }: { project: Project; onSaved: (p: Project) => void; readOnly?: boolean }) {
  const makeRows = () => defaults.map(d => ({ ...d, ...project.materials?.find(m => m.key === d.key), name: d.name }));
  const [rows, setRows] = useState<ProjectMaterial[]>(makeRows);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => { if (!open) setRows(makeRows()); }, [project.materials, open]);
  const change = (key: string, field: 'required' | 'available', value: string) => {
    setRows(prev => prev.map(r => r.key === key ? { ...r, [field]: value === '' ? null : Number(value) } : r));
    setMessage('');
  };
  const save = async () => {
    if (rows.some(r => (r.required === null) !== (r.available === null) ||
      [r.required, r.available].some(v => v !== null && (!Number.isFinite(v) || v < 0)))) {
      setMessage('Enter both quantities as non-negative numbers for each material you record.');
      return;
    }
    setSaving(true);
    try {
      const result = await apiClient<{ project: Project }>('/projects/' + encodeURIComponent(project.id) + '/materials', {
        method: 'PATCH', body: JSON.stringify({ materials: rows })
      });
      onSaved(result.project);
      setOpen(false);
      setMessage('Material quantities saved.');
    } catch (e) { setMessage(e instanceof Error ? e.message : 'Could not save materials.'); }
    finally { setSaving(false); }
  };
  return <section style={{ borderTop: '1px solid var(--border-grey)', paddingTop: 10 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <strong>Material Availability</strong>
      {!readOnly && <button type="button" className="btn btn-outline btn-sm" onClick={() => { setRows(makeRows()); setOpen(!open); setMessage(''); }}>
        {open ? 'Cancel' : 'Update quantities'}
      </button>}
    </div>
    <div style={{ display: 'grid', gap: 8, marginTop: 10 }}>
      {rows.map(r => {
        const known = r.required !== null && r.available !== null;
        const shortage = known ? Math.max(0, r.required! - r.available!) : 0;
        return <div key={r.key} style={{ fontSize: 12, padding: '8px 0', borderBottom: '1px solid var(--border-grey)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
            <strong>{r.name}</strong>
            <span style={{ color: !known ? 'var(--text-muted)' : shortage > 0 ? '#b45309' : '#218047', fontWeight: 700 }}>
              {!known ? 'Not recorded' : shortage > 0 ? 'Short by ' + shortage.toLocaleString('en-IN') + ' ' + r.unit : 'Sufficient'}
            </span>
          </div>
          {open ? <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 6 }}>
            {(['required', 'available'] as const).map(field => <label key={field}>
              {field === 'required' ? 'Required' : 'Available'} ({r.unit})
              <input className="form-input" type="number" min="0" step="any" value={r[field] ?? ''} onChange={e => change(r.key, field, e.target.value)} />
            </label>)}
          </div> : known && <div className="text-muted">Required {r.required} · Available {r.available} {r.unit}</div>}
        </div>;
      })}
    </div>
    {open && <button type="button" className="btn btn-primary btn-sm" disabled={saving} onClick={save}>{saving ? 'Saving…' : 'Save materials'}</button>}
    {message && <p role="status" style={{ fontSize: 12 }}>{message}</p>}
  </section>;
}

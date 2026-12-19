import React, { useState, useEffect } from 'react';
import { X, Upload, CheckCircle2, AlertCircle, Loader2, FileText, Trash2 } from 'lucide-react';
import { DelayReason, ProgressAttachment, Project } from '../types';
import projectService from '../services/projectService';
import PlannedVsActualCard from './PlannedVsActualCard';

interface ProgressUpdateFormProps {
  projects: Project[];
  initialProjectId?: string;
  onSuccess: (updatedProject: Project) => void;
  onCancel?: () => void;
  isModal?: boolean;
}

const ProgressUpdateForm: React.FC<ProgressUpdateFormProps> = ({
  projects,
  initialProjectId,
  onSuccess,
  onCancel,
  isModal = false,
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    initialProjectId || projects[0]?.id || ''
  );

  const selectedProject = projects.find((p) => p.id === selectedProjectId) || projects[0];

  const [actualProgress, setActualProgress] = useState<string>(
    String(selectedProject?.actualProgress ?? selectedProject?.progress ?? 0)
  );
  const [updateDate, setUpdateDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [completedWork, setCompletedWork] = useState('');
  const [pendingWork, setPendingWork] = useState('');
  const [remarks, setRemarks] = useState('');
  const [issues, setIssues] = useState('');
  const [delayReasons, setDelayReasons] = useState<DelayReason[]>([]);
  const [workStopped, setWorkStopped] = useState(false);
  const [completedMilestoneIds, setCompletedMilestoneIds] = useState<string[]>([]);
  const [attachments, setAttachments] = useState<ProgressAttachment[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (selectedProject) {
      setActualProgress(String(selectedProject.actualProgress ?? selectedProject.progress ?? 0));
      setCompletedMilestoneIds([]);
      setDelayReasons([]);
      setWorkStopped(false);
    }
  }, [selectedProject?.id]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);

    try {
      for (const file of Array.from(files)) {
        if (file.size > 5 * 1024 * 1024) {
          throw new Error(`${file.name} exceeds 5 MB limit.`);
        }
        const base64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
          reader.readAsDataURL(file);
        });
        const uploaded = await projectService.uploadFile(file.name, file.type, base64);
        if (uploaded?.file) {
          setAttachments((prev) => [...prev, uploaded.file]);
        }
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to upload supporting document.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const toggleMilestone = (id?: string) => {
    if (!id) return;
    setCompletedMilestoneIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject) return;
    setError(null);
    setSuccessMsg(null);

    const numProgress = Number(actualProgress);
    if (Number.isNaN(numProgress) || numProgress < 0 || numProgress > 100) {
      setError('Actual progress percentage must be between 0 and 100.');
      return;
    }
    if (!completedWork.trim()) {
      setError('Please describe completed work details.');
      return;
    }
    if (!pendingWork.trim()) {
      setError('Please describe pending work details.');
      return;
    }
    if (!updateDate) {
      setError('Please select the progress update date.');
      return;
    }

    if ((workStopped || delayReasons.includes('other')) && !delayReasons.some(r => r !== 'other') && !issues.trim()) {
      setError('Describe the reason for the stoppage or other delay.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await projectService.submitProgressUpdate(selectedProject.id, {
        actualProgress: numProgress,
        completedWork: completedWork.trim(),
        pendingWork: pendingWork.trim(),
        updateDate,
        remarks: remarks.trim(),
        issues: issues.trim(),
        delayReasons,
        workStopped,
        completedMilestoneIds,
        attachments,
      });

      if (res?.success && res.project) {
        setSuccessMsg('Progress update saved to database and AI schedule forecast updated.');
        setCompletedWork('');
        setPendingWork('');
        setRemarks('');
        setIssues('');
        setDelayReasons([]);
        setWorkStopped(false);
        setAttachments([]);
        setCompletedMilestoneIds([]);
        onSuccess(res.project);
      } else {
        setError('Could not save progress update.');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to submit progress update.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!selectedProject) {
    return (
      <div className="card card-body" style={{ textAlign: 'center', padding: 36 }}>
        <p className="text-muted">No projects are currently assigned to you for progress reporting.</p>
      </div>
    );
  }

  const pendingMilestones = (selectedProject.milestones || []).filter(
    (m) => m.status !== 'completed'
  );

  const formContent = (
    <form onSubmit={handleSubmit}>
      {error && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 14px',
            borderRadius: 8,
            background: 'var(--soft-red)',
            color: 'var(--red-accent)',
            fontSize: 12.5,
            fontWeight: 600,
            marginBottom: 14,
          }}
        >
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 14px',
            borderRadius: 8,
            background: 'var(--light-green)',
            color: 'var(--primary-green)',
            fontSize: 12.5,
            fontWeight: 600,
            marginBottom: 14,
          }}
        >
          <CheckCircle2 size={16} />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Project selector (if multiple assigned) */}
      <div className="two-col-grid" style={{ gap: 12, marginBottom: 14 }}>
        <div className="form-group">
          <label className="form-label">Assigned Project *</label>
          <select
            className="form-input form-select"
            value={selectedProject.id}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            disabled={Boolean(initialProjectId) && isModal}
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.projectId} — {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Progress Update Date *</label>
          <input
            type="date"
            className="form-input"
            value={updateDate}
            onChange={(e) => setUpdateDate(e.target.value)}
            required
          />
        </div>
      </div>

      {/* Live Planned vs Actual Preview */}
      <div
        style={{
          padding: '12px 14px',
          background: 'var(--light-grey)',
          border: '1px solid var(--border-grey)',
          borderRadius: 10,
          marginBottom: 14,
        }}
      >
        <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginBottom: 6, fontWeight: 600 }}>
          Live Planned vs Actual Comparison (Original Budget: ₹{selectedProject.budget} Cr &bull; Deadline: {selectedProject.deadline || selectedProject.plannedEnd} — Read-Only)
        </div>
        <PlannedVsActualCard
          plannedProgress={selectedProject.plannedProgress ?? 0}
          actualProgress={Number(actualProgress) || 0}
        />
      </div>

      {/* Actual Progress % */}
      <div className="form-group" style={{ marginBottom: 14 }}>
        <label className="form-label">
          Current / Actual Progress Percentage (%) * — <strong>{actualProgress}%</strong>
        </label>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={Number(actualProgress) || 0}
            onChange={(e) => setActualProgress(e.target.value)}
            style={{ flex: 1, accentColor: 'var(--primary-green)' }}
          />
          <input
            type="number"
            min={0}
            max={100}
            step={0.5}
            className="form-input"
            style={{ width: 90 }}
            value={actualProgress}
            onChange={(e) => setActualProgress(e.target.value)}
            required
          />
        </div>
      </div>

      {/* Completed & Pending Work */}
      <div className="two-col-grid" style={{ gap: 12, marginBottom: 14 }}>
        <div className="form-group">
          <label className="form-label">Completed Work Details *</label>
          <textarea
            className="form-input"
            rows={3}
            value={completedWork}
            onChange={(e) => setCompletedWork(e.target.value)}
            placeholder="Describe work completed on-site since last update..."
            required
          />
        </div>
        <div className="form-group">
          <label className="form-label">Pending Work Details *</label>
          <textarea
            className="form-input"
            rows={3}
            value={pendingWork}
            onChange={(e) => setPendingWork(e.target.value)}
            placeholder="Describe remaining activities and next work targets..."
            required
          />
        </div>
      </div>

      <div className="form-group" style={{ marginBottom: 14 }}>
        <div className="form-label">Delay Reasons (select all that apply)</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          {([
            ['rainfall', 'Rainfall'], ['labour_shortage', 'Labour shortage'],
            ['material_shortage', 'Material shortage'], ['other', 'Other']
          ] as [DelayReason, string][]).map(([key, label]) => (
            <label key={key} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <input type="checkbox" checked={delayReasons.includes(key)}
                onChange={e => setDelayReasons(prev => e.target.checked ? [...prev, key] : prev.filter(r => r !== key))} />
              {label}
            </label>
          ))}
        </div>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 10 }}>
          <input type="checkbox" checked={workStopped} onChange={e => setWorkStopped(e.target.checked)} />
          Work currently stopped
        </label>
      </div>

      {/* Remarks & Issues */}
      <div className="two-col-grid" style={{ gap: 12, marginBottom: 14 }}>
        <div className="form-group">
          <label className="form-label">Status Remarks</label>
          <textarea
            className="form-input"
            rows={2}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Quality observations, workforce attendance, site condition..."
          />
        </div>
        <div className="form-group">
          <label className="form-label">Issues, Delays, or Obstacles</label>
          <textarea
            className="form-input"
            rows={2}
            value={issues}
            onChange={(e) => setIssues(e.target.value)}
            placeholder="Report bottlenecks, material shortages, weather or clearance delays (triggers alert)..."
          />
        </div>
      </div>

      {/* Mark Milestones Completed */}
      {pendingMilestones.length > 0 && (
        <div className="form-group" style={{ marginBottom: 14 }}>
          <label className="form-label">Mark Planned Milestones Completed (Optional)</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {pendingMilestones.map((m) => (
              <label
                key={m.id || m.name}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 10px',
                  borderRadius: 8,
                  border: '1px solid var(--border-grey)',
                  background: completedMilestoneIds.includes(m.id || '') ? 'var(--light-green)' : '#fff',
                  fontSize: 12,
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={completedMilestoneIds.includes(m.id || '')}
                  onChange={() => toggleMilestone(m.id)}
                />
                <span>{m.name} (Due: {m.planned})</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Supporting Photos / Documents Upload */}
      <div className="form-group" style={{ marginBottom: 16 }}>
        <label className="form-label">Supporting Progress Photographs / Documents (Max 5 MB each)</label>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <label
            className="btn btn-secondary btn-sm"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}
          >
            {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
            <span>{uploading ? 'Uploading...' : 'Attach Photo / PDF'}</span>
            <input
              type="file"
              accept="image/*,.pdf,.doc,.docx,.txt"
              multiple
              onChange={handleFileChange}
              style={{ display: 'none' }}
              disabled={uploading}
            />
          </label>
          {attachments.map((att, idx) => (
            <span
              key={idx}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 10px',
                borderRadius: 20,
                background: 'var(--light-blue)',
                color: 'var(--blue-accent)',
                fontSize: 11.5,
                fontWeight: 600,
              }}
            >
              <FileText size={12} />
              <span>{att.name}</span>
              <button
                type="button"
                onClick={() => setAttachments((prev) => prev.filter((_, i) => i !== idx))}
                style={{ color: 'var(--red-accent)', display: 'flex' }}
              >
                <Trash2 size={12} />
              </button>
            </span>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={submitting}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={submitting || uploading}>
          {submitting ? <Loader2 size={15} className="animate-spin" /> : <CheckCircle2 size={15} />}
          <span>{submitting ? 'Submitting Update...' : 'Submit Site Progress Update'}</span>
        </button>
      </div>
    </form>
  );

  if (!isModal) {
    return (
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Submit On-Site Progress Update</div>
            <div className="card-subtitle">
              Updates are stored with your officer ID, timestamp, and automatically trigger AI schedule/risk analysis.
            </div>
          </div>
        </div>
        <div className="card-body">{formContent}</div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal" style={{ maxWidth: 740 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Submit Site Progress Update</h3>
          {onCancel && (
            <button className="icon-btn" onClick={onCancel} style={{ border: 'none' }}>
              <X size={16} />
            </button>
          )}
        </div>
        <div className="modal-body">{formContent}</div>
      </div>
    </div>
  );
};

export default ProgressUpdateForm;

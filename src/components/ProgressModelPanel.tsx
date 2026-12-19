import React, { useEffect, useState } from 'react';
import apiClient from '../services/api';
import { useAuth } from '../context/AuthContext';

interface Status {
  trained: boolean; availableTransitions: number; minimumTransitions: number;
  trainedAt: string | null; trainingCount: number; validationCount: number; validationMae: number | null;
}
interface Forecast {
  available: boolean; reason?: string; horizonDays?: number; fromDate?: string;
  actual?: number; planned?: number; variance?: number; estimatedProgress?: number; validationMae?: number;
}
export default function ProgressModelPanel({ projectId }: { projectId: string }) {
  const { user } = useAuth();
  const [status,setStatus]=useState<Status|null>(null);
  const [forecast,setForecast]=useState<Forecast|null>(null);
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  const refresh=async () => {
    const [s,f]=await Promise.all([
      apiClient<Status>('/projects/progress-model/status'),
      apiClient<Forecast>('/projects/'+encodeURIComponent(projectId)+'/progress-forecast')
    ]);
    setStatus(s); setForecast(f);
  };
  useEffect(() => { let active=true;
    setStatus(null); setForecast(null); setMessage('');
    Promise.all([
      apiClient<Status>('/projects/progress-model/status'),
      apiClient<Forecast>('/projects/'+encodeURIComponent(projectId)+'/progress-forecast')
    ]).then(([s,f])=>{ if(active){setStatus(s);setForecast(f);} })
      .catch(()=>{if(active)setMessage('Could not load progress model.');});
    return ()=>{active=false;};
  },[projectId]);
  const train=async () => {
    setBusy(true); setMessage('');
    try {
      const r=await apiClient<{ insufficient?: boolean; reason?: string }>('/projects/progress-model/train',{method:'POST'});
      await refresh();
      setMessage(r.insufficient ? (r.reason || 'Insufficient historical updates for training.') : 'Model trained and validated.');
    } catch(e) { setMessage(e instanceof Error ? e.message : 'Training failed.'); }
    finally { setBusy(false); }
  };
  return <div className="card" style={{ marginBottom: 20 }}>
    <div className="card-header"><div className="card-title">Progress Forecast Model</div></div>
    <div className="card-body">
      <p>Trained regression uses dated, non-demo progress updates to estimate progress 30 days after the latest report.</p>
      {status && <>
        <p><strong>{status.trained ? 'Trained' : 'Not trained'}</strong> · {status.availableTransitions} historical transitions available</p>
        {!status.trained && <p className="text-muted">At least 6 transitions across distinct dates are needed, with earlier training and later validation data.</p>}
        {status.trained && <p>Validation mean absolute error {status.validationMae} percentage points · {status.validationCount} validation transitions</p>}
      </>}
      {forecast?.available ? <p><strong>Estimated progress after 30 days</strong> {forecast.estimatedProgress}% from {forecast.fromDate}. Latest actual {forecast.actual}% · planned {forecast.planned}% · variance {forecast.variance} points.</p>
        : forecast && <p className="text-muted">{forecast.reason}</p>}
      <p className="text-muted">Forecasts are estimates and may change as new reports arrive.</p>
      {user?.role === 'project_manager' && <button className="btn btn-primary btn-sm" disabled={busy} onClick={train}>{busy ? 'Training…' : 'Train model'}</button>}
      {message && <p role="status">{message}</p>}
    </div>
  </div>;
}

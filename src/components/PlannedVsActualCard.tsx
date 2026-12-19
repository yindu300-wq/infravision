import React from 'react';

interface PlannedVsActualCardProps {
  plannedProgress: number;
  actualProgress: number;
  compact?: boolean;
}

export function getVarianceInfo(planned: number, actual: number) {
  const diff = Math.round((actual - planned) * 10) / 10;
  if (diff < -0.5) {
    return {
      diff,
      label: `${Math.abs(diff)}% Behind Schedule`,
      badgeClass: Math.abs(diff) >= 15 ? 'badge badge-danger' : 'badge badge-warning',
      color: Math.abs(diff) >= 15 ? 'var(--red-accent)' : '#b45309',
    };
  }
  if (diff > 0.5) {
    return {
      diff,
      label: `${diff}% Ahead of Schedule`,
      badgeClass: 'badge badge-success',
      color: 'var(--primary-green)',
    };
  }
  return {
    diff: 0,
    label: 'On Schedule',
    badgeClass: 'badge badge-success',
    color: 'var(--primary-green)',
  };
}

const PlannedVsActualCard: React.FC<PlannedVsActualCardProps> = ({
  plannedProgress,
  actualProgress,
  compact = false,
}) => {
  const planned = Math.max(0, Math.min(100, Number(plannedProgress) || 0));
  const actual = Math.max(0, Math.min(100, Number(actualProgress) || 0));
  const variance = getVarianceInfo(planned, actual);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: compact ? 6 : 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: compact ? 11.5 : 12.5, fontWeight: 600, color: 'var(--text-secondary)' }}>
          Planned: <strong style={{ color: 'var(--text-dark)' }}>{planned}%</strong> &bull; Actual:{' '}
          <strong style={{ color: variance.color }}>{actual}%</strong>
        </span>
        <span className={variance.badgeClass} style={{ fontSize: 10.5 }}>
          {variance.label}
        </span>
      </div>

      {/* Planned Bar */}
      <div>
        <div className="progress-bar" style={{ height: compact ? 5 : 7, background: '#e8eef5' }}>
          <div
            style={{
              width: `${planned}%`,
              height: '100%',
              background: '#64748b',
              borderRadius: 999,
              transition: 'width 0.3s ease',
            }}
            title={`Planned Progress: ${planned}%`}
          />
        </div>
      </div>

      {/* Actual Bar */}
      <div>
        <div className="progress-bar" style={{ height: compact ? 6 : 8 }}>
          <div
            className={`progress-fill ${
              actual >= planned ? 'green' : planned - actual >= 15 ? 'red' : 'yellow'
            }`}
            style={{ width: `${actual}%`, transition: 'width 0.3s ease' }}
            title={`Actual Progress: ${actual}%`}
          />
        </div>
      </div>
    </div>
  );
};

export default PlannedVsActualCard;

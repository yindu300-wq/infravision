import React from 'react';

interface ProgressBarProps {
  value: number; // 0-100
  color?: 'green' | 'yellow' | 'red' | 'blue';
}

const ProgressBar: React.FC<ProgressBarProps> = ({ value, color }) => {
  const resolvedColor =
    color ??
    (value >= 70 ? 'green' : value >= 40 ? 'yellow' : 'red');

  return (
    <div className="progress-bar">
      <div
        className={`progress-fill progress-fill-${resolvedColor}`}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
};

export default ProgressBar;

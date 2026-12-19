import React from 'react';
import { RiskLevel } from '../types';

interface RiskBadgeProps {
  level: RiskLevel;
}

const RiskBadge: React.FC<RiskBadgeProps> = ({ level }) => {
  const cls =
    level === 'Low'
      ? 'badge-success'
      : level === 'Medium'
      ? 'badge-warning'
      : 'badge-danger';

  return <span className={`badge ${cls}`}>{level}</span>;
};

export default RiskBadge;

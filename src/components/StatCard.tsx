import React, { ReactNode } from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: ReactNode;
  iconBg?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string | number;
  trendLabel?: string;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  iconBg,
  trend,
  trendValue,
  trendLabel,
}) => {
  const trendClass =
    trend === 'up'
      ? 'trend-up'
      : trend === 'down'
      ? 'trend-down'
      : 'trend-neutral';

  const TrendIcon =
    trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;

  return (
    <div className="stat-card">
      <div className="stat-icon" style={iconBg ? { background: iconBg } : undefined}>
        {icon}
      </div>
      <div className="stat-number">{value}</div>
      <div className="stat-label">{title}</div>
      {subtitle && <div className="stat-subtitle">{subtitle}</div>}
      {trend && (
        <div className={`stat-trend ${trendClass}`}>
          <TrendIcon size={14} />
          <span>
            {trendValue !== undefined ? trendValue : ''}
            {trendLabel ? ` ${trendLabel}` : ''}
          </span>
        </div>
      )}
    </div>
  );
};

export default StatCard;

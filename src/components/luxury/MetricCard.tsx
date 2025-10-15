import { LucideIcon } from 'lucide-react';
import { ReactNode } from 'react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  visualization?: ReactNode;
  size?: 'small' | 'medium' | 'large';
}

export function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendValue,
  visualization,
  size = 'medium',
}: MetricCardProps) {
  const getTrendColor = () => {
    if (trend === 'up') return 'text-green-400';
    if (trend === 'down') return 'text-luxury-crimson';
    return 'text-luxury-fog';
  };

  return (
    <div className={`luxury-card luxury-card-hover ${
      size === 'small' ? 'p-4' :
      size === 'large' ? 'p-8' :
      'p-6'
    }`}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-heading text-lg text-luxury-fog tracking-wider uppercase mb-1">
            {title}
          </h3>
          {subtitle && (
            <p className="text-luxury-fog/60 text-xs">
              {subtitle}
            </p>
          )}
        </div>

        <div className="w-10 h-10 rounded-lg bg-luxury-steel flex items-center justify-center">
          <Icon className="w-5 h-5 text-luxury-crimson" />
        </div>
      </div>

      <div className="mb-3">
        <div className="font-data text-4xl font-bold text-luxury-ivory">
          {value}
        </div>
        {trend && trendValue && (
          <div className={`text-sm font-medium mt-1 ${getTrendColor()}`}>
            {trend === 'up' && '↑ '}
            {trend === 'down' && '↓ '}
            {trendValue}
          </div>
        )}
      </div>

      {visualization && (
        <div className="mt-4">
          {visualization}
        </div>
      )}
    </div>
  );
}

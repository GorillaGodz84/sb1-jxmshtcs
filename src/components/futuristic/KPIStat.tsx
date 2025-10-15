import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface KPIStatProps {
  value: string | number;
  label: string;
  delta?: number;
  deltaLabel?: string;
  icon?: LucideIcon;
  trend?: 'up' | 'down' | 'neutral';
}

export function KPIStat({
  value,
  label,
  delta,
  deltaLabel,
  icon: Icon,
  trend,
}: KPIStatProps) {
  const getTrendColor = () => {
    if (!trend) return 'text-[var(--chrome)]';
    return trend === 'up' ? 'text-green-400' : trend === 'down' ? 'text-red-400' : 'text-[var(--chrome)]';
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: [0.34, 1.56, 0.64, 1] }}
      className="relative"
    >
      <div className="flex items-start justify-between mb-3">
        {Icon && (
          <div className="w-12 h-12 rounded-xl bg-[var(--accent)]/10 border border-[var(--accent)]/30 flex items-center justify-center chrome-frame">
            <Icon className="w-6 h-6 text-[var(--accent)]" strokeWidth={2} />
          </div>
        )}
      </div>

      <motion.div
        className="text-4xl font-black text-white font-mono mb-2"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        {value}
      </motion.div>

      <div className="text-sm text-[var(--chrome)] uppercase tracking-wider font-medium mb-3">
        {label}
      </div>

      {(delta !== undefined || deltaLabel) && (
        <div className="flex items-center gap-2">
          {delta !== undefined && (
            <span
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-bold ${getTrendColor()} bg-black/40`}
            >
              {trend === 'up' && '▲'}
              {trend === 'down' && '▼'}
              {trend === 'neutral' && '─'}
              {Math.abs(delta)}%
            </span>
          )}
          {deltaLabel && (
            <span className="text-xs text-[var(--chrome)]/60">{deltaLabel}</span>
          )}
        </div>
      )}
    </motion.div>
  );
}

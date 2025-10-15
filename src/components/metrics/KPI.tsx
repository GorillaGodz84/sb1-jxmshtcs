import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { getScoreColor } from '../../lib/metrics';

interface KPIProps {
  title: string;
  value: number;
  previousValue?: number;
  icon?: React.ReactNode;
  delay?: number;
  description?: string;
}

export function KPI({ title, value, previousValue, icon, delay = 0, description }: KPIProps) {
  const trend = previousValue !== undefined ? value - previousValue : 0;
  const trendPercent = previousValue && previousValue !== 0
    ? ((trend / previousValue) * 100).toFixed(1)
    : '0.0';

  const scoreColor = getScoreColor(value);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      className="relative p-7 rounded-2xl bg-gradient-to-br from-[#0a0a0a] to-black border border-white/10 hover:border-white/20 transition-all duration-500 group h-full flex flex-col"
    >
      <div className="flex items-start justify-between mb-5">
        <div className="flex items-center gap-3">
          {icon && (
            <div className="p-2.5 rounded-lg bg-white/5 group-hover:bg-white/10 transition-colors duration-300">
              {icon}
            </div>
          )}
          <div className="text-white/50 text-xs uppercase tracking-[0.15em] font-bold">
            {title}
          </div>
        </div>
        {previousValue !== undefined && (
          <div className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-1.5 rounded-lg bg-white/5 ${
            trend > 0 ? 'text-green-400' : trend < 0 ? 'text-red-400' : 'text-white/50'
          }`}>
            {trend > 0 ? <TrendingUp size={13} /> : trend < 0 ? <TrendingDown size={13} /> : <Minus size={13} />}
            {Math.abs(parseFloat(trendPercent))}%
          </div>
        )}
      </div>

      <div className="flex items-end gap-3 mb-4">
        <div
          className="text-6xl font-black gg-heading leading-none"
          style={{ color: scoreColor }}
        >
          {value}
        </div>
        <div className="text-white/30 text-base font-medium mb-2">/100</div>
      </div>

      {description && (
        <div className="text-white/40 text-xs leading-relaxed mb-3 flex-1">
          {description}
        </div>
      )}

      {previousValue !== undefined && (
        <div className="mt-auto text-xs text-white/30 font-medium">
          Previous: {previousValue}
        </div>
      )}

      <div
        className="absolute bottom-0 left-0 right-0 h-1 rounded-b-2xl transition-all duration-500 group-hover:h-1.5"
        style={{
          background: `linear-gradient(to right, transparent 0%, ${scoreColor} ${value}%, transparent ${value}%)`,
        }}
      />
    </motion.div>
  );
}

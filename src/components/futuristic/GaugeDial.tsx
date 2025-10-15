import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface GaugeDialProps {
  value: number;
  maxValue?: number;
  label: string;
  sub?: string;
  trend?: 'up' | 'down' | 'neutral';
  size?: number;
}

export function GaugeDial({
  value,
  maxValue = 100,
  label,
  sub,
  trend,
  size = 180,
}: GaugeDialProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const percentage = Math.min((value / maxValue) * 100, 100);
  const circumference = 2 * Math.PI * 70;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDisplayValue(value);
    }, 100);
    return () => clearTimeout(timer);
  }, [value]);

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          className="transform -rotate-90"
          width={size}
          height={size}
          viewBox="0 0 180 180"
        >
          <circle
            cx="90"
            cy="90"
            r="70"
            fill="none"
            stroke="rgba(200, 201, 204, 0.1)"
            strokeWidth="8"
          />

          <motion.circle
            cx="90"
            cy="90"
            r="70"
            fill="none"
            stroke="url(#redGradient)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1, ease: [0.34, 1.56, 0.64, 1] }}
            style={{
              filter: 'drop-shadow(0 0 8px rgba(225, 6, 0, 0.6))',
            }}
          />

          <defs>
            <linearGradient id="redGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E10600" />
              <stop offset="100%" stopColor="#C1121F" />
            </linearGradient>
          </defs>

          {[...Array(12)].map((_, i) => {
            const angle = (i * 30 * Math.PI) / 180;
            const x1 = 90 + 75 * Math.cos(angle);
            const y1 = 90 + 75 * Math.sin(angle);
            const x2 = 90 + 70 * Math.cos(angle);
            const y2 = 90 + 70 * Math.sin(angle);
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="rgba(200, 201, 204, 0.3)"
                strokeWidth="1"
              />
            );
          })}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.div
            className="text-5xl font-black text-white font-mono"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
          >
            {Math.round(displayValue)}
          </motion.div>
          {sub && (
            <div className="text-xs text-[var(--chrome)] uppercase tracking-wider mt-1">
              {sub}
            </div>
          )}
        </div>

        <div className="absolute top-2 right-2">
          <div className="red-pulse-dot w-2 h-2" />
        </div>
      </div>

      <div className="mt-4 text-center">
        <div className="text-sm font-bold text-[var(--chrome)] uppercase tracking-wider">
          {label}
        </div>
        {trend && (
          <div className="flex items-center justify-center gap-1 mt-2">
            <span
              className={`text-xs font-bold ${
                trend === 'up'
                  ? 'text-green-400'
                  : trend === 'down'
                  ? 'text-red-400'
                  : 'text-[var(--chrome)]'
              }`}
            >
              {trend === 'up' ? '▲' : trend === 'down' ? '▼' : '─'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

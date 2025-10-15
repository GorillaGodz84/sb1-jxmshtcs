import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { ScanMetric } from '../../types';
import { Reveal } from '../motion/Reveal';
import { Check } from 'lucide-react';
import { MetricKey, metricLabels } from '../../lib/metrics';

interface EvolutionTrackerProps {
  metrics: ScanMetric[];
}

type MetricConfig = {
  key: MetricKey;
  label: string;
  color: string;
  dataKey: string;
};

const metricConfigs: MetricConfig[] = [
  { key: 'godzScore', label: 'Godz Score™', color: '#c1121f', dataKey: 'Godz Score™' },
  { key: 'brandClarity', label: 'Brand Clarity', color: '#3b82f6', dataKey: 'Brand Clarity' },
  { key: 'visualPower', label: 'Visual Power', color: '#10b981', dataKey: 'Visual Power' },
  { key: 'conversionEfficiency', label: 'Conversion', color: '#eab308', dataKey: 'Conversion' },
  { key: 'messageResonance', label: 'Message', color: '#8b5cf6', dataKey: 'Message' },
  { key: 'growthPotential', label: 'Growth', color: '#ec4899', dataKey: 'Growth' },
];

export function EvolutionTracker({ metrics }: EvolutionTrackerProps) {
  const [selectedMetrics, setSelectedMetrics] = useState<Set<MetricKey>>(
    new Set(['godzScore', 'brandClarity', 'visualPower'])
  );

  const toggleMetric = (key: MetricKey) => {
    const newSelected = new Set(selectedMetrics);
    if (newSelected.has(key)) {
      if (newSelected.size > 1) {
        newSelected.delete(key);
      }
    } else {
      newSelected.add(key);
    }
    setSelectedMetrics(newSelected);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
  };

  const chartData = metrics.map(m => ({
    date: formatDate(m.date),
    'Brand Clarity': m.brandClarity,
    'Visual Power': m.visualPower,
    'Conversion': m.conversionEfficiency,
    'Message': m.messageResonance,
    'Growth': m.growthPotential,
    'Godz Score™': m.godzScore,
  }));

  const visibleMetrics = metricConfigs.filter(m => selectedMetrics.has(m.key));

  return (
    <Reveal delay={0.2}>
      <div className="relative p-10 rounded-3xl bg-gradient-to-br from-[#0a0a0a] to-black border border-white/10">
        <div className="mb-8 flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-4 mb-3">
              <div className="text-gg-silver/60 text-xs uppercase tracking-[0.3em] font-bold">
                Evolution Tracker™
              </div>
              <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-blue-500/10 border border-blue-500/30">
                <div className="h-1.5 w-1.5 rounded-full bg-blue-400"></div>
                <span className="text-blue-400 text-[10px] font-bold uppercase tracking-wider">
                  From Scans
                </span>
              </div>
            </div>
            <h2 className="text-4xl font-black text-white gg-heading tracking-tight mb-2">
              Historical Performance
            </h2>
            <p className="text-white/40 text-sm">
              Select metrics to track your brand evolution over time
            </p>
          </div>
        </div>

        <div className="mb-8 flex flex-wrap gap-3">
          {metricConfigs.map((metric) => {
            const isSelected = selectedMetrics.has(metric.key);
            return (
              <button
                key={metric.key}
                onClick={() => toggleMetric(metric.key)}
                className={`
                  px-5 py-3 rounded-xl font-bold text-xs uppercase tracking-wider
                  transition-all duration-300 flex items-center gap-2.5
                  border-2 hover:scale-105
                  ${isSelected
                    ? 'bg-white/10 border-white/30 shadow-[0_0_20px_rgba(255,255,255,0.15)]'
                    : 'bg-white/5 border-white/10 hover:border-white/20'
                  }
                `}
                style={{
                  color: isSelected ? metric.color : 'rgba(255,255,255,0.5)',
                }}
              >
                <div
                  className={`
                    w-5 h-5 rounded-md border-2 flex items-center justify-center
                    transition-all duration-300
                    ${isSelected ? 'bg-current border-current' : 'border-white/20'}
                  `}
                >
                  {isSelected && <Check size={12} className="text-black" strokeWidth={3} />}
                </div>
                {metric.label}
              </button>
            );
          })}
        </div>

        <ResponsiveContainer width="100%" height={450}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis
              dataKey="date"
              stroke="rgba(255,255,255,0.3)"
              style={{ fontSize: '13px', fontWeight: 500 }}
              tick={{ fill: 'rgba(255,255,255,0.5)' }}
            />
            <YAxis
              stroke="rgba(255,255,255,0.3)"
              style={{ fontSize: '13px', fontWeight: 500 }}
              tick={{ fill: 'rgba(255,255,255,0.5)' }}
              domain={[0, 100]}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0a0a0a',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '16px',
                padding: '16px',
                boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
              }}
              labelStyle={{ color: '#fff', fontWeight: 'bold', marginBottom: '12px', fontSize: '13px' }}
              itemStyle={{ color: '#fff', fontSize: '13px', padding: '4px 0' }}
            />
            <Legend
              wrapperStyle={{ paddingTop: '24px', fontSize: '13px' }}
              iconType="line"
            />
            {visibleMetrics.map((metric) => (
              <Line
                key={metric.key}
                type="monotone"
                dataKey={metric.dataKey}
                stroke={metric.color}
                strokeWidth={metric.key === 'godzScore' ? 3 : 2.5}
                dot={{ fill: metric.color, r: metric.key === 'godzScore' ? 5 : 4 }}
                activeDot={{ r: metric.key === 'godzScore' ? 8 : 7 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
          {metrics.length >= 2 && (
            <>
              <div className="p-6 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-all duration-300">
                <div className="text-white/40 text-xs uppercase tracking-wider font-bold mb-2">Since Last Scan</div>
                <div className={`text-3xl font-black gg-heading ${
                  metrics[metrics.length - 1].godzScore - metrics[metrics.length - 2].godzScore > 0
                    ? 'text-green-400'
                    : 'text-red-400'
                }`}>
                  {metrics[metrics.length - 1].godzScore - metrics[metrics.length - 2].godzScore > 0 ? '+' : ''}
                  {metrics[metrics.length - 1].godzScore - metrics[metrics.length - 2].godzScore}
                </div>
              </div>
              <div className="p-6 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-all duration-300">
                <div className="text-white/40 text-xs uppercase tracking-wider font-bold mb-2">Overall Trend</div>
                <div className="flex items-center gap-3">
                  <div className="text-3xl">
                    {metrics[metrics.length - 1].godzScore > metrics[0].godzScore ? '📈' : '📉'}
                  </div>
                  <div className={`text-xl font-bold ${
                    metrics[metrics.length - 1].godzScore > metrics[0].godzScore
                      ? 'text-green-400'
                      : 'text-red-400'
                  }`}>
                    {metrics[metrics.length - 1].godzScore > metrics[0].godzScore ? 'Upward' : 'Downward'}
                  </div>
                </div>
              </div>
              <div className="p-6 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-all duration-300">
                <div className="text-white/40 text-xs uppercase tracking-wider font-bold mb-2">Peak Score</div>
                <div className="text-3xl font-black text-white gg-heading">
                  {Math.max(...metrics.map(m => m.godzScore))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </Reveal>
  );
}

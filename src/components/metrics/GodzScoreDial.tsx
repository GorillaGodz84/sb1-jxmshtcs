import { motion } from 'framer-motion';
import { getScoreColor, getScoreLabel, metricDescriptions } from '../../lib/metrics';
import { Reveal } from '../motion/Reveal';

interface GodzScoreDialProps {
  score: number;
  previousScore?: number;
}

export function GodzScoreDial({ score, previousScore }: GodzScoreDialProps) {
  const normalizedScore = Math.max(0, Math.min(100, score));
  const radius = 140;
  const strokeWidth = 18;
  const center = radius + strokeWidth;
  const circumference = 2 * Math.PI * radius;
  const progress = (normalizedScore / 100) * circumference;

  const scoreColor = getScoreColor(score);
  const scoreLabel = getScoreLabel(score);

  const trend = previousScore ? score - previousScore : 0;
  const trendPercent = previousScore && previousScore !== 0
    ? ((trend / previousScore) * 100).toFixed(1)
    : '0.0';

  return (
    <Reveal delay={0.1}>
      <div className="relative p-10 rounded-3xl bg-gradient-to-br from-[#0a0a0a] to-black border border-white/10 flex flex-col items-center h-full">
        <div className="text-gg-silver/60 text-xs uppercase tracking-[0.3em] font-bold mb-4 text-center">
          Godz Score™
        </div>

        <div className="relative mb-6" style={{ width: center * 2, height: center * 2 }}>
          <svg width={center * 2} height={center * 2} className="transform -rotate-90">
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.05)"
              strokeWidth={strokeWidth}
            />
            <motion.circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={scoreColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: circumference - progress }}
              transition={{ duration: 1.5, ease: 'easeOut' }}
              style={{
                filter: `drop-shadow(0 0 16px ${scoreColor}80)`,
              }}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="text-8xl font-black text-white gg-heading leading-none"
            >
              {normalizedScore}
            </motion.div>
            <div
              className="text-base font-bold uppercase tracking-[0.15em] mt-3"
              style={{ color: scoreColor }}
            >
              {scoreLabel}
            </div>
          </div>
        </div>

        <p className="text-white/40 text-sm text-center leading-relaxed mb-6 px-4">
          {metricDescriptions.godzScore}
        </p>

        {previousScore !== undefined && (
          <div className="mb-6 px-5 py-4 rounded-xl bg-white/5 border border-white/10 w-full">
            <div className="text-white/40 text-xs uppercase tracking-wider font-bold mb-2 text-center">
              Since Last Scan
            </div>
            <div className="flex items-center justify-center gap-2">
              <span
                className={`text-2xl font-black gg-heading ${trend > 0 ? 'text-green-400' : trend < 0 ? 'text-red-400' : 'text-white/50'}`}
              >
                {trend > 0 ? '↑' : trend < 0 ? '↓' : '→'} {Math.abs(trend)}
              </span>
              <span className="text-white/50 text-sm">
                ({trendPercent}%)
              </span>
            </div>
          </div>
        )}

        <div className="mt-auto grid grid-cols-2 gap-4 w-full">
          <div className="p-5 rounded-xl bg-white/5 border border-white/10 text-center hover:border-white/20 transition-all duration-300">
            <div className="text-white/40 text-xs uppercase tracking-wider font-bold mb-2">Target</div>
            <div className="text-2xl font-black text-gg-silver gg-heading">90+</div>
          </div>
          <div className="p-5 rounded-xl bg-white/5 border border-white/10 text-center hover:border-white/20 transition-all duration-300">
            <div className="text-white/40 text-xs uppercase tracking-wider font-bold mb-2">To Elite</div>
            <div className="text-2xl font-black text-gg-silver gg-heading">{Math.max(0, 90 - score)}</div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

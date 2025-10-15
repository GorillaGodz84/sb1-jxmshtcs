import { useEffect, useState } from 'react';

interface BrandGravityDialProps {
  score: number;
  maxScore?: number;
  label?: string;
}

export function BrandGravityDial({ score, maxScore = 100, label = 'Brand Gravity Index' }: BrandGravityDialProps) {
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDisplayScore(score);
    }, 200);
    return () => clearTimeout(timer);
  }, [score]);

  const percentage = (displayScore / maxScore) * 100;
  const circumference = 2 * Math.PI * 90;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="floating-panel p-12 flex flex-col items-center relative overflow-hidden group">
      {/* Ambient glow background */}
      <div className="absolute inset-0 bg-gradient-radial from-luxury-crimson/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>

      {/* Metallic reflection overlay */}
      <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/5 to-transparent pointer-events-none"></div>

      <h3 className="font-heading text-2xl text-luxury-ivory/80 tracking-[0.2em] uppercase mb-8 relative z-10">
        {label}
      </h3>

      <div className="relative w-64 h-64 animate-float">
        {/* Outer glow ring */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-luxury-crimson/20 via-transparent to-luxury-crimson/10 blur-2xl animate-pulse-glow"></div>

        {/* Main dial SVG */}
        <svg className="transform -rotate-90 w-full h-full relative z-10 drop-shadow-2xl">
          {/* Background track with metallic gradient */}
          <defs>
            <linearGradient id="trackGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1C1C1C" stopOpacity="1" />
              <stop offset="50%" stopColor="#0E0E0E" stopOpacity="1" />
              <stop offset="100%" stopColor="#161616" stopOpacity="1" />
            </linearGradient>
            <linearGradient id="crimsonGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#D72638" stopOpacity="1" />
              <stop offset="50%" stopColor="#FF4458" stopOpacity="1" />
              <stop offset="100%" stopColor="#D72638" stopOpacity="1" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          {/* Track shadow */}
          <circle
            cx="128"
            cy="128"
            r="90"
            stroke="url(#trackGradient)"
            strokeWidth="12"
            fill="none"
            opacity="0.5"
          />

          {/* Active progress arc */}
          <circle
            cx="128"
            cy="128"
            r="90"
            stroke="url(#crimsonGradient)"
            strokeWidth="12"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-[1500ms] ease-out"
            strokeLinecap="round"
            filter="url(#glow)"
          />

          {/* Inner metallic rim */}
          <circle
            cx="128"
            cy="128"
            r="78"
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth="1"
            fill="none"
          />

          {/* Outer metallic rim */}
          <circle
            cx="128"
            cy="128"
            r="102"
            stroke="rgba(255, 255, 255, 0.05)"
            strokeWidth="1"
            fill="none"
          />
        </svg>

        {/* Center display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="relative">
            {/* Score shadow */}
            <div className="font-data text-8xl font-bold text-luxury-crimson/20 absolute top-1 left-1">
              {Math.round(displayScore)}
            </div>
            {/* Main score */}
            <div className="font-data text-8xl font-bold text-luxury-ivory relative bg-gradient-to-b from-luxury-ivory via-luxury-ivory to-luxury-fog bg-clip-text text-transparent drop-shadow-2xl">
              {Math.round(displayScore)}
            </div>
          </div>
          <div className="font-body text-sm text-luxury-fog/60 uppercase tracking-[0.3em] mt-2">
            / {maxScore}
          </div>
        </div>
      </div>

      <div className="mt-8 flex items-center gap-3 relative z-10">
        <div className="w-2.5 h-2.5 rounded-full bg-luxury-crimson animate-pulse-glow shadow-lg shadow-luxury-crimson/50"></div>
        <span className="text-luxury-fog text-sm uppercase tracking-[0.2em] font-medium">
          System Pulse: Active
        </span>
      </div>
    </div>
  );
}

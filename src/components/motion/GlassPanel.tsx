import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface GlassPanelProps {
  children: ReactNode;
  className?: string;
  glow?: boolean;
  delay?: number;
}

export function GlassPanel({ children, className = '', glow = false, delay = 0 }: GlassPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay }}
      className={`relative backdrop-blur-xl bg-alpha-black/40 border border-alpha-silver/20 rounded-2xl overflow-hidden ${className} ${glow ? 'animate-pulse-energy' : ''}`}
      style={{
        boxShadow: glow
          ? '0 0 30px rgba(225, 6, 0, 0.3), inset 0 0 60px rgba(192, 192, 192, 0.05)'
          : '0 8px 32px rgba(0, 0, 0, 0.4), inset 0 0 60px rgba(192, 192, 192, 0.05)',
      }}
    >
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            linear-gradient(rgba(192, 192, 192, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(192, 192, 192, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '20px 20px',
        }}
      />

      <div
        className="absolute inset-0 opacity-20 animate-holographic"
        style={{
          background: 'linear-gradient(135deg, transparent 0%, rgba(225, 6, 0, 0.1) 25%, rgba(192, 192, 192, 0.2) 50%, rgba(225, 6, 0, 0.1) 75%, transparent 100%)',
          backgroundSize: '200% 200%',
        }}
      />

      {glow && (
        <div className="absolute inset-0 animate-circuit-pulse">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-alpha-red to-transparent opacity-50" />
          <div className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-alpha-red to-transparent opacity-50" />
          <div className="absolute top-0 left-0 w-[2px] h-full bg-gradient-to-b from-transparent via-alpha-red to-transparent opacity-50" />
          <div className="absolute top-0 right-0 w-[2px] h-full bg-gradient-to-b from-transparent via-alpha-red to-transparent opacity-50" />
        </div>
      )}

      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}

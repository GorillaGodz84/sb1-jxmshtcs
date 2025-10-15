import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface GlassCardProps {
  children: ReactNode;
  title?: string;
  toolbar?: ReactNode;
  footer?: ReactNode;
  hover?: boolean;
  className?: string;
}

export function GlassCard({
  children,
  title,
  toolbar,
  footer,
  hover = true,
  className = '',
}: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
      className={`bg-black/40 backdrop-blur-2xl border border-[#C0C0C0]/20 rounded-3xl p-8 relative overflow-hidden ${
        hover ? 'hover:border-[#E10600]/30 transition-all shadow-xl' : ''
      } ${className}`}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-[#E10600]/5 via-transparent to-transparent pointer-events-none" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#C0C0C0]/30 to-transparent" />

      {(title || toolbar) && (
        <div className="flex items-center justify-between mb-6 relative z-10">
          {title && (
            <h3 className="text-xl font-black text-white uppercase tracking-wider font-['Orbitron']">
              {title}
            </h3>
          )}
          {toolbar && <div className="flex items-center gap-2">{toolbar}</div>}
        </div>
      )}

      <div className="relative z-10">
        {children}
      </div>

      {footer && (
        <div className="mt-6 pt-6 border-t border-[#C0C0C0]/10 relative z-10">
          {footer}
        </div>
      )}
    </motion.div>
  );
}

import { ButtonHTMLAttributes, ReactNode } from 'react';
import { motion } from 'framer-motion';

interface NeonButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
  children: ReactNode;
  magnetic?: boolean;
}

export function NeonButton({
  variant = 'primary',
  children,
  magnetic = true,
  className = '',
  ...props
}: NeonButtonProps) {
  const isPrimary = variant === 'primary';
  const baseClasses = isPrimary
    ? 'bg-gradient-to-r from-[#E10600] to-red-600 text-white border border-[#E10600]/50 hover:shadow-2xl hover:shadow-[#E10600]/50'
    : 'bg-black/60 backdrop-blur-xl border-2 border-[#C0C0C0]/30 text-[#C0C0C0] hover:text-white hover:border-[#C0C0C0]/50 hover:bg-black/80';

  return (
    <motion.button
      className={`${baseClasses} px-6 py-4 rounded-xl font-bold uppercase tracking-wider text-sm transition-all font-['Inter'] ${className}`}
      whileHover={magnetic ? { scale: 1.02 } : undefined}
      whileTap={{ scale: 0.98 }}
      {...props}
    >
      {children}
    </motion.button>
  );
}

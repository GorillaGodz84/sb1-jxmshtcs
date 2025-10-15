import { ReactNode } from 'react';

interface SilverFrameProps {
  children: ReactNode;
  className?: string;
}

export function SilverFrame({ children, className = '' }: SilverFrameProps) {
  return (
    <div className={`relative group ${className}`}>
      <div className="absolute -inset-[1px] bg-gradient-to-r from-zinc-700/60 via-white/10 to-zinc-700/40 rounded-3xl opacity-75 group-hover:opacity-100 transition-opacity duration-500" />
      <div className="relative bg-black/70 backdrop-blur-xl rounded-3xl overflow-hidden">
        {children}
      </div>
    </div>
  );
}

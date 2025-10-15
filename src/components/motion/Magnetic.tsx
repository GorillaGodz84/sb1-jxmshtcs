import { ReactNode, useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface MagneticProps {
  children: ReactNode;
  className?: string;
  intensity?: number;
  glowColor?: string;
}

export function Magnetic({ children, className = '', intensity = 0.3, glowColor = 'rgba(225,6,0,0.25)' }: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const deltaX = (e.clientX - centerX) * intensity;
    const deltaY = (e.clientY - centerY) * intensity;
    setPosition({ x: deltaX, y: deltaY });
  };

  const handleMouseLeave = () => {
    setPosition({ x: 0, y: 0 });
  };

  return (
    <motion.div
      ref={ref}
      className={`relative ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: position.x, y: position.y }}
      transition={{ type: 'spring', stiffness: 150, damping: 15, mass: 0.1 }}
    >
      <div
        className="absolute inset-0 rounded-sm opacity-0 hover:opacity-100 transition-opacity duration-300 blur-xl"
        style={{ background: `radial-gradient(circle at center, ${glowColor} 0%, transparent 70%)` }}
      />
      {children}
    </motion.div>
  );
}

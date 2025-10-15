import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export function MagneticCursor() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [trail, setTrail] = useState<Array<{ x: number; y: number; id: number }>>([]);

  useEffect(() => {
    let trailId = 0;

    const updateMousePosition = (e: MouseEvent) => {
      const newPosition = { x: e.clientX, y: e.clientY };
      setMousePosition(newPosition);

      setTrail((prev) => {
        const newTrail = [...prev, { ...newPosition, id: trailId++ }];
        return newTrail.slice(-8);
      });
    };

    window.addEventListener('mousemove', updateMousePosition);

    return () => {
      window.removeEventListener('mousemove', updateMousePosition);
    };
  }, []);

  return (
    <>
      {trail.map((point, index) => (
        <motion.div
          key={point.id}
          className="fixed pointer-events-none z-50"
          style={{
            left: point.x,
            top: point.y,
            width: 8 - index,
            height: 8 - index,
            borderRadius: '50%',
            background: `linear-gradient(135deg, rgba(192, 192, 192, ${0.6 - index * 0.08}), rgba(225, 6, 0, ${0.4 - index * 0.05}))`,
            boxShadow: `0 0 ${8 - index}px rgba(192, 192, 192, ${0.6 - index * 0.08})`,
          }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ duration: 0.3 }}
        />
      ))}

      <motion.div
        className="fixed pointer-events-none z-50"
        style={{
          left: mousePosition.x - 6,
          top: mousePosition.y - 6,
          width: 12,
          height: 12,
          borderRadius: '50%',
          border: '2px solid rgba(192, 192, 192, 0.8)',
          background: 'rgba(225, 6, 0, 0.2)',
          boxShadow: '0 0 20px rgba(192, 192, 192, 0.6), 0 0 40px rgba(225, 6, 0, 0.4)',
        }}
        animate={{
          scale: [1, 1.2, 1],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    </>
  );
}

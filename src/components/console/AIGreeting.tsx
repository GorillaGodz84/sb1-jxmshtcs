import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Cpu } from 'lucide-react';

interface AIGreetingProps {
  userName?: string;
  alphaIndex?: number;
  onComplete?: () => void;
}

export function AIGreeting({ userName = 'Commander', alphaIndex = 0, onComplete }: AIGreetingProps) {
  const [displayText, setDisplayText] = useState('');
  const [currentLine, setCurrentLine] = useState(0);

  const lines = [
    `Welcome back, ${userName}.`,
    'Brand systems initialized.',
    `Your Alpha Index is ${alphaIndex > 0 ? `stabilizing at ${alphaIndex}` : 'calibrating'}.`,
    'Running realignment diagnostics...',
  ];

  useEffect(() => {
    if (currentLine >= lines.length) {
      const timer = setTimeout(() => {
        onComplete?.();
      }, 1500);
      return () => clearTimeout(timer);
    }

    const fullText = lines[currentLine];
    let charIndex = 0;

    const typeInterval = setInterval(() => {
      if (charIndex <= fullText.length) {
        setDisplayText(fullText.slice(0, charIndex));
        charIndex++;
      } else {
        clearInterval(typeInterval);
        setTimeout(() => {
          setCurrentLine((prev) => prev + 1);
          setDisplayText('');
        }, 800);
      }
    }, 40);

    return () => clearInterval(typeInterval);
  }, [currentLine, lines, onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-alpha-black"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(225,6,0,0.15),transparent_70%)]" />

      <div className="relative z-10 max-w-2xl mx-auto px-8">
        <motion.div
          animate={{
            scale: [1, 1.05, 1],
            rotate: [0, 360],
          }}
          transition={{
            scale: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
            rotate: { duration: 20, repeat: Infinity, ease: 'linear' },
          }}
          className="mb-12 flex justify-center"
        >
          <div className="relative">
            <Cpu className="w-24 h-24 text-alpha-red" strokeWidth={1} />
            <div className="absolute inset-0 bg-alpha-red blur-3xl opacity-40 animate-pulse-energy" />
          </div>
        </motion.div>

        <div className="space-y-4">
          {lines.map((line, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{
                opacity: index <= currentLine ? 1 : 0.3,
                x: index <= currentLine ? 0 : -20,
              }}
              className="text-center"
            >
              <p className="text-alpha-silver font-data text-lg tracking-wider">
                {index === currentLine ? displayText : index < currentLine ? line : ''}
                {index === currentLine && (
                  <motion.span
                    animate={{ opacity: [1, 0] }}
                    transition={{ duration: 0.5, repeat: Infinity }}
                    className="inline-block w-2 h-5 ml-1 bg-alpha-red"
                  />
                )}
              </p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: (currentLine + 1) / lines.length }}
          className="mt-12 h-1 bg-gradient-to-r from-alpha-red via-alpha-silver to-alpha-white rounded-full"
        />
      </div>
    </motion.div>
  );
}

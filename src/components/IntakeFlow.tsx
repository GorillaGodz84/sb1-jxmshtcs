import { useState } from 'react';
import { ScanMode } from '../types';
import { getQuestionsForMode, IntakeQuestion } from '../services/intakeService';
import { ArrowRight, Home } from 'lucide-react';

interface IntakeFlowProps {
  mode: ScanMode;
  onComplete: (data: Record<string, any>) => void;
  onCancel?: () => void;
}

export function IntakeFlow({ mode, onComplete, onCancel }: IntakeFlowProps) {
  const questions = getQuestionsForMode(mode);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [currentAnswer, setCurrentAnswer] = useState('');

  const currentQuestion = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;

  // Theme colors based on mode
  const getThemeColors = () => {
    switch (mode) {
      case 'scan':
        return {
          primary: '#C0C0C0',
          secondary: 'rgba(192, 192, 192, 0.4)',
          glow: 'rgba(192, 192, 192, 0.3)',
          name: 'SILVER'
        };
      case 'fullbreakdown':
        return {
          primary: '#E10600',
          secondary: 'rgba(225, 6, 0, 0.4)',
          glow: 'rgba(225, 6, 0, 0.3)',
          name: 'RED'
        };
      case 'alphaedition':
        return {
          primary: '#D4AF37',
          secondary: 'rgba(212, 175, 55, 0.4)',
          glow: 'rgba(212, 175, 55, 0.3)',
          name: 'GOLD'
        };
      default:
        return {
          primary: '#E10600',
          secondary: 'rgba(225, 6, 0, 0.4)',
          glow: 'rgba(225, 6, 0, 0.3)',
          name: 'RED'
        };
    }
  };

  const theme = getThemeColors();

  const handleNext = () => {
    if (!currentAnswer.trim() && currentQuestion.required) return;

    let processedAnswer = currentAnswer;
    if (currentQuestion.field === 'socials' || currentQuestion.field === 'offer_urls') {
      processedAnswer = currentAnswer.split('\n').filter(url => url.trim());
    }

    const newAnswers = { ...answers, [currentQuestion.field]: processedAnswer };
    setAnswers(newAnswers);

    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setCurrentAnswer('');
    } else {
      onComplete(newAnswers);
    }
  };

  const handleBack = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      const prevQuestion = questions[currentIndex - 1];
      const prevAnswer = answers[prevQuestion.field] || '';
      setCurrentAnswer(Array.isArray(prevAnswer) ? prevAnswer.join('\n') : prevAnswer);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 sm:p-8 relative overflow-hidden">
      {/* Premium Textured Background */}
      <div className="absolute inset-0 gg-depth-bg" />
      <div className="absolute inset-0 gg-texture-overlay" />

      {/* Futuristic Glow Effects */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] opacity-20 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at center, ${theme.secondary} 0%, transparent 70%)`
        }}
      />

      <div className="max-w-3xl w-full relative z-10">
        {/* Header */}
        <div className="mb-16">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-black text-white mb-4 tracking-wider">
              {mode === 'scan' && 'QUICK SCAN'}
              {mode === 'fullbreakdown' && 'FULL BREAKDOWN'}
              {mode === 'alphaedition' && 'ALPHA STRATEGY EDITION'}
              {mode === 'socialscanner' && 'SOCIAL SCANNER AI'}
            </h1>
            <p className="text-[#C0C0C0] text-lg">
              {mode === 'scan' && '1-Page Business Blind Spot Report'}
              {mode === 'fullbreakdown' && '3-4 Page Deep Diagnostic Analysis'}
              {mode === 'alphaedition' && '6-9 Page Elite Strategy Blueprint'}
              {mode === 'socialscanner' && 'Instagram Intelligence Report'}
            </p>
          </div>
        </div>
        <div className="mb-8">
          <div className="text-center mb-10">
            <div className="text-[#C0C0C0]/60 text-xs uppercase tracking-[0.4em] mb-4 font-['Inter'] font-bold">
              Alpha Brand AI
            </div>
            <h1 className="text-5xl md:text-6xl font-black text-white font-['Orbitron'] mb-2" style={{
              textShadow: `0 0 40px ${theme.glow}, 0 0 80px ${theme.glow}`
            }}>
              EXECUTIVE INTAKE
            </h1>
          </div>

          {/* Futuristic Progress bar */}
          <div className="relative h-2 bg-black/60 backdrop-blur-xl rounded-full overflow-hidden border border-[#C0C0C0]/20">
            <div
              className="absolute inset-y-0 left-0 transition-all duration-500 ease-out rounded-full"
              style={{
                width: `${progress}%`,
                background: `linear-gradient(to right, ${theme.primary}, ${theme.secondary})`,
                boxShadow: `0 0 20px ${theme.glow}, inset 0 1px 0 rgba(255,255,255,0.3)`
              }}
            />
          </div>
          <p className="text-sm text-[#C0C0C0]/70 mt-5 text-center uppercase tracking-[0.3em] font-['Inter'] font-bold">
            Question {currentIndex + 1} / {questions.length}
          </p>
        </div>

        {/* Futuristic Question Card */}
        <div className="bg-black/40 backdrop-blur-2xl border rounded-3xl p-10 sm:p-14 mb-8 relative overflow-hidden shadow-2xl" style={{ borderColor: `${theme.primary}40` }}>
          <div className="absolute inset-0 pointer-events-none" style={{ background: `linear-gradient(to bottom right, ${theme.glow}, transparent, transparent)` }} />
          <div className="absolute top-0 left-0 right-0 h-px" style={{ background: `linear-gradient(to right, transparent, ${theme.primary}66, transparent)` }} />
          <div className="absolute bottom-0 left-0 right-0 h-px" style={{ background: `linear-gradient(to right, transparent, ${theme.primary}4D, transparent)` }} />

          <div className="relative z-10">
          <p className="text-2xl sm:text-3xl text-white mb-10 leading-relaxed font-['Inter'] font-light">
            {currentQuestion.question}
          </p>

          {currentQuestion.type === 'textarea' ? (
            <textarea
              value={currentAnswer}
              onChange={(e) => setCurrentAnswer(e.target.value)}
              placeholder={currentQuestion.placeholder}
              className="w-full bg-black/60 backdrop-blur-xl text-white px-7 py-5 border-2 rounded-2xl focus:outline-none transition-all min-h-[160px] font-['Inter'] text-lg placeholder:text-[#C0C0C0]/40"
              style={{
                borderColor: 'rgba(192, 192, 192, 0.2)',
                boxShadow: `0 0 0 0 ${theme.glow}`
              }}
              onFocus={(e) => {
                e.target.style.borderColor = theme.primary;
                e.target.style.boxShadow = `0 0 30px ${theme.glow}`;
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(192, 192, 192, 0.2)';
                e.target.style.boxShadow = '0 0 0 0 transparent';
              }}
              autoFocus
            />
          ) : currentQuestion.type === 'select' && currentQuestion.options ? (
            <select
              value={currentAnswer}
              onChange={(e) => setCurrentAnswer(e.target.value)}
              className="w-full bg-black/60 backdrop-blur-xl text-white px-7 py-5 border-2 rounded-2xl focus:outline-none transition-all font-['Inter'] text-lg"
              style={{
                borderColor: 'rgba(192, 192, 192, 0.2)',
                boxShadow: `0 0 0 0 ${theme.glow}`
              }}
              onFocus={(e) => {
                e.target.style.borderColor = theme.primary;
                e.target.style.boxShadow = `0 0 30px ${theme.glow}`;
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(192, 192, 192, 0.2)';
                e.target.style.boxShadow = '0 0 0 0 transparent';
              }}
              autoFocus
            >
              <option value="">Select an option...</option>
              {currentQuestion.options.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          ) : (
            <input
              type={currentQuestion.type || 'text'}
              value={currentAnswer}
              onChange={(e) => setCurrentAnswer(e.target.value)}
              placeholder={currentQuestion.placeholder}
              className="w-full bg-black/60 backdrop-blur-xl text-white px-7 py-5 border-2 rounded-2xl focus:outline-none transition-all font-['Inter'] text-lg placeholder:text-[#C0C0C0]/40"
              style={{
                borderColor: 'rgba(192, 192, 192, 0.2)',
                boxShadow: `0 0 0 0 ${theme.glow}`
              }}
              onFocus={(e) => {
                e.target.style.borderColor = theme.primary;
                e.target.style.boxShadow = `0 0 30px ${theme.glow}`;
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(192, 192, 192, 0.2)';
                e.target.style.boxShadow = '0 0 0 0 transparent';
              }}
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleNext();
                }
              }}
            />
          )}

          {/* Action Buttons */}
          <div className="flex gap-4 mt-12">
            {currentIndex > 0 && (
              <button
                onClick={handleBack}
                className="px-10 py-5 bg-black/60 backdrop-blur-xl text-[#C0C0C0] border-2 border-[#C0C0C0]/30 rounded-xl hover:border-[#C0C0C0]/50 hover:text-white hover:bg-black/80 transition-all uppercase tracking-[0.25em] text-sm font-bold font-['Inter']"
              >
                Back
              </button>
            )}
            <button
              onClick={handleNext}
              disabled={!currentAnswer.trim() && currentQuestion.required}
              className="flex-1 flex items-center justify-center gap-3 px-10 py-5 text-white font-black rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed uppercase tracking-[0.25em] text-sm font-['Inter'] border"
              style={{
                background: `linear-gradient(to right, ${theme.primary}, ${theme.secondary})`,
                borderColor: `${theme.primary}80`,
                boxShadow: `0 0 15px ${theme.glow}`
              }}
              onMouseEnter={(e) => {
                if (!e.currentTarget.disabled) {
                  e.currentTarget.style.boxShadow = `0 0 30px ${theme.glow}`;
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = `0 0 15px ${theme.glow}`;
              }}
            >
              {currentIndex === questions.length - 1 ? 'COMMAND SCAN' : 'CONTINUE'}
              <ArrowRight size={20} strokeWidth={3} />
            </button>
          </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center space-y-6">
          {onCancel && (
            <button
              onClick={onCancel}
              className="px-8 py-4 rounded-2xl bg-black/40 backdrop-blur-2xl border-2 border-[#C0C0C0]/20 text-[#C0C0C0] hover:text-white hover:border-[#C0C0C0]/40 hover:bg-black/60 hover:shadow-lg hover:shadow-[#C0C0C0]/20 text-xs uppercase tracking-[0.3em] transition-all flex items-center justify-center gap-3 mx-auto font-['Inter'] font-bold"
            >
              <Home size={16} />
              Return to Main Page
            </button>
          )}
          <p className="text-xs text-[#C0C0C0]/50 uppercase tracking-[0.4em] font-['Inter'] font-bold">
            Clarity • Dominance • Evolution
          </p>
        </div>
      </div>
    </div>
  );
}

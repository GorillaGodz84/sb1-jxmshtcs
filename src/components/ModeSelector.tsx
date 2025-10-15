import { useState } from 'react';
import { ScanMode } from '../types';
import { Zap, Target, Crown, Lightbulb, FileText, Rocket, Sparkles } from 'lucide-react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import { Spotlight } from './motion/Spotlight';
import { SilverFrame } from './motion/SilverFrame';
import { Magnetic } from './motion/Magnetic';
import { Reveal } from './motion/Reveal';
import { ModuleInfoModal, MODULE_DEFINITIONS, ModuleInfo } from './ModuleInfoModal';

interface ModeSelectorProps {
  onSelectMode: (mode: ScanMode) => void;
  isAdmin?: boolean;
  onShowAuth?: () => void;
}

export function ModeSelector({ onSelectMode, isAdmin = false, onShowAuth }: ModeSelectorProps) {
  const [selectedModule, setSelectedModule] = useState<ModuleInfo | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useTransform(mouseY, [-300, 300], [5, -5]);
  const rotateY = useTransform(mouseX, [-300, 300], [-5, 5]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    mouseX.set(e.clientX - centerX);
    mouseY.set(e.clientY - centerY);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const handleTileClick = (moduleId: string) => {
    const module = MODULE_DEFINITIONS[moduleId];
    if (module) {
      setSelectedModule(module);
      setIsModalOpen(true);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedModule(null);
  };

  const handlePurchase = (mode: 'scan' | 'fullbreakdown' | 'alphaedition' | 'socialscanner') => {
    setIsModalOpen(false);
    setSelectedModule(null);
    onSelectMode(mode);
  };

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      <Spotlight />

      {isAdmin && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-gg-red to-gg-red/80 border-b-2 border-gg-red/50 shadow-[0_4px_20px_rgba(193,18,31,0.5)]">
          <div className="container mx-auto px-8 py-3 flex items-center justify-center gap-3">
            <Crown className="text-white" size={18} />
            <span className="text-white text-sm font-black uppercase tracking-[0.2em]">
              Admin Mode - Full Access to All Features
            </span>
            <div className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse"></div>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <div className={`relative min-h-screen flex items-center justify-center ${isAdmin ? 'pt-16' : ''}`}>
        {/* Premium Luxury Background */}
        <div className="absolute inset-0 gg-depth-bg" />
        <div className="absolute inset-0 gg-texture-overlay" />

        {/* Red Accent Glow - Top */}
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] opacity-20"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(193, 18, 31, 0.3) 0%, transparent 70%)'
          }}
        />

        <div className="max-w-7xl w-full relative z-10 px-4 sm:px-8 py-20">
          {/* Hero Content */}
          <Reveal>
            <div className="mb-24">
              <div className="mb-12">
                <div className="flex items-center justify-center mb-8">
                  <motion.div
                    onMouseMove={handleMouseMove}
                    onMouseLeave={handleMouseLeave}
                    style={{
                      rotateX,
                      rotateY,
                      transformStyle: 'preserve-3d',
                    }}
                    transition={{ type: 'spring', stiffness: 100, damping: 20 }}
                    initial={{ opacity: 0, scale: 0.5, y: -50 }}
                    animate={{ opacity: 1, scale: 1.25, y: 0 }}
                  >
                    <img
                      src="/fixed.png"
                      alt="Alpha Brand AI"
                      className="w-auto drop-shadow-[0_0_60px_rgba(193,18,31,0.8)] cursor-default"
                      style={{ height: 'clamp(10rem, 20vw, 22rem)' }}
                    />
                  </motion.div>
                </div>
                <motion.p
                  className="text-xl sm:text-2xl text-gg-silver max-w-2xl mx-auto leading-relaxed font-light tracking-[0.12em] text-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                >
                  Clarity • Gravity • Authority
                </motion.p>
              </div>
            </div>
          </Reveal>

        {/* Icon Emblems */}
        <Reveal delay={0.2}>
          <div className="flex justify-center items-center gap-12 mb-12">
          {/* Strategy Icon */}
          <div className="group flex flex-col items-center">
            <div className="relative">
              <div className="absolute inset-0 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-all duration-500 gg-glow-red" />
              <div className="relative gg-glass p-6 rounded-full border-2 border-gg-silver/30 group-hover:border-gg-red transition-all duration-300">
                <Lightbulb className="text-gg-silver transition-colors duration-300" size={48} strokeWidth={1.5} />
              </div>
            </div>
            <div className="mt-3 text-white text-xs uppercase tracking-[0.3em] font-black">Strategy</div>
          </div>

          {/* Blueprint Icon */}
          <div className="group flex flex-col items-center">
            <div className="relative">
              <div className="absolute inset-0 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-all duration-500 gg-glow-red" />
              <div className="relative gg-glass p-6 rounded-full border-2 border-gg-silver/30 group-hover:border-gg-red transition-all duration-300">
                <FileText className="text-[#4A9EFF] transition-colors duration-300" size={48} strokeWidth={1.5} />
              </div>
            </div>
            <div className="mt-3 text-white text-xs uppercase tracking-[0.3em] font-black">Blueprint</div>
          </div>

          {/* Execution Icon */}
          <div className="group flex flex-col items-center">
            <div className="relative">
              <div className="absolute inset-0 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-all duration-500 gg-glow-red" />
              <div className="relative gg-glass p-6 rounded-full border-2 border-gg-silver/30 group-hover:border-gg-red transition-all duration-300">
                <Rocket className="text-gg-red transition-colors duration-300" size={48} strokeWidth={1.5} />
              </div>
            </div>
            <div className="mt-3 text-white text-xs uppercase tracking-[0.3em] font-black">Execution</div>
          </div>
        </div>
        </Reveal>

        {/* Description Section */}
        <Reveal delay={0.3}>
          <div className="text-center mb-24 max-w-5xl mx-auto">
            <SilverFrame>
              <div className="p-12 sm:p-16 relative">
              <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gg-silver/50 to-transparent" />
              <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gg-silver/50 to-transparent" />

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white gg-heading mb-10 leading-tight gg-3d-text">
                The Business Blind Spot Breakdown™
              </h2>
              <div className="h-px w-32 bg-gg-red mx-auto mb-10" />

              <p className="text-white text-xl sm:text-2xl font-bold mb-10 leading-snug">
                You're not failing. You're just running with hidden leaks.
              </p>
              <p className="text-gg-ash text-base sm:text-lg leading-relaxed max-w-3xl mx-auto">
                Every brand has blind spots — silent gaps where trust slips, momentum stalls, and opportunity bleeds out. The Business Blind Spot Breakdown™ exposes them instantly and gives you the roadmap to fix what's quietly holding you back.
              </p>
            </div>
            </SilverFrame>
          </div>
        </Reveal>


        {/* Alpha Desk Section */}
        <Reveal delay={0.35}>
          <div className="mb-32 max-w-5xl mx-auto">
            <SilverFrame>
              <div className="p-16 relative text-center">
                <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gg-red/50 to-transparent" />
                <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gg-red/50 to-transparent" />

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                  className="mb-8"
                >
                  <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white gg-heading mb-6 leading-tight">
                    The Alpha Desk
                  </h2>
                  <div className="h-1 w-24 bg-gg-red mx-auto mb-8" />
                  <p className="text-xl sm:text-2xl text-gg-silver font-bold mb-4">
                    Where Your Brand's Intelligence Lives.
                  </p>
                </motion.div>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.5 }}
                  className="text-base sm:text-lg text-gg-ash leading-relaxed max-w-3xl mx-auto mb-10"
                >
                  This is the living command center of Alpha Brand AI — a dynamic interface built to house every scan, visualize your evolution, and decode your performance. Not analytics — awareness.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.6 }}
                  className="mb-8"
                >
                  <Magnetic>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        console.log('Access button clicked');
                        onShowAuth?.();
                      }}
                      className="group relative px-10 py-5 rounded-xl bg-gradient-to-r from-gg-red to-gg-red/80 text-white font-black text-lg uppercase tracking-[0.15em] overflow-hidden shadow-[0_0_40px_rgba(193,18,31,0.5)] hover:shadow-[0_0_60px_rgba(193,18,31,0.7)] transition-all duration-300"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                      <span className="relative">Access The System</span>
                    </button>
                  </Magnetic>
                </motion.div>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.7 }}
                  className="text-sm text-gg-silver/60 uppercase tracking-[0.3em] font-bold"
                >
                  From Scan to Strategy — Instantly.
                </motion.p>
              </div>
            </SilverFrame>
          </div>
        </Reveal>

        {/* Mode Cards */}
        <Reveal delay={0.4}>
          <div className="grid md:grid-cols-3 gap-6 mb-12 items-start">
          {/* Quick Scan */}
          <div className="flex flex-col">
            <div
              onClick={() => handleTileClick('quickscan')}
              className="rounded-3xl p-12 text-center relative overflow-hidden flex flex-col h-[450px] group shadow-[0_0_60px_rgba(255,255,255,0.2)] hover:shadow-[0_0_80px_rgba(255,255,255,0.4),0_0_120px_rgba(255,255,255,0.2)] transition-all duration-500 bg-gradient-to-br from-[#0f0f0f] to-[#050505] backdrop-blur-[30px] border-2 border-white/25 hover:border-white/60 cursor-pointer"
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.15)_0%,transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

              <div className="relative z-10 flex flex-col h-full justify-center">
                <div className="flex flex-col items-center flex-grow justify-center">
                  <div className="inline-block p-5 rounded-full bg-gradient-to-br from-white/10 to-white/5 border-2 border-white/20 group-hover:border-white/40 group-hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] transition-all duration-500 mb-8">
                    <Zap className="text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.5)] transition-all duration-500" size={44} strokeWidth={1.5} />
                  </div>

                  <div className="text-white/70 text-[11px] uppercase tracking-[0.35em] font-bold mb-5 drop-shadow-lg">Business Quick Scan™</div>
                  <h3 className="text-xl font-black text-white mb-8 gg-heading leading-tight tracking-wide drop-shadow-[0_4px_20px_rgba(0,0,0,0.8)]">QUICK SCAN</h3>
                </div>

                <div className="flex flex-col items-center">
                  <div className="text-white/70 text-xs font-bold uppercase tracking-[0.25em] mb-4 drop-shadow-lg">1-Page Report</div>
                  <div className="text-white/50 text-xs uppercase tracking-[0.2em] mt-2">Click for Details</div>
                </div>
              </div>
            </div>
          </div>

          {/* Full Breakdown */}
          <div className="flex flex-col">
            <div
              onClick={() => handleTileClick('fullbreakdown')}
              className="gg-elite-card rounded-3xl p-12 text-center relative overflow-hidden flex flex-col h-[450px] group shadow-[0_0_60px_rgba(225,6,0,0.3)] hover:shadow-[0_0_80px_rgba(225,6,0,0.5),0_0_120px_rgba(225,6,0,0.3)] transition-all duration-500 cursor-pointer"
            >
              <div className="gg-elite-card-glow" />

              <div className="relative z-10 flex flex-col h-full justify-center">
                <div className="flex flex-col items-center flex-grow justify-center">
                  <div className="inline-block p-5 rounded-full bg-gradient-to-br from-gg-red/20 to-gg-red/5 border-2 border-gg-red/40 group-hover:border-gg-red/70 group-hover:shadow-[0_0_40px_rgba(193,18,31,0.5)] transition-all duration-500 mb-8">
                    <Target className="text-gg-red drop-shadow-[0_0_15px_rgba(193,18,31,0.8)] transition-all duration-500" size={44} strokeWidth={1.5} />
                  </div>

                  <div className="text-gg-red text-[11px] uppercase tracking-[0.35em] font-bold mb-5 drop-shadow-lg">Full Breakdown™</div>
                  <h3 className="text-xl font-black text-white mb-8 gg-heading leading-tight tracking-wide drop-shadow-[0_4px_20px_rgba(0,0,0,0.8)]">FULL BREAKDOWN</h3>
                </div>

                <div className="flex flex-col items-center">
                  <div className="text-gg-red text-xs font-bold uppercase tracking-[0.25em] mb-4 drop-shadow-lg">3–4 Page Report</div>
                  <div className="text-gg-red/50 text-xs uppercase tracking-[0.2em] mt-2">Click for Details</div>
                </div>
              </div>
            </div>
          </div>

          {/* Alpha Strategy */}
          <div className="flex flex-col">
            <div
              onClick={() => handleTileClick('alphaedition')}
              className="rounded-3xl p-12 text-center relative overflow-hidden flex flex-col h-[450px] group shadow-[0_0_60px_rgba(234,179,8,0.3)] hover:shadow-[0_0_80px_rgba(234,179,8,0.5),0_0_120px_rgba(234,179,8,0.3)] transition-all duration-500 bg-gradient-to-br from-[#0f0f0f] to-[#050505] backdrop-blur-[30px] border-2 border-yellow-500/25 hover:border-yellow-500/60 cursor-pointer"
            >
              <div className="gg-elite-card-glow" />

              <div className="absolute top-0 right-0 bg-gradient-to-br from-yellow-500 to-yellow-600 text-black px-8 py-3 text-[11px] font-black uppercase tracking-[0.4em] shadow-[0_0_30px_rgba(234,179,8,0.8)] z-20 rounded-bl-2xl border-l border-b border-yellow-400/40">
                ELITE
              </div>

              <div className="relative z-10 flex flex-col h-full justify-center">
                <div className="flex flex-col items-center flex-grow justify-center">
                  <div className="inline-block p-5 rounded-full bg-gradient-to-br from-yellow-500/20 to-yellow-600/10 border-2 border-yellow-500/50 group-hover:border-yellow-400/80 group-hover:shadow-[0_0_50px_rgba(234,179,8,0.6)] transition-all duration-500 mb-8">
                    <Crown className="text-yellow-500 drop-shadow-[0_0_20px_rgba(234,179,8,0.9)] transition-all duration-500" size={44} strokeWidth={1.5} />
                  </div>

                  <div className="text-yellow-500 text-[11px] uppercase tracking-[0.35em] font-bold mb-5 drop-shadow-[0_0_10px_rgba(234,179,8,0.5)]">Alpha Strategy Edition™</div>
                  <h3 className="text-xl font-black text-white mb-8 gg-heading leading-tight tracking-wide drop-shadow-[0_4px_20px_rgba(0,0,0,0.8)]">ALPHA STRATEGY</h3>
                </div>

                <div className="flex flex-col items-center">
                  <div className="text-yellow-500 text-xs font-bold uppercase tracking-[0.25em] mb-4 drop-shadow-[0_0_10px_rgba(234,179,8,0.5)]">6–9 Page Report</div>
                  <div className="text-yellow-500/50 text-xs uppercase tracking-[0.2em] mt-2">Click for Details</div>
                </div>
              </div>
            </div>
          </div>

        </div>
        </Reveal>

        {/* Social Scanner AI - Full Width */}
        <Reveal delay={0.5}>
          <div className="max-w-5xl mx-auto mb-12">
            <div
              onClick={() => handleTileClick('socialscanner')}
              className="rounded-3xl p-12 relative overflow-hidden group shadow-[0_0_60px_rgba(74,158,255,0.3)] hover:shadow-[0_0_80px_rgba(74,158,255,0.5),0_0_120px_rgba(74,158,255,0.3)] transition-all duration-500 bg-gradient-to-br from-[#0f0f0f] to-[#050505] backdrop-blur-[30px] border-2 border-[#4A9EFF]/25 hover:border-[#4A9EFF]/60 cursor-pointer"
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(74,158,255,0.15)_0%,transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

              <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex items-center gap-6">
                  <div className="inline-block p-6 rounded-full bg-gradient-to-br from-[#4A9EFF]/20 to-[#4A9EFF]/5 border-2 border-[#4A9EFF]/40 group-hover:border-[#4A9EFF]/70 group-hover:shadow-[0_0_40px_rgba(74,158,255,0.5)] transition-all duration-500">
                    <Sparkles className="text-[#4A9EFF] drop-shadow-[0_0_15px_rgba(74,158,255,0.8)]" size={48} strokeWidth={1.5} />
                  </div>

                  <div className="text-left">
                    <div className="text-[#4A9EFF] text-[11px] uppercase tracking-[0.35em] font-bold mb-2 drop-shadow-lg">Social Scanner AI™</div>
                    <h3 className="text-2xl font-black text-white mb-2 gg-heading leading-tight tracking-wide drop-shadow-[0_4px_20px_rgba(0,0,0,0.8)]">SOCIAL SCANNER</h3>
                    <p className="text-gg-silver/60 text-sm">Intelligence Report • Competitive social media analysis</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <div className="text-[#4A9EFF] text-xs font-bold uppercase tracking-[0.25em] mb-2 drop-shadow-lg">Intelligence Report</div>
                    <div className="text-[#4A9EFF]/50 text-xs uppercase tracking-[0.2em] mt-2">Click for Details</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Unified Description */}
        <Reveal delay={0.6}>
          <div className="text-center mt-12 max-w-6xl mx-auto px-4">
            <SilverFrame>
              <div className="p-8 sm:p-10 relative">
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gg-silver/50 to-transparent" />
            <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gg-silver/50 to-transparent" />

            <p className="text-gg-ash text-base sm:text-lg leading-relaxed mb-8">
              Each scan reveals your brand's hidden weaknesses — the <span className="text-gg-silver font-semibold">Trust Leak</span>, <span className="text-gg-silver font-semibold">Confusion Point</span>, and <span className="text-gg-silver font-semibold">Comfort Trap</span> — then delivers precision moves to rebuild your authority, tighten your messaging, and turn your first impression into a trust magnet.
            </p>

            <div className="grid md:grid-cols-3 gap-8 text-left">
              {/* Quick Scan Details */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-px flex-grow bg-gradient-to-r from-gg-silver/40 to-transparent" />
                  <span className="text-gg-silver text-xs font-bold uppercase tracking-[0.25em]">Quick Scan</span>
                  <div className="h-px flex-grow bg-gradient-to-l from-gg-silver/40 to-transparent" />
                </div>
                <p className="text-sm text-gg-ash leading-relaxed">
                  A <span className="text-white font-semibold">1-page tactical audit</span> that identifies your top 3 hidden weaknesses and gives you one precise move for the fastest upgrade in conversions and credibility.
                </p>
                <p className="text-xs text-gg-silver/80 italic">
                  → Instant clarity. Instant action.
                </p>
              </div>

              {/* Full Breakdown Details */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-px flex-grow bg-gradient-to-r from-gg-red/40 to-transparent" />
                  <span className="text-gg-red text-xs font-bold uppercase tracking-[0.25em]">Full Breakdown</span>
                  <div className="h-px flex-grow bg-gradient-to-l from-gg-red/40 to-transparent" />
                </div>
                <p className="text-sm text-gg-ash leading-relaxed">
                  A <span className="text-white font-semibold">3–4 page deep diagnostic</span> that decodes your entire brand system — from visuals to funnel to social authority — revealing your priority fix and how to rebuild trust.
                </p>
                <p className="text-xs text-gg-red/80 italic">
                  → Fix the right thing first, so every move after hits harder.
                </p>
              </div>

              {/* Alpha Strategy Details */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-px flex-grow bg-gradient-to-r from-gg-red/60 to-transparent" />
                  <span className="text-gg-red text-xs font-bold uppercase tracking-[0.25em]">Alpha Strategy</span>
                  <div className="h-px flex-grow bg-gradient-to-l from-gg-red/60 to-transparent" />
                </div>
                <p className="text-sm text-gg-ash leading-relaxed">
                  A <span className="text-white font-semibold">6–9 page elite blueprint</span> with full blind spot breakdown, expansion strategy, and authority architecture engineered to turn your brand into a self-sustaining system of power and profit.
                </p>
                <p className="text-xs text-gg-red/80 font-bold italic">
                  → Precision-built. Power-backed. Empire-coded.
                </p>
              </div>

            </div>

            <div className="h-px w-32 bg-gg-red mx-auto my-8" />
            <p className="text-white text-sm font-bold tracking-wide">
              Stop guessing. Start commanding.
            </p>
            </div>
            </SilverFrame>
          </div>
        </Reveal>

        {/* Why Do It Section */}
        <Reveal delay={0.7}>
          <div className="text-center mt-8 pb-12 max-w-5xl mx-auto">
          {/* Silver Gradient Divider */}
          <div className="h-px w-full mb-12 bg-gradient-to-r from-transparent via-gg-silver/40 to-transparent" />

          <SilverFrame>
            <div className="p-10 sm:p-14 mb-16 relative">
              <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gg-red/50 to-transparent" />
              <h3 className="text-3xl sm:text-4xl font-black text-white gg-heading mb-8 gg-3d-text">Why Do It</h3>
              <div className="h-px w-24 bg-gg-red mx-auto mb-8" />
              <p className="text-white text-xl sm:text-2xl font-bold mb-8 leading-tight">
                Because guessing costs you — clarity compounds.
              </p>
              <p className="text-gg-ash text-base sm:text-lg leading-relaxed mb-8 font-light">
                Whether you're testing the waters or ready to lead your market, each scan gives you the exact moves to tighten your perception, elevate your presence, and multiply your results.
              </p>
              <p className="text-gg-silver text-base font-semibold tracking-wide">
                Start small. Scale smart. Ascend fast.
              </p>
            </div>
          </SilverFrame>

          <div className="text-gg-silver text-xs uppercase tracking-[0.4em] font-bold mb-4 mt-12">
            Clarity • Dominance • Evolution
          </div>
          <p className="text-gg-silver/60 text-xs">
            © 2025 Alpha Desk — All Rights Reserved.
          </p>
        </div>
        </Reveal>
        </div>
      </div>

      <ModuleInfoModal
        module={selectedModule}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onPurchase={handlePurchase}
      />
    </div>
  );
}

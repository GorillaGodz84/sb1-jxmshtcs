import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Target, Crown, Sparkles, Brain, TrendingUp, Award, Shield, Layers, X, Check } from 'lucide-react';
import { Magnetic } from '../motion/Magnetic';
import { ModuleInfoModal } from '../ModuleInfoModal';

interface ScansStoreProps {
  onStartScan: (mode: 'scan' | 'fullbreakdown' | 'alphaedition' | 'socialscanner' | any) => void;
}

export function ScansStore({ onStartScan }: ScansStoreProps) {
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const scanProducts = [
    {
      id: 'scan',
      name: 'QUICK SCAN',
      price: 29,
      subtitle: 'Business Quick Scan™',
      description: '1-Page Report • Fast brand health snapshot',
      icon: Zap,
      iconColor: 'text-white',
      borderClass: 'border-white/25',
      hoverBorderClass: 'hover:border-white/60',
      iconBgClass: 'bg-gradient-to-br from-white/20 to-white/5',
      iconBorderClass: 'border-white/25',
      iconHoverBorderClass: 'group-hover:border-white/60',
      glowColor: 'rgba(255,255,255,0.2)',
      buttonClass: 'bg-white text-black',
      mode: 'scan' as const,
      features: [
        'Brand strength score',
        'Quick positioning overview',
        'Top 3 action items',
        'Delivered in 24-48 hours'
      ]
    },
    {
      id: 'fullbreakdown',
      name: 'FULL BREAKDOWN',
      price: 199,
      subtitle: 'Full Breakdown™',
      description: '3–4 Page Report • Complete brand analysis',
      icon: Target,
      iconColor: 'text-[#E10600]',
      borderClass: 'border-[#E10600]/40',
      hoverBorderClass: 'hover:border-[#E10600]/70',
      iconBgClass: 'bg-gradient-to-br from-[#E10600]/20 to-[#E10600]/5',
      iconBorderClass: 'border-[#E10600]/40',
      iconHoverBorderClass: 'group-hover:border-[#E10600]/70',
      glowColor: 'rgba(225, 6, 0, 0.3)',
      buttonClass: 'bg-[#E10600] text-white',
      mode: 'fullbreakdown' as const,
      features: [
        'Comprehensive brand audit',
        'Competitive positioning',
        'Detailed action plan',
        'Market perception analysis',
        'Priority recommendations'
      ]
    },
    {
      id: 'alphaedition',
      name: 'ALPHA STRATEGY',
      price: 699,
      subtitle: 'Alpha Strategy Edition™',
      description: '6–9 Page Report • Elite strategic intelligence',
      icon: Crown,
      iconColor: 'text-yellow-500',
      borderClass: 'border-yellow-500/25',
      hoverBorderClass: 'hover:border-yellow-500/60',
      iconBgClass: 'bg-gradient-to-br from-yellow-500/20 to-yellow-500/5',
      iconBorderClass: 'border-yellow-500/25',
      iconHoverBorderClass: 'group-hover:border-yellow-500/60',
      glowColor: 'rgba(234,179,8,0.3)',
      buttonClass: 'bg-gradient-to-br from-yellow-500 to-yellow-600 text-black',
      elite: true,
      mode: 'alphaedition' as const,
      features: [
        'Deep brand architecture analysis',
        'Strategic positioning blueprint',
        'Competitive moat identification',
        '90-day transformation roadmap',
        'Premium insights & opportunities',
        'Executive summary + detailed breakdown'
      ]
    },
    {
      id: 'socialscanner',
      name: 'SOCIAL SCANNER',
      price: 99.99,
      subtitle: 'Social Scanner AI™',
      description: 'Intelligence Report • Competitive social media analysis',
      icon: Sparkles,
      iconColor: 'text-[#4A9EFF]',
      borderClass: 'border-[#4A9EFF]/25',
      hoverBorderClass: 'hover:border-[#4A9EFF]/60',
      iconBgClass: 'bg-gradient-to-br from-[#4A9EFF]/20 to-[#4A9EFF]/5',
      iconBorderClass: 'border-[#4A9EFF]/25',
      iconHoverBorderClass: 'group-hover:border-[#4A9EFF]/60',
      glowColor: 'rgba(74,158,255,0.3)',
      buttonClass: 'bg-gradient-to-br from-[#4A9EFF] to-[#3B7FCC] text-white',
      mode: 'socialscanner' as const,
      features: [
        'Instagram profile deep-dive',
        'Content strategy analysis',
        'Engagement metrics breakdown',
        'Competitor comparison',
        'Growth recommendations'
      ]
    }
  ];

  const premiumModules = [
    {
      id: 'conversion_psychology',
      name: 'CONVERSION PSYCHOLOGY',
      price: 97,
      subtitle: 'Conversion Psychology Module™',
      description: 'Deep psychological triggers analysis',
      icon: Brain,
      iconColor: 'text-[#C0C0C0]',
      borderColor: '[#C0C0C0]/25',
      hoverBorder: '[#C0C0C0]/60',
      glowColor: 'rgba(192,192,192,0.3)',
      buttonClass: 'bg-gradient-to-br from-[#C0C0C0] to-[#808080] text-black',
      view: 'conversionpsych' as const,
      features: [
        'Customer psychology mapping',
        'Decision trigger analysis',
        'Conversion optimization insights',
        'Behavioral patterns identification'
      ]
    },
    {
      id: 'competitor_intelligence',
      name: 'COMPETITOR INTELLIGENCE',
      price: 97,
      subtitle: 'Competitor Intelligence Module™',
      description: 'Market positioning & competitive analysis',
      icon: Target,
      iconColor: 'text-[#E10600]',
      borderColor: '[#E10600]/25',
      hoverBorder: '[#E10600]/60',
      glowColor: 'rgba(225,6,0,0.3)',
      buttonClass: 'bg-gradient-to-br from-[#E10600] to-red-700 text-white',
      view: 'competitorintel' as const,
      features: [
        'Top competitor analysis',
        'Market positioning gaps',
        'Competitive advantages',
        'Strategic differentiation opportunities'
      ]
    },
    {
      id: 'growth_roadmap',
      name: 'GROWTH ROADMAP',
      price: 97,
      subtitle: 'Growth Roadmap Module™',
      description: '90-day strategic expansion plan',
      icon: TrendingUp,
      iconColor: 'text-white',
      borderColor: 'white/25',
      hoverBorder: 'white/60',
      glowColor: 'rgba(255,255,255,0.3)',
      buttonClass: 'bg-gradient-to-br from-white to-[#C0C0C0] text-black',
      view: 'growthroadmap' as const,
      features: [
        '90-day expansion strategy',
        'Growth opportunities mapping',
        'Milestone planning',
        'Revenue acceleration tactics'
      ]
    },
    {
      id: 'authority_engine',
      name: 'AUTHORITY ENGINE',
      price: 97,
      subtitle: 'Authority Engine Module™',
      description: 'Thought leadership positioning system',
      icon: Award,
      iconColor: 'text-[#E10600]',
      borderColor: '[#E10600]/25',
      hoverBorder: '[#E10600]/60',
      glowColor: 'rgba(225,6,0,0.3)',
      buttonClass: 'bg-gradient-to-br from-[#E10600] to-red-700 text-white',
      view: 'authorityengine' as const,
      features: [
        'Authority positioning strategy',
        'Thought leadership framework',
        'Expert status building',
        'Industry influence tactics'
      ]
    },
    {
      id: 'trust_architecture',
      name: 'TRUST ARCHITECTURE',
      price: 97,
      subtitle: 'Trust Architecture Module™',
      description: 'Complete credibility infrastructure',
      icon: Shield,
      iconColor: 'text-[#C0C0C0]',
      borderColor: '[#C0C0C0]/25',
      hoverBorder: '[#C0C0C0]/60',
      glowColor: 'rgba(192,192,192,0.3)',
      buttonClass: 'bg-gradient-to-br from-[#C0C0C0] to-[#808080] text-black',
      view: 'trustarchitecture' as const,
      features: [
        'Trust signal optimization',
        'Credibility framework',
        'Social proof strategy',
        'Reputation enhancement plan'
      ]
    },
    {
      id: 'market_position',
      name: 'MARKET POSITION',
      price: 97,
      subtitle: 'Market Position Module™',
      description: 'Category dominance strategy',
      icon: Layers,
      iconColor: 'text-white',
      borderColor: 'white/25',
      hoverBorder: 'white/60',
      glowColor: 'rgba(255,255,255,0.3)',
      buttonClass: 'bg-gradient-to-br from-white to-[#C0C0C0] text-black',
      view: 'marketposition' as const,
      features: [
        'Market segment analysis',
        'Positioning strategy',
        'Target audience refinement',
        'Competitive landscape mapping'
      ]
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-12"
    >
      {/* Header */}
      <div className="text-center">
        <h2 className="text-4xl font-['League_Spartan'] font-black text-white tracking-wider mb-4">ALPHA SCANS</h2>
        <p className="text-[#C0C0C0]/60 text-lg font-['Inter']">Purchase advanced brand intelligence reports</p>
      </div>

      {/* Brand Scans Section */}
      <div className="space-y-6">
        <h3 className="text-2xl font-['League_Spartan'] font-black text-white tracking-wider">BRAND SCANS</h3>

        <div className="grid md:grid-cols-3 gap-6 items-start">
          {scanProducts.slice(0, 3).map((product) => (
            <Magnetic key={product.id} intensity={0.25}>
              <motion.div
                onClick={() => setSelectedProduct(product)}
                whileHover={{ scale: 1.02, y: -6 }}
                whileTap={{ scale: 0.98 }}
                className={`rounded-3xl p-12 text-center relative overflow-hidden flex flex-col h-[450px] group transition-all duration-500 bg-gradient-to-br from-[#0f0f0f] to-[#050505] backdrop-blur-[30px] border-2 ${product.borderClass} ${product.hoverBorderClass} cursor-pointer`}
                style={{
                  boxShadow: `0 0 60px ${product.glowColor}`
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = `0 0 80px ${product.glowColor}, 0 0 120px ${product.glowColor}`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = `0 0 60px ${product.glowColor}`;
                }}
              >
                {product.elite && (
                  <div className="absolute top-0 right-0 bg-gradient-to-br from-yellow-500 to-yellow-600 text-black px-8 py-3 text-[11px] font-black uppercase tracking-[0.4em] shadow-[0_0_30px_rgba(234,179,8,0.8)] z-20 rounded-bl-2xl border-l border-b border-yellow-400/40">
                    ELITE
                  </div>
                )}

                <div className="relative z-10 flex flex-col h-full justify-center">
                  <div className="flex flex-col items-center flex-grow justify-center">
                    <div className={`inline-block p-5 rounded-full ${product.iconBgClass} border-2 ${product.iconBorderClass} ${product.iconHoverBorderClass} transition-all duration-500 mb-8`}>
                      <product.icon className={`${product.iconColor} transition-all duration-500`} size={44} strokeWidth={1.5} />
                    </div>

                    <div className={`${product.iconColor} text-[11px] uppercase tracking-[0.35em] font-bold mb-5 drop-shadow-lg`}>
                      {product.subtitle}
                    </div>
                    <h3 className="text-xl font-black text-white mb-8 leading-tight tracking-wide drop-shadow-[0_4px_20px_rgba(0,0,0,0.8)]">
                      {product.name}
                    </h3>
                  </div>

                  <div className="flex flex-col items-center">
                    <div className={`${product.iconColor} text-xs font-bold uppercase tracking-[0.25em] mb-4 drop-shadow-lg`}>
                      {product.description}
                    </div>
                  </div>
                </div>
              </motion.div>
            </Magnetic>
          ))}
        </div>

        {/* Social Scanner - Full Width */}
        {scanProducts[3] && (
          <Magnetic intensity={0.25}>
            <motion.div
              onClick={() => setSelectedProduct(scanProducts[3])}
              whileHover={{ scale: 1.01, y: -4 }}
              whileTap={{ scale: 0.99 }}
              className="max-w-5xl mx-auto rounded-3xl p-12 relative overflow-hidden group shadow-[0_0_60px_rgba(74,158,255,0.3)] hover:shadow-[0_0_80px_rgba(74,158,255,0.5),0_0_120px_rgba(74,158,255,0.3)] transition-all duration-500 bg-gradient-to-br from-[#0f0f0f] to-[#050505] backdrop-blur-[30px] border-2 border-[#4A9EFF]/25 hover:border-[#4A9EFF]/60 cursor-pointer">
              <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex items-center gap-6">
                  <div className="inline-block p-6 rounded-full bg-gradient-to-br from-[#4A9EFF]/20 to-[#4A9EFF]/5 border-2 border-[#4A9EFF]/40 group-hover:border-[#4A9EFF]/70 transition-all duration-500">
                    <Sparkles className="text-[#4A9EFF] drop-shadow-[0_0_15px_rgba(74,158,255,0.8)]" size={48} strokeWidth={1.5} />
                  </div>

                  <div className="text-left">
                    <div className="text-[#4A9EFF] text-[11px] uppercase tracking-[0.35em] font-bold mb-2 drop-shadow-lg">Social Scanner AI™</div>
                    <h3 className="text-2xl font-black text-white mb-2 leading-tight tracking-wide drop-shadow-[0_4px_20px_rgba(0,0,0,0.8)]">SOCIAL SCANNER</h3>
                    <p className="text-[#C0C0C0]/60 text-sm">Intelligence Report • Competitive social media analysis</p>
                  </div>
                </div>

                <div className="text-center">
                  <div className="text-[#4A9EFF] text-xs font-bold uppercase tracking-[0.25em] mb-2 drop-shadow-lg">Intelligence Report</div>
                </div>
              </div>
            </motion.div>
          </Magnetic>
        )}
      </div>

      {/* Premium Modules Section */}
      <div className="space-y-6">
        <h3 className="text-2xl font-['League_Spartan'] font-black text-white tracking-wider">PREMIUM MODULES</h3>
        <p className="text-[#C0C0C0]/60 text-sm font-['Inter'] mb-6">Add-on intelligence modules for deeper insights</p>

        <div className="grid md:grid-cols-3 gap-6">
          {premiumModules.map((module) => (
            <Magnetic key={module.id} intensity={0.25}>
              <motion.div
                onClick={() => setSelectedProduct(module)}
                whileHover={{ scale: 1.03, y: -6 }}
                whileTap={{ scale: 0.98 }}
                className="relative p-8 rounded-2xl bg-black/60 border-2 border-[#E10600]/30 hover:border-[#E10600] hover:shadow-[0_0_30px_rgba(225,6,0,0.5)] transition-all duration-300 group text-center cursor-pointer overflow-hidden min-h-[280px] flex flex-col justify-center"
              >
                <div className="absolute inset-0 bg-gradient-to-t from-[#E10600]/20 via-[#E10600]/5 to-transparent opacity-60" />
                <div className="absolute inset-0 bg-[#E10600]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                <div className="relative z-10 flex flex-col items-center justify-center space-y-4">
                  <div className="p-4 rounded-full bg-[#E10600]/10 border border-[#E10600]/30 group-hover:border-[#E10600]/60 transition-all duration-300">
                    <module.icon className="text-[#E10600] group-hover:scale-110 transition-transform duration-300" size={36} strokeWidth={2} />
                  </div>

                  <div className="text-[#E10600]/80 text-xs uppercase tracking-[0.3em] font-bold">{module.subtitle}</div>
                  <h4 className="text-white font-black text-lg mb-1 leading-tight">{module.name}</h4>
                  <p className="text-[#C0C0C0]/60 text-xs px-4">{module.description}</p>
                </div>
              </motion.div>
            </Magnetic>
          ))}
        </div>
      </div>

      {/* Contact Banner */}
      <div className="max-w-4xl mx-auto p-8 rounded-xl border border-[#E10600]/30 bg-gradient-to-r from-[#E10600]/10 to-transparent">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-['League_Spartan'] font-black text-white mb-2">Need Custom Analysis?</h3>
            <p className="text-[#C0C0C0] text-sm">Contact us for enterprise solutions and bulk scan packages</p>
          </div>
          <button className="px-6 py-3 bg-white text-black font-black rounded-lg hover:bg-[#C0C0C0] transition-all uppercase tracking-[0.2em] text-xs">
            Contact Sales
          </button>
        </div>
      </div>

      {/* Details Modal */}
      <AnimatePresence>
        {selectedProduct && (() => {
          const getModalColors = () => {
            if (selectedProduct.id === 'scan') {
              return {
                border: 'border-white/40',
                glow: 'shadow-[0_0_80px_rgba(255,255,255,0.3)]',
                iconBg: 'bg-white/10',
                iconBorder: 'border-white/40',
                iconColor: 'text-white',
                textColor: 'text-white',
                checkColor: 'text-white',
                buttonBg: 'bg-gradient-to-r from-white to-[#C0C0C0]',
                buttonText: 'text-black',
                buttonShadow: 'shadow-[0_0_40px_rgba(255,255,255,0.4)] hover:shadow-[0_0_60px_rgba(255,255,255,0.6)]'
              };
            } else if (selectedProduct.id === 'alphaedition') {
              return {
                border: 'border-yellow-500/40',
                glow: 'shadow-[0_0_80px_rgba(234,179,8,0.4)]',
                iconBg: 'bg-yellow-500/10',
                iconBorder: 'border-yellow-500/40',
                iconColor: 'text-yellow-500',
                textColor: 'text-yellow-500',
                checkColor: 'text-yellow-500',
                buttonBg: 'bg-gradient-to-r from-yellow-500 to-yellow-600',
                buttonText: 'text-black',
                buttonShadow: 'shadow-[0_0_40px_rgba(234,179,8,0.5)] hover:shadow-[0_0_60px_rgba(234,179,8,0.7)]'
              };
            } else if (selectedProduct.id === 'socialscanner') {
              return {
                border: 'border-[#4A9EFF]/40',
                glow: 'shadow-[0_0_80px_rgba(74,158,255,0.4)]',
                iconBg: 'bg-[#4A9EFF]/10',
                iconBorder: 'border-[#4A9EFF]/40',
                iconColor: 'text-[#4A9EFF]',
                textColor: 'text-[#4A9EFF]',
                checkColor: 'text-[#4A9EFF]',
                buttonBg: 'bg-gradient-to-r from-[#4A9EFF] to-[#3B7FCC]',
                buttonText: 'text-white',
                buttonShadow: 'shadow-[0_0_40px_rgba(74,158,255,0.5)] hover:shadow-[0_0_60px_rgba(74,158,255,0.7)]'
              };
            } else {
              return {
                border: 'border-[#E10600]/40',
                glow: 'shadow-[0_0_80px_rgba(225,6,0,0.4)]',
                iconBg: 'bg-[#E10600]/10',
                iconBorder: 'border-[#E10600]/40',
                iconColor: 'text-[#E10600]',
                textColor: 'text-[#E10600]',
                checkColor: 'text-[#E10600]',
                buttonBg: 'bg-gradient-to-r from-[#E10600] to-[#B00500]',
                buttonText: 'text-white',
                buttonShadow: 'shadow-[0_0_40px_rgba(225,6,0,0.5)] hover:shadow-[0_0_60px_rgba(225,6,0,0.7)]'
              };
            }
          };
          const colors = getModalColors();

          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-xl z-50 flex items-center justify-center p-6"
              onClick={() => setSelectedProduct(null)}
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className={`relative max-w-2xl w-full bg-gradient-to-br from-[#0f0f0f] to-[#050505] border-2 ${colors.border} rounded-3xl p-12 ${colors.glow}`}
              >
                {/* Close Button */}
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="absolute top-6 right-6 text-[#C0C0C0] hover:text-white transition-colors"
                >
                  <X size={28} />
                </button>

                {/* Content */}
                <div className="text-center space-y-8">
                  <div className={`inline-block p-6 rounded-full ${colors.iconBg} border-2 ${colors.iconBorder}`}>
                    <selectedProduct.icon className={colors.iconColor} size={64} strokeWidth={1.5} />
                  </div>

                  <div>
                    <div className={`${colors.textColor} text-xs uppercase tracking-[0.4em] font-bold mb-3`}>
                      {selectedProduct.subtitle}
                    </div>
                    <h2 className="text-4xl font-black text-white mb-4 font-['League_Spartan']">
                      {selectedProduct.name}
                    </h2>
                    <p className="text-[#C0C0C0] text-lg mb-6">{selectedProduct.description}</p>
                  </div>

                  {/* Features List */}
                  {selectedProduct.features && (
                    <div className="text-left space-y-3 max-w-md mx-auto">
                      {selectedProduct.features.map((feature: string, idx: number) => (
                        <div key={idx} className="flex items-start gap-3">
                          <Check className={`${colors.checkColor} flex-shrink-0 mt-1`} size={20} />
                          <span className="text-[#C0C0C0] text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="text-white text-5xl font-black mb-8">${selectedProduct.price}</div>

                  <Magnetic intensity={0.3}>
                    <button
                      onClick={() => {
                        setSelectedProduct(null);
                        onStartScan(selectedProduct.mode || selectedProduct.view);
                      }}
                      className={`w-full px-12 py-5 ${colors.buttonBg} ${colors.buttonText} font-black uppercase tracking-[0.3em] text-sm rounded-xl ${colors.buttonShadow} hover:translate-y-[-2px] transition-all duration-300`}
                    >
                      Purchase Now
                    </button>
                  </Magnetic>
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </motion.div>
  );
}

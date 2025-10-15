import { motion, AnimatePresence } from 'framer-motion';
import { X, Zap, ArrowRight, Shield, Eye, Target, FileText, Brain, Sparkles, Crown, Users } from 'lucide-react';

export interface ModuleInfo {
  id: string;
  name: string;
  icon: any;
  color: string;
  price: string;
  mode: 'scan' | 'fullbreakdown' | 'alphaedition' | 'socialscanner';
  shortDescription: string;
  fullDescription: string;
  includes: string[];
  benefits: string[];
  idealFor: string;
}

interface ModuleInfoModalProps {
  module: ModuleInfo | null;
  isOpen: boolean;
  onClose: () => void;
  onPurchase: (mode: 'scan' | 'fullbreakdown' | 'alphaedition' | 'socialscanner') => void;
}

export const MODULE_DEFINITIONS: Record<string, ModuleInfo> = {
  quickscan: {
    id: 'quickscan',
    name: 'Quick Scan',
    icon: Zap,
    color: '#C0C0C0',
    price: '$29',
    mode: 'scan',
    shortDescription: 'Rapid brand blind spot detection',
    fullDescription: 'Get instant visibility into the critical gaps holding your brand back. The Quick Scan delivers a focused 1-page report highlighting your biggest blind spots and the single most impactful move to make right now.',
    includes: [
      '9 Rubric Scores with AI rationale',
      '3-5 Critical Blind Spots identified',
      'Priority Move recommendation',
      'Impact analysis',
      'Blunt strategic take',
      'Branded PDF export'
    ],
    benefits: [
      'Identify critical gaps in under 5 minutes',
      'Focus on the highest-impact fixes first',
      'Stop wasting time on low-value improvements',
      'Get clarity on what is actually holding you back'
    ],
    idealFor: 'Founders and marketers who need quick direction on where to focus their brand improvements.'
  },
  fullbreakdown: {
    id: 'fullbreakdown',
    name: 'Full Breakdown',
    icon: Target,
    color: '#E10600',
    price: '$199',
    mode: 'fullbreakdown',
    shortDescription: 'Deep strategic intelligence with comprehensive analysis',
    fullDescription: 'Go beyond surface-level insights with a comprehensive 3-4 page strategic analysis. Get deep-dive assessments across brand perception, offer clarity, conversion funnel, and social presence, plus a complete 90-day action roadmap.',
    includes: [
      'Everything in Quick Scan',
      'Deep Dive Analysis (4 dimensions)',
      'Brand Perception audit',
      'Offer Clarity assessment',
      'Conversion Funnel analysis',
      'Social Presence evaluation',
      '30/60/90 day action map',
      'Strategic implementation roadmap'
    ],
    benefits: [
      'Understand exactly where your brand stands',
      'Get a complete 90-day execution plan',
      'Identify opportunities across all channels',
      'Know precisely what to do and when'
    ],
    idealFor: 'Growing businesses ready to systematically optimize every aspect of their brand presence.'
  },
  alphaedition: {
    id: 'alphaedition',
    name: 'Alpha Edition',
    icon: Crown,
    color: '#D4AF37',
    price: '$699',
    mode: 'alphaedition',
    shortDescription: 'Elite market domination blueprint',
    fullDescription: 'The complete strategic arsenal for brands ready to dominate. Get everything in Full Breakdown plus an elite 6-9 page expansion strategy covering missed revenue streams, growth plays, authority building, and market positioning tactics.',
    includes: [
      'Everything in Full Breakdown',
      'Expansion Strategy section',
      'Missed Revenue Streams analysis',
      'Growth Plays roadmap',
      'Authority Building tactics',
      'Market positioning strategy',
      'Competitive advantage framework',
      'Premium execution blueprint'
    ],
    benefits: [
      'Unlock hidden revenue opportunities',
      'Build unassailable market authority',
      'Establish category leadership positioning',
      'Create sustainable competitive advantages'
    ],
    idealFor: 'Established brands and ambitious founders ready to invest in complete market dominance.'
  },
  socialscanner: {
    id: 'socialscanner',
    name: 'Social Scanner',
    icon: Users,
    color: '#4A9EFF',
    price: '$99.99',
    mode: 'socialscanner',
    shortDescription: 'Instagram intelligence & competitive analysis',
    fullDescription: 'Deep Instagram profile analysis powered by AI. Get real data on your social presence, engagement patterns, content performance, and competitive positioning with actionable recommendations.',
    includes: [
      'Instagram profile scraping',
      'Engagement metrics analysis',
      'Content performance audit',
      'Follower growth patterns',
      'Competitive positioning',
      'AI-powered recommendations',
      'Social strategy insights',
      'Branded intelligence report'
    ],
    benefits: [
      'Understand your true social impact',
      'Identify winning content patterns',
      'Discover competitor strategies',
      'Get data-driven social recommendations'
    ],
    idealFor: 'Brands focused on social media growth and influencers looking to optimize their Instagram presence.'
  },
  trustleak: {
    id: 'trustleak',
    name: 'Trust Leak Detector',
    icon: Shield,
    color: '#C0C0C0',
    price: '$97',
    mode: 'scan',
    shortDescription: 'Identify credibility gaps killing conversions',
    fullDescription: 'Discover the invisible trust signals your brand is missing. This module scans every customer touchpoint to identify credibility gaps, missing social proof, security signals, and presentation issues that are silently killing your conversion rate.',
    includes: [
      'Social proof audit',
      'Security signals check',
      'Professional presentation analysis',
      'Pricing transparency review',
      'Trust element assessment',
      'Credibility gap identification',
      'Trust score calculation',
      'Priority fix recommendations'
    ],
    benefits: [
      'Stop losing customers to trust issues',
      'Identify hidden credibility gaps',
      'Know exactly which trust elements to add',
      'Increase conversion rates by fixing trust leaks'
    ],
    idealFor: 'Businesses struggling with conversion rates despite strong traffic.'
  },
  authoritypulse: {
    id: 'authoritypulse',
    name: 'Authority Pulse Check',
    icon: Zap,
    color: '#E10600',
    price: '$97',
    mode: 'fullbreakdown',
    shortDescription: 'Measure your market authority & credibility',
    fullDescription: 'Get a complete assessment of your brand\'s authority in your market. This module measures your expertise signals, credibility markers, visibility, and competitive positioning to identify exactly how to establish market leadership.',
    includes: [
      'Authority score calculation',
      'Expertise dimension analysis',
      'Credibility marker audit',
      'Visibility assessment',
      'Competitive comparison',
      'Thought leadership gaps',
      'Partnership opportunities',
      'Authority-building action plan'
    ],
    benefits: [
      'Understand your true market position',
      'Identify authority gaps vs competitors',
      'Get specific tactics to build credibility',
      'Command premium pricing with authority'
    ],
    idealFor: 'Brands looking to establish thought leadership and charge premium prices.'
  },
  perceptiondelta: {
    id: 'perceptiondelta',
    name: 'Perception Delta Scan',
    icon: Eye,
    color: '#C0C0C0',
    price: '$97',
    mode: 'scan',
    shortDescription: 'Internal vision vs. market reality analysis',
    fullDescription: 'Expose the dangerous gap between how you see your brand and how the market perceives it. This module reveals perception misalignments that are leaving money on the table and provides a clear repositioning strategy.',
    includes: [
      'Internal perception analysis',
      'Market perception assessment',
      'Gap identification',
      'Positioning audit',
      'Value perception analysis',
      'Premium vs budget analysis',
      'Repositioning strategy',
      'Projected impact calculation'
    ],
    benefits: [
      'Stop leaving revenue on the table',
      'Align messaging with market perception',
      'Justify premium pricing',
      'Eliminate perception-based objections'
    ],
    idealFor: 'Brands struggling to command the pricing they deserve or facing perception-based objections.'
  },
  conversionpath: {
    id: 'conversionpath',
    name: 'Conversion Path Analyzer',
    icon: Target,
    color: '#E10600',
    price: '$97',
    mode: 'fullbreakdown',
    shortDescription: 'Map every friction point in your funnel',
    fullDescription: 'Get surgical precision on where you\'re losing customers. This module maps your entire conversion journey, identifies drop-off points, calculates opportunity cost, and provides specific fixes for each friction point.',
    includes: [
      'Funnel stage analysis',
      'Drop-off identification',
      'Landing page audit',
      'Product page analysis',
      'Checkout flow review',
      'Friction point mapping',
      'Conversion rate projections',
      'Stage-specific fixes'
    ],
    benefits: [
      'Stop losing qualified prospects',
      'Identify the biggest conversion leaks',
      'Know exactly what to fix first',
      'Multiply revenue without more traffic'
    ],
    idealFor: 'Businesses with traffic but struggling to convert visitors into customers.'
  },
  alphacopy: {
    id: 'alphacopy',
    name: 'Alpha Copy Rewrite',
    icon: FileText,
    color: '#D4AF37',
    price: '$97',
    mode: 'alphaedition',
    shortDescription: 'Transform weak messaging into dominant copy',
    fullDescription: 'Turn passive, generic marketing into copy that commands attention and action. This module rewrites your key messaging using alpha principles: urgency, exclusivity, authority, and strategic positioning.',
    includes: [
      'Headline transformation',
      'Hero section rewrite',
      'Value proposition upgrade',
      'Social proof optimization',
      'CTA enhancement',
      'Guarantee reframe',
      'Before/after comparison',
      'Copy principles breakdown'
    ],
    benefits: [
      'Eliminate weak, passive language',
      'Create urgency and exclusivity',
      'Position as the dominant choice',
      'Make not buying riskier than buying'
    ],
    idealFor: 'Brands with solid products but weak messaging that fails to convert.'
  },
  alphastrategy: {
    id: 'alphastrategy',
    name: 'Alpha Strategy Blueprint',
    icon: Brain,
    color: '#D4AF37',
    price: '$97',
    mode: 'alphaedition',
    shortDescription: 'Complete market domination roadmap',
    fullDescription: 'The ultimate strategic blueprint for market dominance. Get a complete 90-day plan with phase-specific tactics, investment requirements, and projected returns. Covers premium repositioning, competitive destruction, market capture, and dominance lock.',
    includes: [
      '3-phase strategic plan',
      'Premium repositioning strategy',
      'Competitive destruction content',
      'Authority partnership tactics',
      'Market capture playbook',
      'Thought leadership blitz',
      'Dominance lock strategies',
      'Investment & ROI projections'
    ],
    benefits: [
      'Get a complete execution roadmap',
      'Know exactly what to do when',
      'Build unassailable market position',
      'Project 340%+ revenue increase'
    ],
    idealFor: 'Serious brands ready to invest $95K+ to achieve category leadership and 3x revenue.'
  }
};

export function ModuleInfoModal({ module, isOpen, onClose, onPurchase }: ModuleInfoModalProps) {
  if (!module) return null;

  const Icon = module.icon;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.85)' }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full max-h-[90vh] overflow-y-auto rounded-2xl border"
            style={{
              background: 'linear-gradient(135deg, rgba(0,0,0,0.95), rgba(0,0,0,0.85))',
              borderColor: `${module.color}40`,
              backdropFilter: 'blur(40px)',
              boxShadow: `0 25px 100px rgba(0,0,0,0.9), 0 0 0 1px ${module.color}30, inset 0 2px 0 rgba(255,255,255,0.1)`
            }}
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-6 right-6 z-10 p-2 rounded-lg bg-black/50 hover:bg-black/70 transition-colors"
            >
              <X className="text-white" size={20} />
            </button>

            {/* Header */}
            <div className="p-8 border-b border-[#C0C0C0]/10">
              <div className="flex items-start gap-6">
                <div
                  className="w-20 h-20 rounded-2xl flex items-center justify-center"
                  style={{
                    background: `${module.color}20`,
                    border: `1px solid ${module.color}50`,
                    boxShadow: `0 0 40px ${module.color}30`
                  }}
                >
                  <Icon style={{ color: module.color }} size={40} />
                </div>
                <div className="flex-1">
                  <h2 className="text-3xl font-['League_Spartan'] font-black text-white mb-2">
                    {module.name}
                  </h2>
                  <p className="text-[#C0C0C0] text-lg">{module.shortDescription}</p>
                  <div className="flex items-center gap-4 mt-4">
                    <span className="text-4xl font-black font-['Orbitron']" style={{ color: module.color }}>
                      {module.price}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs uppercase tracking-wider bg-[#C0C0C0]/10 text-[#C0C0C0]">
                      AI-Powered
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-8 space-y-8">
              {/* Description */}
              <div>
                <h3 className="text-xl font-['League_Spartan'] font-bold text-white mb-3">
                  What You Get
                </h3>
                <p className="text-[#C0C0C0]/80 leading-relaxed">
                  {module.fullDescription}
                </p>
              </div>

              {/* Includes */}
              <div>
                <h3 className="text-xl font-['League_Spartan'] font-bold text-white mb-4">
                  Includes
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {module.includes.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <div
                        className="w-1.5 h-1.5 rounded-full mt-2"
                        style={{ backgroundColor: module.color, boxShadow: `0 0 8px ${module.color}` }}
                      />
                      <span className="text-[#C0C0C0]/80 text-sm">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Benefits */}
              <div>
                <h3 className="text-xl font-['League_Spartan'] font-bold text-white mb-4">
                  Key Benefits
                </h3>
                <div className="space-y-3">
                  {module.benefits.map((benefit, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-[#C0C0C0]/5">
                      <Sparkles style={{ color: module.color }} size={18} className="mt-0.5 flex-shrink-0" />
                      <span className="text-white text-sm">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Ideal For */}
              <div
                className="p-5 rounded-xl border"
                style={{
                  borderColor: `${module.color}30`,
                  background: `linear-gradient(135deg, ${module.color}05, transparent)`
                }}
              >
                <h3 className="text-lg font-['League_Spartan'] font-bold text-white mb-2">
                  Ideal For
                </h3>
                <p className="text-[#C0C0C0]/80 text-sm leading-relaxed">
                  {module.idealFor}
                </p>
              </div>
            </div>

            {/* Footer - Purchase Button */}
            <div className="p-8 border-t border-[#C0C0C0]/10">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onPurchase(module.mode)}
                className="w-full py-5 rounded-xl font-['League_Spartan'] font-bold text-lg flex items-center justify-center gap-3"
                style={{
                  background: `linear-gradient(135deg, ${module.color}, ${module.color}CC)`,
                  boxShadow: `0 10px 40px ${module.color}40, inset 0 1px 0 rgba(255,255,255,0.2)`,
                  color: module.color === '#C0C0C0' ? '#000' : '#FFF'
                }}
              >
                Purchase Now for {module.price}
                <ArrowRight size={20} />
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

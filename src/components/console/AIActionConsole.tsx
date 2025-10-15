import { useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, Sparkles, Target, TrendingUp, MessageSquare, Copy, Check } from 'lucide-react';
import type { ActionSuggestion } from '../../types';
import { Reveal } from '../motion/Reveal';

const actionGenerators = {
  headline: () => `Transform your homepage headline:\n\n"[Your Brand] - Where [Pain Point] Meets [Solution]"\n\nTest variations:\n- The [Benefit] Platform Built for [Target Audience]\n- Stop [Problem]. Start [Outcome].\n- [Outcome] Made Simple for [Who]`,

  content: () => `7-Day Content Theme Plan:\n\nDay 1: Problem Awareness Post\nDay 2: Behind-the-Scenes\nDay 3: Customer Win/Testimonial\nDay 4: Educational Value\nDay 5: Product Feature Spotlight\nDay 6: Industry Insight\nDay 7: Community Engagement\n\nRepeat with variations focused on your core offer.`,

  conversion: () => `Conversion Flow Audit:\n\n✓ Homepage → Clear CTA above fold\n✓ Landing Page → Single focus, remove navigation\n✓ Forms → Reduce fields to 3 max\n✓ Social Proof → Add within first screen\n✓ Urgency → Limited time offer or scarcity\n✓ Mobile → Thumb-friendly buttons\n✓ Load Speed → Under 2 seconds`,

  positioning: () => `Offer Positioning Framework:\n\n1. WHO: [Specific Avatar]\n2. WHAT: [Core Transformation]\n3. HOW: [Unique Method]\n4. PROOF: [Results/Social Proof]\n5. GUARANTEE: [Risk Reversal]\n\nCraft your one-liner:\n"We help [WHO] achieve [WHAT] through [HOW], guaranteed by [PROOF]"`,

  social: () => `Social Proof Block Ideas:\n\n1. Scrolling Testimonial Marquee\n2. Video Reviews (3 short clips)\n3. Before/After Results Grid\n4. "As Seen In" Media Logos\n5. Live Stats Counter (users, results)\n6. Trust Badges (secure, guarantee)\n7. Founder Story Video\n8. Case Study Highlights`,
};

const mockSuggestions: ActionSuggestion[] = [
  {
    id: '1',
    title: 'Fix Homepage Headline',
    severity: 'critical',
    impact: '+35% clarity score',
    description: 'Your current headline is generic. Create a value-driven headline that speaks directly to your target customer\'s pain point and desired outcome.',
    generator: actionGenerators.headline,
  },
  {
    id: '2',
    title: '7-Day Content Theme Plan',
    severity: 'high',
    impact: '+28% engagement',
    description: 'Establish a consistent content rhythm that builds authority, showcases value, and nurtures your audience through strategic storytelling.',
    generator: actionGenerators.content,
  },
  {
    id: '3',
    title: 'Conversion Flow Critique',
    severity: 'high',
    impact: '+42% conversions',
    description: 'Optimize your conversion path by eliminating friction points, clarifying CTAs, and implementing proven conversion psychology principles.',
    generator: actionGenerators.conversion,
  },
  {
    id: '4',
    title: 'Offer Positioning Upgrade',
    severity: 'medium',
    impact: '+31% perceived value',
    description: 'Sharpen your market positioning with a clear, compelling value proposition that differentiates you from competitors.',
    generator: actionGenerators.positioning,
  },
  {
    id: '5',
    title: 'Social Proof Block Ideas',
    severity: 'medium',
    impact: '+25% trust signals',
    description: 'Deploy strategic social proof elements that build credibility and reduce buyer hesitation at key decision points.',
    generator: actionGenerators.social,
  },
];

export function AIActionConsole() {
  const [generatedContent, setGeneratedContent] = useState<{ [key: string]: string }>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const getSeverityColor = (severity: ActionSuggestion['severity']) => {
    switch (severity) {
      case 'critical': return 'text-red-400 border-red-400/30 bg-red-400/10';
      case 'high': return 'text-orange-400 border-orange-400/30 bg-orange-400/10';
      case 'medium': return 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10';
      case 'low': return 'text-blue-400 border-blue-400/30 bg-blue-400/10';
    }
  };

  const handleGenerate = (suggestion: ActionSuggestion) => {
    if (suggestion.generator) {
      const content = suggestion.generator();
      setGeneratedContent(prev => ({ ...prev, [suggestion.id]: content }));
    }
  };

  const handleCopy = (id: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <Reveal delay={0.3}>
      <div className="relative p-8 rounded-3xl bg-gradient-to-br from-[#0a0a0a] to-black border border-white/10">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-gg-red/20 to-gg-red/5 border border-gg-red/30">
              <Sparkles className="text-gg-red" size={20} />
            </div>
            <div className="text-gg-silver/60 text-xs uppercase tracking-[0.3em] font-bold">
              AI Action Console
            </div>
          </div>
          <h2 className="text-3xl font-black text-white gg-heading tracking-tight">
            Priority Actions
          </h2>
          <p className="text-white/50 text-sm mt-2">
            One-click generators to implement key improvements
          </p>
        </div>

        <div className="space-y-4">
          {mockSuggestions.map((suggestion, index) => (
            <motion.div
              key={suggestion.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * index, duration: 0.5 }}
              className="relative p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-all duration-300 group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${getSeverityColor(suggestion.severity)}`}>
                      {suggestion.severity}
                    </span>
                    <span className="text-green-400 text-xs font-bold">
                      {suggestion.impact}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">
                    {suggestion.title}
                  </h3>
                  <p className="text-white/60 text-sm leading-relaxed">
                    {suggestion.description}
                  </p>
                </div>
              </div>

              {!generatedContent[suggestion.id] ? (
                <button
                  onClick={() => handleGenerate(suggestion)}
                  className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-gg-red to-gg-red/80 text-white font-bold text-sm uppercase tracking-wider hover:shadow-[0_0_30px_rgba(193,18,31,0.5)] transition-all duration-300"
                >
                  <Zap size={16} />
                  Generate Solution
                </button>
              ) : (
                <div className="mt-4">
                  <div className="relative p-4 rounded-xl bg-black/50 border border-white/10">
                    <pre className="text-white/80 text-sm whitespace-pre-wrap font-mono leading-relaxed">
                      {generatedContent[suggestion.id]}
                    </pre>
                    <button
                      onClick={() => handleCopy(suggestion.id, generatedContent[suggestion.id])}
                      className="absolute top-3 right-3 p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all duration-300"
                    >
                      {copiedId === suggestion.id ? (
                        <Check size={16} className="text-green-400" />
                      ) : (
                        <Copy size={16} className="text-white/60" />
                      )}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </Reveal>
  );
}

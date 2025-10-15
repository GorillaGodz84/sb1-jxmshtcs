import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Shield, TrendingUp, Eye, Zap, FileText, Sparkles } from 'lucide-react';
import { analyticsService } from '../../services/analyticsService';

interface Upsell {
  id: string;
  name: string;
  description: string;
  type: string;
  output: string;
  runtime: string;
  price: string;
  icon: typeof Shield;
}

interface UpsellCarouselProps {
  onUpsellClick?: (module: Upsell) => void;
}

const upsells: Upsell[] = [
  {
    id: 'trust-leak',
    name: 'Trust Leak Detector',
    description: 'Identify weak presentation points eroding customer confidence',
    type: 'Deep Scan',
    output: 'Trust Analysis Report',
    runtime: '~15 min',
    price: '$197',
    icon: Shield,
  },
  {
    id: 'authority-pulse',
    name: 'Authority Pulse Check',
    description: 'Evaluate proof elements and competitive positioning strength',
    type: 'Authority Audit',
    output: 'Authority Score',
    runtime: '~12 min',
    price: '$147',
    icon: TrendingUp,
  },
  {
    id: 'perception-delta',
    name: 'Perception Delta Scan',
    description: 'Compare market perception vs. your self-view analysis',
    type: 'Perception Analysis',
    output: 'Delta Report',
    runtime: '~20 min',
    price: '$247',
    icon: Eye,
  },
  {
    id: 'conversion-path',
    name: 'Conversion Path Analyzer',
    description: 'Pinpoint funnel loss points and friction in user journey',
    type: 'Conversion Audit',
    output: 'Funnel Map',
    runtime: '~18 min',
    price: '$197',
    icon: Zap,
  },
  {
    id: 'alpha-copy',
    name: 'Alpha Copy Rewrite',
    description: 'Transform messaging into dominant authority tone',
    type: 'Copywriting',
    output: 'Rewritten Copy',
    runtime: '~30 min',
    price: '$397',
    icon: FileText,
  },
  {
    id: 'alpha-strategy',
    name: 'Alpha Strategy Blueprint',
    description: 'Full market domination plan with tactical execution steps',
    type: 'Strategy',
    output: 'Blueprint Document',
    runtime: '~45 min',
    price: '$697',
    icon: Sparkles,
  },
];

export function UpsellCarousel({ onUpsellClick }: UpsellCarouselProps = {}) {
  const [startIndex, setStartIndex] = useState(0);
  const cardsPerView = 3;

  useEffect(() => {
    visibleUpsells.forEach(upsell => {
      analyticsService.trackUpsellView(upsell.name);
    });
  }, [startIndex]);

  const handlePrev = () => {
    setStartIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setStartIndex((prev) => Math.min(upsells.length - cardsPerView, prev + 1));
  };

  const visibleUpsells = upsells.slice(startIndex, startIndex + cardsPerView);

  return (
    <div className="relative">
      <div className="flex items-center justify-between mb-8">
        <h2 className="font-heading text-4xl text-luxury-ivory tracking-[0.2em] uppercase drop-shadow-lg">
          Premium Modules
        </h2>

        <div className="flex gap-2">
          <button
            onClick={handlePrev}
            disabled={startIndex === 0}
            className="w-10 h-10 rounded-lg bg-luxury-steel border border-luxury-crimson/20 hover:border-luxury-crimson/60 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-all duration-300"
          >
            <ChevronLeft className="w-5 h-5 text-luxury-ivory" />
          </button>
          <button
            onClick={handleNext}
            disabled={startIndex >= upsells.length - cardsPerView}
            className="w-10 h-10 rounded-lg bg-luxury-steel border border-luxury-crimson/20 hover:border-luxury-crimson/60 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-all duration-300"
          >
            <ChevronRight className="w-5 h-5 text-luxury-ivory" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {visibleUpsells.map((upsell) => {
          const Icon = upsell.icon;
          return (
            <div
              key={upsell.id}
              className="floating-panel luxury-card-hover p-8 group cursor-pointer animate-slide-in"
              onClick={() => {
                analyticsService.trackUpsellClick(upsell.name);
                if (onUpsellClick) {
                  onUpsellClick(upsell);
                } else {
                  alert(`${upsell.name}\n\n${upsell.description}\n\nPrice: ${upsell.price}\nRuntime: ${upsell.runtime}\nOutput: ${upsell.output}\n\nThis premium module will be available for purchase shortly.`);
                }
              }}
            >
              <div className="w-12 h-12 rounded-lg bg-luxury-crimson/10 border border-luxury-crimson/30 flex items-center justify-center mb-4 group-hover:crimson-glow transition-all duration-300">
                <Icon className="w-6 h-6 text-luxury-crimson" />
              </div>

              <h3 className="font-heading text-xl text-luxury-ivory tracking-wider mb-2">
                {upsell.name}
              </h3>

              <p className="text-luxury-fog text-sm mb-4 leading-relaxed">
                {upsell.description}
              </p>

              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-xs">
                  <span className="text-luxury-fog/60 uppercase tracking-wider">Type</span>
                  <span className="text-luxury-fog font-medium">{upsell.type}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-luxury-fog/60 uppercase tracking-wider">Output</span>
                  <span className="text-luxury-fog font-medium">{upsell.output}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-luxury-fog/60 uppercase tracking-wider">Runtime</span>
                  <span className="text-luxury-crimson font-medium">{upsell.runtime}</span>
                </div>
              </div>

              <div className="w-full h-px bg-gradient-to-r from-transparent via-luxury-crimson/20 to-transparent mb-3" />

              <div className="flex items-center justify-between">
                <div className="text-2xl font-black text-luxury-crimson font-data">{upsell.price}</div>
                <button className="px-4 py-2 bg-luxury-graphite hover:bg-luxury-steel border border-luxury-crimson/30 hover:border-luxury-crimson/60 rounded-lg text-luxury-ivory text-xs font-bold uppercase tracking-wider transition-all duration-300 hover:crimson-glow">
                  Purchase
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

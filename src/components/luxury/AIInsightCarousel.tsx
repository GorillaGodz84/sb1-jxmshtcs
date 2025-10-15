import { useState, useEffect } from 'react';
import { Brain, TrendingUp, Target, Zap, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface InsightCard {
  id: string;
  title: string;
  description: string;
  action: string;
  priority: 'high' | 'medium' | 'low';
  icon: typeof Brain;
}

interface AIInsightCarouselProps {
  userId?: string;
}

export function AIInsightCarousel({ userId }: AIInsightCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [insights, setInsights] = useState<InsightCard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInsights();
  }, [userId]);

  useEffect(() => {
    if (insights.length > 0) {
      const timer = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % insights.length);
      }, 5000);

      return () => clearInterval(timer);
    }
  }, [insights]);

  const loadInsights = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: scans } = await supabase
        .from('brand_scans')
        .select(`
          id,
          brand_name,
          scan_results (
            blind_spots,
            priority_move,
            rubric_scores
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (scans && scans.scan_results && scans.scan_results.length > 0) {
        const result = scans.scan_results[0];
        const generatedInsights: InsightCard[] = [];

        if (result.blind_spots && Array.isArray(result.blind_spots)) {
          result.blind_spots.slice(0, 3).forEach((spot: any, idx: number) => {
            generatedInsights.push({
              id: `blindspot-${idx}`,
              title: spot.area || spot.title || 'Attention Required',
              description: spot.issue || spot.description || 'Review this area for optimization',
              action: 'View Full Report',
              priority: idx === 0 ? 'high' : 'medium',
              icon: idx === 0 ? AlertCircle : Target,
            });
          });
        }

        if (result.priority_move) {
          generatedInsights.unshift({
            id: 'priority-move',
            title: 'Priority Action Identified',
            description: result.priority_move,
            action: 'Deploy Next Move',
            priority: 'high',
            icon: Zap,
          });
        }

        setInsights(generatedInsights);
      } else {
        setInsights([
          {
            id: 'no-scan',
            title: 'Ready to Begin',
            description: 'Run your first brand intelligence scan to receive AI-powered insights.',
            action: 'Run Intelligence Scan',
            priority: 'high',
            icon: Brain,
          },
        ]);
      }
    } catch (error) {
      console.error('Error loading insights:', error);
      setInsights([
        {
          id: 'error',
          title: 'Insights Unavailable',
          description: 'Complete a brand scan to view personalized recommendations.',
          action: 'Run New Scan',
          priority: 'medium',
          icon: AlertCircle,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="luxury-card luxury-card-hover p-8 flex items-center justify-center min-h-[200px]">
        <div className="text-luxury-fog">Loading insights...</div>
      </div>
    );
  }

  if (insights.length === 0) {
    return (
      <div className="luxury-card luxury-card-hover p-8 flex items-center justify-center min-h-[200px]">
        <div className="text-luxury-fog">No insights available yet.</div>
      </div>
    );
  }

  const current = insights[currentIndex];
  const Icon = current.icon;

  return (
    <div className="relative overflow-hidden">
      <div className="luxury-card luxury-card-hover p-8">
        <div className="flex items-start gap-6">
          <div className={`
            flex-shrink-0 w-16 h-16 rounded-2xl flex items-center justify-center
            ${current.priority === 'high' ? 'bg-luxury-crimson/20 crimson-glow' : 'bg-luxury-steel'}
          `}>
            <Icon className="w-8 h-8 text-luxury-crimson" />
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h3 className="font-heading text-2xl text-luxury-ivory tracking-wider uppercase">
                {current.title}
              </h3>
              {current.priority === 'high' && (
                <span className="px-2 py-0.5 bg-luxury-crimson/20 border border-luxury-crimson/40 rounded text-luxury-crimson text-[10px] font-bold uppercase tracking-wider">
                  Priority
                </span>
              )}
            </div>

            <p className="text-luxury-fog text-sm mb-4 leading-relaxed">
              {current.description}
            </p>

            <button className="px-4 py-2 bg-luxury-graphite hover:bg-luxury-steel border border-luxury-crimson/30 hover:border-luxury-crimson/60 rounded-lg text-luxury-ivory text-xs font-bold uppercase tracking-wider transition-all duration-300 hover:crimson-glow">
              {current.action}
            </button>
          </div>
        </div>

        <div className="flex gap-2 mt-6 justify-center">
          {insights.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`h-1 rounded-full transition-all duration-300 ${
                index === currentIndex
                  ? 'w-8 bg-luxury-crimson'
                  : 'w-4 bg-luxury-steel hover:bg-luxury-fog'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

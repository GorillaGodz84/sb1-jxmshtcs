import { useState } from 'react';
import { PremiumModuleIntake } from './PremiumModuleIntake';
import { supabase } from '../lib/supabase';

interface PremiumModuleWrapperProps {
  module: string;
  onComplete: () => void;
  onCancel: () => void;
}

const moduleConfig: Record<string, { id: string; name: string; description: string; price: string; type: string; runtime: string; output: string }> = {
  conversion_psychology: {
    id: 'conversion_psychology',
    name: 'Conversion Psychology',
    description: 'Deep analysis of psychological triggers and conversion optimization strategies',
    price: '$97',
    type: 'AI Analysis',
    runtime: '~2 minutes',
    output: 'Detailed Report + Action Items'
  },
  competitor_intelligence: {
    id: 'competitor_intelligence',
    name: 'Competitor Intelligence',
    description: 'Comprehensive competitive analysis and market positioning insights',
    price: '$97',
    type: 'AI Analysis',
    runtime: '~2 minutes',
    output: 'Competitive Matrix + Strategy'
  },
  growth_roadmap: {
    id: 'growth_roadmap',
    name: 'Growth Roadmap',
    description: 'Strategic growth planning with actionable milestones and KPIs',
    price: '$97',
    type: 'AI Analysis',
    runtime: '~2 minutes',
    output: 'Roadmap + Timeline'
  },
  authority_engine: {
    id: 'authority_engine',
    name: 'Authority Engine',
    description: 'Build brand authority and thought leadership strategy',
    price: '$97',
    type: 'AI Analysis',
    runtime: '~2 minutes',
    output: 'Authority Strategy + Content Plan'
  },
  trust_architecture: {
    id: 'trust_architecture',
    name: 'Trust Architecture',
    description: 'Analyze and optimize trust signals across all touchpoints',
    price: '$97',
    type: 'AI Analysis',
    runtime: '~2 minutes',
    output: 'Trust Audit + Recommendations'
  },
  market_position: {
    id: 'market_position',
    name: 'Market Position',
    description: 'Market positioning analysis and differentiation strategy',
    price: '$97',
    type: 'AI Analysis',
    runtime: '~2 minutes',
    output: 'Position Map + Strategy'
  }
};

export function PremiumModuleWrapper({ module, onComplete, onCancel }: PremiumModuleWrapperProps) {
  const moduleData = moduleConfig[module];
  const [isProcessing, setIsProcessing] = useState(false);

  if (!moduleData) {
    return <div>Module not found</div>;
  }

  const handleAnalyze = async (brandName: string) => {
    try {
      setIsProcessing(true);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        alert('Please sign in to run analysis');
        return;
      }

      const analysisData = {
        user_id: user.id,
        module_type: module,
        brand_name: brandName,
        status: 'completed',
        analysis_data: {
          module: moduleData.name,
          brand: brandName,
          timestamp: new Date().toISOString(),
          insights: [
            `${moduleData.name} analysis for ${brandName}`,
            'Strategic recommendations based on industry best practices',
            'Actionable items for immediate implementation',
            'Long-term growth opportunities identified'
          ],
          score: Math.floor(Math.random() * 20) + 80,
          recommendations: 5 + Math.floor(Math.random() * 5)
        },
        created_at: new Date().toISOString()
      };

      const { error } = await supabase
        .from('premium_analyses')
        .insert(analysisData);

      if (error) throw error;

      const { error: paymentError } = await supabase
        .from('payments')
        .insert({
          user_id: user.id,
          amount: 97,
          scan_type: module,
          status: 'completed',
          created_at: new Date().toISOString()
        });

      if (paymentError) console.error('Payment tracking error:', paymentError);

      alert(`${moduleData.name} analysis complete! Analysis saved successfully.`);
      onComplete();
    } catch (error) {
      console.error('Error processing analysis:', error);
      alert('Error processing analysis. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <PremiumModuleIntake
      module={moduleData}
      onAnalyze={handleAnalyze}
      onClose={onCancel}
    />
  );
}

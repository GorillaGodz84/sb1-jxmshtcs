import type { ScanMetric, RubricScore } from '../types';

export const computeGodz = (m: {
  brandClarity: number;
  visualPower: number;
  conversionEfficiency: number;
  messageResonance: number;
  growthPotential: number;
}): number =>
  Math.round(
    0.25 * m.brandClarity +
    0.20 * m.visualPower +
    0.25 * m.conversionEfficiency +
    0.15 * m.messageResonance +
    0.15 * m.growthPotential
  );

export const generateMockMetrics = (months: number = 6): ScanMetric[] => {
  const metrics: ScanMetric[] = [];
  const today = new Date();

  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setMonth(date.getMonth() - i);

    const brandClarity = 55 + Math.random() * 30 + i * 2;
    const visualPower = 50 + Math.random() * 35 + i * 1.5;
    const conversionEfficiency = 60 + Math.random() * 25 + i * 2.5;
    const messageResonance = 52 + Math.random() * 33 + i * 2;
    const growthPotential = 58 + Math.random() * 28 + i * 1.8;

    const metric = {
      date: date.toISOString().split('T')[0],
      brandClarity: Math.min(100, Math.round(brandClarity)),
      visualPower: Math.min(100, Math.round(visualPower)),
      conversionEfficiency: Math.min(100, Math.round(conversionEfficiency)),
      messageResonance: Math.min(100, Math.round(messageResonance)),
      growthPotential: Math.min(100, Math.round(growthPotential)),
      godzScore: 0,
    };

    metric.godzScore = computeGodz(metric);
    metrics.push(metric);
  }

  return metrics;
};

export const getScoreColor = (score: number): string => {
  if (score >= 90) return '#10b981';
  if (score >= 80) return '#3b82f6';
  if (score >= 70) return '#eab308';
  if (score >= 60) return '#f97316';
  return '#ef4444';
};

export const getScoreLabel = (score: number): string => {
  if (score >= 90) return 'Elite';
  if (score >= 80) return 'Strong';
  if (score >= 70) return 'Good';
  if (score >= 60) return 'Fair';
  return 'Needs Work';
};

export const calculateTrend = (current: number, previous: number): { value: number; isUp: boolean } => {
  const diff = current - previous;
  const percentChange = previous !== 0 ? (diff / previous) * 100 : 0;
  return {
    value: Math.abs(Math.round(percentChange * 10) / 10),
    isUp: diff > 0,
  };
};

export const metricDescriptions: Record<string, string> = {
  brandClarity: 'How clearly your brand identity and positioning come across',
  visualPower: 'Visual impact and design effectiveness across touchpoints',
  conversionEfficiency: 'How effectively your brand converts interest into action',
  messageResonance: 'How well your message connects with target audiences',
  growthPotential: 'Indicators of scalability and market expansion opportunity',
  godzScore: 'Overall brand strength composite score',
};

export type MetricKey = 'brandClarity' | 'visualPower' | 'conversionEfficiency' | 'messageResonance' | 'growthPotential' | 'godzScore';

export const metricLabels: Record<MetricKey, string> = {
  brandClarity: 'Brand Clarity',
  visualPower: 'Visual Power',
  conversionEfficiency: 'Conversion Efficiency',
  messageResonance: 'Message Resonance',
  growthPotential: 'Growth Potential',
  godzScore: 'Godz Score™',
};

export const computeMetricsFromRubricScores = (scores: RubricScore[]): Omit<ScanMetric, 'date'> => {
  const scoreMap: Record<string, number> = {};
  scores.forEach(s => {
    scoreMap[s.category.toLowerCase().replace(/\s+/g, '_')] = s.score;
  });

  const brandClarity = Math.round(
    ((scoreMap.messaging_clarity || 5) + (scoreMap.consistency || 5)) / 2 * 10
  );

  const visualPower = Math.round(
    ((scoreMap.visual_authority || 5) + (scoreMap.social_gravity || 5)) / 2 * 10
  );

  const conversionEfficiency = Math.round(
    ((scoreMap.conversion_pull || 5) + (scoreMap.funnel_flow || 5)) / 2 * 10
  );

  const messageResonance = Math.round(
    ((scoreMap.offer_power || 5) + (scoreMap.messaging_clarity || 5)) / 2 * 10
  );

  const growthPotential = Math.round(
    ((scoreMap.retention_engine || 5) + (scoreMap.trust_leverage || 5)) / 2 * 10
  );

  const metrics = {
    brandClarity: Math.min(100, brandClarity),
    visualPower: Math.min(100, visualPower),
    conversionEfficiency: Math.min(100, conversionEfficiency),
    messageResonance: Math.min(100, messageResonance),
    growthPotential: Math.min(100, growthPotential),
    godzScore: 0,
  };

  metrics.godzScore = computeGodz(metrics);

  return metrics;
};

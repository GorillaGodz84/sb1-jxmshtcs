import { ScanMode } from '../types';

export interface IntakeQuestion {
  id: string;
  question: string;
  tier: 1 | 2 | 3;
  field: string;
  required: boolean;
  placeholder?: string;
  type?: 'text' | 'url' | 'textarea' | 'select';
  options?: string[];
}

export const INTAKE_QUESTIONS: IntakeQuestion[] = [
  {
    id: 'site_url',
    question: 'Drop your main site link — where most people first meet your brand.',
    tier: 1,
    field: 'site_url',
    required: true,
    type: 'url',
    placeholder: 'https://yourbrand.com'
  },
  {
    id: 'brand_name',
    question: 'What\'s your brand name?',
    tier: 1,
    field: 'brand_name',
    required: true,
    type: 'text',
    placeholder: 'Your Brand'
  },
  {
    id: 'socials',
    question: 'List your main social handles (Instagram, TikTok, LinkedIn, YouTube).',
    tier: 1,
    field: 'socials',
    required: true,
    type: 'textarea',
    placeholder: 'https://instagram.com/yourbrand\nhttps://tiktok.com/@yourbrand'
  },
  {
    id: 'offer_urls',
    question: 'Where can I find your primary offer or flagship product page?',
    tier: 1,
    field: 'offer_urls',
    required: true,
    type: 'textarea',
    placeholder: 'https://yourbrand.com/offer'
  },
  {
    id: 'logo_url',
    question: 'Link your logo or describe it in one sentence (shape, tone, vibe).',
    tier: 1,
    field: 'logo_url',
    required: false,
    type: 'text',
    placeholder: 'https://yourbrand.com/logo.png or "minimalist black circle with gold accent"'
  },
  {
    id: 'market',
    question: 'What market are you operating in — apparel, SaaS, coaching, lifestyle?',
    tier: 2,
    field: 'market',
    required: false,
    type: 'text',
    placeholder: 'e.g., SaaS, coaching, apparel'
  },
  {
    id: 'core_offer',
    question: 'What\'s your core offer or main source of revenue?',
    tier: 2,
    field: 'core_offer',
    required: false,
    type: 'textarea',
    placeholder: 'Describe your main product or service'
  },
  {
    id: 'target_customer',
    question: 'Who\'s your best customer — the one you\'d clone ten times?',
    tier: 2,
    field: 'target_customer',
    required: false,
    type: 'textarea',
    placeholder: 'Demographics, psychographics, pain points'
  },
  {
    id: 'focus_area',
    question: 'What do you want this audit to focus on most — visuals, funnel, authority, or growth?',
    tier: 2,
    field: 'focus_area',
    required: false,
    type: 'select',
    options: ['Visuals', 'Funnel', 'Authority', 'Growth', 'All of the above']
  },
  {
    id: 'brand_feel',
    question: 'How should your brand *feel* — premium, rebellious, elite, approachable?',
    tier: 3,
    field: 'brand_feel',
    required: false,
    type: 'text',
    placeholder: 'e.g., premium, rebellious, elite'
  },
  {
    id: 'admired_brands',
    question: 'Which brands or creators do you admire (not to copy, but to outclass)?',
    tier: 3,
    field: 'admired_brands',
    required: false,
    type: 'textarea',
    placeholder: 'List brands that inspire you'
  },
  {
    id: 'choke_point',
    question: 'What\'s your biggest choke point — attention, conversion, or retention?',
    tier: 3,
    field: 'choke_point',
    required: false,
    type: 'select',
    options: ['Attention', 'Conversion', 'Retention', 'Not sure']
  },
  {
    id: 'biggest_fix',
    question: 'If one fix could double your momentum, what would it be?',
    tier: 3,
    field: 'biggest_fix',
    required: false,
    type: 'textarea',
    placeholder: 'What would make the biggest impact?'
  }
];

export function getQuestionsForMode(mode: ScanMode): IntakeQuestion[] {
  switch (mode) {
    case 'scan':
      return INTAKE_QUESTIONS.filter(q => q.tier === 1);
    case 'fullbreakdown':
      return INTAKE_QUESTIONS.filter(q => q.tier <= 2);
    case 'alphaedition':
      return INTAKE_QUESTIONS;
    default:
      return INTAKE_QUESTIONS.filter(q => q.tier === 1);
  }
}

export function validateIntakeData(data: Record<string, any>, mode: ScanMode): { valid: boolean; missing: string[] } {
  const questions = getQuestionsForMode(mode);
  const required = questions.filter(q => q.required);
  const missing: string[] = [];

  for (const q of required) {
    if (!data[q.field] || (Array.isArray(data[q.field]) && data[q.field].length === 0)) {
      missing.push(q.question);
    }
  }

  return { valid: missing.length === 0, missing };
}

import { IntakeData, RubricScore, BlindSpot, ScanResult, ScanMode } from '../types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

interface GeminiAnalysisResponse {
  rubricScores: RubricScore[];
  blindSpots: BlindSpot[];
  priorityMove: string;
  impactOnceFixed: string;
  bluntTake: string;
  overallVerdict: string;
  deepDiveSnapshot: {
    currentStanding: string;
    opportunityLevel: string;
    outsidePerspective: string;
  };
  deepDiveAnalysis?: {
    brandPerception: { strength: string; weakness: string; opportunity: string };
    offerClarity: { strength: string; weakness: string; opportunity: string };
    conversionFunnel: { strength: string; weakness: string; opportunity: string };
    socialPresence: { strength: string; weakness: string; opportunity: string };
  };
  finalWord: string;
  actionMap?: {
    days_0_30: string[];
    days_30_90: string[];
    days_90_plus: string[];
  };
  expansionStrategy?: string;
}

async function callGeminiAPI(prompt: string, context: any): Promise<string> {
  try {
    const response = await fetch(
      `${SUPABASE_URL}/functions/v1/analyze-with-gemini`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt, context }),
      }
    );

    if (!response.ok) {
      throw new Error(`API call failed: ${response.statusText}`);
    }

    const data = await response.json();
    return data.analysis;
  } catch (error) {
    console.error('Gemini API Error:', error);
    throw error;
  }
}

function buildAnalysisPrompt(data: IntakeData, mode: ScanMode): string {
  const modeDescription: Record<string, string> = {
    scan: 'Quick Scan (1-page report focusing on immediate blind spots)',
    fullbreakdown: 'Full Breakdown (3-4 page comprehensive analysis with deep insights)',
    alphaedition: 'Alpha Strategy Edition (6-9 page elite strategy blueprint with expansion planning)',
    socialscanner: 'Social Scanner (social media intelligence report)'
  };

  return `You are an elite brand strategist analyzing a business for the ${modeDescription[mode] || modeDescription.scan}.

**Business Information:**
- Brand Name: ${data.brand_name}
- Website: ${data.site_url}
- Target Customer: ${data.target_customer || 'Not specified'}
- Core Offer: ${data.core_offer || 'Not specified'}
- Brand Feel: ${data.brand_feel || 'Not specified'}
- Market: ${data.market || 'Not specified'}
- Current Focus: ${data.focus_area || 'Not specified'}
- Biggest Choke Point: ${data.choke_point || 'Not specified'}
- Social Channels: ${data.socials?.join(', ') || 'None provided'}
- Offer URLs: ${data.offer_urls?.join(', ') || 'None provided'}
- Logo URL: ${data.logo_url || 'None provided'}

**Your Task:**
Analyze this business with brutal honesty and strategic precision. Return your analysis as a JSON object with this EXACT structure:

{
  "rubricScores": [
    {
      "category": "Visual Authority",
      "score": 1-10,
      "rationale": "specific analysis based on their actual inputs"
    },
    {
      "category": "Messaging Clarity",
      "score": 1-10,
      "rationale": "specific analysis"
    },
    {
      "category": "Offer Power",
      "score": 1-10,
      "rationale": "specific analysis"
    },
    {
      "category": "Funnel Flow",
      "score": 1-10,
      "rationale": "specific analysis"
    },
    {
      "category": "Trust Leverage",
      "score": 1-10,
      "rationale": "specific analysis"
    },
    {
      "category": "Social Gravity",
      "score": 1-10,
      "rationale": "specific analysis"
    },
    {
      "category": "Consistency",
      "score": 1-10,
      "rationale": "specific analysis"
    },
    {
      "category": "Conversion Pull",
      "score": 1-10,
      "rationale": "specific analysis"
    },
    {
      "category": "Retention Engine",
      "score": 1-10,
      "rationale": "specific analysis"
    }
  ],
  "blindSpots": [
    {
      "title": "specific blind spot title",
      "description": "detailed explanation of this specific blind spot for THIS business"
    }
  ],
  "priorityMove": "The single most critical action this specific business needs to take right now. Be specific to their market, offer, and situation. 3-4 paragraphs.",
  "impactOnceFixed": "Specific impact bullets focused on THEIR business outcomes",
  "bluntTake": "Direct, no-BS assessment of what they need to do. 2-3 paragraphs.",
  "overallVerdict": "One paragraph summary of their current state and opportunity",
  "deepDiveSnapshot": {
    "currentStanding": "Where they are now",
    "opportunityLevel": "How big is the opportunity",
    "outsidePerspective": "How the market sees them"
  },
  ${mode === 'fullbreakdown' || mode === 'alphaedition' ? `
  "deepDiveAnalysis": {
    "brandPerception": {
      "strength": "what's working in their brand perception",
      "weakness": "what's hurting them",
      "opportunity": "what to fix"
    },
    "offerClarity": {
      "strength": "what's working in their offer",
      "weakness": "what's unclear",
      "opportunity": "how to sharpen it"
    },
    "conversionFunnel": {
      "strength": "what's working in conversion",
      "weakness": "where they're losing people",
      "opportunity": "how to fix the leaks"
    },
    "socialPresence": {
      "strength": "what's working socially",
      "weakness": "where they're weak",
      "opportunity": "how to dominate"
    }
  },` : ''}
  "finalWord": "Closing strategic insight for this specific business",
  ${mode === 'fullbreakdown' || mode === 'alphaedition' ? `
  "actionMap": {
    "days_0_30": ["specific action 1", "specific action 2", "specific action 3"],
    "days_30_90": ["specific action 1", "specific action 2", "specific action 3"],
    "days_90_plus": ["specific action 1", "specific action 2", "specific action 3"]
  }` : ''}
  ${mode === 'alphaedition' ? `,
  "expansionStrategy": "Comprehensive 4-6 paragraph expansion strategy covering missed revenue streams, growth plays, and authority building specific to their market and offer"` : ''}
}

**Critical Instructions:**
1. BE SPECIFIC to this exact business - use their brand name, market, offer, and situation
2. Scores should reflect REAL analysis of what they provided
3. If they're missing critical info (like logo, social links), score them lower in relevant categories
4. Blind spots should be THE ACTUAL problems you identified, not generic ones
5. Priority move should be THE ONE THING they need to fix first based on their biggest choke point
6. All copy should be direct, strategic, and actionable - NO fluff
7. Reference their specific market, target customer, and offer throughout
8. Return ONLY valid JSON, no markdown formatting

Generate the analysis now:`;
}

export async function runAIScan(data: IntakeData, mode: ScanMode = 'scan'): Promise<ScanResult> {
  try {
    const prompt = buildAnalysisPrompt(data, mode);

    const analysisText = await callGeminiAPI(prompt, {
      mode,
      brandName: data.brand_name,
      market: data.market,
      offer: data.core_offer
    });

    let analysis: GeminiAnalysisResponse;
    try {
      const jsonMatch = analysisText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysis = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError);
      console.log('Raw response:', analysisText);
      throw new Error('AI returned invalid format');
    }

    return {
      rubric_scores: analysis.rubricScores,
      blind_spots: analysis.blindSpots,
      priority_move: analysis.priorityMove,
      impact_once_fixed: analysis.impactOnceFixed,
      blunt_take: analysis.bluntTake,
      overall_verdict: analysis.overallVerdict,
      deep_dive_snapshot: analysis.deepDiveSnapshot,
      deep_dive_analysis: analysis.deepDiveAnalysis,
      final_word: analysis.finalWord,
      action_map: analysis.actionMap,
      expansion_strategy: analysis.expansionStrategy
    };
  } catch (error) {
    console.error('AI Scan Error:', error);
    throw new Error('Failed to generate AI analysis. Please try again.');
  }
}

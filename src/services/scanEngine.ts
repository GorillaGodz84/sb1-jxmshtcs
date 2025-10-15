import { IntakeData, RubricScore, BlindSpot, ScanResult, ScanMode } from '../types';
import { rateLimitService, RateLimits } from './rateLimitService';

const RUBRIC_CATEGORIES = [
  { name: 'Visual Authority', key: 'visual_authority' },
  { name: 'Messaging Clarity', key: 'messaging_clarity' },
  { name: 'Offer Power', key: 'offer_power' },
  { name: 'Funnel Flow', key: 'funnel_flow' },
  { name: 'Trust Leverage', key: 'trust_leverage' },
  { name: 'Social Gravity', key: 'social_gravity' },
  { name: 'Consistency', key: 'consistency' },
  { name: 'Conversion Pull', key: 'conversion_pull' },
  { name: 'Retention Engine', key: 'retention_engine' }
];

function generateRubricScores(data: IntakeData): RubricScore[] {
  const hasLogo = !!data.logo_url;
  const hasSocials = data.socials.length > 0;
  const hasOffers = data.offer_urls.length > 0;
  const hasTargeting = !!data.target_customer;
  const hasBrandFeel = !!data.brand_feel;

  return [
    {
      category: 'Visual Authority',
      score: hasLogo ? 7 : 5,
      rationale: hasLogo
        ? 'Logo present but needs evaluation of cohesion across touchpoints.'
        : 'No logo provided. Visual identity requires immediate attention.'
    },
    {
      category: 'Messaging Clarity',
      score: hasTargeting ? 7 : 5,
      rationale: hasTargeting
        ? 'Target customer defined, but messaging alignment needs audit.'
        : 'Missing clear customer definition. Messaging likely scattered.'
    },
    {
      category: 'Offer Power',
      score: hasOffers ? 6 : 4,
      rationale: hasOffers
        ? 'Offer pages identified. Need to evaluate framing and conversion pull.'
        : 'No clear offer pages provided. Revenue architecture unclear.'
    },
    {
      category: 'Funnel Flow',
      score: 5,
      rationale: 'Requires deep crawl to map customer journey and conversion path.'
    },
    {
      category: 'Trust Leverage',
      score: 5,
      rationale: 'Trust proof elements need evaluation — testimonials, case studies, authority markers.'
    },
    {
      category: 'Social Gravity',
      score: hasSocials ? 6 : 3,
      rationale: hasSocials
        ? 'Social presence exists. Need to audit engagement pull and content strategy.'
        : 'Missing social channels. No gravity mechanism for attention capture.'
    },
    {
      category: 'Consistency',
      score: hasBrandFeel ? 6 : 4,
      rationale: hasBrandFeel
        ? 'Brand feel defined. Consistency across channels needs verification.'
        : 'No brand feel articulated. High risk of mixed messaging.'
    },
    {
      category: 'Conversion Pull',
      score: 5,
      rationale: 'CTA structure and conversion mechanics require analysis.'
    },
    {
      category: 'Retention Engine',
      score: 4,
      rationale: 'No retention systems visible. One-time transactions likely dominating.'
    }
  ];
}

function identifyBlindSpots(scores: RubricScore[], data: IntakeData): BlindSpot[] {
  const blindSpots: BlindSpot[] = [
    {
      title: 'The Trust Leak',
      description: 'Your brand looks weaker than your product actually is. Something in your presentation is quietly creating doubt before people ever decide to buy.',
      impact: 'Example: Your product photos look like iPhone snapshots, while your actual product is premium quality. The mismatch creates silent doubt — customers think, "If it looks cheap here, maybe it\'s cheap in reality." Fix: Upgrade visual branding, copy, and first impressions to match the true quality of your offer.'
    },
    {
      title: 'The Confusion Point',
      description: 'There\'s a key moment where your audience pauses instead of moving forward — usually due to unclear value or mixed messaging.',
      impact: 'Example: Your sales page says "lifetime access," but later your FAQ says "12 months of updates." That moment of pause is where you lose sales — because clarity died. Fix: Streamline your message so every step feels smooth, aligned, and obvious.'
    },
    {
      title: 'The Comfort Trap',
      description: 'You\'ve accepted "good enough" in areas that need domination, not toleration — and it\'s slowing your momentum.',
      impact: 'Example: You\'re using the same Canva template you\'ve had since day one. It\'s "good enough," but your competition leveled up to look elite. You stayed safe instead of dominant. Fix: Upgrade from "just fine" to "unforgettable" so your brand isn\'t overlooked.'
    }
  ];

  return blindSpots;
}

function generatePriorityMove(mode: ScanMode): string {
  return `Rebuild your brand's first impression

Your entry point — your homepage, your social bio, or your main sales page — is the moment of truth. It's where the decision is made in seconds. Right now, that doorway is leaking trust before anyone even gets to see the true value of what you offer.

Think about it:

When someone lands on your page, reads your profile, or scans your headline, they're not just looking — they're judging. If that moment doesn't project clarity, strength, and authority, they're already slipping away. And no amount of ads, content, or hustle can patch over a weak first impression.

Why this first:

Because your first impression sets the frame. It decides whether people lean in or bounce out.

• If your brand commands attention in the first 3–5 seconds, everything else you do stacks higher returns.
• If it doesn't? You're fighting uphill battles, pouring money into strategies that can't stick.

This isn't just about looking good. It's about instant positioning. You're either seen as the authority — or dismissed as background noise.`;
}

function generateImpactOnceFixed(): string {
  return `• Conversions: You'll stop losing buyers at "hello." A strong, confident entry point builds immediate trust, so people move forward without hesitation.

• Authority: You stop looking like "just another option" in a crowded market and instead set the standard. Your brand presence proves you're worth listening to before you even pitch.

• Retention: A strong first impression doesn't just close the sale — it cements loyalty. Customers believe in you long-term, making repeat business and referrals flow naturally.

• Momentum: Every future ad, campaign, and strategy you run will hit harder. Why? Because they're not wasted on fixing a leaky entry point — they're amplified by it.`;
}

function generateBluntTake(): string {
  return `I don't bury you under a laundry list of "nice-to-haves." I hand you the one move that changes everything first. The domino. The lever. The choke point that's quietly strangling your growth.

You don't need 10 different moves. You need this one. Nail your first impression and every other strategy you run multiplies in impact. Ignore it, and you'll keep losing trust, attention, and sales before the game even starts.`;
}

function generateOverallVerdict(): string {
  return `You're not failing because of lack of effort. You're underperforming because of unaddressed blind spots that quietly erode trust, clarity, and authority. This audit exposes them and gives you a direct line of attack.`;
}

function generateDeepDiveSnapshot(): { currentStanding: string; opportunityLevel: string; outsidePerspective: string } {
  return {
    currentStanding: 'You\'ve built a strong foundation, but it\'s not yet projecting the authority required to dominate.',
    opportunityLevel: 'High — the gaps are obvious, but they\'re also fixable with direct moves.',
    outsidePerspective: 'Your product has weight — but your brand feels light. Until your presence matches your value, you\'ll always be selling uphill.'
  };
}

function generateDeepDiveAnalysis(): {
  brandPerception: { strength: string; weakness: string; opportunity: string };
  offerClarity: { strength: string; weakness: string; opportunity: string };
  conversionFunnel: { strength: string; weakness: string; opportunity: string };
  socialPresence: { strength: string; weakness: string; opportunity: string };
} {
  return {
    brandPerception: {
      strength: 'Clear niche and authentic tone behind your brand.',
      weakness: 'Visuals and messaging feel inconsistent, giving off a "work-in-progress" energy.',
      opportunity: 'Align your brand design and voice to look like the leader you already are.'
    },
    offerClarity: {
      strength: 'Solid product/service with real demand.',
      weakness: 'The value isn\'t instantly obvious — customers hesitate because they don\'t see why you\'re the best.',
      opportunity: 'Sharpen your "Why Us?" with outcome-driven copy, bold guarantees, and comparison proof.'
    },
    conversionFunnel: {
      strength: 'You already have an audience pipeline.',
      weakness: 'Calls-to-action are buried, trust signals are missing, and urgency is low.',
      opportunity: 'Simplify the journey, inject credibility, and add urgency so the funnel stops leaking attention.'
    },
    socialPresence: {
      strength: 'Posting consistency keeps you visible.',
      weakness: 'Content feels surface-level — not enough authority or "category leader" positioning.',
      opportunity: 'Anchor your authority with pillar content, collabs, and storytelling that makes your audience feel part of a movement.'
    }
  };
}

function generateFinalWord(): string {
  return `This isn't about fixing everything at once. It's about fixing the right thing first, then stacking momentum. You're not far off — but until your brand projects the same strength as your product, you'll always be hustling harder than you should.`;
}

function generateActionMap(mode: ScanMode) {
  if (mode === 'scan') return undefined;

  return {
    days_0_30: [
      'Rebuild Your Entry Point: Redesign the hero section, sharpen the copy, and stack authority signals so trust hits in under three seconds.',
      'Credibility Everywhere: Inject proof — reviews, testimonials, press, partnerships — into every touchpoint (site, socials, checkout, email footers). Buyers need zero doubt.',
      'Simplify the Buy Flow: Cut checkout steps, remove distractions, and make it frictionless. If someone wants to buy, don\'t make them work for it.'
    ],
    days_30_90: [
      'Retention Engines: Set up automated email/SMS flows — welcome, abandoned cart, post-purchase, win-back. Each one is money you\'ve been leaving on the table.',
      'Anchor Content Series: Launch one recurring content format (weekly show, drop, newsletter) that builds authority and audience ritual. Own the narrative.',
      'Referral/Affiliate System: Turn buyers into recruiters. Give your community a badge, a reason, and a reward for spreading your brand.'
    ],
    days_90_plus: [
      'Wholesale/Licensing: Move beyond D2C. Explore retail, B2B, and licensing deals that scale volume without scaling overhead.',
      'High-Value Collabs: Partner with industry leaders, artists, or brands that elevate positioning and credibility instantly. Borrow authority while building your own.',
      'Cultural Storytelling: Expand beyond product. Create mythos, movement, and meaning. This is how you stop being "a brand" and start being the brand people live by.'
    ]
  };
}

function generateExpansionStrategy(mode: ScanMode): string | undefined {
  if (mode !== 'alphaedition') return undefined;

  return `**When a brand hits a wall, it's rarely because the product isn't good. It's because opportunity leaks everywhere. Revenue streams left unexplored. Growth systems left unbuilt. Authority left unclaimed. This is where expansion separates hustlers from brands.**

**Missed Revenue Streams**
• Recurring Models – Subscriptions, memberships, or insider clubs that generate income while you sleep. Predictable cashflow beats chasing one-off buyers every time.
• Strategic Upsells & Downsells – Think bundles, tiered offers, or limited drops that multiply average order value without extra ad spend.
• B2B & Licensing – Wholesale partnerships, corporate gifting, or licensing deals that instantly scale distribution and brand visibility.

Reality check: If you don't have at least 3 streams firing, you're not building wealth — you're gambling.

**Growth Plays**
Expansion isn't about "more ads." It's about smart systems that make every sale echo:
• Automated Retention Engines – Email/SMS flows that bring buyers back, increase lifetime value, and convert lost carts into loyalists — running 24/7 without you lifting a finger.
• Ambassador & Referral Programs – Turning your customers into your marketing team. People trust people, and nothing sells like a friend flexing your product.
• Precision Retargeting – Capturing every abandoned cart, site visit, and half-interested scroll with sniper-level retargeting campaigns that finish what curiosity started.

**Authority Building**
You don't just sell products — you sell perception. The more authority you own, the more your brand becomes the default choice:
• Press, Podcasts & Features – Positioning you as the category leader. If your name isn't out there, your competition owns the narrative.
• Flagship Content Series – A repeatable format (video, podcast, blog, docuseries) that turns your expertise into culture, not just content.
• Strategic Collabs – Aligning with brands that elevate your market positioning and transfer authority by association. Authority compounds. One feature creates 10 leads. One collab creates 100 new customers. One flagship series can build a movement.

This isn't theory. It's the exact system we'll engineer for your brand — turning missed opportunities into money, momentum, and market authority.`;
}

export async function runScan(data: IntakeData, mode: ScanMode = 'scan'): Promise<ScanResult> {
  const rateLimit = rateLimitService.checkLimit(
    RateLimits.SCAN_CREATION.key,
    RateLimits.SCAN_CREATION.max,
    RateLimits.SCAN_CREATION.window
  );

  if (!rateLimit.allowed) {
    const resetDate = new Date(rateLimit.resetAt);
    throw new Error(
      `Rate limit exceeded. You can create ${RateLimits.SCAN_CREATION.max} scans per minute. ` +
      `Please try again at ${resetDate.toLocaleTimeString()}.`
    );
  }

  await new Promise(resolve => setTimeout(resolve, 2000));

  const scores = generateRubricScores(data);
  const blindSpots = identifyBlindSpots(scores, data);
  const priorityMove = generatePriorityMove(mode);
  const overallVerdict = generateOverallVerdict();
  const actionMap = generateActionMap(mode);
  const expansionStrategy = generateExpansionStrategy(mode);

  return {
    rubric_scores: scores,
    blind_spots: blindSpots,
    priority_move: priorityMove,
    overall_verdict: overallVerdict,
    action_map: actionMap,
    expansion_strategy: expansionStrategy
  };
}

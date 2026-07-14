// lib/recommendations.ts
// Generates personalized, specific, actionable recommendations per PRD Section 4

import { ArchetypeKey, SignalScores } from "./archetypes";
import { RawResponse } from "./scoring";

export interface Recommendation {
  priority: number;
  title: string;
  description: string;
  category: "VISIBILITY" | "NETWORKING" | "OPPORTUNITY" | "GROWTH";
  week?: number;
}

// Signal-specific recommendation pools
const VISIBILITY_RECS: Recommendation[] = [
  {
    priority: 1,
    title: "Publish your first project publicly",
    description:
      "Choose one project you've been working on and make it accessible. Add a clear README explaining what it does, why you built it, and what you learned. This is your most important next step.",
    category: "VISIBILITY",
    week: 1,
  },
  {
    priority: 2,
    title: "Update your LinkedIn with your real work",
    description:
      "Your LinkedIn profile should reflect your actual skills and projects. Add your GitHub link, describe two projects in the Featured section, and update your headline to reflect what you build.",
    category: "VISIBILITY",
    week: 2,
  },
  {
    priority: 3,
    title: "Share one learning publicly this week",
    description:
      "Post one thing you learned this week — a concept, a mistake, a tool, or a project update. You don't need to be an expert. Consistency matters more than perfection.",
    category: "VISIBILITY",
    week: 3,
  },
];

const NETWORKING_RECS: Recommendation[] = [
  {
    priority: 1,
    title: "Reach out to one senior in your domain this week",
    description:
      "Find one senior or alumni who is working in the domain you want to be in. Send a short, specific message — mention something specific about their work and ask one genuine question. One conversation can change your trajectory.",
    category: "NETWORKING",
    week: 1,
  },
  {
    priority: 2,
    title: "Join one technical community that matches your goals",
    description:
      "Find a Discord server, LinkedIn group, or college club focused on your domain. Introduce yourself, ask one question, and engage with two posts this week. Communities are where opportunities are created before they're posted.",
    category: "NETWORKING",
    week: 2,
  },
  {
    priority: 3,
    title: "Ask one person to review your work",
    description:
      "Share one project with a senior or peer and ask for specific feedback. This starts a real professional relationship and gives someone a reason to remember you.",
    category: "NETWORKING",
    week: 3,
  },
];

const OPPORTUNITY_RECS: Recommendation[] = [
  {
    priority: 1,
    title: "Define your target opportunity in one sentence",
    description:
      "Write down the exact type of role, domain, and company stage you want for your next internship. Being specific — \"backend engineering internship at a product-stage startup\" — makes it 10x easier for others to help you.",
    category: "OPPORTUNITY",
    week: 1,
  },
  {
    priority: 2,
    title: "Apply to two internships directly this week",
    description:
      "Identify two companies you genuinely want to work for. Find the right person to contact (not just the careers portal). Send a short personalized message with a link to your best project. Direct outreach converts better than portal applications.",
    category: "OPPORTUNITY",
    week: 2,
  },
  {
    priority: 3,
    title: "Build proof of work for your target domain",
    description:
      "Identify the one skill that would make you immediately hireable in your target domain. Build one small project demonstrating it this month. Proof of work always beats credentials.",
    category: "OPPORTUNITY",
    week: 3,
  },
];

const GROWTH_RECS: Recommendation[] = [
  {
    priority: 1,
    title: "Choose one domain to go deep in for the next 90 days",
    description:
      "Breadth builds curiosity. Depth builds opportunity. Pick one technical area — backend, ML, mobile, DevOps — and commit to going deep for 90 days. Build things, not just tutorials.",
    category: "GROWTH",
    week: 1,
  },
  {
    priority: 2,
    title: "Complete one project from idea to deployment this month",
    description:
      "A finished project — even a small one deployed and accessible online — is worth more than five unfinished side projects on your computer. Completion changes how you think about yourself.",
    category: "GROWTH",
    week: 2,
  },
  {
    priority: 3,
    title: "Document your learning journey publicly",
    description:
      "Start a simple log of what you're building and learning — a GitHub readme, a Notion page, or a LinkedIn post series. Building in public creates accountability and attracts people working on similar things.",
    category: "GROWTH",
    week: 3,
  },
];

const ARCHETYPE_OVERRIDES: Partial<Record<ArchetypeKey, Recommendation[]>> = {
  SILENT_BUILDER: [
    {
      priority: 1,
      title: "Make one project impossible to miss",
      description:
        "Pick your strongest project and invest one hour making it truly visible: a proper README, screenshots, a live demo link, and a short post on LinkedIn explaining the problem it solves. One well-presented project outperforms ten hidden ones.",
      category: "VISIBILITY",
      week: 1,
    },
  ],
  OPPORTUNITY_READY: [
    {
      priority: 1,
      title: "Start tracking your outreach systematically",
      description:
        "You are close to the opportunities you want. Build a simple tracker of companies and contacts you want to engage with. Three targeted outreach messages per week, every week, will produce results within a month.",
      category: "OPPORTUNITY",
      week: 1,
    },
  ],
  GROWTH_EXPLORER: [
    {
      priority: 1,
      title: "Build one small project this week — any project",
      description:
        "The most important habit to form right now is finishing things. Build something small — a web app, a script, a tool — and share it online even if it's imperfect. Starting early is your biggest advantage.",
      category: "GROWTH",
      week: 1,
    },
  ],
};

/**
 * Generate 3 personalized next-step recommendations.
 * Prioritizes the two weakest signals and archetype-specific overrides.
 */
export function generateRecommendations(
  scores: SignalScores,
  archetype: ArchetypeKey,
  _responses: RawResponse[]
): Recommendation[] {
  // Find weakest signals
  const ranked = (
    Object.entries(scores) as [keyof SignalScores, number][]
  ).sort((a, b) => a[1] - b[1]);

  const result: Recommendation[] = [];

  // If archetype has override rec, lead with it
  const overrides = ARCHETYPE_OVERRIDES[archetype];
  if (overrides && overrides.length > 0) {
    result.push({ ...overrides[0], priority: 1, week: 1 });
  }

  // Fill remaining slots from weakest signal pools
  const pools: Record<keyof SignalScores, Recommendation[]> = {
    visibility: VISIBILITY_RECS,
    networking: NETWORKING_RECS,
    opportunity: OPPORTUNITY_RECS,
    growth: GROWTH_RECS,
  };

  for (const [signal] of ranked) {
    if (result.length >= 3) break;
    const pool = pools[signal];
    // Pick first rec not already in result
    const candidate = pool.find(
      (r) => !result.some((existing) => existing.title === r.title)
    );
    if (candidate) {
      result.push({ ...candidate, priority: result.length + 1, week: result.length + 1 });
    }
  }

  // Ensure exactly 3
  while (result.length < 3) {
    const fallback = VISIBILITY_RECS.find(
      (r) => !result.some((e) => e.title === r.title)
    );
    if (fallback) result.push({ ...fallback, priority: result.length + 1, week: result.length + 1 });
    else break;
  }

  return result.slice(0, 3).map((r, i) => ({ ...r, priority: i + 1, week: i + 1 }));
}

/**
 * Derive top 3–4 strengths from the signal profile and archetype.
 */
export function deriveStrengths(scores: SignalScores, archetype: ArchetypeKey): string[] {
  const { ARCHETYPES } = require("./archetypes");
  return ARCHETYPES[archetype]?.strengths ?? [
    "Consistent learning effort",
    "Technical curiosity",
    "Growth mindset",
  ];
}

/**
 * Derive top 3 growth areas (blind spots).
 */
export function deriveGrowthAreas(scores: SignalScores, archetype: ArchetypeKey): string[] {
  const { ARCHETYPES } = require("./archetypes");
  return ARCHETYPES[archetype]?.blindSpots ?? [
    "Increase public visibility",
    "Build professional network",
    "Create more tangible proof of work",
  ];
}

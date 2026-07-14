// lib/archetypes.ts
// Career Archetype definitions and classifier

export type ArchetypeKey =
  | "SILENT_BUILDER"
  | "HIDDEN_ACHIEVER"
  | "EMERGING_CONNECTOR"
  | "OPPORTUNITY_SEEKER"
  | "GROWTH_EXPLORER"
  | "OPPORTUNITY_READY";

export interface Archetype {
  key: ArchetypeKey;
  name: string;
  emoji: string;
  tagline: string;
  description: string;
  characteristics: string[];
  strengths: string[];
  blindSpots: string[];
  color: string;
  gradientFrom: string;
  gradientTo: string;
}

export const ARCHETYPES: Record<ArchetypeKey, Archetype> = {
  SILENT_BUILDER: {
    key: "SILENT_BUILDER",
    name: "Silent Builder",
    emoji: "🔨",
    tagline: "Your work speaks louder than your presence — but no one can hear it yet.",
    description:
      "You spend significant time learning and building, but your work exists mostly in private. You have more skills than the world knows about. The gap between your actual ability and your perceived ability is your biggest challenge — and your biggest opportunity.",
    characteristics: [
      "Builds projects consistently",
      "Rarely shares work online",
      "Small professional network",
      "High technical curiosity",
      "Learns independently",
    ],
    strengths: [
      "Strong learning discipline",
      "High technical curiosity",
      "Project-oriented mindset",
      "Consistent effort",
    ],
    blindSpots: [
      "Work is invisible to opportunities",
      "Limited professional network",
      "Missing recognition for existing skills",
    ],
    color: "#6366F1",
    gradientFrom: "#4F46E5",
    gradientTo: "#7C3AED",
  },
  HIDDEN_ACHIEVER: {
    key: "HIDDEN_ACHIEVER",
    name: "Hidden Achiever",
    emoji: "🏆",
    tagline: "You have done the work. Now it is time the world finds out.",
    description:
      "You have built a strong portfolio — hackathons, certifications, real projects. But your achievements exist in a vacuum. Your next breakthrough is not another project. It is making your existing work visible to people who can create opportunities.",
    characteristics: [
      "Strong portfolio of work",
      "Hackathon or competition experience",
      "Multiple certifications",
      "Very low online visibility",
    ],
    strengths: [
      "Proven track record",
      "Real project experience",
      "Technical breadth",
      "Achievement-oriented",
    ],
    blindSpots: [
      "Achievements are not publicly visible",
      "Missing recognition despite strong skills",
      "Opportunities don't know you exist",
    ],
    color: "#F59E0B",
    gradientFrom: "#D97706",
    gradientTo: "#F59E0B",
  },
  EMERGING_CONNECTOR: {
    key: "EMERGING_CONNECTOR",
    name: "Emerging Connector",
    emoji: "🌐",
    tagline: "Your network is your strength. Now let's give it something to talk about.",
    description:
      "You are active in communities, learn publicly, and know how to build relationships. Your professional presence is growing. The next step is pairing your strong network with deeper technical work that gives your connections a reason to refer you.",
    characteristics: [
      "Active in communities or clubs",
      "Good senior relationships",
      "Learns publicly",
      "Visible on professional platforms",
    ],
    strengths: [
      "Strong networking habits",
      "Community presence",
      "Relationship-building skills",
      "Public learning mindset",
    ],
    blindSpots: [
      "Technical depth may need strengthening",
      "Projects may not match network strength",
    ],
    color: "#14B8A6",
    gradientFrom: "#0D9488",
    gradientTo: "#14B8A6",
  },
  OPPORTUNITY_SEEKER: {
    key: "OPPORTUNITY_SEEKER",
    name: "Opportunity Seeker",
    emoji: "🧭",
    tagline: "You know where you want to go. Let's build the proof that gets you there.",
    description:
      "You are motivated, searching, and ready — but your portfolio hasn't caught up with your ambition yet. Opportunities require proof of work. Every project you build and share from today forward puts you closer to the opportunities you are chasing.",
    characteristics: [
      "Highly motivated",
      "Actively searching for opportunities",
      "Few completed projects",
      "Strong directional clarity",
    ],
    strengths: [
      "High motivation",
      "Goal clarity",
      "Awareness of opportunity landscape",
    ],
    blindSpots: [
      "Limited proof of work",
      "Needs more tangible output",
      "Energy not yet channeled into visible projects",
    ],
    color: "#EC4899",
    gradientFrom: "#DB2777",
    gradientTo: "#EC4899",
  },
  GROWTH_EXPLORER: {
    key: "GROWTH_EXPLORER",
    name: "Growth Explorer",
    emoji: "🔭",
    tagline: "Every expert was once where you are. Your advantage is starting now.",
    description:
      "You are in the early stages of your career journey, still discovering your direction and building foundational skills. This is the most important phase — the decisions you make now about what to build and who to connect with will shape the next three years.",
    characteristics: [
      "Early stage student",
      "Highly curious",
      "Building fundamentals",
      "Exploring career directions",
    ],
    strengths: [
      "Fresh perspective",
      "Learning agility",
      "No limiting habits yet",
      "Time advantage",
    ],
    blindSpots: [
      "Direction may be unclear",
      "Limited portfolio as yet",
      "Network still forming",
    ],
    color: "#8B5CF6",
    gradientFrom: "#7C3AED",
    gradientTo: "#A78BFA",
  },
  OPPORTUNITY_READY: {
    key: "OPPORTUNITY_READY",
    name: "Opportunity Ready",
    emoji: "🚀",
    tagline: "You are ready. The right visibility will unlock the right door.",
    description:
      "You have built a strong foundation — a solid portfolio, a growing network, and meaningful visibility. You are close to the tipping point where the right opportunity finds you. Focus now on making your work impossible to miss.",
    characteristics: [
      "Strong portfolio",
      "Growing professional network",
      "Good visibility",
      "Internship or project experience",
    ],
    strengths: [
      "Strong proof of work",
      "Professional visibility",
      "Network that can create referrals",
      "Opportunity awareness",
    ],
    blindSpots: [
      "May need to refine positioning",
      "Right people may not have seen work yet",
    ],
    color: "#10B981",
    gradientFrom: "#059669",
    gradientTo: "#10B981",
  },
};

export interface SignalScores {
  visibility: number;
  networking: number;
  opportunity: number;
  growth: number;
}

/**
 * Classify the career archetype based on signal scores.
 * Each archetype maps to a distinct pattern of strengths and gaps.
 */
export function classifyArchetype(scores: SignalScores): ArchetypeKey {
  const { visibility, networking, opportunity, growth } = scores;
  const avg = (visibility + networking + opportunity + growth) / 4;

  // Opportunity Ready: high across the board
  if (avg >= 72) return "OPPORTUNITY_READY";

  // Hidden Achiever: high growth + low visibility
  if (growth >= 60 && visibility <= 40 && networking <= 45) return "HIDDEN_ACHIEVER";

  // Silent Builder: moderate growth, low visibility, low networking
  if (growth >= 40 && visibility <= 50 && networking <= 40) return "SILENT_BUILDER";

  // Emerging Connector: high networking, moderate/lower growth
  if (networking >= 55 && growth >= 35) return "EMERGING_CONNECTOR";

  // Opportunity Seeker: high opportunity awareness, lower proof of work
  if (opportunity >= 50 && growth <= 45) return "OPPORTUNITY_SEEKER";

  // Growth Explorer: low across the board (early stage)
  return "GROWTH_EXPLORER";
}

export function getArchetype(key: ArchetypeKey): Archetype {
  return ARCHETYPES[key];
}

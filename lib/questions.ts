// lib/questions.ts
// Career Visibility Assessment v1.0
// Product Discovery Engine
// Measures:
// - Visibility
// - Networking
// - Opportunity
// - Growth
// - Behavioral Signals
// - Career Identity

export type QuestionType = "SINGLE_CHOICE" | "MULTI_CHOICE";

export interface Option {
  value: string;
  label: string;
  scores: {
    visibility?: number;
    networking?: number;
    opportunity?: number;
    growth?: number;
  };
}

export interface Question {
  id: string;
  number: number;
  section: string;
  question: string;
  subtext?: string;
  type: QuestionType;
  options: Option[];
  signals: ("visibility" | "networking" | "opportunity" | "growth")[];
}

export const QUESTIONS: Question[] = [

  // -------------------------------
  // Q1 Visibility
  // -------------------------------
  {
    id: "q1",
    number: 1,
    section: "Visibility",
    question:
      "When was the last time someone outside your immediate circle discovered your work?",
    subtext:
      "Think of professors, seniors, professionals, recruiters—not close friends.",
    type: "SINGLE_CHOICE",
    signals: ["visibility"],
    options: [
      { value: "never", label: "It has never happened", scores: { visibility: 0 } },
      { value: "over_year", label: "More than a year ago", scores: { visibility: 8 } },
      { value: "last_year", label: "Within the last year", scores: { visibility: 16 } },
      { value: "last_month", label: "Within the last month", scores: { visibility: 22 } },
      { value: "regularly", label: "It happens regularly", scores: { visibility: 25 } },
    ],
  },

  // -------------------------------
  // Q2 Portfolio Activity
  // -------------------------------
  {
    id: "q2",
    number: 2,
    section: "Portfolio",
    question:
      "Which of these do you actively maintain today?",
    subtext:
      "Select everything you consistently keep updated.",
    type: "MULTI_CHOICE",
    signals: ["visibility", "growth"],
    options: [
      { value: "github", label: "GitHub with active repositories", scores: { visibility: 8, growth: 5 } },
      { value: "portfolio", label: "Personal portfolio website", scores: { visibility: 8, growth: 5 } },
      { value: "linkedin", label: "LinkedIn with regular updates", scores: { visibility: 6, growth: 4 } },
      { value: "blog", label: "Technical blog or articles", scores: { visibility: 8, growth: 6 } },
      { value: "opensource", label: "Open source contributions", scores: { visibility: 10, growth: 8 } },
      { value: "resume_only", label: "Only my resume", scores: { visibility: 3, growth: 2 } },
      { value: "none", label: "None of these", scores: { visibility: 0, growth: 0 } },
    ],
  },

  // -------------------------------
  // Q3 Networking
  // -------------------------------
  {
    id: "q3",
    number: 3,
    section: "Networking",
    question:
      "How many seniors, alumni, or working professionals have you genuinely connected with in the last 6 months?",
    subtext:
      "A genuine connection means a real conversation, not just a LinkedIn follow.",
    type: "SINGLE_CHOICE",
    signals: ["networking", "opportunity"],
    options: [
      { value: "none", label: "None", scores: { networking: 0, opportunity: 0 } },
      { value: "one_two", label: "1–2 people", scores: { networking: 8, opportunity: 6 } },
      { value: "three_five", label: "3–5 people", scores: { networking: 16, opportunity: 12 } },
      { value: "six_plus", label: "6 or more", scores: { networking: 22, opportunity: 18 } },
      { value: "mentor", label: "I have an active mentor", scores: { networking: 25, opportunity: 25 } },
    ],
  },

  // -------------------------------
  // Q4 Recognition
  // -------------------------------
  {
    id: "q4",
    number: 4,
    section: "Recognition",
    question:
      "Has anyone ever reached out to you because of something you built, wrote, or shared?",
    subtext:
      "A recruiter, senior, peer, or stranger discovering your work.",
    type: "SINGLE_CHOICE",
    signals: ["visibility", "networking"],
    options: [
      { value: "never", label: "Never", scores: { visibility: 0, networking: 0 } },
      { value: "once_twice", label: "Once or twice", scores: { visibility: 10, networking: 8 } },
      { value: "few_times", label: "A few times", scores: { visibility: 18, networking: 14 } },
      { value: "regularly", label: "Fairly regularly", scores: { visibility: 25, networking: 22 } },
    ],
  },

  // -------------------------------
  // Q5 Opportunity Discovery
  // -------------------------------
  {
    id: "q5",
    number: 5,
    section: "Opportunity Discovery",
    question:
      "How do you typically discover internship or career opportunities?",
    subtext:
      "What is your primary source today?",
    type: "SINGLE_CHOICE",
    signals: ["opportunity", "networking"],
    options: [
      { value: "luck", label: "Mostly by luck or accident", scores: { opportunity: 0, networking: 0 } },
      { value: "whatsapp", label: "WhatsApp / Telegram groups", scores: { opportunity: 12, networking: 8 } },
      { value: "job_boards", label: "Job boards / LinkedIn", scores: { opportunity: 10, networking: 5 } },
      { value: "college", label: "College placement cell", scores: { opportunity: 12, networking: 5 } },
      { value: "peers", label: "Friends and classmates", scores: { opportunity: 14, networking: 10 } },
      { value: "network", label: "My professional network and seniors", scores: { opportunity: 22, networking: 20 } },
      { value: "inbound", label: "Opportunities come to me", scores: { opportunity: 25, networking: 25 } },
    ],
  },

  // -------------------------------
  // Reflection Screen (NO SCORE)
  // -------------------------------
  // "Has anything surprised you so far?"
  // Yes / No
  // Optional textbox

  // -------------------------------
  // Q6 Public Visibility
  // -------------------------------
  {
    id: "q6",
    number: 6,
    section: "Consistency",
    question:
      "How consistently do you share your learning or progress in public?",
    subtext:
      "Posts, GitHub commits, blogs, open source—anything visible to others.",
    type: "SINGLE_CHOICE",
    signals: ["visibility", "growth"],
    options: [
      { value: "never", label: "I don't share publicly", scores: { visibility: 0, growth: 0 } },
      { value: "rarely", label: "Very rarely", scores: { visibility: 6, growth: 8 } },
      { value: "sometimes", label: "About once a month", scores: { visibility: 14, growth: 14 } },
      { value: "weekly", label: "Weekly", scores: { visibility: 22, growth: 20 } },
      { value: "daily", label: "Almost daily", scores: { visibility: 25, growth: 25 } },
    ],
  },

  // -------------------------------
  // Q7 Community
  // -------------------------------
  {
    id: "q7",
    number: 7,
    section: "Community",
    question:
      "How involved are you in technical communities or collaborative projects?",
    subtext:
      "Hackathons, clubs, open source, online communities, etc.",
    type: "SINGLE_CHOICE",
    signals: ["networking", "growth"],
    options: [
      { value: "alone", label: "I mostly work alone", scores: { networking: 0, growth: 5 } },
      { value: "member", label: "I'm a member", scores: { networking: 8, growth: 8 } },
      { value: "active", label: "I'm an active contributor", scores: { networking: 16, growth: 16 } },
      { value: "organizer", label: "I organize events or projects", scores: { networking: 22, growth: 20 } },
      { value: "leader", label: "I lead a community or team", scores: { networking: 25, growth: 25 } },
    ],
  },

  // -------------------------------
  // Q8 Career Direction
  // -------------------------------
  {
    id: "q8",
    number: 8,
    section: "Career Direction",
    question:
      "Which career path are you currently working toward?",
    subtext:
      "Choose the option that best matches your current direction.",
    type: "SINGLE_CHOICE",
    signals: ["growth", "opportunity"],
    options: [
      { value: "backend", label: "Backend Engineering", scores: { growth: 22, opportunity: 20 } },
      { value: "frontend", label: "Frontend Engineering", scores: { growth: 22, opportunity: 20 } },
      { value: "fullstack", label: "Full Stack Engineering", scores: { growth: 22, opportunity: 20 } },
      { value: "ai", label: "AI / Machine Learning", scores: { growth: 22, opportunity: 22 } },
      { value: "data", label: "Data Science", scores: { growth: 20, opportunity: 20 } },
      { value: "product", label: "Product Management", scores: { growth: 18, opportunity: 18 } },
      { value: "founder", label: "Startup Founder", scores: { growth: 25, opportunity: 18 } },
      { value: "research", label: "Research / Higher Studies", scores: { growth: 18, opportunity: 16 } },
      { value: "unsure", label: "I'm still exploring", scores: { growth: 8, opportunity: 5 } },
    ],
  },

  // -------------------------------
  // Q9 Referrals
  // -------------------------------
  {
    id: "q9",
    number: 9,
    section: "Referrals",
    question:
      "Do you have anyone today who could confidently refer you for an internship or job?",
    subtext:
      "Someone who genuinely knows your work.",
    type: "SINGLE_CHOICE",
    signals: ["networking", "opportunity"],
    options: [
      { value: "no", label: "No", scores: { networking: 0, opportunity: 0 } },
      { value: "maybe", label: "Maybe", scores: { networking: 8, opportunity: 8 } },
      { value: "one_two", label: "Yes, one or two people", scores: { networking: 16, opportunity: 18 } },
      { value: "several", label: "Several people", scores: { networking: 22, opportunity: 22 } },
      { value: "strong_network", label: "I have a strong referral network", scores: { networking: 25, opportunity: 25 } },
    ],
  },

  // -------------------------------
  // Q10 Identity
  // -------------------------------
  {
    id: "q10",
    number: 10,
    section: "Mindset",
    question:
      "Which statement feels most true about you today?",
    subtext:
      "Choose the one that best describes you.",
    type: "SINGLE_CHOICE",
    signals: ["growth"],
    options: [
      { value: "job", label: "I mainly want a stable job.", scores: { growth: 8 } },
      { value: "great_engineer", label: "I want to become exceptionally good at my craft.", scores: { growth: 20 } },
      { value: "builder", label: "I want to build products people use.", scores: { growth: 22 } },
      { value: "founder", label: "I want to build a company.", scores: { growth: 25 } },
      { value: "recognition", label: "I want my work to be recognized by the right people.", scores: { growth: 18 } },
    ],
  },

  // -------------------------------
  // Q11 Career Confidence
  // -------------------------------
  {
    id: "q11",
    number: 11,
    section: "Confidence",
    question:
      "If a recruiter asked you today to show your best work, how confident would you feel?",
    subtext:
      "Think about the evidence you could show—not just what you know.",
    type: "SINGLE_CHOICE",
    signals: ["visibility", "growth"],
    options: [
      { value: "not_ready", label: "I'd struggle to show anything meaningful.", scores: { visibility: 0, growth: 5 } },
      { value: "somewhat", label: "I have a few things but they're incomplete.", scores: { visibility: 8, growth: 10 } },
      { value: "confident", label: "I'd feel confident.", scores: { visibility: 18, growth: 18 } },
      { value: "very_confident", label: "I'd be excited to show everything I've built.", scores: { visibility: 25, growth: 25 } },
    ],
  },

  // -------------------------------
  // Q12 Missed Opportunity
  // -------------------------------
  {
    id: "q12",
    number: 12,
    section: "Reflection",
    question:
      "Think about the last career opportunity you missed. What was the biggest reason?",
    subtext:
      "Internship, hackathon, mentorship, referral, or any meaningful opportunity.",
    type: "SINGLE_CHOICE",
    signals: ["opportunity"],
    options: [
      { value: "didnt_know", label: "I didn't know it existed.", scores: { opportunity: 0 } },
      { value: "confidence", label: "I didn't feel confident enough.", scores: { opportunity: 8 } },
      { value: "portfolio", label: "I didn't have enough proof of my work.", scores: { opportunity: 16 } },
      { value: "network", label: "I didn't know the right people.", scores: { opportunity: 18 } },
      { value: "skills", label: "I genuinely wasn't ready.", scores: { opportunity: 14 } },
      { value: "never", label: "I can't think of one.", scores: { opportunity: 25 } },
    ],
  },
];
// lib/scoring.ts
// Scoring engine — maps responses to signal scores (0–100)

import { QUESTIONS } from "./questions";
import { classifyArchetype, SignalScores, ArchetypeKey } from "./archetypes";

export interface RawResponse {
  questionId: string;
  selectedOption: string | string[]; // string[] for multi-choice
}

export interface SignalResult {
  raw: number;       // 0–100 normalized
  label: string;     // Human-friendly label
  labelShort: string;
}

export interface ScoringResult {
  signals: {
    visibility: SignalResult;
    networking: SignalResult;
    opportunity: SignalResult;
    growth: SignalResult;
  };
  archetype: ArchetypeKey;
  rawScores: SignalScores;
}

const MAX_SCORES = {
  visibility: 25 + 16 + 25 + 25 + 25, // q1 + q2 (max from multi) + q4 + q6 + extra
  networking: 25 + 25 + 22 + 25 + 25,
  opportunity: 25 + 25 + 25 + 25,
  growth: 25 + 25 + 25 + 25,
};

// More accurate max calculation per signal
function getMaxScore(signal: keyof SignalScores): number {
  let max = 0;
  for (const q of QUESTIONS) {
    if (!q.signals.includes(signal)) continue;
    if (q.type === "MULTI_CHOICE") {
      // Sum of all positive option scores for this signal
      const total = q.options.reduce((sum, o) => sum + (o.scores[signal] ?? 0), 0);
      max += total;
    } else {
      // Max single option
      const best = Math.max(...q.options.map((o) => o.scores[signal] ?? 0));
      max += best;
    }
  }
  return max || 1;
}

function getLabel(score: number): { label: string; labelShort: string } {
  if (score < 26) return { label: "Early Stage", labelShort: "Early Stage" };
  if (score < 51) return { label: "Growing", labelShort: "Growing" };
  if (score < 76) return { label: "Established", labelShort: "Established" };
  return { label: "Opportunity Ready", labelShort: "Excellent" };
}

export function computeScores(responses: RawResponse[]): ScoringResult {
  const accumulated: SignalScores = {
    visibility: 0,
    networking: 0,
    opportunity: 0,
    growth: 0,
  };

  const maxima: SignalScores = {
    visibility: getMaxScore("visibility"),
    networking: getMaxScore("networking"),
    opportunity: getMaxScore("opportunity"),
    growth: getMaxScore("growth"),
  };

  for (const response of responses) {
    const question = QUESTIONS.find((q) => q.id === response.questionId);
    if (!question) continue;

    const selected = Array.isArray(response.selectedOption)
      ? response.selectedOption
      : [response.selectedOption];

    for (const val of selected) {
      const option = question.options.find((o) => o.value === val);
      if (!option) continue;
      for (const [sig, pts] of Object.entries(option.scores)) {
        if (sig in accumulated) {
          accumulated[sig as keyof SignalScores] += pts ?? 0;
        }
      }
    }
  }

  // Normalize to 0–100
  const normalize = (raw: number, max: number) =>
    Math.min(100, Math.round((raw / max) * 100));

  const visScore = normalize(accumulated.visibility, maxima.visibility);
  const netScore = normalize(accumulated.networking, maxima.networking);
  const oppScore = normalize(accumulated.opportunity, maxima.opportunity);
  const grvScore = normalize(accumulated.growth, maxima.growth);

  const normalizedScores: SignalScores = {
    visibility: visScore,
    networking: netScore,
    opportunity: oppScore,
    growth: grvScore,
  };

  return {
    rawScores: normalizedScores,
    archetype: classifyArchetype(normalizedScores),
    signals: {
      visibility: { raw: visScore, ...getLabel(visScore) },
      networking: { raw: netScore, ...getLabel(netScore) },
      opportunity: { raw: oppScore, ...getLabel(oppScore) },
      growth: { raw: grvScore, ...getLabel(grvScore) },
    },
  };
}

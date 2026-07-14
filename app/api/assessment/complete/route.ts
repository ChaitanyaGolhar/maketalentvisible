// app/api/assessment/complete/route.ts
// Triggers snapshot generation pipeline on assessment completion

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { computeScores, RawResponse } from "@/lib/scoring";
import { getArchetype } from "@/lib/archetypes";
import {
  generateRecommendations,
  deriveStrengths,
  deriveGrowthAreas,
} from "@/lib/recommendations";

export async function POST(req: NextRequest) {
  try {
    const { sessionId } = await req.json();
    if (!sessionId) return NextResponse.json({ error: "Missing sessionId" }, { status: 400 });

    // Fetch all responses for this session
    const responses = await prisma.assessmentResponse.findMany({
      where: { assessmentSessionId: sessionId },
    });

    // Build scoring input
    const rawResponses: RawResponse[] = responses.map((r) => {
      let selectedOption: string | string[] = r.selectedOption ?? "";
      try {
        const parsed = JSON.parse(r.selectedOption ?? "");
        if (Array.isArray(parsed)) selectedOption = parsed;
      } catch {}
      return { questionId: r.questionId, selectedOption };
    });

    // Compute scores
    const scoring = computeScores(rawResponses);
    const archetype = getArchetype(scoring.archetype);

    // Generate personalized content
    const strengths = deriveStrengths(scoring.rawScores, scoring.archetype);
    const growthAreas = deriveGrowthAreas(scoring.rawScores, scoring.archetype);
    const recommendations = generateRecommendations(
      scoring.rawScores,
      scoring.archetype,
      rawResponses
    );

    const summary = `${archetype.description} Your strongest signals are in ${
      Object.entries(scoring.rawScores)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 2)
        .map(([k]) => k)
        .join(" and ")
    }.`;

    // Create snapshot (immutable)
    const snapshot = await prisma.careerSnapshot.create({
      data: {
        assessmentSessionId: sessionId,
        visibilityScore: scoring.rawScores.visibility,
        networkScore: scoring.rawScores.networking,
        opportunityScore: scoring.rawScores.opportunity,
        growthScore: scoring.rawScores.growth,
        visibilityLabel: scoring.signals.visibility.label,
        networkLabel: scoring.signals.networking.label,
        opportunityLabel: scoring.signals.opportunity.label,
        growthLabel: scoring.signals.growth.label,
        careerArchetype: scoring.archetype,
        summary,
        strengths: JSON.stringify(strengths),
        growthAreas: JSON.stringify(growthAreas),
        nextSteps: JSON.stringify(
          recommendations.map((r) => ({ week: r.week, action: r.title, description: r.description }))
        ),
      },
    });

    // Save recommendations
    await prisma.recommendation.createMany({
      data: recommendations.map((r) => ({
        snapshotId: snapshot.id,
        priority: r.priority,
        title: r.title,
        description: r.description,
        category: r.category,
      })),
    });

    // Mark session complete
    await prisma.assessmentSession.update({
      where: { id: sessionId },
      data: {
        status: "COMPLETED",
        completionPercentage: 100,
        completedAt: new Date(),
      },
    });

    // Log event
    await prisma.behaviorEvent.create({
      data: {
        sessionId,
        event: "SNAPSHOT_GENERATED",
        newValue: scoring.archetype,
        page: "/assessment",
      },
    });

    // Compute interview priority score
    const reflectionLength = 0; // updated after reflection submission
    const priorityScore =
      (scoring.rawScores.visibility + scoring.rawScores.networking) / 2 +
      responses.filter((r) => r.answerChanged).length * 5 +
      reflectionLength;

    await prisma.interviewCandidate.create({
      data: {
        assessmentSessionId: sessionId,
        priorityScore,
        reason: `Archetype: ${scoring.archetype}. Avg signal: ${
          Math.round(
            (scoring.rawScores.visibility +
              scoring.rawScores.networking +
              scoring.rawScores.opportunity +
              scoring.rawScores.growth) /
              4
          )
        }`,
        suggestedQuestions: JSON.stringify([
          "Tell me about a project you are most proud of that nobody has seen.",
          "What has prevented you from sharing your work online?",
          "Describe the moment you realized you needed more visibility.",
        ]),
      },
    });

    return NextResponse.json({
      success: true,
      snapshotId: snapshot.id,
      archetype: scoring.archetype,
    });
  } catch (error) {
    console.error("Completion error:", error);
    return NextResponse.json({ error: "Failed to complete assessment" }, { status: 500 });
  }
}

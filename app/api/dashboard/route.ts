// app/api/dashboard/route.ts
// Founder Dashboard data API — password protected

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

function isAuthorized(req: NextRequest): boolean {
  const password = process.env.DASHBOARD_PASSWORD ?? "founder2024";
  const cookie = req.cookies.get("dashboard_auth")?.value;
  const header = req.headers.get("authorization");
  return cookie === password || header === `Bearer ${password}`;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [
    totalSessions,
    completedSessions,
    abandonedSessions,
    foundingMembers,
    interviewCandidates,
    recentReflections,
    archetypeDistribution,
    recentQuotes,
    interviewPipeline,
  ] = await Promise.all([
    prisma.assessmentSession.count(),
    prisma.assessmentSession.count({ where: { status: "COMPLETED" } }),
    prisma.assessmentSession.count({ where: { status: "ABANDONED" } }),
    prisma.foundingMember.count(),
    prisma.interviewCandidate.count(),
    prisma.reflection.findMany({
      take: 20,
      orderBy: { submittedAt: "desc" },
      select: { reflection: true, emotion: true, submittedAt: true, surprised: true },
    }),
    // Archetype distribution
    prisma.careerSnapshot.groupBy({
      by: ["careerArchetype"],
      _count: { id: true },
    }),
    prisma.quoteLibrary.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      where: { approved: false },
      select: { quote: true, emotion: true, theme: true, createdAt: true },
    }),
    prisma.interviewCandidate.findMany({
      take: 20,
      orderBy: { priorityScore: "desc" },
      where: { status: "PENDING" },
      include: {
        session: {
          include: {
            snapshot: true,
            foundingMember: { select: { email: true } },
          },
        },
      },
    }),
  ]);

  const completionRate = totalSessions > 0 ? (completedSessions / totalSessions) * 100 : 0;
  const emailCaptureRate = completedSessions > 0 ? (foundingMembers / completedSessions) * 100 : 0;

  // Average signals from snapshots
  const signalAverages = await prisma.careerSnapshot.aggregate({
    _avg: {
      visibilityScore: true,
      networkScore: true,
      opportunityScore: true,
      growthScore: true,
    },
  });

  // Emotion distribution
  const emotions = await prisma.reflection.groupBy({
    by: ["emotion"],
    _count: { id: true },
    where: { emotion: { not: null } },
  });

  // Daily assessments (last 7 days)
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const dailySessions = await prisma.assessmentSession.findMany({
    where: { startedAt: { gte: sevenDaysAgo } },
    select: { startedAt: true, status: true },
  });

  return NextResponse.json({
    kpis: {
      totalSessions,
      completedSessions,
      abandonedSessions,
      completionRate: Math.round(completionRate),
      foundingMembers,
      emailCaptureRate: Math.round(emailCaptureRate),
      interviewCandidates,
      interviewOptIn: await prisma.foundingMember.count({ where: { interviewInterest: true } }),
    },
    archetypeDistribution: archetypeDistribution.map((a) => ({
      archetype: a.careerArchetype,
      count: a._count.id,
    })),
    signalAverages: {
      visibility: Math.round(signalAverages._avg.visibilityScore ?? 0),
      networking: Math.round(signalAverages._avg.networkScore ?? 0),
      opportunity: Math.round(signalAverages._avg.opportunityScore ?? 0),
      growth: Math.round(signalAverages._avg.growthScore ?? 0),
    },
    recentReflections,
    recentQuotes,
    emotions: emotions.map((e) => ({ emotion: e.emotion, count: e._count.id })),
    interviewPipeline: interviewPipeline.map((c) => ({
      id: c.id,
      priorityScore: Math.round(c.priorityScore),
      reason: c.reason,
      status: c.status,
      archetype: c.session?.snapshot?.careerArchetype ?? "Unknown",
      email: c.session?.foundingMember?.email ?? null,
      createdAt: c.createdAt,
    })),
    dailySessions,
  });
}

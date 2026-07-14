// app/api/snapshot/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getArchetype } from "@/lib/archetypes";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const snapshot = await prisma.careerSnapshot.findUnique({
      where: { id },
      include: { recommendations: { orderBy: { priority: "asc" } } },
    });

    if (!snapshot) {
      return NextResponse.json({ error: "Snapshot not found" }, { status: 404 });
    }

    const archetype = getArchetype(snapshot.careerArchetype as any);

    return NextResponse.json({
      id: snapshot.id,
      archetype,
      signals: {
        visibility: { raw: snapshot.visibilityScore, label: snapshot.visibilityLabel },
        networking: { raw: snapshot.networkScore, label: snapshot.networkLabel },
        opportunity: { raw: snapshot.opportunityScore, label: snapshot.opportunityLabel },
        growth: { raw: snapshot.growthScore, label: snapshot.growthLabel },
      },
      strengths: JSON.parse(snapshot.strengths),
      growthAreas: JSON.parse(snapshot.growthAreas),
      nextSteps: JSON.parse(snapshot.nextSteps),
      recommendations: snapshot.recommendations,
      summary: snapshot.summary,
      createdAt: snapshot.createdAt,
    });
  } catch (error) {
    console.error("Snapshot fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch snapshot" }, { status: 500 });
  }
}

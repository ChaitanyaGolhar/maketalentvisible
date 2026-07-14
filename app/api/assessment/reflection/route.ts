// app/api/assessment/reflection/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const { sessionId, surprised, reflection, emotion } = await req.json();
    if (!sessionId) return NextResponse.json({ error: "Missing sessionId" }, { status: 400 });

    const ref = await prisma.reflection.upsert({
      where: { assessmentSessionId: sessionId },
      create: { assessmentSessionId: sessionId, surprised, reflection, emotion },
      update: { surprised, reflection, emotion, submittedAt: new Date() },
    });

    // Store notable quotes
    if (reflection && reflection.trim().length > 20) {
      await prisma.quoteLibrary.create({
        data: {
          assessmentSessionId: sessionId,
          quote: reflection.trim(),
          emotion,
          theme: "reflection",
          persona: "student",
        },
      });
    }

    // Update interview candidate score based on reflection depth
    const candidate = await prisma.interviewCandidate.findUnique({
      where: { assessmentSessionId: sessionId },
    });
    if (candidate) {
      const reflectionBonus = reflection ? Math.min(reflection.length / 10, 15) : 0;
      await prisma.interviewCandidate.update({
        where: { id: candidate.id },
        data: {
          priorityScore: candidate.priorityScore + reflectionBonus,
          reason: candidate.reason + `. Emotion: ${emotion ?? "not captured"}.`,
        },
      });
    }

    // Log event
    await prisma.behaviorEvent.create({
      data: {
        sessionId,
        event: "REFLECTION_SUBMITTED",
        newValue: emotion,
        timeSpent: reflection?.length ?? 0,
        page: "/assessment",
      },
    });

    return NextResponse.json({ success: true, id: ref.id });
  } catch (error) {
    console.error("Reflection error:", error);
    return NextResponse.json({ error: "Failed to save reflection" }, { status: 500 });
  }
}

// app/api/analytics/event/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const { sessionId, event, questionId, previousValue, newValue, timeSpent, page } =
      await req.json();

    if (!sessionId || !event) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    await prisma.behaviorEvent.create({
      data: {
        sessionId,
        event,
        questionId: questionId ?? null,
        previousValue: previousValue ?? null,
        newValue: newValue ?? null,
        timeSpent: timeSpent ?? null,
        page: page ?? null,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    // Silently fail analytics — never block the user
    return NextResponse.json({ success: true });
  }
}

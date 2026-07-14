// app/api/assessment/response/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { sessionId, questionId, selectedOption, textResponse, responseTime, answerChanged, previousAnswer } = body;

    if (!sessionId || !questionId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Upsert response (allow updating answer)
    const existing = await prisma.assessmentResponse.findFirst({
      where: { assessmentSessionId: sessionId, questionId },
    });

    let response;
    if (existing) {
      response = await prisma.assessmentResponse.update({
        where: { id: existing.id },
        data: {
          selectedOption: Array.isArray(selectedOption)
            ? JSON.stringify(selectedOption)
            : selectedOption,
          textResponse,
          responseTime,
          answerChanged: true,
          previousAnswer: existing.selectedOption,
        },
      });
    } else {
      response = await prisma.assessmentResponse.create({
        data: {
          assessmentSessionId: sessionId,
          questionId,
          selectedOption: Array.isArray(selectedOption)
            ? JSON.stringify(selectedOption)
            : selectedOption,
          textResponse,
          responseTime,
          answerChanged: !!answerChanged,
          previousAnswer,
        },
      });
    }

    // Update session completion percentage
    const totalQuestions = 10;
    const answeredCount = await prisma.assessmentResponse.count({
      where: { assessmentSessionId: sessionId },
    });
    const percentage = (answeredCount / totalQuestions) * 100;

    await prisma.assessmentSession.update({
      where: { id: sessionId },
      data: {
        status: "IN_PROGRESS",
        completionPercentage: percentage,
      },
    });

    // Log behavior event
    await prisma.behaviorEvent.create({
      data: {
        sessionId,
        event: answerChanged ? "ANSWER_CHANGED" : "QUESTION_ANSWERED",
        questionId,
        previousValue: previousAnswer ?? null,
        newValue: Array.isArray(selectedOption)
          ? JSON.stringify(selectedOption)
          : selectedOption,
        timeSpent: responseTime,
        page: "/assessment",
      },
    });

    return NextResponse.json({ success: true, responseId: response.id });
  } catch (error) {
    console.error("Response save error:", error);
    return NextResponse.json({ error: "Failed to save response" }, { status: 500 });
  }
}

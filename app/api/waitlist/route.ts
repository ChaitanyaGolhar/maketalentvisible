// app/api/waitlist/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const { email, sessionId, interviewInterest, source } = await req.json();

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Valid email required" }, { status: 400 });
    }

    // Upsert founding member (email is unique)
    const member = await prisma.foundingMember.upsert({
      where: { email },
      create: {
        email,
        assessmentSessionId: sessionId ?? null,
        consent: true,
        interviewInterest: !!interviewInterest,
        source: source ?? "SNAPSHOT",
      },
      update: {
        interviewInterest: !!interviewInterest,
        assessmentSessionId: sessionId ?? undefined,
      },
    });

    // Log behavior event
    if (sessionId) {
      await prisma.behaviorEvent.create({
        data: {
          sessionId,
          event: "EMAIL_SUBMITTED",
          newValue: "founding_member",
          page: "/assessment",
        },
      });
    }

    return NextResponse.json({ success: true, memberId: member.id });
  } catch (error) {
    console.error("Waitlist error:", error);
    return NextResponse.json({ error: "Failed to join waitlist" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  // Protected endpoint for dashboard
  const authHeader = req.headers.get("authorization");
  const password = process.env.DASHBOARD_PASSWORD ?? "founder2024";
  if (authHeader !== `Bearer ${password}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const members = await prisma.foundingMember.findMany({
    orderBy: { joinedAt: "desc" },
    select: { email: true, joinedAt: true, interviewInterest: true, source: true },
  });
  return NextResponse.json({ members });
}

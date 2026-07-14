// app/api/assessment/session/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { nanoid } from "nanoid";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const sessionId = nanoid(16);

    const headers = req.headers;
    const device = headers.get("sec-ch-ua-mobile") === "?1" ? "mobile" : "desktop";
    const browser = headers.get("user-agent")?.includes("Chrome")
      ? "Chrome"
      : headers.get("user-agent")?.includes("Firefox")
      ? "Firefox"
      : "Other";
    const trafficSource = body.trafficSource ?? "direct";

    const session = await prisma.assessmentSession.create({
      data: {
        sessionId,
        status: "STARTED",
        device,
        browser,
        trafficSource,
      },
    });

    // Log behavior event
    await prisma.behaviorEvent.create({
      data: {
        sessionId: session.id,
        event: "ASSESSMENT_STARTED",
        device,
        browser,
        page: "/assessment",
      },
    });

    return NextResponse.json({ sessionId: session.id, success: true });
  } catch (error) {
    console.error("Session creation error:", error);
    return NextResponse.json({ error: "Failed to create session" }, { status: 500 });
  }
}

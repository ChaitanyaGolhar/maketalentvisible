import "dotenv/config";
import { prisma } from "./lib/db";
async function main() {
  const session = await prisma.assessmentSession.create({
    data: { sessionId: "test-session" }
  });
  const res = await prisma.assessmentResponse.create({
    data: {
      assessmentSessionId: session.id,
      questionId: "q1",
      selectedOption: "regularly",
      responseTime: 1200
    }
  });
  console.log("Success:", res);
}
main().catch(console.error);

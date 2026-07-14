import { prisma } from "./lib/db";

async function main() {
  const sessions = await prisma.assessmentSession.findMany({
    include: { responses: true, snapshot: true }
  });
  console.dir(sessions, { depth: null });
}
main().catch(console.error);

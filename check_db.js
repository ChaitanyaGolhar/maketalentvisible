const { PrismaClient } = require("./lib/generated/prisma/client");
const { PrismaBetterSqlite3 } = require("@prisma/adapter-better-sqlite3");

const adapter = new PrismaBetterSqlite3({ url: "file:./dev.db" });
const prisma = new PrismaClient({ adapter });

async function main() {
  const sessions = await prisma.assessmentSession.findMany({
    include: { responses: true }
  });
  console.dir(sessions, { depth: null });
}
main().catch(console.error);

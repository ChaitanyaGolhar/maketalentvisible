import { prisma } from "./lib/db";
async function main() {
  const responses = await prisma.assessmentResponse.findMany();
  console.log("Total responses:", responses.length);
  if (responses.length > 0) console.log(responses[0]);
}
main().catch(console.error);

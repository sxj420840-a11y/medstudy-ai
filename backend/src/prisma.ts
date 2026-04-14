import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function initSqlitePragmas(prismaClient: PrismaClient) {
  await prismaClient.$queryRawUnsafe("PRAGMA journal_mode = WAL;");
  await prismaClient.$queryRawUnsafe("PRAGMA foreign_keys = ON;");
  await prismaClient.$queryRawUnsafe("PRAGMA busy_timeout = 10000;");
  await prismaClient.$queryRawUnsafe("PRAGMA synchronous = NORMAL;");
}
initSqlitePragmas(prisma);

export { prisma };

import { prisma } from "../prisma";

const DAILY_LIMIT = 3;

function getTodayDate(): string {
  return new Date().toISOString().split("T")[0]!;
}

export async function getUsage(userId: string) {
  const today = getTodayDate();
  const record = await prisma.usageRecord.findUnique({
    where: { userId_date: { userId, date: today } },
  });
  const documentsToday = record?.documentCount ?? 0;
  return {
    documentsToday,
    dailyLimit: DAILY_LIMIT,
    canUpload: documentsToday < DAILY_LIMIT,
  };
}

export async function incrementUsage(userId: string) {
  const today = getTodayDate();
  await prisma.usageRecord.upsert({
    where: { userId_date: { userId, date: today } },
    update: { documentCount: { increment: 1 } },
    create: { userId, date: today, documentCount: 1 },
  });
}

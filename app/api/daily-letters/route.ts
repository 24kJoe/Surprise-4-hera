import { connection } from "next/server";
import { availableLetters, schedule } from "@/lib/letters/schedule";
import { prisma } from "@/lib/services/prisma";

export async function GET() {
  await connection();
  const available = new Set(availableLetters().map(letter => letter.date));
  const records = await prisma.dailyLetter.findMany({
    where: { date: { in: [...available] }, published: { not: null } },
    select: { date: true, published: true },
  }).catch(() => {
    console.error("Daily letters database unavailable");
    return [];
  });
  const published = new Map(records.map((letter) => [letter.date, letter.published]));
  return Response.json(schedule.map(({ date, id, dayNumber, unlockDate, content }) => ({
    id, dayNumber, date, unlockDate, content: available.has(date) ? (published.get(date) ?? content) : "",
  })), { headers: { "Cache-Control": "no-store" } });
}

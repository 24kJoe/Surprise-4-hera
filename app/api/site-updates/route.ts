import { createHash } from "node:crypto";
import { connection } from "next/server";
import { cairoDay, schedule } from "@/lib/letters/schedule";
import { getNextDate } from "@/lib/next-date/queries";
import { prisma } from "@/lib/services/prisma";

const fingerprint = (value: unknown) =>
  createHash("sha256").update(JSON.stringify(value)).digest("hex");

export async function GET() {
  await connection();
  const today = cairoDay();
  const [album, media, letters, plan] = await Promise.allSettled([
    prisma.collection.findFirst({ orderBy: { createdAt: "desc" }, select: { createdAt: true } }),
    prisma.mediaItem.findFirst({ orderBy: { createdAt: "desc" }, select: { createdAt: true } }),
    prisma.dailyLetter.findMany({
      where: { date: { lte: today }, published: { not: null } },
      select: { date: true, published: true },
    }),
    getNextDate(),
  ]);

  const versions: Record<string, string> = {
    release: [process.env.VERCEL_GIT_COMMIT_SHA || "local", "next-date-launch"].join(":"),
  };
  if (album.status === "fulfilled") versions.album = album.value?.createdAt.toISOString() ?? "";
  if (media.status === "fulfilled") versions.media = media.value?.createdAt.toISOString() ?? "";
  if (letters.status === "fulfilled") {
    const published = new Map(letters.value.map(row => [row.date, row.published]));
    versions.letters = fingerprint(schedule.flatMap(({ date, content }) => {
      const text = published.get(date) ?? content;
      return date <= today && text.trim() ? [[date, text]] : [];
    }));
  }
  if (plan.status === "fulfilled") versions.plan = fingerprint(plan.value);

  return Response.json(versions, { headers: { "Cache-Control": "no-store" } });
}

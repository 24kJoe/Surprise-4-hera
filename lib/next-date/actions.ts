"use server";

import { requireAdmin } from "@/lib/admin/session";
import { nextDateLimits, type NextDateText } from "@/lib/config/extras";
import { prisma } from "@/lib/services/prisma";

export async function saveNextDate(input: NextDateText): Promise<NextDateText> {
  await requireAdmin();
  if (!input || typeof input.title !== "string" || typeof input.content !== "string") {
    throw new Error("Invalid plan");
  }
  const title = input.title.trim();
  const content = input.content.trim();
  if (!title || title.length > nextDateLimits.title || content.length > nextDateLimits.content) {
    throw new Error("Invalid plan");
  }

  const id = "next-date";
  const update = { title, content };
  try {
    await prisma.nextDate.upsert({ where: { id }, create: { id, ...update }, update });
  } catch (error) {
    if (!(error && typeof error === "object" && "code" in error && error.code === "P2002")) throw error;
    await prisma.nextDate.update({ where: { id }, data: update });
  }
  return update;
}

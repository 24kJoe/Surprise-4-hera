import { nextDate, type NextDateText } from "@/lib/config/extras";
import { prisma } from "@/lib/services/prisma";

export async function getNextDate(): Promise<NextDateText> {
  const record = await prisma.nextDate.findUnique({
    where: { id: "next-date" },
    select: { title: true, content: true },
  });
  return { title: record?.title ?? nextDate.title, content: record?.content ?? nextDate.content };
}

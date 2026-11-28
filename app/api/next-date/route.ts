import { connection } from "next/server";
import { getNextDate } from "@/lib/next-date/queries";

export async function GET() {
  await connection();
  const headers = { "Cache-Control": "no-store" };
  try {
    return Response.json(await getNextDate(), { headers });
  } catch {
    return Response.json({ error: "Next Date is unavailable" }, { status: 503, headers });
  }
}

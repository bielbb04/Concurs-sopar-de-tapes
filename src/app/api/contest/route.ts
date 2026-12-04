import { count } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { appUsers, tapas, votes } from "@/db/schema";
import { getContestSettings } from "@/lib/contest";

export async function GET() {
  const [settings, [{ totalUsers }], [{ totalTapas }], [{ totalVotes }]] =
    await Promise.all([
      getContestSettings(),
      db.select({ totalUsers: count() }).from(appUsers),
      db.select({ totalTapas: count() }).from(tapas),
      db.select({ totalVotes: count() }).from(votes),
    ]);

  return NextResponse.json({
    settings,
    stats: {
      totalUsers: Number(totalUsers),
      totalTapas: Number(totalTapas),
      totalVotes: Number(totalVotes),
    },
  });
}

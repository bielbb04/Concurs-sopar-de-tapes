import { asc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { appUsers, tapas, votes } from "@/db/schema";
import { requireAdmin } from "@/lib/session";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const [users, allTapas, allVotes] = await Promise.all([
    db.select().from(appUsers).orderBy(asc(appUsers.createdAt)),
    db.select({ id: tapas.id, userId: tapas.userId, name: tapas.name }).from(tapas),
    db.select({ voterId: votes.voterId }).from(votes),
  ]);

  const tapaByUser = new Map(allTapas.map((t) => [t.userId, t]));
  const voteCountByUser = new Map<string, number>();
  for (const v of allVotes) {
    voteCountByUser.set(v.voterId, (voteCountByUser.get(v.voterId) ?? 0) + 1);
  }

  return NextResponse.json({
    users: users.map((u) => {
      const t = tapaByUser.get(u.id);
      return {
        id: u.id,
        email: u.email,
        name: u.name,
        role: u.role,
        isBlocked: u.isBlocked,
        createdAt: u.createdAt.toISOString(),
        tapa: t ? { id: t.id, name: t.name } : null,
        votesCast: voteCountByUser.get(u.id) ?? 0,
      };
    }),
  });
}

import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { appUsers, tapas, votes } from "@/db/schema";
import { requireAdmin } from "@/lib/session";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const rows = await db
    .select({
      id: votes.id,
      tasteScore: votes.tasteScore,
      presentationScore: votes.presentationScore,
      originalityScore: votes.originalityScore,
      elaborationScore: votes.elaborationScore,
      difficultyScore: votes.difficultyScore,
      comment: votes.comment,
      updatedAt: votes.updatedAt,
      voterId: votes.voterId,
      voterName: appUsers.name,
      tapaId: votes.tapaId,
      tapaName: tapas.name,
    })
    .from(votes)
    .innerJoin(appUsers, eq(votes.voterId, appUsers.id))
    .innerJoin(tapas, eq(votes.tapaId, tapas.id))
    .orderBy(desc(votes.updatedAt));

  return NextResponse.json({
    votes: rows.map((r) => ({
      ...r,
      updatedAt: r.updatedAt.toISOString(),
    })),
  });
}

export async function DELETE(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const all = searchParams.get("all");
  const id = searchParams.get("id");

  if (all === "true") {
    await db.delete(votes);
    return NextResponse.json({ ok: true, deletedAll: true });
  }

  if (!id) {
    return NextResponse.json(
      { error: "Cal indicar un id de vot o all=true." },
      { status: 400 }
    );
  }

  const [deleted] = await db
    .delete(votes)
    .where(eq(votes.id, id))
    .returning({ id: votes.id });

  if (!deleted) {
    return NextResponse.json({ error: "Vot no trobat." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}

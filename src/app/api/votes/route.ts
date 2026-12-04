import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { tapas, votes } from "@/db/schema";
import { getContestSettings } from "@/lib/contest";
import { requireUser } from "@/lib/session";
import { voteInputSchema } from "@/lib/validators";

export async function GET() {
  const { user, error } = await requireUser();
  if (error) return error;

  const userVotes = await db
    .select()
    .from(votes)
    .where(eq(votes.voterId, user.id));

  return NextResponse.json({
    votes: userVotes.map((v) => ({
      id: v.id,
      tapaId: v.tapaId,
      tasteScore: v.tasteScore,
      presentationScore: v.presentationScore,
      originalityScore: v.originalityScore,
      elaborationScore: v.elaborationScore,
      difficultyScore: v.difficultyScore,
      comment: v.comment,
      updatedAt: v.updatedAt.toISOString(),
    })),
  });
}

export async function POST(request: Request) {
  const { user, error } = await requireUser();
  if (error) return error;

  const settings = await getContestSettings();
  if (settings.phase !== "voting") {
    return NextResponse.json(
      { error: "Les votacions no estan obertes en aquest moment." },
      { status: 403 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = voteInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Vot invàlid." },
      { status: 400 }
    );
  }

  const targetTapa = await db.query.tapas.findFirst({
    where: eq(tapas.id, parsed.data.tapaId),
  });
  if (!targetTapa) {
    return NextResponse.json(
      { error: "Aquesta tapa no existeix." },
      { status: 404 }
    );
  }

  if (targetTapa.userId === user.id) {
    return NextResponse.json(
      { error: "No pots votar la teva pròpia tapa!" },
      { status: 403 }
    );
  }

  const existing = await db.query.votes.findFirst({
    where: and(
      eq(votes.voterId, user.id),
      eq(votes.tapaId, parsed.data.tapaId)
    ),
  });

  if (existing) {
    const [updated] = await db
      .update(votes)
      .set({
        tasteScore: parsed.data.tasteScore,
        presentationScore: parsed.data.presentationScore,
        originalityScore: parsed.data.originalityScore,
        elaborationScore: parsed.data.elaborationScore,
        difficultyScore: parsed.data.difficultyScore,
        comment: parsed.data.comment,
        updatedAt: new Date(),
      })
      .where(eq(votes.id, existing.id))
      .returning();

    return NextResponse.json({ vote: updated });
  }

  const [created] = await db
    .insert(votes)
    .values({
      voterId: user.id,
      tapaId: parsed.data.tapaId,
      tasteScore: parsed.data.tasteScore,
      presentationScore: parsed.data.presentationScore,
      originalityScore: parsed.data.originalityScore,
      elaborationScore: parsed.data.elaborationScore,
      difficultyScore: parsed.data.difficultyScore,
      comment: parsed.data.comment,
    })
    .returning();

  return NextResponse.json({ vote: created }, { status: 201 });
}

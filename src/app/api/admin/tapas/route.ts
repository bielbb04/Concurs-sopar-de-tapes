import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { appUsers, tapas, votes } from "@/db/schema";
import { requireAdmin } from "@/lib/session";
import { adminCreateTapaSchema } from "@/lib/validators";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const [rows, allVotes] = await Promise.all([
    db
      .select({
        id: tapas.id,
        userId: tapas.userId,
        name: tapas.name,
        description: tapas.description,
        category: tapas.category,
        allergens: tapas.allergens,
        notes: tapas.notes,
        createdAt: tapas.createdAt,
        chefName: appUsers.name,
        chefEmail: appUsers.email,
      })
      .from(tapas)
      .innerJoin(appUsers, eq(tapas.userId, appUsers.id))
      .orderBy(asc(tapas.id)),
    db.select({ tapaId: votes.tapaId }).from(votes),
  ]);

  const votesPerTapa = new Map<string, number>();
  for (const v of allVotes) {
    votesPerTapa.set(v.tapaId, (votesPerTapa.get(v.tapaId) ?? 0) + 1);
  }

  return NextResponse.json({
    tapas: rows.map((row, index) => ({
      id: row.id,
      blindNumber: index + 1,
      blindLabel: `Tapa #${index + 1}`,
      userId: row.userId,
      chefName: row.chefName,
      chefEmail: row.chefEmail,
      name: row.name,
      description: row.description,
      category: row.category,
      allergens: row.allergens ?? [],
      notes: row.notes ?? "",
      voteCount: votesPerTapa.get(row.id) ?? 0,
      createdAt: row.createdAt.toISOString(),
    })),
  });
}

export async function POST(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const body = await request.json().catch(() => null);
  const parsed = adminCreateTapaSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dades invàlides." },
      { status: 400 }
    );
  }

  const targetUser = await db.query.appUsers.findFirst({
    where: eq(appUsers.id, parsed.data.userId),
  });
  if (!targetUser) {
    return NextResponse.json(
      { error: "Participant no trobat." },
      { status: 404 }
    );
  }

  const existing = await db.query.tapas.findFirst({
    where: eq(tapas.userId, parsed.data.userId),
  });
  if (existing) {
    return NextResponse.json(
      { error: "Aquest participant ja té una tapa registrada." },
      { status: 409 }
    );
  }

  const [created] = await db
    .insert(tapas)
    .values({
      userId: parsed.data.userId,
      name: parsed.data.name,
      description: parsed.data.description,
      category: parsed.data.category,
      allergens: parsed.data.allergens,
      notes: parsed.data.notes,
    })
    .returning();

  return NextResponse.json({ tapa: created }, { status: 201 });
}

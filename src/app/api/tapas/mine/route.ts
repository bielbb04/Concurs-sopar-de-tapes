import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { tapas } from "@/db/schema";
import { getContestSettings } from "@/lib/contest";
import { requireUser } from "@/lib/session";
import { tapaInputSchema } from "@/lib/validators";

export async function GET() {
  const { user, error } = await requireUser();
  if (error) return error;

  const [tapa, settings] = await Promise.all([
    db.query.tapas.findFirst({
      where: eq(tapas.userId, user.id),
    }),
    getContestSettings(),
  ]);

  return NextResponse.json({
    phase: settings.phase,
    tapa: tapa
      ? {
          id: tapa.id,
          name: tapa.name,
          description: tapa.description,
          category: tapa.category,
          allergens: tapa.allergens,
          notes: tapa.notes,
          createdAt: tapa.createdAt.toISOString(),
          updatedAt: tapa.updatedAt.toISOString(),
        }
      : null,
  });
}

export async function PUT(request: Request) {
  const { user, error } = await requireUser();
  if (error) return error;

  const settings = await getContestSettings();
  if (settings.phase !== "registration") {
    return NextResponse.json(
      {
        error:
          "No pots modificar la tapa quan les inscripcions ja estan tancades.",
      },
      { status: 403 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = tapaInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dades de tapa invàlides." },
      { status: 400 }
    );
  }

  const existing = await db.query.tapas.findFirst({
    where: eq(tapas.userId, user.id),
  });
  if (!existing) {
    return NextResponse.json(
      { error: "Encara no has inscrit cap tapa." },
      { status: 404 }
    );
  }

  const [updated] = await db
    .update(tapas)
    .set({
      name: parsed.data.name,
      description: parsed.data.description,
      category: parsed.data.category,
      allergens: parsed.data.allergens,
      notes: parsed.data.notes,
      updatedAt: new Date(),
    })
    .where(eq(tapas.id, existing.id))
    .returning();

  return NextResponse.json({
    tapa: {
      id: updated.id,
      name: updated.name,
      description: updated.description,
      category: updated.category,
      allergens: updated.allergens,
      notes: updated.notes,
    },
  });
}

export async function DELETE() {
  const { user, error } = await requireUser();
  if (error) return error;

  const settings = await getContestSettings();
  if (settings.phase !== "registration") {
    return NextResponse.json(
      {
        error:
          "No pots retirar la tapa quan les inscripcions ja estan tancades.",
      },
      { status: 403 }
    );
  }

  const existing = await db.query.tapas.findFirst({
    where: eq(tapas.userId, user.id),
  });
  if (!existing) {
    return NextResponse.json(
      { error: "No tens cap tapa inscrita." },
      { status: 404 }
    );
  }

  await db.delete(tapas).where(eq(tapas.id, existing.id));
  return NextResponse.json({ ok: true });
}

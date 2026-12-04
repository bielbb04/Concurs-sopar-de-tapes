import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { tapas } from "@/db/schema";
import { getBlindTapas, getContestSettings } from "@/lib/contest";
import { getCurrentAppUser, requireUser } from "@/lib/session";
import { tapaInputSchema } from "@/lib/validators";

export async function GET() {
  const [user, settings] = await Promise.all([
    getCurrentAppUser(),
    getContestSettings(),
  ]);

  const includeChef = settings.phase === "results";
  const list = await getBlindTapas(user?.id ?? null, includeChef);

  return NextResponse.json({
    phase: settings.phase,
    tapas: list,
  });
}

export async function POST(request: Request) {
  const { user, error } = await requireUser();
  if (error) return error;

  const settings = await getContestSettings();
  if (settings.phase !== "registration") {
    return NextResponse.json(
      {
        error:
          "Les inscripcions de tapes estan tancades en aquesta fase del concurs.",
      },
      { status: 403 }
    );
  }

  const existing = await db.query.tapas.findFirst({
    where: eq(tapas.userId, user.id),
  });
  if (existing) {
    return NextResponse.json(
      {
        error:
          "Ja tens una tapa inscrita! Pots editar-la des de 'La meva tapa'.",
      },
      { status: 409 }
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

  const [created] = await db
    .insert(tapas)
    .values({
      userId: user.id,
      name: parsed.data.name,
      description: parsed.data.description,
      category: parsed.data.category,
      allergens: parsed.data.allergens,
      notes: parsed.data.notes,
    })
    .returning();

  return NextResponse.json(
    {
      tapa: {
        id: created.id,
        name: created.name,
        description: created.description,
        category: created.category,
        allergens: created.allergens,
        notes: created.notes,
      },
    },
    { status: 201 }
  );
}

import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { contestSettings } from "@/db/schema";
import { getContestSettings } from "@/lib/contest";
import { requireAdmin } from "@/lib/session";
import { adminSettingsSchema } from "@/lib/validators";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const settings = await getContestSettings();
  return NextResponse.json({ settings });
}

const partialSettingsSchema = adminSettingsSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Cal indicar almenys un camp per actualitzar.",
  });

export async function PATCH(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const current = await getContestSettings();

  const body = await request.json().catch(() => null);
  const parsed = partialSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Configuració invàlida." },
      { status: 400 }
    );
  }

  const [updated] = await db
    .update(contestSettings)
    .set({
      title: parsed.data.title ?? current.title,
      subtitle: parsed.data.subtitle ?? current.subtitle,
      eventDate: parsed.data.eventDate ?? current.eventDate,
      location: parsed.data.location ?? current.location,
      rules: parsed.data.rules ?? current.rules,
      phase: parsed.data.phase ?? current.phase,
      updatedAt: new Date(),
    })
    .where(eq(contestSettings.id, 1))
    .returning();

  return NextResponse.json({ settings: updated });
}

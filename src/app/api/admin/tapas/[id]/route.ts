import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { tapas } from "@/db/schema";
import { requireAdmin } from "@/lib/session";
import { tapaInputSchema } from "@/lib/validators";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = tapaInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dades invàlides." },
      { status: 400 }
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
    .where(eq(tapas.id, id))
    .returning();

  if (!updated) {
    return NextResponse.json(
      { error: "Tapa no trobada." },
      { status: 404 }
    );
  }

  return NextResponse.json({ tapa: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await context.params;
  const [deleted] = await db
    .delete(tapas)
    .where(eq(tapas.id, id))
    .returning({ id: tapas.id });

  if (!deleted) {
    return NextResponse.json(
      { error: "Tapa no trobada." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true });
}

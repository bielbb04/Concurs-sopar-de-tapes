import { count, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { appUsers } from "@/db/schema";
import { requireAdmin } from "@/lib/session";
import { adminUserPatchSchema } from "@/lib/validators";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user: admin, error } = await requireAdmin();
  if (error) return error;

  const { id } = await context.params;
  const target = await db.query.appUsers.findFirst({
    where: eq(appUsers.id, id),
  });
  if (!target) {
    return NextResponse.json(
      { error: "Participant no trobat." },
      { status: 404 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = adminUserPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dades invàlides." },
      { status: 400 }
    );
  }

  if (parsed.data.role === "member" && target.role === "admin") {
    const [{ totalAdmins }] = await db
      .select({ totalAdmins: count() })
      .from(appUsers)
      .where(eq(appUsers.role, "admin"));

    if (Number(totalAdmins) <= 1) {
      return NextResponse.json(
        { error: "Ha de quedar com a mínim un administrador al grup." },
        { status: 400 }
      );
    }
  }

  if (parsed.data.isBlocked === true && target.id === admin.id) {
    return NextResponse.json(
      { error: "No pots bloquejar el teu propi compte d'administrador." },
      { status: 400 }
    );
  }

  const [updated] = await db
    .update(appUsers)
    .set({
      ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
      ...(parsed.data.role !== undefined ? { role: parsed.data.role } : {}),
      ...(parsed.data.isBlocked !== undefined
        ? { isBlocked: parsed.data.isBlocked }
        : {}),
      updatedAt: new Date(),
    })
    .where(eq(appUsers.id, id))
    .returning();

  return NextResponse.json({ user: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user: admin, error } = await requireAdmin();
  if (error) return error;

  const { id } = await context.params;
  if (id === admin.id) {
    return NextResponse.json(
      { error: "No pots eliminar el teu propi usuari administrador." },
      { status: 400 }
    );
  }

  const target = await db.query.appUsers.findFirst({
    where: eq(appUsers.id, id),
  });
  if (!target) {
    return NextResponse.json(
      { error: "Participant no trobat." },
      { status: 404 }
    );
  }

  await db.delete(appUsers).where(eq(appUsers.id, id));
  return NextResponse.json({ ok: true });
}

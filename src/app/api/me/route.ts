import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { appUsers } from "@/db/schema";
import { getCurrentAppUser, requireUser } from "@/lib/session";

const patchMeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "El nom ha de tenir almenys 2 caràcters.")
    .max(60, "El nom no pot superar els 60 caràcters."),
});

export async function GET() {
  const user = await getCurrentAppUser();
  if (!user) {
    return NextResponse.json({ user: null });
  }
  return NextResponse.json({ user });
}

export async function PATCH(request: Request) {
  const { user, error } = await requireUser();
  if (error) return error;

  const body = await request.json().catch(() => null);
  const parsed = patchMeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dades invàlides." },
      { status: 400 }
    );
  }

  const [updated] = await db
    .update(appUsers)
    .set({ name: parsed.data.name, updatedAt: new Date() })
    .where(eq(appUsers.id, user.id))
    .returning();

  return NextResponse.json({ user: updated });
}

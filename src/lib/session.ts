import { count, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { appUsers, type AppUser } from "@/db/schema";
import { auth } from "@/lib/auth/server";

export async function getCurrentAppUser(): Promise<AppUser | null> {
  const { data: session } = await auth.getSession();
  const sessionUser = session?.user;

  if (!sessionUser) {
    return null;
  }

  const email = sessionUser.email.toLowerCase();
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const isEnvAdmin = Boolean(adminEmail && email === adminEmail);

  const existing = await db.query.appUsers.findFirst({
    where: eq(appUsers.id, sessionUser.id),
  });

  if (existing) {
    if (isEnvAdmin && existing.role !== "admin") {
      const [promoted] = await db
        .update(appUsers)
        .set({ role: "admin", updatedAt: new Date() })
        .where(eq(appUsers.id, existing.id))
        .returning();
      return promoted;
    }
    return existing;
  }

  const [{ totalAdmins }] = await db
    .select({ totalAdmins: count() })
    .from(appUsers)
    .where(eq(appUsers.role, "admin"));

  const shouldBeAdmin = isEnvAdmin || Number(totalAdmins) === 0;
  const fallbackName = email.split("@")[0] || "Mango";
  const displayName = sessionUser.name?.trim() || fallbackName;

  const [created] = await db
    .insert(appUsers)
    .values({
      id: sessionUser.id,
      email,
      name: displayName,
      role: shouldBeAdmin ? "admin" : "member",
    })
    .onConflictDoUpdate({
      target: appUsers.id,
      set: {
        email,
        updatedAt: new Date(),
      },
    })
    .returning();

  return created;
}

export async function requireUser(): Promise<
  { user: AppUser; error: null } | { user: null; error: NextResponse }
> {
  const user = await getCurrentAppUser();
  if (!user) {
    return {
      user: null,
      error: NextResponse.json(
        { error: "Cal iniciar sessió per continuar." },
        { status: 401 }
      ),
    };
  }

  if (user.isBlocked) {
    return {
      user: null,
      error: NextResponse.json(
        {
          error:
            "El teu compte està temporalment desactivat per l'administrador.",
        },
        { status: 403 }
      ),
    };
  }

  return { user, error: null };
}

export async function requireAdmin(): Promise<
  { user: AppUser; error: null } | { user: null; error: NextResponse }
> {
  const res = await requireUser();
  if (res.error) return res;

  if (res.user.role !== "admin") {
    return {
      user: null,
      error: NextResponse.json(
        { error: "Només els administradors poden fer aquesta acció." },
        { status: 403 }
      ),
    };
  }

  return res;
}

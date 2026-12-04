import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { tapas } from "@/db/schema";
import { MyTapaClient } from "@/components/MyTapaClient";
import type { ContestPhase, TapaCategory } from "@/lib/constants";
import { getContestSettings } from "@/lib/contest";
import { getCurrentAppUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function MyTapaPage() {
  const [user, settings] = await Promise.all([
    getCurrentAppUser(),
    getContestSettings(),
  ]);

  if (!user) {
    redirect("/auth/sign-in");
  }

  if (user.isBlocked) {
    return (
      <div className="mx-auto max-w-lg border-y border-[#C81D25] py-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C81D25]">
          // COMPTE DESACTIVAT
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold uppercase text-[#141210]">
          Accés bloquejat
        </h1>
        <p className="mt-3 text-sm text-[#6B655C]">
          L&apos;administrador ha bloquejat temporalment aquest compte.
        </p>
      </div>
    );
  }

  const existing = await db.query.tapas.findFirst({
    where: eq(tapas.userId, user.id),
  });

  return (
    <MyTapaClient
      initialTapa={
        existing
          ? {
              id: existing.id,
              name: existing.name,
              description: existing.description,
              category: existing.category as TapaCategory,
              allergens: existing.allergens ?? [],
              notes: existing.notes ?? "",
            }
          : null
      }
      phase={settings.phase as ContestPhase}
      userName={user.name}
    />
  );
}

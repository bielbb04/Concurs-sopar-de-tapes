import { asc, desc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { appUsers, tapas, votes } from "@/db/schema";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import type { ContestPhase, TapaCategory, UserRole } from "@/lib/constants";
import { getContestSettings } from "@/lib/contest";
import { getCurrentAppUser } from "@/lib/session";
import { getSyntheticDataStatus } from "@/lib/synthetic";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [user, settings] = await Promise.all([
    getCurrentAppUser(),
    getContestSettings(),
  ]);

  if (!user) {
    redirect("/auth/sign-in");
  }

  if (user.role !== "admin") {
    return (
      <div className="mx-auto max-w-lg border-y border-[#C81D25] py-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C81D25]">
          // ACCÉS RESTRINGIT
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold uppercase text-[#141210]">
          Zona exclusiva d&apos;administració
        </h1>
        <p className="mt-3 text-sm text-[#6B655C]">
          Aquesta zona és exclusiva per als administradors del grup Mangos.
        </p>
      </div>
    );
  }

  const [allUsers, allTapas, allVotes, syntheticStatus] = await Promise.all([
    db.select().from(appUsers).orderBy(asc(appUsers.createdAt)),
    db
      .select({
        id: tapas.id,
        userId: tapas.userId,
        name: tapas.name,
        description: tapas.description,
        category: tapas.category,
        allergens: tapas.allergens,
        notes: tapas.notes,
        chefName: appUsers.name,
        chefEmail: appUsers.email,
      })
      .from(tapas)
      .innerJoin(appUsers, eq(tapas.userId, appUsers.id))
      .orderBy(asc(tapas.id)),
    db
      .select({
        id: votes.id,
        tasteScore: votes.tasteScore,
        presentationScore: votes.presentationScore,
        originalityScore: votes.originalityScore,
        elaborationScore: votes.elaborationScore,
        difficultyScore: votes.difficultyScore,
        comment: votes.comment,
        updatedAt: votes.updatedAt,
        voterId: votes.voterId,
        voterName: appUsers.name,
        tapaId: votes.tapaId,
        tapaName: tapas.name,
      })
      .from(votes)
      .innerJoin(appUsers, eq(votes.voterId, appUsers.id))
      .innerJoin(tapas, eq(votes.tapaId, tapas.id))
      .orderBy(desc(votes.updatedAt)),
    getSyntheticDataStatus(),
  ]);

  const tapaByUser = new Map(allTapas.map((t) => [t.userId, t]));
  const votesByVoter = new Map<string, number>();
  const votesByTapa = new Map<string, number>();
  for (const v of allVotes) {
    votesByVoter.set(v.voterId, (votesByVoter.get(v.voterId) ?? 0) + 1);
    votesByTapa.set(v.tapaId, (votesByTapa.get(v.tapaId) ?? 0) + 1);
  }

  return (
    <AdminDashboardClient
      currentAdminId={user.id}
      initialSyntheticStatus={syntheticStatus}
      initialSettings={{
        title: settings.title,
        subtitle: settings.subtitle,
        eventDate: settings.eventDate,
        location: settings.location,
        rules: settings.rules,
        phase: settings.phase as ContestPhase,
      }}
      initialUsers={allUsers.map((u) => {
        const t = tapaByUser.get(u.id);
        return {
          id: u.id,
          email: u.email,
          name: u.name,
          role: u.role as UserRole,
          isBlocked: u.isBlocked,
          createdAt: u.createdAt.toISOString(),
          tapa: t ? { id: t.id, name: t.name } : null,
          votesCast: votesByVoter.get(u.id) ?? 0,
        };
      })}
      initialTapas={allTapas.map((t, index) => ({
        id: t.id,
        blindNumber: index + 1,
        blindLabel: `Tapa #${index + 1}`,
        userId: t.userId,
        chefName: t.chefName,
        chefEmail: t.chefEmail,
        name: t.name,
        description: t.description,
        category: t.category as TapaCategory,
        allergens: t.allergens ?? [],
        notes: t.notes ?? "",
        voteCount: votesByTapa.get(t.id) ?? 0,
      }))}
      initialVotes={allVotes.map((v) => ({
        ...v,
        updatedAt: v.updatedAt.toISOString(),
      }))}
    />
  );
}

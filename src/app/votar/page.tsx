import Link from "next/link";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { votes } from "@/db/schema";
import { QuickPhaseButton } from "@/components/QuickPhaseButton";
import { VotingDeckClient } from "@/components/VotingDeckClient";
import type { ContestPhase } from "@/lib/constants";
import { getBlindTapas, getContestSettings } from "@/lib/contest";
import { getCurrentAppUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function VotarPage() {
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

  const phase = settings.phase as ContestPhase;

  if (phase !== "voting") {
    return (
      <div className="mx-auto max-w-xl border-y border-[#141210] py-12">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
          // {phase === "registration" ? "FASE 01 · INSCRIPCIONS" : "FASE 03 · RESULTATS"}
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold uppercase leading-[0.95] tracking-tight text-[#141210] sm:text-5xl">
          {phase === "registration"
            ? "Les votacions encara no han començat"
            : "Les votacions ja s'han tancat"}
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#6B655C] sm:text-base">
          {phase === "registration"
            ? "Ara mateix som a la fase d'inscripcions. Quan acabem de tastar les tapes al sopar, l'administrador obrirà les votacions."
            : "Ja tenim guanyadors. Ves a veure el podi i descobreix qui ha cuinat cada tapa."}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          {user.role === "admin" && (
            <QuickPhaseButton
              targetPhase="voting"
              label="Obrir votacions ara →"
            />
          )}
          {phase === "registration" ? (
            <Link
              href="/tapes"
              className={`inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
                user.role === "admin"
                  ? "border border-[#141210] text-[#141210] hover:bg-[#141210] hover:text-[#F3F1E9]"
                  : "bg-[#141210] text-[#F3F1E9] hover:bg-[#F4B30C] hover:text-[#141210]"
              }`}
            >
              <span>Veure carta secreta</span>
              <span aria-hidden="true">→</span>
            </Link>
          ) : (
            <Link
              href="/resultats"
              className={`inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
                user.role === "admin"
                  ? "border border-[#141210] text-[#141210] hover:bg-[#141210] hover:text-[#F3F1E9]"
                  : "bg-[#141210] text-[#F3F1E9] hover:bg-[#F4B30C] hover:text-[#141210]"
              }`}
            >
              <span>Veure resultats</span>
              <span aria-hidden="true">→</span>
            </Link>
          )}
        </div>
      </div>
    );
  }

  const [tapas, myVotes] = await Promise.all([
    getBlindTapas(user.id, false),
    db.select().from(votes).where(eq(votes.voterId, user.id)),
  ]);

  return (
    <div className="space-y-10">
      <div className="border-b border-[#141210] pb-8">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#C81D25]">
          <span className="h-2 w-2 rounded-full bg-[#C81D25]" aria-hidden="true" />
          <span>// VOTACIONS OBERTES</span>
        </div>
        <h1 className="mt-2 font-display text-5xl font-bold uppercase leading-[0.9] tracking-tight text-[#141210] sm:text-6xl">
          Puntua les tapes
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#6B655C] sm:text-base">
          Valora de l&apos;1 al 10 el{" "}
          <strong className="font-medium text-[#141210]">Sabor</strong>, la{" "}
          <strong className="font-medium text-[#141210]">Presentació</strong>,
          l&apos;<strong className="font-medium text-[#141210]">Originalitat</strong>,
          l&apos;<strong className="font-medium text-[#141210]">Elaboració</strong> i
          la{" "}
          <strong className="font-medium text-[#141210]">
            Dificultat tècnica
          </strong>{" "}
          de cada tapa. Pots modificar els teus vots fins que
          l&apos;administrador tanqui la votació.
        </p>
      </div>

      <VotingDeckClient
        key={tapas.map((t) => t.id).join(",")}
        tapas={tapas}
        initialVotes={myVotes.map((v) => ({
          tapaId: v.tapaId,
          tasteScore: v.tasteScore,
          presentationScore: v.presentationScore,
          originalityScore: v.originalityScore,
          elaborationScore: v.elaborationScore,
          difficultyScore: v.difficultyScore,
          comment: v.comment ?? "",
        }))}
      />
    </div>
  );
}

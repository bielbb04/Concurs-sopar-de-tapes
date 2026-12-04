import Link from "next/link";
import { TapesCatalogClient } from "@/components/TapesCatalogClient";
import { PHASE_INFO, type ContestPhase } from "@/lib/constants";
import { getBlindTapas, getContestSettings } from "@/lib/contest";
import { getCurrentAppUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function TapesPage() {
  const [user, settings] = await Promise.all([
    getCurrentAppUser(),
    getContestSettings(),
  ]);

  const phase = settings.phase as ContestPhase;
  const includeChef = phase === "results";
  const tapas = await getBlindTapas(user?.id ?? null, includeChef);

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-6 border-b border-[#141210] pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
            // {PHASE_INFO[phase].label}
          </p>
          <h1 className="mt-2 font-display text-5xl font-bold uppercase leading-[0.9] tracking-tight text-[#141210] sm:text-6xl">
            Carta secreta
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#6B655C] sm:text-base">
            {phase === "results"
              ? "El misteri s'ha resolt. Aquí tens totes les tapes amb els seus xefs."
              : "Totes les tapes s'exposen de manera anònima amb un número aleatori fins al veredicte final."}
          </p>
        </div>

        <div className="shrink-0">
          {phase === "registration" && (
            <Link
              href={user ? "/la-meva-tapa" : "/auth/sign-up"}
              className="inline-flex items-center gap-2 rounded-full bg-[#141210] px-6 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#F3F1E9] transition-colors hover:bg-[#F4B30C] hover:text-[#141210]"
            >
              <span>{user ? "La meva tapa" : "Inscriu la teva"}</span>
              <span aria-hidden="true">→</span>
            </Link>
          )}
          {phase === "voting" && (
            <Link
              href={user ? "/votar" : "/auth/sign-in"}
              className="inline-flex items-center gap-2 rounded-full bg-[#141210] px-6 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#F3F1E9] transition-colors hover:bg-[#F4B30C] hover:text-[#141210]"
            >
              <span>Votar ara</span>
              <span aria-hidden="true">→</span>
            </Link>
          )}
          {phase === "results" && (
            <Link
              href="/resultats"
              className="inline-flex items-center gap-2 rounded-full bg-[#141210] px-6 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#F3F1E9] transition-colors hover:bg-[#F4B30C] hover:text-[#141210]"
            >
              <span>Veure el podi</span>
              <span aria-hidden="true">→</span>
            </Link>
          )}
        </div>
      </div>

      <TapesCatalogClient
        initialTapas={tapas}
        phase={phase}
        isAuthenticated={Boolean(user)}
      />
    </div>
  );
}

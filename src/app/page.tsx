import Link from "next/link";
import { count, eq } from "drizzle-orm";
import { db } from "@/db";
import { appUsers, tapas, votes } from "@/db/schema";
import { PHASE_INFO, type ContestPhase } from "@/lib/constants";
import { getContestSettings } from "@/lib/contest";
import { getCurrentAppUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [user, settings, [{ totalUsers }], [{ totalTapas }], [{ totalVotes }]] =
    await Promise.all([
      getCurrentAppUser(),
      getContestSettings(),
      db.select({ totalUsers: count() }).from(appUsers),
      db.select({ totalTapas: count() }).from(tapas),
      db.select({ totalVotes: count() }).from(votes),
    ]);

  const phase = settings.phase as ContestPhase;
  const phaseMeta = PHASE_INFO[phase];

  const [myTapa, myVotes] = user
    ? await Promise.all([
        db.query.tapas.findFirst({ where: eq(tapas.userId, user.id) }),
        db
          .select({ id: votes.id })
          .from(votes)
          .where(eq(votes.voterId, user.id)),
      ])
    : [null, []];

  const votableCount = Math.max(
    0,
    Number(totalTapas) - (myTapa ? 1 : 0)
  );

  const ruleLines = settings.rules
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <div className="space-y-20 sm:space-y-28">
      {/* Hero — Dumy-inspired giant backdrop wordmark + asymmetric editorial split */}
      <section className="relative">
        {/* Monumental typographic masthead */}
        <div
          className="relative overflow-hidden pb-6 pt-2 sm:pb-10"
          aria-hidden="true"
        >
          <p className="font-display select-none text-[clamp(5.25rem,18vw,14.5rem)] font-bold uppercase leading-[0.82] tracking-[-0.025em] text-[#141210]/10">
            MANGOS
          </p>
          {/* Minimalist flat geometric mango accent overlapping wordmark */}
          <svg
            viewBox="0 0 120 120"
            fill="none"
            className="pointer-events-none absolute right-2 bottom-2 h-20 w-20 sm:right-8 sm:bottom-3 sm:h-32 sm:w-32 lg:h-40 lg:w-40"
          >
            <path
              d="M69 18C90 18 102 34 100 58C97.5 84 74.5 104 50 104C31 104 18 92 18 75C18 61.5 28 52.5 37.5 42C46 32.5 51 18 69 18Z"
              fill="#F4B30C"
            />
            <path
              d="M64.5 19.5C64.5 12 74.5 7.5 85.5 9.8C84 17 75.5 21.5 64.5 19.5Z"
              fill="#141210"
            />
          </svg>
        </div>

        {/* Hairline metadata strip */}
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-[#141210] pt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
          <div className="flex items-center gap-2 text-[#141210]">
            <span
              className={`h-2 w-2 rounded-full ${
                phase === "voting"
                  ? "bg-[#C81D25]"
                  : phase === "results"
                    ? "bg-[#F4B30C]"
                    : "bg-[#141210]"
              }`}
              aria-hidden="true"
            />
            <span>// {phaseMeta.label}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <span>{settings.eventDate}</span>
            <span>{settings.location}</span>
          </div>
        </div>

        {/* Asymmetric 12-column editorial split */}
        <div className="grid gap-12 pt-10 lg:grid-cols-12 lg:items-start lg:gap-14 lg:pt-14">
          <div className="space-y-6 lg:col-span-7">
            <h1 className="text-3xl font-normal leading-[1.08] tracking-[-0.025em] text-[#141210] sm:text-5xl">
              {settings.title}
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#6B655C] sm:text-lg">
              {settings.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {!user ? (
                <>
                  <Link
                    href="/auth/sign-up"
                    className="inline-flex items-center gap-2 rounded-full bg-[#141210] px-7 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#F3F1E9] transition-colors hover:bg-[#F4B30C] hover:text-[#141210]"
                  >
                    <span>Crea el teu compte Mango</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <Link
                    href="/tapes"
                    className="inline-flex items-center gap-2 rounded-full border border-[#141210] bg-transparent px-6 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#141210] transition-colors hover:bg-[#141210] hover:text-[#F3F1E9]"
                  >
                    <span>Veure la carta anònima</span>
                  </Link>
                </>
              ) : phase === "registration" ? (
                <>
                  <Link
                    href="/la-meva-tapa"
                    className="inline-flex items-center gap-2 rounded-full bg-[#141210] px-7 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#F3F1E9] transition-colors hover:bg-[#F4B30C] hover:text-[#141210]"
                  >
                    <span>
                      {myTapa ? "Edita la meva tapa" : "Inscriu la meva tapa"}
                    </span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <Link
                    href="/tapes"
                    className="inline-flex items-center gap-2 rounded-full border border-[#141210] bg-transparent px-6 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#141210] transition-colors hover:bg-[#141210] hover:text-[#F3F1E9]"
                  >
                    <span>Veure totes les tapes</span>
                  </Link>
                </>
              ) : phase === "voting" ? (
                <>
                  <Link
                    href="/votar"
                    className="inline-flex items-center gap-2 rounded-full bg-[#141210] px-7 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#F3F1E9] transition-colors hover:bg-[#F4B30C] hover:text-[#141210]"
                  >
                    <span>Anar a votar les tapes</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <Link
                    href="/tapes"
                    className="inline-flex items-center gap-2 rounded-full border border-[#141210] bg-transparent px-6 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#141210] transition-colors hover:bg-[#141210] hover:text-[#F3F1E9]"
                  >
                    <span>Consultar carta</span>
                  </Link>
                </>
              ) : (
                <Link
                  href="/resultats"
                  className="inline-flex items-center gap-2 rounded-full bg-[#141210] px-7 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#F3F1E9] transition-colors hover:bg-[#F4B30C] hover:text-[#141210]"
                >
                  <span>Veure el podi i els xefs</span>
                  <span aria-hidden="true">→</span>
                </Link>
              )}

              {user?.role === "admin" && (
                <Link
                  href="/admin"
                  className="inline-flex items-center rounded-full border border-[#141210]/35 px-5 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#141210] transition-colors hover:border-[#141210] hover:bg-[#EAE6DA]"
                >
                  Administració
                </Link>
              )}
            </div>
          </div>

          {/* Right open editorial status column (no card wrapper) */}
          <div className="border-t border-[#141210] pt-5 lg:col-span-5">
            {user ? (
              <div className="space-y-4">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
                  // EL TEU ESTAT AL CONCURS
                </p>
                <div className="divide-y divide-[#141210]/15 border-y border-[#141210]/15 text-sm">
                  <div className="flex items-center justify-between gap-4 py-3">
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#6B655C]">
                      Participant
                    </span>
                    <span className="font-medium text-[#141210]">
                      {user.name}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-3">
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#6B655C]">
                      La teva tapa
                    </span>
                    {myTapa ? (
                      <span className="font-medium text-[#141210]">
                        {myTapa.name}
                      </span>
                    ) : (
                      <span className="font-mono text-xs uppercase tracking-[0.1em] text-[#C81D25]">
                        Pendent d&apos;inscriure
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-4 py-3">
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#6B655C]">
                      Vots emesos
                    </span>
                    <span className="font-mono text-xs font-medium text-[#141210]">
                      {myVotes.length} / {votableCount} tapes
                    </span>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-[#6B655C]">
                  {phaseMeta.description}
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
                  // CONCURS SECRET 2026
                </p>
                <p className="text-sm leading-relaxed text-[#6B655C]">
                  Registra&apos;t per inscriure la teva tapa de manera{" "}
                  <strong className="font-medium text-[#141210]">
                    100% anònima
                  </strong>{" "}
                  i poder puntuar les creacions dels altres Mangos al final del
                  sopar.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/auth/sign-in"
                    className="rounded-full border border-[#141210] px-5 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#141210] transition-colors hover:bg-[#141210] hover:text-[#F3F1E9]"
                  >
                    Ja tinc compte
                  </Link>
                  <Link
                    href="/auth/sign-up"
                    className="rounded-full bg-[#F4B30C] px-5 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#141210] transition-colors hover:bg-[#141210] hover:text-[#F3F1E9]"
                  >
                    Crear compte
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Stats — Flush hairline numeric strip */}
      <section className="grid grid-cols-1 divide-y divide-[#141210]/15 border-y border-[#141210] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="py-8 sm:pr-8">
          <p className="font-display text-6xl font-bold leading-none tabular-nums text-[#141210] sm:text-7xl">
            {Number(totalUsers)}
          </p>
          <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
            Mangos registrats
          </p>
        </div>

        <div className="py-8 sm:px-8">
          <p className="font-display text-6xl font-bold leading-none tabular-nums text-[#141210] sm:text-7xl">
            {Number(totalTapas)}
          </p>
          <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
            Tapes secretes a concurs
          </p>
        </div>

        <div className="py-8 sm:pl-8">
          <p className="font-display text-6xl font-bold leading-none tabular-nums text-[#141210] sm:text-7xl">
            {Number(totalVotes)}
          </p>
          <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
            Valoracions emeses
          </p>
        </div>
      </section>

      {/* Contest Phases — Flush 3-column flat color-block grid */}
      <section className="space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
              // 01—03 · COM FUNCIONA
            </p>
            <h2 className="mt-1 font-display text-4xl font-bold uppercase tracking-tight text-[#141210] sm:text-5xl">
              Fases del concurs
            </h2>
          </div>
        </div>

        <div className="grid divide-y divide-[#141210] border border-[#141210] md:grid-cols-3 md:divide-x md:divide-y-0">
          {(["registration", "voting", "results"] as ContestPhase[]).map(
            (key, idx) => {
              const active = phase === key;
              const info = PHASE_INFO[key];
              const num = `0${idx + 1}`;
              return (
                <div
                  key={key}
                  className={`flex flex-col justify-between p-7 sm:p-8 ${
                    active ? "bg-[#F4B30C] text-[#141210]" : "bg-transparent"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-5xl font-bold leading-none tabular-nums">
                        {num}
                      </span>
                      {active && (
                        <span className="rounded-full border border-[#141210] bg-[#141210] px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#F3F1E9]">
                          Fase actual
                        </span>
                      )}
                    </div>
                    <h3 className="mt-6 text-xl font-medium tracking-tight text-[#141210]">
                      {info.shortLabel.replace(/^\d+\s*·\s*/, "")}
                    </h3>
                  </div>
                  <p
                    className={`mt-3 text-sm leading-relaxed ${
                      active ? "text-[#141210]/85" : "text-[#6B655C]"
                    }`}
                  >
                    {idx === 0 &&
                      "Crea el teu compte i publica la tapa que cuinaràs. Ningú sabrà que és teva."}
                    {idx === 1 &&
                      "Al final del sopar, puntua cada tapa dels companys en Sabor, Presentació, Originalitat, Elaboració i Dificultat tècnica (1-10)."}
                    {idx === 2 &&
                      "Podi nadalenc, premis per categories i revelació oficial de tots els xefs."}
                  </p>
                </div>
              );
            }
          )}
        </div>
      </section>

      {/* Rules — Editorial index list */}
      <section className="grid gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
            // REGLAMENT
          </p>
          <h2 className="mt-1 font-display text-4xl font-bold uppercase leading-[0.95] tracking-tight text-[#141210] sm:text-5xl">
            Normes del Sopar dels Mangos
          </h2>
        </div>

        <div className="divide-y divide-[#141210]/15 border-y border-[#141210] lg:col-span-8">
          {ruleLines.map((line, i) => (
            <div
              key={i}
              className="flex items-baseline gap-6 py-5 sm:gap-10"
            >
              <span className="w-8 shrink-0 font-mono text-xs uppercase tracking-[0.14em] text-[#6B655C]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="text-base leading-relaxed text-[#141210]">
                {line.replace(/^\d+\.\s*/, "")}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

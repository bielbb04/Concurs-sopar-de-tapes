import Link from "next/link";
import { CATEGORY_MAP, type ContestPhase } from "@/lib/constants";
import { getContestResults, getContestSettings } from "@/lib/contest";
import { getCurrentAppUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function ResultatsPage() {
  const [user, settings] = await Promise.all([
    getCurrentAppUser(),
    getContestSettings(),
  ]);

  const phase = settings.phase as ContestPhase;
  const canView = phase === "results" || user?.role === "admin";

  if (!canView) {
    return (
      <div className="mx-auto max-w-xl border-y border-[#141210] py-12">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
          // VEREDICTE BLOQUEJAT
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold uppercase leading-[0.95] tracking-tight text-[#141210] sm:text-5xl">
          Resultats sota pany i clau
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#6B655C] sm:text-base">
          El podi i la identitat secreta dels xefs es revelaran en directe al
          final del sopar, quan l&apos;administrador activi la fase de{" "}
          <strong className="font-medium text-[#141210]">
            Resultats i revelació
          </strong>
          .
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/tapes"
            className="rounded-full border border-[#141210] px-6 py-3 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#141210] transition-colors hover:bg-[#141210] hover:text-[#F3F1E9]"
          >
            Veure carta de tapes
          </Link>
          {phase === "voting" && (
            <Link
              href="/votar"
              className="rounded-full bg-[#141210] px-6 py-3 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#F3F1E9] transition-colors hover:bg-[#F4B30C] hover:text-[#141210]"
            >
              Anar a votar →
            </Link>
          )}
        </div>
      </div>
    );
  }

  const results = await getContestResults(user?.id ?? null);
  const top3 = results.leaderboard.slice(0, 3);

  return (
    <div className="space-y-16">
      {phase !== "results" && user?.role === "admin" && (
        <div className="border-l-2 border-[#C81D25] bg-[#EAE6DA]/70 py-3 pl-4 pr-4 text-xs text-[#141210]">
          <span className="font-mono uppercase tracking-[0.12em] text-[#C81D25]">
            Vista prèvia d&apos;administrador:
          </span>{" "}
          els participants encara no poden veure aquesta pàgina fins que
          activis la fase <strong>03 · Resultats</strong> al panell d&apos;admin.
        </div>
      )}

      {/* Editorial Masthead */}
      <section className="border-b border-[#141210] pb-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
          // VEREDICTE OFICIAL MANGOS
        </p>
        <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <h1 className="font-display text-5xl font-bold uppercase leading-[0.88] tracking-tight text-[#141210] sm:text-7xl">
            Podi i revelació
          </h1>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#6B655C]">
            {results.totalTapas} tapes · {results.totalVotes} valoracions totals
          </p>
        </div>
      </section>

      {/* Top 3 Podium — Flush 3-column architectural block */}
      {top3.length > 0 && (
        <section className="grid divide-y divide-[#141210] border border-[#141210] md:grid-cols-3 md:divide-x md:divide-y-0">
          {top3.map((item) => {
            const isFirst = item.rank === 1;
            const isSecond = item.rank === 2;
            const rankNum = String(item.rank).padStart(2, "0");

            return (
              <div
                key={item.id}
                className={`flex flex-col justify-between p-7 sm:p-8 ${
                  isFirst
                    ? "bg-[#F4B30C] text-[#141210]"
                    : isSecond
                      ? "bg-[#EAE6DA]/60 text-[#141210]"
                      : "bg-transparent text-[#141210]"
                }`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-display text-6xl font-bold leading-none tabular-nums">
                      {rankNum}
                    </span>
                    <span className="font-mono text-sm font-medium tabular-nums">
                      {item.overallAvg.toFixed(2)} / 10
                    </span>
                  </div>

                  <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[#141210]/70">
                    {item.rank}a posició · {item.blindLabel}
                  </p>
                  <h2 className="mt-1.5 text-2xl font-medium leading-snug tracking-tight text-[#141210]">
                    {item.name}
                  </h2>
                  <p
                    className={`mt-2 font-mono text-xs font-medium uppercase tracking-[0.12em] ${
                      isFirst ? "text-[#141210]" : "text-[#C81D25]"
                    }`}
                  >
                    Xef · {item.chefName}
                  </p>
                </div>

                <div className="mt-8 grid grid-cols-5 gap-2 border-t border-[#141210]/20 pt-4 font-mono text-[10px] uppercase">
                  <div>
                    <p className="text-[#141210]/65">Sab</p>
                    <p className="mt-0.5 text-xs font-medium tabular-nums">
                      {item.avgTaste.toFixed(1)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#141210]/65">Pre</p>
                    <p className="mt-0.5 text-xs font-medium tabular-nums">
                      {item.avgPresentation.toFixed(1)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#141210]/65">Ori</p>
                    <p className="mt-0.5 text-xs font-medium tabular-nums">
                      {item.avgOriginality.toFixed(1)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#141210]/65">Ela</p>
                    <p className="mt-0.5 text-xs font-medium tabular-nums">
                      {item.avgElaboration.toFixed(1)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#141210]/65">Dif</p>
                    <p className="mt-0.5 text-xs font-medium tabular-nums">
                      {item.avgDifficulty.toFixed(1)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* 5 Category Awards — Flush hairline strip */}
      <section className="space-y-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
          // PREMIS PER CATEGORIA
        </p>
        <div className="grid divide-y divide-[#141210]/15 border-y border-[#141210] sm:grid-cols-2 lg:grid-cols-5 lg:divide-x lg:divide-y-0">
          {[
            { title: "Millor Sabor", award: results.awards.bestTaste },
            {
              title: "Millor Presentació",
              award: results.awards.bestPresentation,
            },
            { title: "Més Original", award: results.awards.mostOriginal },
            {
              title: "Millor Elaboració",
              award: results.awards.bestElaboration,
            },
            {
              title: "Dificultat Tècnica",
              award: results.awards.highestDifficulty,
            },
          ].map((card) => (
            <div
              key={card.title}
              className="flex flex-col justify-between py-6 sm:px-5 lg:first:pl-0 lg:last:pr-0"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#6B655C]">
                {card.title}
              </p>

              {card.award ? (
                <div className="mt-4 space-y-1.5">
                  <p className="text-base font-medium leading-snug text-[#141210]">
                    {card.award.tapaName}
                  </p>
                  <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#C81D25]">
                    {card.award.chefName}
                  </p>
                  <p className="font-display text-3xl font-bold leading-none tabular-nums text-[#141210]">
                    {card.award.score.toFixed(2)}
                  </p>
                </div>
              ) : (
                <p className="mt-4 font-mono text-xs text-[#6B655C]">
                  Sense vots encara.
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Full Leaderboard — Open hairline-divided index */}
      <section className="space-y-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
            // CLASSIFICACIÓ COMPLETA
          </p>
          <h2 className="mt-1 font-display text-4xl font-bold uppercase tracking-tight text-[#141210] sm:text-5xl">
            Totes les tapes i comentaris
          </h2>
        </div>

        {results.leaderboard.length === 0 ? (
          <p className="border-y border-[#141210] py-10 text-center text-sm text-[#6B655C]">
            Encara no hi ha tapes registrades.
          </p>
        ) : (
          <div className="divide-y divide-[#141210]/20 border-y border-[#141210]">
            {results.leaderboard.map((item) => {
              const cat = CATEGORY_MAP[item.category];
              return (
                <div key={item.id} className="py-8">
                  <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
                    <div className="flex items-start gap-6 lg:col-span-7">
                      <span className="font-display text-5xl font-bold leading-none tabular-nums text-[#141210]/35 sm:text-6xl">
                        {String(item.rank).padStart(2, "0")}
                      </span>
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
                          <span>{item.blindLabel}</span>
                          <span>· {cat.label}</span>
                          <span className="font-medium text-[#C81D25]">
                            · Xef: {item.chefName}
                          </span>
                        </div>
                        <h3 className="text-2xl font-medium tracking-tight text-[#141210]">
                          {item.name}
                        </h3>
                        <p className="text-sm leading-relaxed text-[#6B655C]">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-6 border-t border-[#141210]/15 pt-4 lg:col-span-5 lg:justify-end lg:border-t-0 lg:pt-0">
                      <div className="grid grid-cols-5 gap-3 text-right font-mono text-[11px] text-[#6B655C]">
                        <div>
                          <p className="uppercase">Sab</p>
                          <p className="font-medium tabular-nums text-[#141210]">
                            {item.avgTaste.toFixed(1)}
                          </p>
                        </div>
                        <div>
                          <p className="uppercase">Pre</p>
                          <p className="font-medium tabular-nums text-[#141210]">
                            {item.avgPresentation.toFixed(1)}
                          </p>
                        </div>
                        <div>
                          <p className="uppercase">Ori</p>
                          <p className="font-medium tabular-nums text-[#141210]">
                            {item.avgOriginality.toFixed(1)}
                          </p>
                        </div>
                        <div>
                          <p className="uppercase">Ela</p>
                          <p className="font-medium tabular-nums text-[#141210]">
                            {item.avgElaboration.toFixed(1)}
                          </p>
                        </div>
                        <div>
                          <p className="uppercase">Dif</p>
                          <p className="font-medium tabular-nums text-[#141210]">
                            {item.avgDifficulty.toFixed(1)}
                          </p>
                        </div>
                      </div>

                      <div className="border-l border-[#141210]/20 pl-5 text-right">
                        <p className="font-display text-4xl font-bold leading-none tabular-nums text-[#141210]">
                          {item.overallAvg.toFixed(2)}
                        </p>
                        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#6B655C]">
                          {item.voteCount}{" "}
                          {item.voteCount === 1 ? "vot" : "vots"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {item.comments.length > 0 && (
                    <div className="mt-5 pl-0 sm:pl-16">
                      <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#6B655C]">
                        Comentaris anònims
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {item.comments.map((comment, idx) => (
                          <span
                            key={idx}
                            className="border-l-2 border-[#141210]/30 bg-[#EAE6DA]/55 px-3 py-1.5 text-xs italic text-[#141210]"
                          >
                            &ldquo;{comment}&rdquo;
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

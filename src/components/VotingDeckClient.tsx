"use client";

import React, { useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import {
  ALLERGEN_LABEL_MAP,
  CATEGORY_MAP,
  VOTE_CRITERIA,
} from "@/lib/constants";
import type { PublicTapa } from "@/lib/contest";

export interface ExistingVoteItem {
  tapaId: string;
  tasteScore: number;
  presentationScore: number;
  originalityScore: number;
  elaborationScore: number;
  difficultyScore: number;
  comment: string;
}

interface VotingDeckClientProps {
  tapas: PublicTapa[];
  initialVotes: ExistingVoteItem[];
}

interface DraftVote {
  tasteScore: number;
  presentationScore: number;
  originalityScore: number;
  elaborationScore: number;
  difficultyScore: number;
  comment: string;
  saved: boolean;
  dirty: boolean;
}

const SCORE_SCALE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export function VotingDeckClient({
  tapas,
  initialVotes,
}: VotingDeckClientProps) {
  const votableTapas = useMemo(() => tapas.filter((t) => !t.isMine), [tapas]);
  const myTapa = useMemo(() => tapas.find((t) => t.isMine) ?? null, [tapas]);

  const [drafts, setDrafts] = useState<Record<string, DraftVote>>(() => {
    const byId = new Map(initialVotes.map((v) => [v.tapaId, v]));
    const result: Record<string, DraftVote> = {};
    for (const t of votableTapas) {
      const existing = byId.get(t.id);
      result[t.id] = existing
        ? {
            tasteScore: existing.tasteScore,
            presentationScore: existing.presentationScore,
            originalityScore: existing.originalityScore,
            elaborationScore: existing.elaborationScore,
            difficultyScore: existing.difficultyScore,
            comment: existing.comment ?? "",
            saved: true,
            dirty: false,
          }
        : {
            tasteScore: 7,
            presentationScore: 7,
            originalityScore: 7,
            elaborationScore: 7,
            difficultyScore: 7,
            comment: "",
            saved: false,
            dirty: true,
          };
    }
    return result;
  });

  const [savingId, setSavingId] = useState<string | null>(null);
  const [errorById, setErrorById] = useState<Record<string, string>>({});

  const votedCount = useMemo(
    () => votableTapas.filter((t) => drafts[t.id]?.saved).length,
    [votableTapas, drafts]
  );

  const progressPct =
    votableTapas.length > 0
      ? Math.round((votedCount / votableTapas.length) * 100)
      : 100;

  function updateField(
    tapaId: string,
    patch: Partial<
      Pick<
        DraftVote,
        | "tasteScore"
        | "presentationScore"
        | "originalityScore"
        | "elaborationScore"
        | "difficultyScore"
        | "comment"
      >
    >
  ) {
    setDrafts((prev) => ({
      ...prev,
      [tapaId]: {
        ...prev[tapaId],
        ...patch,
        dirty: true,
      },
    }));
  }

  async function saveVote(tapaId: string) {
    const draft = drafts[tapaId];
    if (!draft) return;

    setSavingId(tapaId);
    setErrorById((prev) => {
      const copy = { ...prev };
      delete copy[tapaId];
      return copy;
    });

    try {
      const res = await fetch("/api/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tapaId,
          tasteScore: draft.tasteScore,
          presentationScore: draft.presentationScore,
          originalityScore: draft.originalityScore,
          elaborationScore: draft.elaborationScore,
          difficultyScore: draft.difficultyScore,
          comment: draft.comment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorById((prev) => ({
          ...prev,
          [tapaId]: data.error || "No s'ha pogut desar el vot.",
        }));
        return;
      }

      setDrafts((prev) => ({
        ...prev,
        [tapaId]: {
          ...prev[tapaId],
          saved: true,
          dirty: false,
        },
      }));
    } catch {
      setErrorById((prev) => ({
        ...prev,
        [tapaId]: "Error de connexió en enviar el vot.",
      }));
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-10">
      {/* Sticky Minimalist Progress Strip */}
      <div className="sticky top-16 z-30 border-b border-[#141210] bg-[#F3F1E9]/95 py-4 backdrop-blur-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#141210]">
            Progrés de tast · {votedCount} / {votableTapas.length} tapes votades
          </p>
          <span className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#6B655C]">
            {progressPct}% completat
          </span>
        </div>
        <div className="mt-3 h-[3px] w-full bg-[#141210]/12">
          <div
            className={`h-full transition-all duration-300 ${
              votedCount === votableTapas.length && votableTapas.length > 0
                ? "bg-[#F4B30C]"
                : "bg-[#141210]"
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {myTapa && (
        <div className="border-l-2 border-[#F4B30C] bg-[#EAE6DA]/70 py-3 pl-4 pr-4 text-xs leading-relaxed text-[#141210]">
          La teva tapa (
          <strong className="font-medium">
            {myTapa.blindLabel} — {myTapa.name}
          </strong>
          ) s&apos;ha exclòs automàticament perquè ningú pugui votar-se a si
          mateix.
        </div>
      )}

      {votableTapas.length === 0 ? (
        <div className="border-y border-[#141210] py-16 text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
            // SENSE TAPES
          </p>
          <h2 className="mt-2 text-2xl font-medium text-[#141210]">
            Encara no hi ha altres tapes per votar
          </h2>
          <p className="mt-2 text-sm text-[#6B655C]">
            Quan altres Mangos inscriguin les seves tapes, apareixeran aquí.
          </p>
        </div>
      ) : (
        <div>
          {votableTapas.map((tapa) => {
            const draft = drafts[tapa.id];
            const cat = CATEGORY_MAP[tapa.category];
            const avg = (
              (draft.tasteScore +
                draft.presentationScore +
                draft.originalityScore +
                draft.elaborationScore +
                draft.difficultyScore) /
              5
            ).toFixed(1);
            const isSaving = savingId === tapa.id;
            const err = errorById[tapa.id];
            const isCleanSaved = draft.saved && !draft.dirty;

            return (
              <section
                key={tapa.id}
                className="border-t-2 border-[#141210] pt-8 pb-14"
              >
                {/* Tapa header + giant average */}
                <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
                  <div className="max-w-2xl space-y-3">
                    <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em]">
                      <span className="font-medium text-[#141210]">
                        #{String(tapa.blindNumber).padStart(2, "0")} ·{" "}
                        {tapa.blindLabel}
                      </span>
                      <span className="text-[#6B655C]">· {cat.label}</span>
                      {isCleanSaved && (
                        <span className="border border-[#141210] bg-[#F4B30C] px-2.5 py-0.5 text-[10px] font-medium text-[#141210]">
                          Vot desat
                        </span>
                      )}
                    </div>

                    <h2 className="text-2xl font-medium tracking-tight text-[#141210] sm:text-3xl">
                      {tapa.name}
                    </h2>

                    <p className="text-sm leading-relaxed text-[#6B655C]">
                      {tapa.description}
                    </p>

                    {tapa.allergens.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {tapa.allergens.map((alg) => (
                          <span
                            key={alg}
                            className="border border-[#141210]/25 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#141210]"
                          >
                            {ALLERGEN_LABEL_MAP[alg] ?? alg}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="shrink-0 sm:text-right">
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#6B655C]">
                      La teva mitjana
                    </p>
                    <p className="mt-1 font-display text-5xl font-bold leading-none tabular-nums text-[#141210] sm:text-6xl">
                      {avg}
                      <span className="ml-1 font-mono text-sm font-normal text-[#6B655C]">
                        /10
                      </span>
                    </p>
                  </div>
                </div>

                {/* 5 Criteria rows — Segmented 1-10 hairline bars */}
                <div className="mt-8 divide-y divide-[#141210]/15 border-y border-[#141210]/20">
                  {VOTE_CRITERIA.map((crit) => {
                    const value = draft[crit.key];
                    return (
                      <div
                        key={crit.key}
                        className="grid gap-3 py-4 lg:grid-cols-12 lg:items-center lg:gap-6"
                      >
                        <div className="flex items-baseline justify-between lg:col-span-5">
                          <div>
                            <p className="text-sm font-medium text-[#141210]">
                              {crit.label}
                            </p>
                            <p className="text-xs text-[#6B655C]">
                              {crit.hint}
                            </p>
                          </div>
                          <span className="font-mono text-sm font-medium tabular-nums text-[#141210] lg:hidden">
                            {value}/10
                          </span>
                        </div>

                        <div className="lg:col-span-7">
                          <div className="grid grid-cols-5 border border-[#141210]/30 sm:grid-cols-10">
                            {SCORE_SCALE.map((num) => {
                              const selected = value === num;
                              return (
                                <button
                                  key={num}
                                  type="button"
                                  onClick={() =>
                                    updateField(tapa.id, { [crit.key]: num })
                                  }
                                  className={`h-10 border-r border-b border-[#141210]/15 font-mono text-xs transition-colors last:border-r-0 sm:border-b-0 ${
                                    selected
                                      ? "bg-[#141210] font-medium text-[#F4B30C]"
                                      : "bg-transparent text-[#141210] hover:bg-[#EAE6DA]"
                                  }`}
                                >
                                  {num}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Comment + Save button */}
                <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end">
                  <div className="flex-1">
                    <input
                      type="text"
                      maxLength={240}
                      value={draft.comment}
                      onChange={(e) =>
                        updateField(tapa.id, { comment: e.target.value })
                      }
                      placeholder="COMENTARI ANÒNIM PEL XEF (OPCIONAL)..."
                      aria-label={`Comentari anònim per ${tapa.name}`}
                      className="w-full rounded-none border-0 border-b border-[#141210] bg-transparent px-0 py-3 font-mono text-xs text-[#141210] placeholder:text-[#6B655C]/65 outline-none transition-colors focus:border-[#C81D25]"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => saveVote(tapa.id)}
                    className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-7 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.14em] transition-colors disabled:opacity-60 ${
                      isCleanSaved
                        ? "border border-[#141210] bg-transparent text-[#141210] hover:bg-[#EAE6DA]"
                        : "bg-[#141210] text-[#F3F1E9] hover:bg-[#F4B30C] hover:text-[#141210]"
                    }`}
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Desant...</span>
                      </>
                    ) : (
                      <span>
                        {isCleanSaved ? "Actualitzar vot" : "Desar vot →"}
                      </span>
                    )}
                  </button>
                </div>

                {err && (
                  <p className="mt-3 border-l-2 border-[#C81D25] pl-3 font-mono text-xs text-[#C81D25]">
                    {err}
                  </p>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

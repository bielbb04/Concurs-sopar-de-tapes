"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  RotateCcw,
} from "lucide-react";
import { MangoLogo } from "@/components/MangoLogo";
import {
  ALLERGEN_LABEL_MAP,
  CATEGORY_MAP,
  PHASE_INFO,
  VOTE_CRITERIA,
  type VoteCriterionKey,
} from "@/lib/constants";
import type { ProjectorLivePayload, ProjectorTapa } from "@/lib/contest";

interface ProjectorClientProps {
  initialData: ProjectorLivePayload;
}

type RevealMode = "auto" | "step";

const CRITERION_TO_AVG_FIELD: Record<
  VoteCriterionKey,
  keyof Pick<
    ProjectorTapa,
    | "avgTaste"
    | "avgPresentation"
    | "avgOriginality"
    | "avgElaboration"
    | "avgDifficulty"
  >
> = {
  tasteScore: "avgTaste",
  presentationScore: "avgPresentation",
  originalityScore: "avgOriginality",
  elaborationScore: "avgElaboration",
  difficultyScore: "avgDifficulty",
};

const TOTAL_REVEAL_STEPS = VOTE_CRITERIA.length + 1; // 1..5 criteria, 6 = top overall average

export function ProjectorClient({ initialData }: ProjectorClientProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<ProjectorLivePayload>(initialData);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealMode, setRevealMode] = useState<RevealMode>("auto");
  const [revealStep, setRevealStep] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [votePulse, setVotePulse] = useState(false);
  const prevTotalVotesRef = useRef(initialData.totalVotes);

  const tapas = data.tapas;
  const safeIndex =
    tapas.length > 0 ? Math.min(currentIndex, tapas.length - 1) : 0;
  const currentTapa = tapas[safeIndex] ?? null;

  // Live 2s polling
  useEffect(() => {
    let active = true;
    const poll = async () => {
      try {
        const res = await fetch("/api/projector", { cache: "no-store" });
        if (!res.ok || !active) return;
        const fresh: ProjectorLivePayload = await res.json();
        if (!active) return;
        if (fresh.totalVotes !== prevTotalVotesRef.current) {
          prevTotalVotesRef.current = fresh.totalVotes;
          setVotePulse(true);
          setTimeout(() => setVotePulse(false), 1200);
        }
        setData(fresh);
      } catch {
        // Silent retry on next tick
      }
    };

    const interval = setInterval(poll, 2000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  // Auto-cascade animation when in "auto" mode
  useEffect(() => {
    if (revealMode !== "auto" || !currentTapa) return;
    if (revealStep >= TOTAL_REVEAL_STEPS) return;

    const delay = revealStep === 0 ? 250 : 520;
    const timer = setTimeout(() => {
      setRevealStep((prev) => Math.min(TOTAL_REVEAL_STEPS, prev + 1));
    }, delay);
    return () => clearTimeout(timer);
  }, [revealMode, revealStep, currentTapa]);

  // Track fullscreen changes
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const selectTapa = useCallback((idx: number) => {
    setCurrentIndex(idx);
    setRevealStep(0);
  }, []);

  const goPrev = useCallback(() => {
    if (tapas.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + tapas.length) % tapas.length);
    setRevealStep(0);
  }, [tapas.length]);

  const goNext = useCallback(() => {
    if (tapas.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % tapas.length);
    setRevealStep(0);
  }, [tapas.length]);

  const advanceOrReplay = useCallback(() => {
    if (revealMode === "step") {
      setRevealStep((prev) =>
        prev < TOTAL_REVEAL_STEPS ? prev + 1 : TOTAL_REVEAL_STEPS
      );
    } else {
      setRevealStep(0);
    }
  }, [revealMode]);

  const toggleFullscreen = useCallback(async () => {
    if (!document.fullscreenElement) {
      await containerRef.current?.requestFullscreen?.().catch(() => null);
    } else {
      await document.exitFullscreen?.().catch(() => null);
    }
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === " ") {
        e.preventDefault();
        advanceOrReplay();
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        void toggleFullscreen();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev, advanceOrReplay, toggleFullscreen]);

  const overallRevealed = revealStep >= TOTAL_REVEAL_STEPS;
  const overallPercent = useMemo(() => {
    if (!currentTapa || !overallRevealed || currentTapa.voteCount === 0) {
      return 0;
    }
    return Math.min(100, Math.max(0, (currentTapa.overallAvg / 10) * 100));
  }, [currentTapa, overallRevealed]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[#141210] text-[#F3F1E9]"
    >
      {/* Top Cinema Control Bar */}
      <header className="border-b border-[#F3F1E9]/15 px-5 py-3.5 sm:px-10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <MangoLogo variant="dark" size={24} showText={false} />
            <div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#F3F1E9]">
                  MANGOS · PROJECTOR
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
                    votePulse ? "text-[#F4B30C]" : "text-[#C81D25]"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      votePulse ? "bg-[#F4B30C]" : "bg-[#C81D25]"
                    }`}
                  />
                  <span>En directe</span>
                </span>
              </div>
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#F3F1E9]/55">
                {data.title} · {PHASE_INFO[data.phase].label}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Reveal Mode Toggle */}
            <div className="inline-flex border border-[#F3F1E9]/25 p-0.5 font-mono text-[10px] uppercase tracking-[0.12em]">
              <button
                type="button"
                onClick={() => {
                  setRevealMode("auto");
                  setRevealStep(0);
                }}
                className={`px-3 py-1.5 transition-colors ${
                  revealMode === "auto"
                    ? "bg-[#F4B30C] text-[#141210]"
                    : "text-[#F3F1E9]/70 hover:text-[#F3F1E9]"
                }`}
              >
                Cascada
              </button>
              <button
                type="button"
                onClick={() => {
                  setRevealMode("step");
                  setRevealStep(0);
                }}
                className={`px-3 py-1.5 transition-colors ${
                  revealMode === "step"
                    ? "bg-[#C81D25] text-[#F3F1E9]"
                    : "text-[#F3F1E9]/70 hover:text-[#F3F1E9]"
                }`}
              >
                Pas a pas
              </button>
            </div>

            {revealMode === "step" && (
              <button
                type="button"
                onClick={advanceOrReplay}
                disabled={revealStep >= TOTAL_REVEAL_STEPS}
                className="rounded-full bg-[#F4B30C] px-4 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#141210] transition-opacity disabled:opacity-35"
              >
                {revealStep < VOTE_CRITERIA.length
                  ? `Mostrar ${VOTE_CRITERIA[revealStep].label}`
                  : revealStep === VOTE_CRITERIA.length
                    ? "Mostrar Mitjana Global"
                    : "Tot revelat"}
              </button>
            )}

            <button
              type="button"
              onClick={() => setRevealStep(0)}
              title="Repetir animació de barres"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F3F1E9]/25 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#F3F1E9] transition-colors hover:border-[#F3F1E9]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Repetir</span>
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              title="Pantalla completa (F)"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F3F1E9]/25 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#F3F1E9] transition-colors hover:border-[#F3F1E9]"
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {isFullscreen ? "Sortir" : "Pantalla completa"}
              </span>
            </button>

            <Link
              href="/admin"
              className="rounded-full border border-[#F3F1E9]/25 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#F3F1E9] transition-colors hover:border-[#F4B30C] hover:text-[#F4B30C]"
            >
              ← Admin
            </Link>
          </div>
        </div>
      </header>

      {/* Main Stage */}
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 py-8 sm:px-10 sm:py-10">
        {data.phase !== "voting" && (
          <div className="mb-6 border-l-2 border-[#F4B30C] py-2 pl-4 font-mono text-xs text-[#F3F1E9]/80">
            {data.phase === "registration"
              ? "Previsualització: les votacions encara no estan obertes. Quan comencin al sopar, les barres s'aniran omplint soles."
              : "Les votacions ja han finalitzat. Aquest mode mostra les puntuacions sense revelar els xefs."}
          </div>
        )}

        {!currentTapa ? (
          <div className="mx-auto max-w-lg border-y border-[#F3F1E9]/20 py-12 text-center">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#F4B30C]">
              // SENSE TAPES
            </p>
            <h1 className="mt-2 font-display text-4xl font-bold uppercase text-[#F3F1E9]">
              Encara no hi ha tapes inscrites
            </h1>
            <p className="mt-3 text-sm text-[#F3F1E9]/65">
              Quan els Mangos publiquin les seves tapes secretes, apareixeran
              aquí llestes per projectar.
            </p>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-0">
            {/* LEFT: Blind Tapa Info + Comments */}
            <section className="flex flex-col justify-between lg:col-span-5 lg:pr-10">
              <div className="space-y-5">
                <div className="flex items-baseline justify-between gap-4 border-b border-[#F3F1E9]/15 pb-4">
                  <span className="font-display text-6xl font-bold leading-none tabular-nums text-[#F4B30C] sm:text-7xl">
                    {String(currentTapa.blindNumber).padStart(2, "0")}
                    <span className="ml-2 font-mono text-sm font-normal text-[#F3F1E9]/50">
                      / {String(tapas.length).padStart(2, "0")}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#F3F1E9]/65">
                    Xef secret · {CATEGORY_MAP[currentTapa.category].label}
                  </span>
                </div>

                <h1 className="text-3xl font-medium leading-[1.08] tracking-tight text-[#F3F1E9] sm:text-4xl">
                  {currentTapa.name}
                </h1>

                <p className="text-base leading-relaxed text-[#F3F1E9]/75">
                  {currentTapa.description}
                </p>

                {currentTapa.allergens.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {currentTapa.allergens.map((alg) => (
                      <span
                        key={alg}
                        className="border border-[#F3F1E9]/25 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#F3F1E9]/85"
                      >
                        {ALLERGEN_LABEL_MAP[alg] ?? alg}
                      </span>
                    ))}
                  </div>
                )}

                {currentTapa.notes && (
                  <p className="border-l-2 border-[#F4B30C] pl-3.5 text-xs leading-relaxed text-[#F3F1E9]/75">
                    <span className="font-mono uppercase tracking-[0.12em] text-[#F4B30C]">
                      Nota:
                    </span>{" "}
                    {currentTapa.notes}
                  </p>
                )}
              </div>

              {/* Vote Count & Anonymous Comments */}
              <div className="mt-8 space-y-5 border-t border-[#F3F1E9]/15 pt-5">
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#F3F1E9]/65">
                    Vots rebuts
                  </span>
                  <span
                    className={`font-display text-3xl font-bold tabular-nums transition-colors ${
                      votePulse ? "text-[#F4B30C]" : "text-[#F3F1E9]"
                    }`}
                  >
                    {currentTapa.voteCount}{" "}
                    <span className="font-mono text-xs font-normal text-[#F3F1E9]/50">
                      / {data.expectedVotersPerTapa}
                    </span>
                  </span>
                </div>

                {currentTapa.comments.length > 0 && (
                  <div className="space-y-2.5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#F4B30C]">
                      Últims comentaris anònims
                    </p>
                    <div className="space-y-2">
                      {currentTapa.comments.map((c, idx) => (
                        <p
                          key={idx}
                          className="border-l-2 border-[#F3F1E9]/30 pl-3 text-xs italic text-[#F3F1E9]/90"
                        >
                          &ldquo;{c}&rdquo;
                        </p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* RIGHT: Top Mitjana Global Bar + 5 Criterion Bars */}
            <section className="flex flex-col justify-between lg:col-span-7 lg:border-l lg:border-[#F3F1E9]/15 lg:pl-10">
              {/* TOP OVERALL AVERAGE BAR */}
              <div className="border-b border-[#F3F1E9]/15 pb-7">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#F4B30C]">
                      // MITJANA GLOBAL
                    </p>
                    <p className="mt-1 text-xs text-[#F3F1E9]/60">
                      Mitjana dels 5 criteris de tast
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="font-display text-6xl font-bold leading-none tabular-nums text-[#F3F1E9] sm:text-7xl">
                      {!overallRevealed
                        ? "?"
                        : currentTapa.voteCount === 0
                          ? "—"
                          : currentTapa.overallAvg.toFixed(2)}
                    </span>
                    <span className="ml-1.5 font-mono text-base text-[#F4B30C]">
                      / 10
                    </span>
                  </div>
                </div>

                {/* Big Flat Progress Bar */}
                <div className="relative mt-5 h-10 w-full overflow-hidden bg-[#F3F1E9]/10 sm:h-12">
                  <div
                    className="h-full bg-[#F4B30C] transition-all duration-700 ease-out"
                    style={{ width: `${overallPercent}%` }}
                  />
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-4 font-mono text-[10px] text-[#F3F1E9]/45 mix-blend-difference">
                    <span>0</span>
                    <span>2.5</span>
                    <span>5.0</span>
                    <span>7.5</span>
                    <span>10</span>
                  </div>
                </div>
              </div>

              {/* 5 CRITERION BARS ONE BY ONE */}
              <div className="divide-y divide-[#F3F1E9]/12">
                {VOTE_CRITERIA.map((crit, idx) => {
                  const isShown = revealStep >= idx + 1;
                  const avgField = CRITERION_TO_AVG_FIELD[crit.key];
                  const rawScore = currentTapa[avgField];
                  const percent =
                    isShown && currentTapa.voteCount > 0
                      ? Math.min(100, Math.max(0, (rawScore / 10) * 100))
                      : 0;

                  return (
                    <div
                      key={crit.key}
                      className={`py-4 transition-opacity duration-500 ${
                        isShown ? "opacity-100" : "opacity-30"
                      }`}
                    >
                      <div className="mb-2.5 flex items-baseline justify-between gap-4">
                        <div className="flex items-baseline gap-3">
                          <span className="font-mono text-xs text-[#F4B30C]">
                            0{idx + 1}
                          </span>
                          <span className="text-base font-medium text-[#F3F1E9] sm:text-lg">
                            {crit.label}
                          </span>
                          <span className="hidden text-xs text-[#F3F1E9]/55 sm:inline">
                            {crit.hint}
                          </span>
                        </div>
                        <span className="font-display text-3xl font-bold leading-none tabular-nums text-[#F4B30C]">
                          {!isShown
                            ? "···"
                            : currentTapa.voteCount === 0
                              ? "0.0"
                              : rawScore.toFixed(1)}
                        </span>
                      </div>

                      <div className="h-2.5 w-full overflow-hidden bg-[#F3F1E9]/10">
                        <div
                          className={`h-full transition-all duration-700 ease-out ${crit.barGradient}`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Bottom Tapa Selector & Shortcuts */}
      {tapas.length > 0 && (
        <footer className="border-t border-[#F3F1E9]/15 px-5 py-4 sm:px-10">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={goPrev}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F3F1E9]/25 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#F3F1E9] transition-colors hover:border-[#F3F1E9]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Anterior</span>
            </button>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {tapas.map((t, idx) => {
                const active = idx === safeIndex;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => selectTapa(idx)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] transition-colors ${
                      active
                        ? "border-[#F4B30C] bg-[#F4B30C] font-medium text-[#141210]"
                        : "border-[#F3F1E9]/20 text-[#F3F1E9]/75 hover:border-[#F3F1E9]/60"
                    }`}
                  >
                    <span>#{String(t.blindNumber).padStart(2, "0")}</span>
                    <span
                      className={
                        active ? "text-[#141210]/70" : "text-[#F4B30C]"
                      }
                    >
                      {t.voteCount}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-4">
              <span className="hidden font-mono text-[10px] uppercase tracking-[0.12em] text-[#F3F1E9]/50 xl:inline">
                ← / → tapa · Espai revelar · F pantalla completa
              </span>
              <button
                type="button"
                onClick={goNext}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#F4B30C] px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#141210] transition-colors hover:bg-[#F3F1E9]"
              >
                <span>Següent</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}

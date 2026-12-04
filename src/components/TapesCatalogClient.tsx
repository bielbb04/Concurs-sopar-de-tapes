"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ALLERGEN_LABEL_MAP,
  CATEGORY_MAP,
  CATEGORY_OPTIONS,
  type ContestPhase,
  type TapaCategory,
} from "@/lib/constants";
import type { PublicTapa } from "@/lib/contest";

interface TapesCatalogClientProps {
  initialTapas: PublicTapa[];
  phase: ContestPhase;
  isAuthenticated: boolean;
}

export function TapesCatalogClient({
  initialTapas,
  phase,
  isAuthenticated,
}: TapesCatalogClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    TapaCategory | "all"
  >("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialTapas.filter((tapa) => {
      if (selectedCategory !== "all" && tapa.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        tapa.name.toLowerCase().includes(q) ||
        tapa.description.toLowerCase().includes(q) ||
        tapa.blindLabel.toLowerCase().includes(q) ||
        (tapa.chefName && tapa.chefName.toLowerCase().includes(q))
      );
    });
  }, [initialTapas, selectedCategory, search]);

  return (
    <div className="space-y-10">
      {/* Filter bar — Dumy outlined pills + underline search */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`rounded-full border border-[#141210] px-4 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] transition-colors ${
              selectedCategory === "all"
                ? "bg-[#F4B30C] text-[#141210]"
                : "bg-transparent text-[#141210] hover:bg-[#EAE6DA]"
            }`}
          >
            Totes ({initialTapas.length})
          </button>
          {CATEGORY_OPTIONS.map((cat) => {
            const count = initialTapas.filter(
              (t) => t.category === cat.value
            ).length;
            const active = selectedCategory === cat.value;
            return (
              <button
                key={cat.value}
                type="button"
                onClick={() => setSelectedCategory(cat.value)}
                className={`rounded-full border border-[#141210] px-4 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] transition-colors ${
                  active
                    ? "bg-[#F4B30C] text-[#141210]"
                    : "bg-transparent text-[#141210] hover:bg-[#EAE6DA]"
                }`}
              >
                {CATEGORY_MAP[cat.value].label} ({count})
              </button>
            );
          })}
        </div>

        <div className="sm:w-64">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="CERCAR TAPA..."
            aria-label="Cerca una tapa"
            className="w-full rounded-none border-0 border-b border-[#141210] bg-transparent px-0 py-2 font-mono text-xs uppercase tracking-[0.12em] text-[#141210] placeholder:text-[#6B655C]/70 outline-none transition-colors focus:border-[#C81D25]"
          />
        </div>
      </div>

      {/* Tapas grid — Flush architectural grid */}
      {filtered.length === 0 ? (
        <div className="border-y border-[#141210] py-16 text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
            // CAP RESULTAT
          </p>
          <h3 className="mt-2 text-2xl font-medium tracking-tight text-[#141210]">
            Encara no hi ha tapes amb aquest filtre
          </h3>
          <p className="mt-2 text-sm text-[#6B655C]">
            {initialTapas.length === 0
              ? "Sigues el primer Mango en inscriure la teva tapa secreta."
              : "Prova de canviar la categoria o el text de cerca."}
          </p>
          {initialTapas.length === 0 && (
            <Link
              href={isAuthenticated ? "/la-meva-tapa" : "/auth/sign-up"}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#141210] px-6 py-3 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#F3F1E9] transition-colors hover:bg-[#F4B30C] hover:text-[#141210]"
            >
              <span>Inscriure una tapa</span>
              <span aria-hidden="true">→</span>
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 border-t border-l border-[#141210]/20 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tapa) => {
            const cat = CATEGORY_MAP[tapa.category];
            return (
              <article
                key={tapa.id}
                className={`flex flex-col justify-between border-r border-b border-[#141210]/20 p-7 transition-colors sm:p-8 ${
                  tapa.isMine
                    ? "bg-[#F4B30C]/15 hover:bg-[#F4B30C]/20"
                    : "hover:bg-[#EAE6DA]/55"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.14em]">
                    <span className="font-medium text-[#141210]">
                      #{String(tapa.blindNumber).padStart(2, "0")} · {tapa.blindLabel}
                    </span>
                    <span className="text-[#6B655C]">{cat.label}</span>
                  </div>

                  {tapa.isMine && (
                    <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#141210]">
                      ● LA TEVA TAPA (NOMÉS HO VEUS TU)
                    </p>
                  )}

                  <h3 className="text-2xl font-medium leading-snug tracking-tight text-[#141210]">
                    {tapa.name}
                  </h3>

                  <p className="text-sm leading-relaxed text-[#6B655C]">
                    {tapa.description}
                  </p>

                  {tapa.notes && (
                    <p className="border-l-2 border-[#141210]/30 pl-3 text-xs leading-relaxed text-[#6B655C]">
                      <span className="font-mono uppercase tracking-[0.1em] text-[#141210]">
                        Nota:
                      </span>{" "}
                      {tapa.notes}
                    </p>
                  )}
                </div>

                <div className="mt-8 space-y-4 border-t border-[#141210]/15 pt-4">
                  {tapa.allergens.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {tapa.allergens.map((alg) => (
                        <span
                          key={alg}
                          className="border border-[#141210]/25 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#141210]"
                        >
                          {ALLERGEN_LABEL_MAP[alg] ?? alg}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em]">
                    <span className="text-[#6B655C]">Autor/a</span>
                    {phase === "results" && tapa.chefName ? (
                      <span className="font-medium text-[#C81D25]">
                        {tapa.chefName}
                      </span>
                    ) : (
                      <span className="text-[#6B655C]">Xef secret</span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

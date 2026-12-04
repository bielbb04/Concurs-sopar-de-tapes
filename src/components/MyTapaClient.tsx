"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import {
  ALLERGEN_OPTIONS,
  CATEGORY_OPTIONS,
  type ContestPhase,
  type TapaCategory,
} from "@/lib/constants";

interface ExistingTapa {
  id: string;
  name: string;
  description: string;
  category: TapaCategory;
  allergens: string[];
  notes: string;
}

interface MyTapaClientProps {
  initialTapa: ExistingTapa | null;
  phase: ContestPhase;
  userName: string;
}

export function MyTapaClient({
  initialTapa,
  phase,
  userName,
}: MyTapaClientProps) {
  const router = useRouter();
  const [tapa, setTapa] = useState<ExistingTapa | null>(initialTapa);
  const [name, setName] = useState(initialTapa?.name ?? "");
  const [description, setDescription] = useState(
    initialTapa?.description ?? ""
  );
  const [category, setCategory] = useState<TapaCategory>(
    initialTapa?.category ?? "calenta"
  );
  const [allergens, setAllergens] = useState<string[]>(
    initialTapa?.allergens ?? []
  );
  const [notes, setNotes] = useState(initialTapa?.notes ?? "");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const locked = phase !== "registration";

  function toggleAllergen(value: string) {
    if (locked) return;
    setAllergens((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (locked) return;

    setSaving(true);
    setMessage(null);

    try {
      const endpoint = tapa ? "/api/tapas/mine" : "/api/tapas";
      const method = tapa ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          category,
          allergens,
          notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setMessage({
          type: "error",
          text: data.error || "No s'ha pogut desar la tapa.",
        });
        setSaving(false);
        return;
      }

      setTapa(data.tapa);
      setMessage({
        type: "success",
        text: tapa
          ? "Tapa actualitzada correctament. Continua sent 100% secreta."
          : "Tapa inscrita de forma anònima. Ja apareix a la carta secreta.",
      });
      router.refresh();
    } catch {
      setMessage({
        type: "error",
        text: "Error de connexió en desar la tapa.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (locked || !tapa) return;
    if (
      !window.confirm(
        "Segur que vols retirar la teva tapa del concurs? Podràs tornar-ne a inscriure una altra mentre les inscripcions estiguin obertes."
      )
    ) {
      return;
    }

    setDeleting(true);
    setMessage(null);

    try {
      const res = await fetch("/api/tapas/mine", { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setMessage({
          type: "error",
          text: data.error || "No s'ha pogut eliminar la tapa.",
        });
        setDeleting(false);
        return;
      }

      setTapa(null);
      setName("");
      setDescription("");
      setCategory("calenta");
      setAllergens([]);
      setNotes("");
      setMessage({
        type: "success",
        text: "Has retirat la teva tapa del concurs.",
      });
      router.refresh();
    } catch {
      setMessage({
        type: "error",
        text: "Error de connexió en retirar la tapa.",
      });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
      {/* Left Editorial Header Column */}
      <div className="space-y-5 lg:col-span-4">
        <div className="border-b border-[#141210] pb-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
            // PUBLICACIÓ ANÒNIMA · 1 TAPA PER MANGO
          </p>
          <h1 className="mt-2 font-display text-5xl font-bold uppercase leading-[0.9] tracking-tight text-[#141210] sm:text-6xl">
            {tapa ? "La meva tapa" : "Inscriu la teva tapa"}
          </h1>
        </div>

        <p className="text-sm leading-relaxed text-[#6B655C]">
          Hola <strong className="font-medium text-[#141210]">{userName}</strong>.
          Només tu (i l&apos;administrador) saps que aquesta tapa és teva fins
          que es revelin els resultats.
        </p>

        {locked && (
          <div className="border-l-2 border-[#C81D25] bg-[#EAE6DA]/70 py-3 pl-4 pr-3 text-xs leading-relaxed text-[#141210]">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#C81D25]">
              Inscripcions tancades
            </p>
            <p className="mt-1 text-[#6B655C]">
              El concurs ja ha passat a la fase següent, així que la teva tapa
              queda bloquejada per garantir unes votacions netes. Si necessites
              cap canvi urgent, demana-ho a l&apos;administrador.
            </p>
          </div>
        )}
      </div>

      {/* Right Open Form Column */}
      <form onSubmit={handleSubmit} className="space-y-8 lg:col-span-8">
        <div>
          <label
            htmlFor="tapa-name"
            className="block font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#6B655C]"
          >
            Nom de la tapa *
          </label>
          <input
            id="tapa-name"
            type="text"
            required
            disabled={locked}
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex: Croquetes nadalenques de pollastre rostit i tòfona"
            className="mt-1 w-full rounded-none border-0 border-b border-[#141210] bg-transparent px-0 py-3 text-base text-[#141210] placeholder:text-[#6B655C]/55 outline-none transition-colors focus:border-[#C81D25] disabled:opacity-50"
          />
        </div>

        <div>
          <label className="mb-3 block font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#6B655C]">
            Tipus de tapa *
          </label>
          <div className="grid border-t border-l border-[#141210]/25 sm:grid-cols-2">
            {CATEGORY_OPTIONS.map((opt) => {
              const selected = category === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  disabled={locked}
                  onClick={() => setCategory(opt.value)}
                  className={`border-r border-b border-[#141210]/25 p-5 text-left transition-colors disabled:opacity-50 ${
                    selected
                      ? "bg-[#141210] text-[#F3F1E9]"
                      : "bg-transparent text-[#141210] hover:bg-[#EAE6DA]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-xs font-medium uppercase tracking-[0.14em] ${
                        selected ? "text-[#F4B30C]" : "text-[#141210]"
                      }`}
                    >
                      {opt.label}
                    </span>
                    {selected && (
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#F4B30C]">
                        ●
                      </span>
                    )}
                  </div>
                  <p
                    className={`mt-2 text-xs leading-relaxed ${
                      selected ? "text-[#F3F1E9]/75" : "text-[#6B655C]"
                    }`}
                  >
                    {opt.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between">
            <label
              htmlFor="tapa-desc"
              className="block font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#6B655C]"
            >
              Descripció del plat (sense pistes sobre qui ets) *
            </label>
            <span className="font-mono text-[11px] text-[#6B655C]">
              {description.length} / 600
            </span>
          </div>
          <textarea
            id="tapa-desc"
            required
            disabled={locked}
            rows={4}
            maxLength={600}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descriu els ingredients, les textures o el toc especial de la tapa..."
            className="mt-1 w-full rounded-none border-0 border-b border-[#141210] bg-transparent px-0 py-3 text-base leading-relaxed text-[#141210] placeholder:text-[#6B655C]/55 outline-none transition-colors focus:border-[#C81D25] disabled:opacity-50"
          />
        </div>

        <div>
          <label className="mb-3 block font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#6B655C]">
            Al·lèrgens i etiquetes dietètiques
          </label>
          <div className="flex flex-wrap gap-2">
            {ALLERGEN_OPTIONS.map((alg) => {
              const active = allergens.includes(alg.value);
              return (
                <button
                  key={alg.value}
                  type="button"
                  disabled={locked}
                  onClick={() => toggleAllergen(alg.value)}
                  className={`rounded-full border border-[#141210] px-4 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] transition-colors disabled:opacity-50 ${
                    active
                      ? "bg-[#F4B30C] text-[#141210]"
                      : "bg-transparent text-[#141210] hover:bg-[#EAE6DA]"
                  }`}
                >
                  {alg.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="tapa-notes"
            className="block font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#6B655C]"
          >
            Notes de servei (opcional)
          </label>
          <input
            id="tapa-notes"
            type="text"
            disabled={locked}
            maxLength={250}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ex: Es serveix tebi, cal donar un cop de forn 3 min abans..."
            className="mt-1 w-full rounded-none border-0 border-b border-[#141210] bg-transparent px-0 py-3 text-base text-[#141210] placeholder:text-[#6B655C]/55 outline-none transition-colors focus:border-[#C81D25] disabled:opacity-50"
          />
        </div>

        {message && (
          <div
            className={`border-l-2 py-2 pl-4 font-mono text-xs ${
              message.type === "success"
                ? "border-[#141210] text-[#141210]"
                : "border-[#C81D25] text-[#C81D25]"
            }`}
          >
            {message.text}
          </div>
        )}

        {!locked && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#141210]/15 pt-6">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-[#141210] px-7 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#F3F1E9] transition-colors hover:bg-[#F4B30C] hover:text-[#141210] disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Desant...</span>
                </>
              ) : (
                <>
                  <span>
                    {tapa ? "Actualitzar la meva tapa" : "Publicar tapa secreta"}
                  </span>
                  <span aria-hidden="true">→</span>
                </>
              )}
            </button>

            {tapa && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-full border border-[#C81D25] px-5 py-3 font-mono text-xs font-medium uppercase tracking-[0.12em] text-[#C81D25] transition-colors hover:bg-[#C81D25] hover:text-[#F3F1E9] disabled:opacity-60"
              >
                {deleting ? "Retirant..." : "Retirar tapa"}
              </button>
            )}
          </div>
        )}
      </form>
    </div>
  );
}

"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, X } from "lucide-react";
import {
  ALLERGEN_OPTIONS,
  CATEGORY_MAP,
  CATEGORY_OPTIONS,
  isSyntheticUserId,
  PHASE_INFO,
  SYNTHETIC_EVENT_NAME,
  type ContestPhase,
  type SyntheticDataStatus,
  type TapaCategory,
  type UserRole,
} from "@/lib/constants";

export interface AdminUserRow {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  isBlocked: boolean;
  createdAt: string;
  tapa: { id: string; name: string } | null;
  votesCast: number;
}

export interface AdminTapaRow {
  id: string;
  blindNumber: number;
  blindLabel: string;
  userId: string;
  chefName: string;
  chefEmail: string;
  name: string;
  description: string;
  category: TapaCategory;
  allergens: string[];
  notes: string;
  voteCount: number;
}

export interface AdminVoteRow {
  id: string;
  tasteScore: number;
  presentationScore: number;
  originalityScore: number;
  elaborationScore: number;
  difficultyScore: number;
  comment: string;
  updatedAt: string;
  voterId: string;
  voterName: string;
  tapaId: string;
  tapaName: string;
}

export interface AdminSettingsState {
  title: string;
  subtitle: string;
  eventDate: string;
  location: string;
  rules: string;
  phase: ContestPhase;
}

interface AdminDashboardClientProps {
  currentAdminId: string;
  initialSyntheticStatus: SyntheticDataStatus;
  initialSettings: AdminSettingsState;
  initialUsers: AdminUserRow[];
  initialTapas: AdminTapaRow[];
  initialVotes: AdminVoteRow[];
}

type AdminTab = "settings" | "users" | "tapas" | "votes";

export function AdminDashboardClient({
  currentAdminId,
  initialSyntheticStatus,
  initialSettings,
  initialUsers,
  initialTapas,
  initialVotes,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("settings");
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Synthetic data state
  const [syntheticStatus, setSyntheticStatus] = useState<SyntheticDataStatus>(
    initialSyntheticStatus
  );
  const [togglingSynthetic, setTogglingSynthetic] = useState(false);
  const selfSyntheticDispatchRef = useRef(false);

  // Settings state
  const [settings, setSettings] = useState<AdminSettingsState>(initialSettings);
  const [savingSettings, setSavingSettings] = useState(false);

  // Users state
  const [users, setUsers] = useState<AdminUserRow[]>(initialUsers);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editingUserName, setEditingUserName] = useState("");
  const [busyUserId, setBusyUserId] = useState<string | null>(null);

  // Tapas state
  const [tapas, setTapas] = useState<AdminTapaRow[]>(initialTapas);
  const [editingTapa, setEditingTapa] = useState<AdminTapaRow | null>(null);
  const [creatingTapa, setCreatingTapa] = useState(false);
  const [newTapaUserId, setNewTapaUserId] = useState("");
  const [tapaForm, setTapaForm] = useState<{
    name: string;
    description: string;
    category: TapaCategory;
    allergens: string[];
    notes: string;
  }>({
    name: "",
    description: "",
    category: "calenta",
    allergens: [],
    notes: "",
  });
  const [savingTapa, setSavingTapa] = useState(false);

  // Votes state
  const [votes, setVotes] = useState<AdminVoteRow[]>(initialVotes);
  const [busyVoteId, setBusyVoteId] = useState<string | null>(null);

  function notify(type: "success" | "error", text: string) {
    setToast({ type, text });
  }

  const refreshAll = useCallback(async () => {
    const [uRes, tRes, vRes, sRes] = await Promise.all([
      fetch("/api/admin/users"),
      fetch("/api/admin/tapas"),
      fetch("/api/admin/votes"),
      fetch("/api/admin/synthetic"),
    ]);
    if (uRes.ok) {
      const d = await uRes.json();
      setUsers(d.users);
    }
    if (tRes.ok) {
      const d = await tRes.json();
      setTapas(d.tapas);
    }
    if (vRes.ok) {
      const d = await vRes.json();
      setVotes(d.votes);
    }
    if (sRes.ok) {
      const d: SyntheticDataStatus = await sRes.json();
      setSyntheticStatus(d);
    }
    router.refresh();
  }, [router]);

  useEffect(() => {
    setSyntheticStatus(initialSyntheticStatus);
  }, [initialSyntheticStatus]);

  useEffect(() => {
    setSettings((prev) => ({ ...prev, phase: initialSettings.phase }));
  }, [initialSettings.phase]);

  useEffect(() => {
    const onSyntheticChanged = (event: Event) => {
      if (selfSyntheticDispatchRef.current) {
        selfSyntheticDispatchRef.current = false;
        return;
      }
      const custom = event as CustomEvent<SyntheticDataStatus>;
      if (custom.detail) {
        setSyntheticStatus(custom.detail);
      }
      void refreshAll();
    };
    window.addEventListener(SYNTHETIC_EVENT_NAME, onSyntheticChanged);
    return () => {
      window.removeEventListener(SYNTHETIC_EVENT_NAME, onSyntheticChanged);
    };
  }, [refreshAll]);

  async function handleToggleSynthetic(enabled: boolean) {
    if (togglingSynthetic) return;
    setTogglingSynthetic(true);
    setToast(null);
    try {
      const res = await fetch("/api/admin/synthetic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(
          "error",
          data.error || "No s'han pogut actualitzar les dades sintètiques."
        );
        return;
      }
      const nextStatus: SyntheticDataStatus = {
        enabled: data.enabled,
        syntheticUsers: data.syntheticUsers,
        syntheticTapas: data.syntheticTapas,
        syntheticVotes: data.syntheticVotes,
      };
      setSyntheticStatus(nextStatus);
      selfSyntheticDispatchRef.current = true;
      window.dispatchEvent(
        new CustomEvent<SyntheticDataStatus>(SYNTHETIC_EVENT_NAME, {
          detail: nextStatus,
        })
      );
      notify("success", data.message);
      await refreshAll();
    } catch {
      notify(
        "error",
        "Error de connexió en actualitzar les dades sintètiques."
      );
    } finally {
      setTogglingSynthetic(false);
    }
  }

  // --- Settings handlers ---
  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    setToast(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok) {
        notify("error", data.error || "No s'ha pogut desar la configuració.");
        return;
      }
      setSettings(data.settings);
      notify("success", "Configuració i fase del concurs actualitzades.");
      router.refresh();
    } catch {
      notify("error", "Error de connexió en desar la configuració.");
    } finally {
      setSavingSettings(false);
    }
  }

  async function quickSwitchPhase(phase: ContestPhase) {
    setSettings((prev) => ({ ...prev, phase }));
    setSavingSettings(true);
    setToast(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...settings, phase }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify("error", data.error || "Error en canviar la fase.");
        return;
      }
      setSettings(data.settings);
      notify("success", `Fase canviada a "${PHASE_INFO[phase].label}".`);
      router.refresh();
    } finally {
      setSavingSettings(false);
    }
  }

  // --- User handlers ---
  async function patchUser(
    id: string,
    payload: { name?: string; role?: UserRole; isBlocked?: boolean }
  ) {
    setBusyUserId(id);
    setToast(null);
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        notify("error", data.error || "No s'ha pogut actualitzar l'usuari.");
        return;
      }
      setEditingUserId(null);
      notify("success", "Participant actualitzat.");
      await refreshAll();
    } finally {
      setBusyUserId(null);
    }
  }

  async function deleteUser(user: AdminUserRow) {
    if (
      !window.confirm(
        `Vols eliminar ${user.name} (${user.email})? També s'eliminaran la seva tapa i els seus vots.`
      )
    ) {
      return;
    }
    setBusyUserId(user.id);
    setToast(null);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        notify("error", data.error || "No s'ha pogut eliminar l'usuari.");
        return;
      }
      notify("success", `S'ha eliminat ${user.name}.`);
      await refreshAll();
    } finally {
      setBusyUserId(null);
    }
  }

  // --- Tapa handlers ---
  function startEditTapa(tapa: AdminTapaRow) {
    setCreatingTapa(false);
    setEditingTapa(tapa);
    setTapaForm({
      name: tapa.name,
      description: tapa.description,
      category: tapa.category,
      allergens: tapa.allergens ?? [],
      notes: tapa.notes ?? "",
    });
  }

  function startCreateTapa() {
    const usersWithoutTapa = users.filter((u) => !u.tapa);
    setEditingTapa(null);
    setCreatingTapa(true);
    setNewTapaUserId(usersWithoutTapa[0]?.id ?? "");
    setTapaForm({
      name: "",
      description: "",
      category: "calenta",
      allergens: [],
      notes: "",
    });
  }

  function toggleFormAllergen(val: string) {
    setTapaForm((prev) => ({
      ...prev,
      allergens: prev.allergens.includes(val)
        ? prev.allergens.filter((a) => a !== val)
        : [...prev.allergens, val],
    }));
  }

  async function submitTapaModal(e: React.FormEvent) {
    e.preventDefault();
    setSavingTapa(true);
    setToast(null);
    try {
      const res = editingTapa
        ? await fetch(`/api/admin/tapas/${editingTapa.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(tapaForm),
          })
        : await fetch("/api/admin/tapas", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...tapaForm, userId: newTapaUserId }),
          });

      const data = await res.json();
      if (!res.ok) {
        notify("error", data.error || "Error en desar la tapa.");
        return;
      }

      setEditingTapa(null);
      setCreatingTapa(false);
      notify("success", editingTapa ? "Tapa actualitzada." : "Tapa creada.");
      await refreshAll();
    } finally {
      setSavingTapa(false);
    }
  }

  async function deleteTapa(tapa: AdminTapaRow) {
    if (
      !window.confirm(
        `Eliminar la tapa "${tapa.name}" de ${tapa.chefName}? També s'esborraran els seus vots.`
      )
    ) {
      return;
    }
    setToast(null);
    const res = await fetch(`/api/admin/tapas/${tapa.id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      notify("error", data.error || "Error en eliminar la tapa.");
      return;
    }
    notify("success", `Tapa "${tapa.name}" eliminada.`);
    await refreshAll();
  }

  // --- Vote handlers ---
  async function deleteVote(id: string) {
    setBusyVoteId(id);
    setToast(null);
    try {
      const res = await fetch(`/api/admin/votes?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const d = await res.json();
        notify("error", d.error || "No s'ha pogut eliminar el vot.");
        return;
      }
      notify("success", "Vot eliminat.");
      await refreshAll();
    } finally {
      setBusyVoteId(null);
    }
  }

  async function resetAllVotes() {
    if (
      !window.confirm(
        "ATENCIÓ: Això esborrarà TOTS els vots del concurs de manera irreversible. Vols continuar?"
      )
    ) {
      return;
    }
    setBusyVoteId("ALL");
    setToast(null);
    try {
      const res = await fetch("/api/admin/votes?all=true", {
        method: "DELETE",
      });
      if (!res.ok) {
        notify("error", "No s'han pogut reiniciar els vots.");
        return;
      }
      notify("success", "Tots els vots han estat reiniciats.");
      await refreshAll();
    } finally {
      setBusyVoteId(null);
    }
  }

  const usersWithoutTapa = users.filter((u) => !u.tapa);

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="space-y-6 border-b border-[#141210] pb-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
              // PANELL D&apos;ADMINISTRACIÓ
            </p>
            <h1 className="mt-2 font-display text-5xl font-bold uppercase leading-[0.9] tracking-tight text-[#141210] sm:text-6xl">
              Control del Sopar
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#6B655C]">
              Gestiona les fases del concurs, edita les dades de
              l&apos;esdeveniment, administra els comptes i modera tapes o vots.
            </p>
          </div>

          <Link
            href="/projectar"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#141210] px-6 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#F4B30C] transition-colors hover:bg-[#F4B30C] hover:text-[#141210]"
          >
            <span>Obrir Mode Projector</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        {/* Hairline-underlined Tabs */}
        <div className="-mb-6 flex flex-wrap gap-6 pt-2">
          {(
            [
              { id: "settings", label: "Concurs i Fases" },
              { id: "users", label: `Usuaris (${users.length})` },
              { id: "tapas", label: `Tapes (${tapas.length})` },
              { id: "votes", label: `Vots (${votes.length})` },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`border-b-2 pb-4 font-mono text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
                  active
                    ? "border-[#141210] text-[#141210]"
                    : "border-transparent text-[#6B655C] hover:text-[#141210]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {toast && (
        <div
          className={`flex items-center justify-between gap-4 border px-4 py-3 font-mono text-xs ${
            toast.type === "success"
              ? "border-[#141210] bg-[#EAE6DA] text-[#141210]"
              : "border-[#C81D25] bg-[#EAE6DA] text-[#C81D25]"
          }`}
        >
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Tancar notificació"
            className="text-current hover:opacity-60"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* TAB 1: SETTINGS */}
      {tab === "settings" && (
        <div className="space-y-12">
          <div className="space-y-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
                // FASE ACTIVA DEL CONCURS
              </p>
              <p className="mt-1 text-sm text-[#6B655C]">
                Canvia de fase en temps real durant el sopar de Nadal.
              </p>
            </div>

            <div className="grid divide-y divide-[#141210] border border-[#141210] md:grid-cols-3 md:divide-x md:divide-y-0">
              {(["registration", "voting", "results"] as ContestPhase[]).map(
                (p) => {
                  const active = settings.phase === p;
                  const info = PHASE_INFO[p];
                  return (
                    <button
                      key={p}
                      type="button"
                      disabled={savingSettings}
                      onClick={() => quickSwitchPhase(p)}
                      className={`p-6 text-left transition-colors disabled:opacity-60 ${
                        active
                          ? "bg-[#F4B30C] text-[#141210]"
                          : "bg-transparent text-[#141210] hover:bg-[#EAE6DA]/60"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-medium uppercase tracking-[0.14em]">
                          {info.shortLabel}
                        </span>
                        {active && (
                          <span className="bg-[#141210] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#F3F1E9]">
                            Activa
                          </span>
                        )}
                      </div>
                      <p
                        className={`mt-3 text-xs leading-relaxed ${
                          active ? "text-[#141210]/85" : "text-[#6B655C]"
                        }`}
                      >
                        {info.description}
                      </p>
                    </button>
                  );
                }
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-l-2 border-[#141210] bg-[#EAE6DA]/55 py-3 pl-4 pr-4">
              <p className="text-xs leading-relaxed text-[#6B655C]">
                <strong className="font-medium text-[#141210]">
                  Projector en directe:
                </strong>{" "}
                obre la pantalla completa per anar mostrant cada tapa amb les 5
                barres animades i la mitjana global a dalt (xef ocult).
              </p>
              <Link
                href="/projectar"
                className="rounded-full border border-[#141210] px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#141210] transition-colors hover:bg-[#141210] hover:text-[#F3F1E9]"
              >
                Obrir Projector →
              </Link>
            </div>

            {/* Synthetic Demo Data Toggle Block */}
            <div className="space-y-4 border border-[#141210] bg-[#EAE6DA]/45 p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
                      // DADES SINTÈTIQUES · PROVES END-TO-END
                    </p>
                    <span
                      className={`border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] ${
                        syntheticStatus.enabled
                          ? "border-[#141210] bg-[#F4B30C] text-[#141210]"
                          : "border-[#141210]/40 text-[#6B655C]"
                      }`}
                    >
                      {syntheticStatus.enabled ? "ACTIVES" : "INACTIVES"}
                    </span>
                  </div>
                  <p className="font-mono text-xs text-[#141210]">
                    {syntheticStatus.syntheticUsers} usuaris ·{" "}
                    {syntheticStatus.syntheticTapas} tapes ·{" "}
                    {syntheticStatus.syntheticVotes} vots ficticis
                  </p>
                  <p className="max-w-2xl text-xs leading-relaxed text-[#6B655C]">
                    Carrega 8 Mangos ficticis amb 8 tapes nadalenques i vots amb
                    comentaris per provar tot el flux end-to-end (carta,
                    votacions, projector i resultats). En desactivar-les, només
                    s&apos;eliminen les dades sintètiques i es conserven tots els
                    comptes i tapes reals.
                  </p>
                </div>

                {syntheticStatus.enabled ? (
                  <button
                    type="button"
                    disabled={togglingSynthetic}
                    onClick={() => handleToggleSynthetic(false)}
                    className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#C81D25] px-5 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#C81D25] transition-colors hover:bg-[#C81D25] hover:text-[#F3F1E9] disabled:opacity-60"
                  >
                    {togglingSynthetic && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    <span>Desactivar dades sintètiques</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={togglingSynthetic}
                    onClick={() => handleToggleSynthetic(true)}
                    className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#141210] px-5 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#F3F1E9] transition-colors hover:bg-[#F4B30C] hover:text-[#141210] disabled:opacity-60"
                  >
                    {togglingSynthetic && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    <span>Activar dades sintètiques →</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSaveSettings}
            className="space-y-6 border-t border-[#141210] pt-8"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
              // INFORMACIÓ DEL SOPAR I NORMES
            </p>

            <div className="grid gap-7 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
                  Títol principal
                </label>
                <input
                  type="text"
                  required
                  value={settings.title}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, title: e.target.value }))
                  }
                  className="mt-1 w-full rounded-none border-0 border-b border-[#141210] bg-transparent px-0 py-2.5 text-base text-[#141210] outline-none focus:border-[#C81D25]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
                  Subtítol
                </label>
                <textarea
                  rows={2}
                  required
                  value={settings.subtitle}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, subtitle: e.target.value }))
                  }
                  className="mt-1 w-full rounded-none border-0 border-b border-[#141210] bg-transparent px-0 py-2.5 text-base text-[#141210] outline-none focus:border-[#C81D25]"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
                  Data del sopar
                </label>
                <input
                  type="text"
                  required
                  value={settings.eventDate}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, eventDate: e.target.value }))
                  }
                  className="mt-1 w-full rounded-none border-0 border-b border-[#141210] bg-transparent px-0 py-2.5 text-base text-[#141210] outline-none focus:border-[#C81D25]"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
                  Lloc
                </label>
                <input
                  type="text"
                  required
                  value={settings.location}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, location: e.target.value }))
                  }
                  className="mt-1 w-full rounded-none border-0 border-b border-[#141210] bg-transparent px-0 py-2.5 text-base text-[#141210] outline-none focus:border-[#C81D25]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
                  Normes (una norma per línia)
                </label>
                <textarea
                  rows={5}
                  required
                  value={settings.rules}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, rules: e.target.value }))
                  }
                  className="mt-1 w-full rounded-none border-0 border-b border-[#141210] bg-transparent px-0 py-2.5 text-sm leading-relaxed text-[#141210] outline-none focus:border-[#C81D25]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center gap-2 rounded-full bg-[#141210] px-7 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#F3F1E9] transition-colors hover:bg-[#F4B30C] hover:text-[#141210] disabled:opacity-60"
            >
              {savingSettings && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Desar canvis →</span>
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: USERS */}
      {tab === "users" && (
        <div className="space-y-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
            // PARTICIPANTS REGISTRATS ({users.length})
          </p>
          <div className="divide-y divide-[#141210]/15 border-y border-[#141210]">
            {users.map((u) => {
              const isSelf = u.id === currentAdminId;
              const isBusy = busyUserId === u.id;
              return (
                <div
                  key={u.id}
                  className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {editingUserId === u.id ? (
                        <div className="flex items-center gap-3">
                          <input
                            type="text"
                            value={editingUserName}
                            onChange={(e) => setEditingUserName(e.target.value)}
                            className="border-0 border-b border-[#141210] bg-transparent px-0 py-1 text-sm font-medium text-[#141210] outline-none focus:border-[#C81D25]"
                          />
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              patchUser(u.id, { name: editingUserName })
                            }
                            className="rounded-full bg-[#141210] px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#F3F1E9]"
                          >
                            Desar
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingUserId(null)}
                            className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#6B655C] hover:text-[#141210]"
                          >
                            Cancel·lar
                          </button>
                        </div>
                      ) : (
                        <>
                          <span className="text-base font-medium text-[#141210]">
                            {u.name}
                          </span>
                          {isSyntheticUserId(u.id) && (
                            <span className="border border-[#141210]/40 bg-[#EAE6DA] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#6B655C]">
                              [DEMO]
                            </span>
                          )}
                          {u.role === "admin" && (
                            <span className="border border-[#141210] bg-[#F4B30C] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#141210]">
                              Admin
                            </span>
                          )}
                          {u.isBlocked && (
                            <span className="border border-[#C81D25] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#C81D25]">
                              Bloquejat
                            </span>
                          )}
                          {isSelf && (
                            <span className="font-mono text-[11px] uppercase text-[#6B655C]">
                              (Tu)
                            </span>
                          )}
                        </>
                      )}
                    </div>
                    <p className="font-mono text-[11px] text-[#6B655C]">
                      {u.email} · Tapa:{" "}
                      <span className="text-[#141210]">
                        {u.tapa ? u.tapa.name : "Cap"}
                      </span>{" "}
                      · Vots emesos:{" "}
                      <span className="text-[#141210]">{u.votesCast}</span>
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => {
                        setEditingUserId(u.id);
                        setEditingUserName(u.name);
                      }}
                      className="rounded-full border border-[#141210]/30 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#141210] transition-colors hover:border-[#141210] hover:bg-[#EAE6DA]"
                    >
                      Nom
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        patchUser(u.id, {
                          role: u.role === "admin" ? "member" : "admin",
                        })
                      }
                      className="rounded-full border border-[#141210]/30 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#141210] transition-colors hover:border-[#141210] hover:bg-[#EAE6DA]"
                    >
                      {u.role === "admin" ? "Treure admin" : "Fer admin"}
                    </button>

                    {!isSelf && (
                      <>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            patchUser(u.id, { isBlocked: !u.isBlocked })
                          }
                          className="rounded-full border border-[#141210]/30 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#141210] transition-colors hover:border-[#141210] hover:bg-[#EAE6DA]"
                        >
                          {u.isBlocked ? "Desbloquejar" : "Bloquejar"}
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => deleteUser(u)}
                          className="rounded-full border border-[#C81D25] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#C81D25] transition-colors hover:bg-[#C81D25] hover:text-[#F3F1E9]"
                        >
                          Eliminar
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: TAPAS */}
      {tab === "tapas" && (
        <div className="space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
                // TAPES REGISTRADES (XEFS VISIBLES PER L&apos;ADMIN)
              </p>
              <p className="mt-1 text-sm text-[#6B655C]">
                Pots editar qualsevol tapa, eliminar-la o afegir-ne una en nom
                d&apos;un participant.
              </p>
            </div>
            {usersWithoutTapa.length > 0 && (
              <button
                type="button"
                onClick={startCreateTapa}
                className="rounded-full bg-[#141210] px-5 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#F3F1E9] transition-colors hover:bg-[#F4B30C] hover:text-[#141210]"
              >
                + Afegir tapa per a un Mango
              </button>
            )}
          </div>

          {(editingTapa || creatingTapa) && (
            <form
              onSubmit={submitTapaModal}
              className="space-y-6 border border-[#141210] bg-[#EAE6DA]/50 p-6 sm:p-8"
            >
              <div className="flex items-center justify-between border-b border-[#141210]/20 pb-4">
                <h3 className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#141210]">
                  {editingTapa
                    ? `Editant: ${editingTapa.name} (${editingTapa.chefName})`
                    : "Nova tapa per a participant"}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setEditingTapa(null);
                    setCreatingTapa(false);
                  }}
                  aria-label="Tancar formulari"
                  className="text-[#6B655C] hover:text-[#141210]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {creatingTapa && (
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
                    Participant
                  </label>
                  <select
                    value={newTapaUserId}
                    onChange={(e) => setNewTapaUserId(e.target.value)}
                    className="mt-1 w-full rounded-none border-0 border-b border-[#141210] bg-transparent px-0 py-2.5 text-sm text-[#141210] outline-none"
                  >
                    {usersWithoutTapa.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.email})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
                    Nom de la tapa
                  </label>
                  <input
                    type="text"
                    required
                    value={tapaForm.name}
                    onChange={(e) =>
                      setTapaForm((f) => ({ ...f, name: e.target.value }))
                    }
                    className="mt-1 w-full rounded-none border-0 border-b border-[#141210] bg-transparent px-0 py-2 text-sm text-[#141210] outline-none focus:border-[#C81D25]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
                    Categoria
                  </label>
                  <select
                    value={tapaForm.category}
                    onChange={(e) =>
                      setTapaForm((f) => ({
                        ...f,
                        category: e.target.value as TapaCategory,
                      }))
                    }
                    className="mt-1 w-full rounded-none border-0 border-b border-[#141210] bg-transparent px-0 py-2 text-sm text-[#141210] outline-none focus:border-[#C81D25]"
                  >
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
                    Descripció
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={tapaForm.description}
                    onChange={(e) =>
                      setTapaForm((f) => ({
                        ...f,
                        description: e.target.value,
                      }))
                    }
                    className="mt-1 w-full rounded-none border-0 border-b border-[#141210] bg-transparent px-0 py-2 text-sm text-[#141210] outline-none focus:border-[#C81D25]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-2 block font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
                    Al·lèrgens
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {ALLERGEN_OPTIONS.map((alg) => {
                      const active = tapaForm.allergens.includes(alg.value);
                      return (
                        <button
                          key={alg.value}
                          type="button"
                          onClick={() => toggleFormAllergen(alg.value)}
                          className={`rounded-full border border-[#141210] px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.12em] ${
                            active
                              ? "bg-[#F4B30C] text-[#141210]"
                              : "bg-transparent text-[#141210]"
                          }`}
                        >
                          {alg.short}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
                    Notes de servei
                  </label>
                  <input
                    type="text"
                    value={tapaForm.notes}
                    onChange={(e) =>
                      setTapaForm((f) => ({ ...f, notes: e.target.value }))
                    }
                    className="mt-1 w-full rounded-none border-0 border-b border-[#141210] bg-transparent px-0 py-2 text-sm text-[#141210] outline-none focus:border-[#C81D25]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingTapa}
                className="inline-flex items-center gap-2 rounded-full bg-[#141210] px-6 py-3 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#F3F1E9] hover:bg-[#F4B30C] hover:text-[#141210]"
              >
                {savingTapa && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Desar tapa →</span>
              </button>
            </form>
          )}

          {tapas.length === 0 ? (
            <p className="border-y border-[#141210] py-10 text-center text-sm text-[#6B655C]">
              Encara no hi ha cap tapa registrada.
            </p>
          ) : (
            <div className="divide-y divide-[#141210]/15 border-y border-[#141210]">
              {tapas.map((t) => {
                const cat = CATEGORY_MAP[t.category];
                return (
                  <div
                    key={t.id}
                    className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.12em]">
                        <span className="font-medium text-[#141210]">
                          {t.blindLabel}
                        </span>
                        <span className="text-[#6B655C]">· {cat.label}</span>
                        <span className="font-medium text-[#C81D25]">
                          · Xef: {t.chefName}
                        </span>
                        {isSyntheticUserId(t.userId) && (
                          <span className="border border-[#141210]/40 bg-[#EAE6DA] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#6B655C]">
                            [DEMO]
                          </span>
                        )}
                      </div>
                      <p className="text-base font-medium text-[#141210]">
                        {t.name}
                      </p>
                      <p className="text-xs leading-relaxed text-[#6B655C]">
                        {t.description}
                      </p>
                      <p className="font-mono text-[11px] text-[#6B655C]">
                        {t.voteCount} vots rebuts
                      </p>
                    </div>

                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => startEditTapa(t)}
                        className="rounded-full border border-[#141210]/30 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#141210] hover:border-[#141210] hover:bg-[#EAE6DA]"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTapa(t)}
                        className="rounded-full border border-[#C81D25] px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#C81D25] hover:bg-[#C81D25] hover:text-[#F3F1E9]"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: VOTES */}
      {tab === "votes" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
                // REGISTRE DE VOTS ({votes.length})
              </p>
              <p className="mt-1 text-sm text-[#6B655C]">
                Revisa o elimina vots individuals, o reinicia tota la votació.
              </p>
            </div>
            {votes.length > 0 && (
              <button
                type="button"
                disabled={busyVoteId === "ALL"}
                onClick={resetAllVotes}
                className="rounded-full border border-[#C81D25] px-5 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#C81D25] transition-colors hover:bg-[#C81D25] hover:text-[#F3F1E9]"
              >
                Reiniciar tots els vots
              </button>
            )}
          </div>

          {votes.length === 0 ? (
            <p className="border-y border-[#141210] py-10 text-center text-sm text-[#6B655C]">
              Encara no s&apos;ha registrat cap vot.
            </p>
          ) : (
            <div className="divide-y divide-[#141210]/15 border-y border-[#141210]">
              {votes.map((v) => (
                <div
                  key={v.id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-[#141210]">
                      {v.voterName}{" "}
                      <span className="text-[#6B655C]">→</span>{" "}
                      <span className="text-[#C81D25]">{v.tapaName}</span>
                    </p>
                    <p className="font-mono text-[11px] text-[#6B655C]">
                      Sabor:{" "}
                      <span className="text-[#141210]">{v.tasteScore}</span> ·
                      Presentació:{" "}
                      <span className="text-[#141210]">
                        {v.presentationScore}
                      </span>{" "}
                      · Originalitat:{" "}
                      <span className="text-[#141210]">
                        {v.originalityScore}
                      </span>{" "}
                      · Elaboració:{" "}
                      <span className="text-[#141210]">
                        {v.elaborationScore}
                      </span>{" "}
                      · Dificultat:{" "}
                      <span className="text-[#141210]">
                        {v.difficultyScore}
                      </span>
                      {v.comment ? ` · "${v.comment}"` : ""}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={busyVoteId === v.id}
                    onClick={() => deleteVote(v.id)}
                    className="self-start rounded-full border border-[#C81D25] px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#C81D25] hover:bg-[#C81D25] hover:text-[#F3F1E9] sm:self-auto"
                  >
                    Eliminar
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

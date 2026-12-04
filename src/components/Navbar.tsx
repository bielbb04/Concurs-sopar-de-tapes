"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { MangoLogo } from "@/components/MangoLogo";
import { authClient } from "@/lib/auth/client";
import {
  PHASE_INFO,
  SYNTHETIC_EVENT_NAME,
  type ContestPhase,
  type SyntheticDataStatus,
  type UserRole,
} from "@/lib/constants";

interface NavbarProps {
  user: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
  } | null;
  phase: ContestPhase;
  initialSyntheticEnabled?: boolean;
}

export function Navbar({
  user,
  phase,
  initialSyntheticEnabled = false,
}: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [syntheticEnabled, setSyntheticEnabled] = useState(
    initialSyntheticEnabled
  );
  const [togglingSynthetic, setTogglingSynthetic] = useState(false);
  const [currentPhase, setCurrentPhase] = useState<ContestPhase>(phase);
  const [switchingPhase, setSwitchingPhase] = useState<ContestPhase | null>(
    null
  );

  useEffect(() => {
    setSyntheticEnabled(initialSyntheticEnabled);
  }, [initialSyntheticEnabled]);

  useEffect(() => {
    setCurrentPhase(phase);
  }, [phase]);

  useEffect(() => {
    const onSyntheticChanged = (event: Event) => {
      const custom = event as CustomEvent<SyntheticDataStatus>;
      if (typeof custom.detail?.enabled === "boolean") {
        setSyntheticEnabled(custom.detail.enabled);
      }
    };
    window.addEventListener(SYNTHETIC_EVENT_NAME, onSyntheticChanged);
    return () => {
      window.removeEventListener(SYNTHETIC_EVENT_NAME, onSyntheticChanged);
    };
  }, []);

  if (pathname.startsWith("/projectar")) {
    return null;
  }

  async function handleToggleSynthetic(target?: boolean) {
    if (togglingSynthetic) return;
    setTogglingSynthetic(true);
    try {
      const res = await fetch("/api/admin/synthetic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled: target ?? !syntheticEnabled,
        }),
      });
      if (!res.ok) return;
      const data: SyntheticDataStatus = await res.json();
      setSyntheticEnabled(data.enabled);
      window.dispatchEvent(
        new CustomEvent<SyntheticDataStatus>(SYNTHETIC_EVENT_NAME, {
          detail: data,
        })
      );
      router.refresh();
    } finally {
      setTogglingSynthetic(false);
    }
  }

  async function handleSwitchPhase(nextPhase: ContestPhase) {
    if (switchingPhase || nextPhase === currentPhase) return;
    setSwitchingPhase(nextPhase);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phase: nextPhase }),
      });
      if (!res.ok) return;
      setCurrentPhase(nextPhase);
      router.refresh();
    } finally {
      setSwitchingPhase(null);
    }
  }

  const navItems = [
    { href: "/", label: "Inici", show: true, highlight: false },
    {
      href: "/tapes",
      label: "Carta",
      show: true,
      highlight: false,
    },
    {
      href: "/la-meva-tapa",
      label: "La meva tapa",
      show: Boolean(user),
      highlight: false,
    },
    {
      href: "/votar",
      label: "Votar",
      show: Boolean(user),
      highlight: currentPhase === "voting",
    },
    {
      href: "/resultats",
      label: "Resultats",
      show: true,
      highlight: currentPhase === "results",
    },
    {
      href: "/admin",
      label: "Admin",
      show: user?.role === "admin",
      highlight: false,
    },
    {
      href: "/projectar",
      label: "Projector",
      show: user?.role === "admin",
      highlight: currentPhase === "voting",
    },
  ].filter((item) => item.show);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await authClient.signOut();
    } finally {
      setSigningOut(false);
      setMobileOpen(false);
      router.push("/");
      router.refresh();
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#141210]/15 bg-[#F3F1E9]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-6 px-5 sm:px-10 lg:px-14">
        <Link
          href="/"
          className="transition-opacity hover:opacity-75"
          onClick={() => setMobileOpen(false)}
        >
          <MangoLogo size={24} subtitle="" />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 md:flex">
          {navItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] transition-colors ${
                  active
                    ? "text-[#141210] underline decoration-[1.5px] underline-offset-8"
                    : "text-[#6B655C] hover:text-[#141210]"
                }`}
              >
                <span>{item.label}</span>
                {item.highlight && (
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[#C81D25]"
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Auth */}
        <div className="hidden items-center gap-5 md:flex">
          {user?.role === "admin" && (
            <button
              type="button"
              onClick={() => handleToggleSynthetic()}
              disabled={togglingSynthetic}
              title={
                syntheticEnabled
                  ? "Desactivar dades sintètiques de prova"
                  : "Activar dades sintètiques de prova end-to-end"
              }
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em] transition-colors disabled:opacity-60 ${
                syntheticEnabled
                  ? "border-[#141210] bg-[#F4B30C] text-[#141210] hover:bg-[#141210] hover:text-[#F4B30C]"
                  : "border-[#141210]/35 bg-transparent text-[#6B655C] hover:border-[#141210] hover:text-[#141210]"
              }`}
            >
              {togglingSynthetic && (
                <Loader2 className="h-3 w-3 animate-spin" />
              )}
              <span>
                Dades demo: {syntheticEnabled ? "ON" : "OFF"}
              </span>
            </button>
          )}
          {user ? (
            <div className="flex items-center gap-4">
              <span className="max-w-[160px] truncate font-mono text-[11px] uppercase tracking-[0.12em] text-[#141210]">
                {user.name}
                {user.role === "admin" && (
                  <span className="ml-1.5 text-[#C81D25]">[ADMIN]</span>
                )}
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                title="Tancar sessió"
                className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#6B655C] transition-colors hover:text-[#C81D25] disabled:opacity-50"
              >
                {signingOut ? "..." : "Sortir"}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link
                href="/auth/sign-in"
                className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#6B655C] transition-colors hover:text-[#141210]"
              >
                Entra
              </Link>
              <Link
                href="/auth/sign-up"
                className="rounded-full bg-[#141210] px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#F3F1E9] transition-colors hover:bg-[#F4B30C] hover:text-[#141210]"
              >
                Registra&apos;t
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Tancar menú" : "Obrir menú"}
          aria-expanded={mobileOpen}
          className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#141210] transition-colors hover:text-[#C81D25] md:hidden"
        >
          {mobileOpen ? "TANCAR" : "MENU"}
        </button>
      </div>

      {/* Mobile Full-Width Editorial Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#141210] bg-[#141210] px-5 py-8 text-[#F3F1E9] md:hidden">
          <nav className="flex flex-col divide-y divide-[#F3F1E9]/15 border-b border-[#F3F1E9]/15">
            {navItems.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between py-3.5 font-display text-4xl font-bold uppercase tracking-tight transition-colors ${
                    active ? "text-[#F4B30C]" : "text-[#F3F1E9] hover:text-[#F4B30C]"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.highlight && (
                    <span className="h-2 w-2 rounded-full bg-[#C81D25]" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="mt-6 space-y-4">
            {user?.role === "admin" && (
              <button
                type="button"
                onClick={() => handleToggleSynthetic()}
                disabled={togglingSynthetic}
                className={`flex w-full items-center justify-between rounded-full border px-4 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] transition-colors disabled:opacity-60 ${
                  syntheticEnabled
                    ? "border-[#F4B30C] bg-[#F4B30C] text-[#141210]"
                    : "border-[#F3F1E9]/40 text-[#F3F1E9] hover:border-[#F4B30C]"
                }`}
              >
                <span>Dades sintètiques</span>
                <span className="inline-flex items-center gap-1.5">
                  {togglingSynthetic && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  {syntheticEnabled ? "ACTIVES · DESACTIVAR" : "INACTIVES · ACTIVAR"}
                </span>
              </button>
            )}
            {user ? (
              <div className="flex items-center justify-between gap-4">
                <div className="font-mono text-xs uppercase tracking-[0.12em] text-[#F3F1E9]/80">
                  <span>{user.name}</span>
                  {user.role === "admin" && (
                    <span className="ml-2 text-[#F4B30C]">[ADMIN]</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="rounded-full border border-[#F3F1E9]/40 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F3F1E9] hover:border-[#C81D25] hover:text-[#C81D25]"
                >
                  {signingOut ? "..." : "Sortir"}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/auth/sign-in"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full border border-[#F3F1E9]/40 px-4 py-3 text-center font-mono text-xs uppercase tracking-[0.14em] text-[#F3F1E9]"
                >
                  Entra
                </Link>
                <Link
                  href="/auth/sign-up"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full bg-[#F4B30C] px-4 py-3 text-center font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#141210]"
                >
                  Registra&apos;t
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {user?.role === "admin" && syntheticEnabled && (
        <div className="border-t border-[#141210] bg-[#F4B30C] text-[#141210]">
          <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-2 px-5 py-2 sm:px-10 lg:px-14">
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] sm:text-[11px]">
              // DADES SINTÈTIQUES ACTIVES · Mode proves end-to-end
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {(["registration", "voting", "results"] as ContestPhase[]).map(
                (p) => {
                  const isActive = currentPhase === p;
                  const isSwitching = switchingPhase === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handleSwitchPhase(p)}
                      disabled={Boolean(switchingPhase)}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.1em] transition-colors disabled:opacity-60 ${
                        isActive
                          ? "border-[#141210] bg-[#141210] text-[#F4B30C]"
                          : "border-[#141210]/40 bg-transparent text-[#141210] hover:border-[#141210]"
                      }`}
                    >
                      {isSwitching && (
                        <Loader2 className="h-2.5 w-2.5 animate-spin" />
                      )}
                      <span>{PHASE_INFO[p].shortLabel}</span>
                    </button>
                  );
                }
              )}
              <button
                type="button"
                onClick={() => handleToggleSynthetic(false)}
                disabled={togglingSynthetic}
                className="ml-1 inline-flex items-center gap-1.5 rounded-full border border-[#141210] bg-[#141210] px-3 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#F3F1E9] transition-colors hover:bg-transparent hover:text-[#141210] disabled:opacity-60"
              >
                {togglingSynthetic && (
                  <Loader2 className="h-3 w-3 animate-spin" />
                )}
                <span>Desactivar</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth/client";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const { error: authError } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError(
          authError.message || "Correu o contrasenya incorrectes. Torna-ho a provar."
        );
        setLoading(false);
        return;
      }

      // Sync app_users row right away
      await fetch("/api/me").catch(() => null);
      router.push("/");
      router.refresh();
    } catch {
      setError("S'ha produït un error de connexió en iniciar sessió.");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg py-6 sm:py-12">
      <div className="border-b border-[#141210] pb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B655C]">
          // ACCÉS PARTICIPANTS
        </p>
        <h1 className="mt-2 font-display text-5xl font-bold uppercase leading-[0.92] tracking-tight text-[#141210] sm:text-6xl">
          Iniciar sessió
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#6B655C]">
          Benvingut de nou, Mango. Entra per gestionar la teva tapa o votar al
          concurs.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-7">
        <div>
          <label
            htmlFor="email"
            className="block font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#6B655C]"
          >
            Correu electrònic
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="mango@exemple.com"
            className="mt-1 w-full rounded-none border-0 border-b border-[#141210] bg-transparent px-0 py-3 text-base text-[#141210] placeholder:text-[#6B655C]/50 outline-none transition-colors focus:border-[#C81D25]"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="block font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#6B655C]"
          >
            Contrasenya
          </label>
          <input
            id="password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-1 w-full rounded-none border-0 border-b border-[#141210] bg-transparent px-0 py-3 text-base text-[#141210] placeholder:text-[#6B655C]/50 outline-none transition-colors focus:border-[#C81D25]"
          />
        </div>

        {error && (
          <div className="border-l-2 border-[#C81D25] pl-3.5 py-1 font-mono text-xs text-[#C81D25]">
            {error}
          </div>
        )}

        <div className="pt-2">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#141210] px-7 py-4 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#F3F1E9] transition-colors hover:bg-[#F4B30C] hover:text-[#141210] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Entrant...</span>
              </>
            ) : (
              <>
                <span>Entra al concurs</span>
                <span aria-hidden="true">→</span>
              </>
            )}
          </button>
        </div>
      </form>

      <p className="mt-8 border-t border-[#141210]/15 pt-6 font-mono text-xs uppercase tracking-[0.12em] text-[#6B655C]">
        Encara no tens compte?{" "}
        <Link
          href="/auth/sign-up"
          className="text-[#141210] underline underline-offset-4 hover:text-[#C81D25]"
        >
          Registra&apos;t aquí
        </Link>
      </p>
    </div>
  );
}

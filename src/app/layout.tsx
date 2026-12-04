import type { Metadata } from "next";
import Link from "next/link";
import {
  Barlow_Condensed,
  IBM_Plex_Mono,
  Space_Grotesk,
} from "next/font/google";
import { Navbar } from "@/components/Navbar";
import { getContestSettings } from "@/lib/contest";
import type { ContestPhase, UserRole } from "@/lib/constants";
import { getCurrentAppUser } from "@/lib/session";
import { getSyntheticDataStatus } from "@/lib/synthetic";
import "./globals.css";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin", "latin-ext"],
  weight: ["600", "700"],
  variable: "--font-display-family",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  variable: "--font-sans-family",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  variable: "--font-mono-family",
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mangos — Sopar de Tapes de Nadal",
  description:
    "Concurs nadalenc de tapes secretes del grup Mangos. Inscriu la teva tapa de forma anònima i vota al final del sopar!",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [user, settings] = await Promise.all([
    getCurrentAppUser(),
    getContestSettings(),
  ]);

  const syntheticStatus =
    user?.role === "admin" ? await getSyntheticDataStatus() : null;

  return (
    <html
      lang="ca"
      className={`${barlowCondensed.variable} ${spaceGrotesk.variable} ${ibmPlexMono.variable}`}
    >
      <body className="flex min-h-screen flex-col antialiased selection:bg-[#F4B30C] selection:text-[#141210]">
        <Navbar
          user={
            user
              ? {
                  id: user.id,
                  name: user.name,
                  email: user.email,
                  role: user.role as UserRole,
                }
              : null
          }
          phase={settings.phase as ContestPhase}
          initialSyntheticEnabled={syntheticStatus?.enabled ?? false}
        />
        <main className="mx-auto w-full max-w-[1360px] flex-1 px-5 py-10 sm:px-10 sm:py-14 lg:px-14">
          {children}
        </main>
        <footer className="bg-[#141210] text-[#F3F1E9]">
          <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-10 lg:px-14">
            <div className="grid gap-10 md:grid-cols-12 md:items-end">
              <div className="space-y-2 md:col-span-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#F4B30C]">
                  // EDICIÓ NADAL
                </p>
                <p className="font-display text-5xl font-bold uppercase leading-[0.88] tracking-tight sm:text-6xl">
                  MANGOS
                </p>
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#F3F1E9]/65">
                  SOPAR DE TAPES DE NADAL · CONCURS ANÒNIM
                </p>
              </div>

              <div className="grid grid-cols-2 gap-8 md:col-span-6">
                <div className="space-y-3">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#F3F1E9]/55">
                    ESDEVENIMENT
                  </p>
                  <div className="space-y-1.5 font-mono text-xs uppercase tracking-[0.1em] text-[#F4B30C]">
                    <p>{settings.eventDate}</p>
                    <p>{settings.location}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#F3F1E9]/55">
                    NAVEGACIÓ
                  </p>
                  <nav className="flex flex-col gap-1.5 font-mono text-xs uppercase tracking-[0.12em]">
                    <Link
                      href="/tapes"
                      className="text-[#F3F1E9] transition-colors hover:text-[#F4B30C]"
                    >
                      Carta de tapes
                    </Link>
                    <Link
                      href="/votar"
                      className="text-[#F3F1E9] transition-colors hover:text-[#F4B30C]"
                    >
                      Votar
                    </Link>
                    <Link
                      href="/resultats"
                      className="text-[#F3F1E9] transition-colors hover:text-[#F4B30C]"
                    >
                      Resultats
                    </Link>
                  </nav>
                </div>
              </div>
            </div>

            <div className="mt-12 flex flex-col gap-2 border-t border-[#F3F1E9]/15 pt-6 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F3F1E9]/55 sm:flex-row sm:items-center sm:justify-between">
              <span>MANGOS · SOPAR DE TAPES DE NADAL</span>
              <span>BON PROFIT I BONES FESTES</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}

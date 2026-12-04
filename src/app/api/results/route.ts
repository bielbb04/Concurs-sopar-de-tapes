import { NextResponse } from "next/server";
import { getContestResults, getContestSettings } from "@/lib/contest";
import { getCurrentAppUser } from "@/lib/session";

export async function GET() {
  const [settings, user] = await Promise.all([
    getContestSettings(),
    getCurrentAppUser(),
  ]);

  if (settings.phase !== "results" && user?.role !== "admin") {
    return NextResponse.json(
      {
        error:
          "Els resultats encara són secrets! Es mostraran quan l'administrador obri la fase final.",
      },
      { status: 403 }
    );
  }

  const results = await getContestResults(user?.id ?? null);
  return NextResponse.json({
    phase: settings.phase,
    ...results,
  });
}

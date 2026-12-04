import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/session";
import {
  disableSyntheticData,
  enableSyntheticData,
  getSyntheticDataStatus,
} from "@/lib/synthetic";

export const dynamic = "force-dynamic";

const toggleSchema = z
  .object({
    enabled: z.boolean().optional(),
  })
  .optional();

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const status = await getSyntheticDataStatus();
  return NextResponse.json(status);
}

export async function POST(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const rawBody = await request.json().catch(() => undefined);
  const parsed = toggleSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Paràmetres invàlids per a les dades sintètiques." },
      { status: 400 }
    );
  }

  let targetEnabled = parsed.data?.enabled;
  if (targetEnabled === undefined) {
    const current = await getSyntheticDataStatus();
    targetEnabled = !current.enabled;
  }

  const status = targetEnabled
    ? await enableSyntheticData()
    : await disableSyntheticData();

  return NextResponse.json({
    ...status,
    message: status.enabled
      ? `Dades sintètiques activades (${status.syntheticUsers} participants, ${status.syntheticTapas} tapes i ${status.syntheticVotes} vots).`
      : "Dades sintètiques desactivades i netejades sense tocar les dades reals.",
  });
}

export async function DELETE() {
  const { error } = await requireAdmin();
  if (error) return error;

  const status = await disableSyntheticData();
  return NextResponse.json({
    ...status,
    message: "Dades sintètiques desactivades i netejades sense tocar les dades reals.",
  });
}

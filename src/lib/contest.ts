import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  appUsers,
  contestSettings,
  tapas,
  votes,
  type ContestSettings,
} from "@/db/schema";
import type { ContestPhase, TapaCategory } from "@/lib/constants";

export interface PublicTapa {
  id: string;
  blindNumber: number;
  blindLabel: string;
  name: string;
  description: string;
  category: TapaCategory;
  allergens: string[];
  notes: string;
  isMine: boolean;
  chefName: string | null;
  createdAt: string;
}

export interface ScoreSummary {
  voteCount: number;
  avgTaste: number;
  avgPresentation: number;
  avgOriginality: number;
  avgElaboration: number;
  avgDifficulty: number;
  overallAvg: number;
  comments: string[];
}

export interface TapaResult extends PublicTapa, ScoreSummary {
  rank: number;
}

export interface CategoryAward {
  tapaId: string;
  tapaName: string;
  blindLabel: string;
  chefName: string;
  score: number;
}

export interface ContestResultsPayload {
  leaderboard: TapaResult[];
  awards: {
    bestTaste: CategoryAward | null;
    bestPresentation: CategoryAward | null;
    mostOriginal: CategoryAward | null;
    bestElaboration: CategoryAward | null;
    highestDifficulty: CategoryAward | null;
  };
  totalParticipants: number;
  totalTapas: number;
  totalVotes: number;
}

export interface ProjectorTapa
  extends Omit<PublicTapa, "isMine" | "chefName">,
    ScoreSummary {}

export interface ProjectorLivePayload {
  phase: ContestPhase;
  title: string;
  eventDate: string;
  location: string;
  totalActiveUsers: number;
  expectedVotersPerTapa: number;
  totalVotes: number;
  tapas: ProjectorTapa[];
  updatedAt: string;
}

export async function getContestSettings(): Promise<ContestSettings> {
  const existing = await db.query.contestSettings.findFirst({
    where: eq(contestSettings.id, 1),
  });
  if (existing) return existing;

  await db
    .insert(contestSettings)
    .values({ id: 1 })
    .onConflictDoNothing({ target: contestSettings.id });

  const created = await db.query.contestSettings.findFirst({
    where: eq(contestSettings.id, 1),
  });
  if (!created) {
    throw new Error("No s'ha pogut inicialitzar la configuració del concurs.");
  }
  return created;
}

export async function getBlindTapas(
  currentUserId: string | null,
  includeChef: boolean
): Promise<PublicTapa[]> {
  const rows = await db
    .select({
      id: tapas.id,
      userId: tapas.userId,
      name: tapas.name,
      description: tapas.description,
      category: tapas.category,
      allergens: tapas.allergens,
      notes: tapas.notes,
      createdAt: tapas.createdAt,
      chefName: appUsers.name,
    })
    .from(tapas)
    .innerJoin(appUsers, eq(tapas.userId, appUsers.id))
    .orderBy(asc(tapas.id));

  return rows.map((row, index) => ({
    id: row.id,
    blindNumber: index + 1,
    blindLabel: `Tapa #${index + 1}`,
    name: row.name,
    description: row.description,
    category: row.category as TapaCategory,
    allergens: row.allergens ?? [],
    notes: row.notes ?? "",
    isMine: currentUserId !== null && row.userId === currentUserId,
    chefName: includeChef ? row.chefName : null,
    createdAt: row.createdAt.toISOString(),
  }));
}

function roundTwo(value: number): number {
  return Math.round(value * 100) / 100;
}

function computeScoreSummary(
  tVotes: (typeof votes.$inferSelect)[],
  commentLimit?: number
): ScoreSummary {
  const voteCount = tVotes.length;
  if (voteCount === 0) {
    return {
      voteCount: 0,
      avgTaste: 0,
      avgPresentation: 0,
      avgOriginality: 0,
      avgElaboration: 0,
      avgDifficulty: 0,
      overallAvg: 0,
      comments: [],
    };
  }

  const sumTaste = tVotes.reduce((acc, v) => acc + v.tasteScore, 0);
  const sumPresentation = tVotes.reduce(
    (acc, v) => acc + v.presentationScore,
    0
  );
  const sumOriginality = tVotes.reduce(
    (acc, v) => acc + v.originalityScore,
    0
  );
  const sumElaboration = tVotes.reduce(
    (acc, v) => acc + v.elaborationScore,
    0
  );
  const sumDifficulty = tVotes.reduce(
    (acc, v) => acc + v.difficultyScore,
    0
  );

  const avgTaste = roundTwo(sumTaste / voteCount);
  const avgPresentation = roundTwo(sumPresentation / voteCount);
  const avgOriginality = roundTwo(sumOriginality / voteCount);
  const avgElaboration = roundTwo(sumElaboration / voteCount);
  const avgDifficulty = roundTwo(sumDifficulty / voteCount);
  const overallAvg = roundTwo(
    (avgTaste +
      avgPresentation +
      avgOriginality +
      avgElaboration +
      avgDifficulty) /
      5
  );

  const rawComments = tVotes
    .map((v) => v.comment.trim())
    .filter((c) => c.length > 0);
  const comments =
    commentLimit !== undefined
      ? rawComments.slice(-commentLimit).reverse()
      : rawComments;

  return {
    voteCount,
    avgTaste,
    avgPresentation,
    avgOriginality,
    avgElaboration,
    avgDifficulty,
    overallAvg,
    comments,
  };
}

export async function getContestResults(
  currentUserId: string | null
): Promise<ContestResultsPayload> {
  const [blindTapas, allVotes, allUsers] = await Promise.all([
    getBlindTapas(currentUserId, true),
    db.select().from(votes),
    db.select({ id: appUsers.id }).from(appUsers),
  ]);

  const votesByTapa = new Map<string, (typeof votes.$inferSelect)[]>();
  for (const v of allVotes) {
    const list = votesByTapa.get(v.tapaId) ?? [];
    list.push(v);
    votesByTapa.set(v.tapaId, list);
  }

  const scored: TapaResult[] = blindTapas.map((tapa) => {
    const summary = computeScoreSummary(votesByTapa.get(tapa.id) ?? []);
    return {
      ...tapa,
      ...summary,
      rank: 0,
    };
  });

  scored.sort((a, b) => {
    if (b.overallAvg !== a.overallAvg) return b.overallAvg - a.overallAvg;
    if (b.avgTaste !== a.avgTaste) return b.avgTaste - a.avgTaste;
    if (b.voteCount !== a.voteCount) return b.voteCount - a.voteCount;
    return a.blindNumber - b.blindNumber;
  });

  const leaderboard = scored.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));

  const pickBest = (
    selector: (t: TapaResult) => number
  ): CategoryAward | null => {
    const eligible = leaderboard.filter((t) => t.voteCount > 0);
    if (eligible.length === 0) return null;
    const best = [...eligible].sort((a, b) => {
      const diff = selector(b) - selector(a);
      if (diff !== 0) return diff;
      return b.overallAvg - a.overallAvg;
    })[0];
    return {
      tapaId: best.id,
      tapaName: best.name,
      blindLabel: best.blindLabel,
      chefName: best.chefName ?? "Xef misteriós",
      score: selector(best),
    };
  };

  return {
    leaderboard,
    awards: {
      bestTaste: pickBest((t) => t.avgTaste),
      bestPresentation: pickBest((t) => t.avgPresentation),
      mostOriginal: pickBest((t) => t.avgOriginality),
      bestElaboration: pickBest((t) => t.avgElaboration),
      highestDifficulty: pickBest((t) => t.avgDifficulty),
    },
    totalParticipants: allUsers.length,
    totalTapas: blindTapas.length,
    totalVotes: allVotes.length,
  };
}

export async function getProjectorLiveData(): Promise<ProjectorLivePayload> {
  const [settings, blindTapas, allVotes, activeUsers] = await Promise.all([
    getContestSettings(),
    getBlindTapas(null, false),
    db.select().from(votes),
    db
      .select({ id: appUsers.id })
      .from(appUsers)
      .where(eq(appUsers.isBlocked, false)),
  ]);

  const votesByTapa = new Map<string, (typeof votes.$inferSelect)[]>();
  for (const v of allVotes) {
    const list = votesByTapa.get(v.tapaId) ?? [];
    list.push(v);
    votesByTapa.set(v.tapaId, list);
  }

  const projectorTapas: ProjectorTapa[] = blindTapas.map((tapa) => {
    const summary = computeScoreSummary(votesByTapa.get(tapa.id) ?? [], 3);
    return {
      id: tapa.id,
      blindNumber: tapa.blindNumber,
      blindLabel: tapa.blindLabel,
      name: tapa.name,
      description: tapa.description,
      category: tapa.category,
      allergens: tapa.allergens,
      notes: tapa.notes,
      createdAt: tapa.createdAt,
      ...summary,
    };
  });

  const totalActiveUsers = activeUsers.length;
  return {
    phase: settings.phase as ContestPhase,
    title: settings.title,
    eventDate: settings.eventDate,
    location: settings.location,
    totalActiveUsers,
    expectedVotersPerTapa: Math.max(0, totalActiveUsers - 1),
    totalVotes: allVotes.length,
    tapas: projectorTapas,
    updatedAt: new Date().toISOString(),
  };
}

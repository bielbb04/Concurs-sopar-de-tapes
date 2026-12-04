import { count, eq, like, notLike } from "drizzle-orm";
import { db } from "@/db";
import { appUsers, contestSettings, tapas, votes } from "@/db/schema";
import {
  SYNTHETIC_USER_ID_PREFIX,
  type SyntheticDataStatus,
  type TapaCategory,
} from "@/lib/constants";

interface SyntheticParticipantSeed {
  userId: string;
  email: string;
  name: string;
  tapa: {
    id: string;
    name: string;
    description: string;
    category: TapaCategory;
    allergens: string[];
    notes: string;
  };
  /** Base 1..10 scores so leaderboard and the 5 category awards have distinct winners */
  baseScores: {
    taste: number;
    presentation: number;
    originality: number;
    elaboration: number;
    difficulty: number;
  };
  sampleComments: string[];
}

const SYNTHETIC_PARTICIPANTS: SyntheticParticipantSeed[] = [
  {
    userId: `${SYNTHETIC_USER_ID_PREFIX}laia`,
    email: "laia@demo.mangos.local",
    name: "Laia Puig",
    tapa: {
      id: "00000000-0000-4000-8000-000000000101",
      name: "Croquetes de rostit de Nadal i tòfona negra",
      description:
        "Croquetes cremades de carn d'olla i pollastre rostit amb beixamel fina infusionada amb tòfona negra i cruixent de panko.",
      category: "calenta",
      allergens: ["gluten", "lactics", "ou"],
      notes: "Servir ben calentes, acabades de fregir.",
    },
    baseScores: {
      taste: 10,
      presentation: 8,
      originality: 8,
      elaboration: 9,
      difficulty: 8,
    },
    sampleComments: [
      "Brutals! La tòfona es nota just al punt perfecte.",
      "Textura ultra cremosa per dins i cruixent per fora.",
      "Sabor de Nadal absolut, repetiria deu cops.",
      "Un clàssic elevat a obra d'art.",
      "",
      "Espectacular el punt de beixamel.",
      "",
    ],
  },
  {
    userId: `${SYNTHETIC_USER_ID_PREFIX}marc`,
    email: "marc@demo.mangos.local",
    name: "Marc Soler",
    tapa: {
      id: "00000000-0000-4000-8000-000000000102",
      name: "Tàrtar de salmó fumat, mango i alvocat",
      description:
        "Daus de salmó fumat artesanal amanits amb oli de sèsam, llima fresca, mango madur i perles cruixents d'alvocat.",
      category: "freda",
      allergens: ["marisc"],
      notes: "Mantenir a la nevera i afegir la llima just abans de servir.",
    },
    baseScores: {
      taste: 9,
      presentation: 10,
      originality: 8,
      elaboration: 8,
      difficulty: 7,
    },
    sampleComments: [
      "L'emplatat sembla d'estrella Michelin!",
      "Molt fresc, perfecte per obrir gana entre tanta tapa calenta.",
      "El toc de mango fa honor al grup!",
      "",
      "Colors increïbles i molt equilibrat.",
      "",
      "Súper net i vistós.",
    ],
  },
  {
    userId: `${SYNTHETIC_USER_ID_PREFIX}anna`,
    email: "anna@demo.mangos.local",
    name: "Anna Vila",
    tapa: {
      id: "00000000-0000-4000-8000-000000000103",
      name: "Caneló cruixent de melós de vedella i ceps",
      description:
        "Pasta cruixent farcida de galta de vedella cuinada a baixa temperatura durant 8 hores amb crema suau de ceps del Montseny.",
      category: "calenta",
      allergens: ["gluten", "lactics"],
      notes: "5 minuts de forn a 180 °C per recuperar el cruixent.",
    },
    baseScores: {
      taste: 9,
      presentation: 9,
      originality: 8,
      elaboration: 9,
      difficulty: 10,
    },
    sampleComments: [
      "Quina barbaritat de tècnica i cocció!",
      "La carn es desfà a la boca, 8 hores ben aprofitades.",
      "Nivell de dificultat màxim, xapó.",
      "",
      "La crema de ceps és addictiva.",
      "Un platàs digne de Sant Esteve.",
      "",
    ],
  },
  {
    userId: `${SYNTHETIC_USER_ID_PREFIX}pau`,
    email: "pau@demo.mangos.local",
    name: "Pau Ferrer",
    tapa: {
      id: "00000000-0000-4000-8000-000000000104",
      name: "Briox torrat de sobrassada, brie i mel de romaní",
      description:
        "Mini brioix de mantega passat per la planxa amb sobrassada picant de Mallorca, formatge brie fos i un fil de mel aromàtica.",
      category: "calenta",
      allergens: ["gluten", "lactics", "picant"],
      notes: "Tallar en quatre porcions abans de passar per la planxa.",
    },
    baseScores: {
      taste: 8,
      presentation: 7,
      originality: 7,
      elaboration: 7,
      difficulty: 6,
    },
    sampleComments: [
      "Combinació guanyadora de dolç, salat i picant.",
      "Senzill però efectiu, molt bo!",
      "",
      "El brioix torrat és un encert total.",
      "",
      "M'ha encantat el contrast amb la mel.",
      "",
    ],
  },
  {
    userId: `${SYNTHETIC_USER_ID_PREFIX}clara`,
    email: "clara@demo.mangos.local",
    name: "Clara Roca",
    tapa: {
      id: "00000000-0000-4000-8000-000000000105",
      name: "Tataki d'albergínia fumada amb miso i sèsam",
      description:
        "Albergínia rostida a la flama i lacada amb salsa de miso blanc, gingebre, mirin i sèsam torrat sobre crema d'ametlla.",
      category: "freda",
      allergens: ["vegana", "vegetariana"],
      notes: "A temperatura ambient és quan treu tot l'aroma fumat.",
    },
    baseScores: {
      taste: 8,
      presentation: 8,
      originality: 9,
      elaboration: 8,
      difficulty: 8,
    },
    sampleComments: [
      "Sorprenent el gust fumat sense cap carn!",
      "Molt bona opció vegana i plena d'umami.",
      "",
      "El miso li dona una profunditat brutal.",
      "",
      "Tapa diferent i molt ben pensada.",
      "",
    ],
  },
  {
    userId: `${SYNTHETIC_USER_ID_PREFIX}oriol`,
    email: "oriol@demo.mangos.local",
    name: "Oriol Serra",
    tapa: {
      id: "00000000-0000-4000-8000-000000000106",
      name: "Bomba picant de la Barceloneta versió escudella",
      description:
        "Bomba de patata farcida de pilota d'escudella i botifarra negra amb allioli de safrà i oli picant de carn d'olla.",
      category: "altres",
      allergens: ["gluten", "ou", "picant"],
      notes: "Portar amb la salsa brava de carn d'olla a banda.",
    },
    baseScores: {
      taste: 8,
      presentation: 8,
      originality: 10,
      elaboration: 8,
      difficulty: 8,
    },
    sampleComments: [
      "La idea més original de la nit, 100% catalana!",
      "Escudella dins d'una bomba? Geni absolut.",
      "Pica just el punt perfecte per despertar el paladar.",
      "",
      "Molt divertida i saborosa.",
      "",
      "",
    ],
  },
  {
    userId: `${SYNTHETIC_USER_ID_PREFIX}julia`,
    email: "julia@demo.mangos.local",
    name: "Júlia Martí",
    tapa: {
      id: "00000000-0000-4000-8000-000000000107",
      name: "Lingot de torró de Xixona, xocolata negra i sal",
      description:
        "Mousse lleugera de torró tou artesanal sobre base de galeta d'ametlla, banyada en ganache de xocolata 70% i escates de sal.",
      category: "dolca",
      allergens: ["fruits-secs", "lactics", "vegetariana"],
      notes: "Treure de la nevera 10 minuts abans del tast.",
    },
    baseScores: {
      taste: 9,
      presentation: 9,
      originality: 8,
      elaboration: 10,
      difficulty: 9,
    },
    sampleComments: [
      "Les capes de textura són una bogeria, molta feina al darrere!",
      "El toc de sal amb el torró i la xocolata és pura màgia.",
      "Fi de festa ideal per al sopar de Nadal.",
      "",
      "Elaboració impecable, sembla de pastisseria.",
      "",
      "No n'ha quedat ni una engruna!",
    ],
  },
  {
    userId: `${SYNTHETIC_USER_ID_PREFIX}pol`,
    email: "pol@demo.mangos.local",
    name: "Pol Casals",
    tapa: {
      id: "00000000-0000-4000-8000-000000000108",
      name: "Taco de llagostí cruixent amb maionesa de kimchi",
      description:
        "Mini truita de blat de moro amb llagostí en tempura cruixent, col llombarda adobada, coriandre i maionesa suau de kimchi.",
      category: "altres",
      allergens: ["gluten", "marisc", "ou", "picant"],
      notes: "Muntar a l'últim segon perquè la truita no s'estovi.",
    },
    baseScores: {
      taste: 8,
      presentation: 8,
      originality: 8,
      elaboration: 7,
      difficulty: 7,
    },
    sampleComments: [
      "Molt refrescant i amb un cruixent genial!",
      "La maionesa de kimchi li dona molta vida.",
      "",
      "Fàcil de menjar d'un sol mos i molt saborós.",
      "",
      "Bon toc fusió dins del menú.",
      "",
    ],
  },
];

const REAL_TAPA_COMMENTS = [
  "Molt bona proposta, s'hi nota dedicació!",
  "Sorpresa molt agradable del tast.",
  "Equilibri de sabors molt aconseguit.",
  "",
  "Molt bona pinta i millor gust!",
  "",
  "Gran feina a la cuina!",
  "Original i molt ben servida.",
];

function clampScore(value: number): number {
  return Math.max(1, Math.min(10, Math.round(value)));
}

function deterministicDelta(voterIdx: number, targetIdx: number, salt: number): number {
  const hash = (voterIdx * 7 + targetIdx * 13 + salt * 5) % 5;
  // Returns -1, 0, 0, -1, 0 so base 10 averages ~9.4-9.6 and stays in 1..10
  if (hash === 0 || hash === 3) return -1;
  return 0;
}

export async function getSyntheticDataStatus(): Promise<SyntheticDataStatus> {
  const pattern = `${SYNTHETIC_USER_ID_PREFIX}%`;
  const [[{ syntheticUsers }], [{ syntheticTapas }], [{ syntheticVotes }]] =
    await Promise.all([
      db
        .select({ syntheticUsers: count() })
        .from(appUsers)
        .where(like(appUsers.id, pattern)),
      db
        .select({ syntheticTapas: count() })
        .from(tapas)
        .where(like(tapas.userId, pattern)),
      db
        .select({ syntheticVotes: count() })
        .from(votes)
        .where(like(votes.voterId, pattern)),
    ]);

  const usersCount = Number(syntheticUsers);
  return {
    enabled: usersCount > 0,
    syntheticUsers: usersCount,
    syntheticTapas: Number(syntheticTapas),
    syntheticVotes: Number(syntheticVotes),
  };
}

export async function enableSyntheticData(): Promise<SyntheticDataStatus> {
  const pattern = `${SYNTHETIC_USER_ID_PREFIX}%`;

  await db.transaction(async (tx) => {
    await tx
      .insert(appUsers)
      .values(
        SYNTHETIC_PARTICIPANTS.map((p) => ({
          id: p.userId,
          email: p.email,
          name: p.name,
          role: "member" as const,
          isBlocked: false,
        }))
      )
      .onConflictDoNothing({ target: appUsers.id });

    await tx
      .insert(tapas)
      .values(
        SYNTHETIC_PARTICIPANTS.map((p) => ({
          id: p.tapa.id,
          userId: p.userId,
          name: p.tapa.name,
          description: p.tapa.description,
          category: p.tapa.category,
          allergens: p.tapa.allergens,
          notes: p.tapa.notes,
        }))
      )
      .onConflictDoNothing({ target: tapas.userId });

    const [syntheticTapasRows, realTapasRows] = await Promise.all([
      tx
        .select({ id: tapas.id, userId: tapas.userId })
        .from(tapas)
        .where(like(tapas.userId, pattern)),
      tx
        .select({ id: tapas.id, userId: tapas.userId })
        .from(tapas)
        .where(notLike(tapas.userId, pattern)),
    ]);

    const syntheticTapaIdByUserId = new Map(
      syntheticTapasRows.map((row) => [row.userId, row.id])
    );

    const voteRows: {
      voterId: string;
      tapaId: string;
      tasteScore: number;
      presentationScore: number;
      originalityScore: number;
      elaborationScore: number;
      difficultyScore: number;
      comment: string;
    }[] = [];

    for (let voterIdx = 0; voterIdx < SYNTHETIC_PARTICIPANTS.length; voterIdx++) {
      const voter = SYNTHETIC_PARTICIPANTS[voterIdx];

      for (let targetIdx = 0; targetIdx < SYNTHETIC_PARTICIPANTS.length; targetIdx++) {
        if (voterIdx === targetIdx) continue;
        const target = SYNTHETIC_PARTICIPANTS[targetIdx];
        const tapaId = syntheticTapaIdByUserId.get(target.userId);
        if (!tapaId) continue;

        const commentIndex = (voterIdx + targetIdx) % target.sampleComments.length;
        voteRows.push({
          voterId: voter.userId,
          tapaId,
          tasteScore: clampScore(
            target.baseScores.taste + deterministicDelta(voterIdx, targetIdx, 1)
          ),
          presentationScore: clampScore(
            target.baseScores.presentation +
              deterministicDelta(voterIdx, targetIdx, 2)
          ),
          originalityScore: clampScore(
            target.baseScores.originality +
              deterministicDelta(voterIdx, targetIdx, 3)
          ),
          elaborationScore: clampScore(
            target.baseScores.elaboration +
              deterministicDelta(voterIdx, targetIdx, 4)
          ),
          difficultyScore: clampScore(
            target.baseScores.difficulty +
              deterministicDelta(voterIdx, targetIdx, 5)
          ),
          comment: target.sampleComments[commentIndex] ?? "",
        });
      }

      for (let realIdx = 0; realIdx < realTapasRows.length; realIdx++) {
        const realTapa = realTapasRows[realIdx];
        if (realTapa.userId === voter.userId) continue;

        voteRows.push({
          voterId: voter.userId,
          tapaId: realTapa.id,
          tasteScore: clampScore(8 + ((voterIdx + realIdx) % 3)),
          presentationScore: clampScore(8 + ((voterIdx * 2 + realIdx) % 3)),
          originalityScore: clampScore(7 + ((voterIdx + realIdx * 2) % 4)),
          elaborationScore: clampScore(8 + ((voterIdx + realIdx + 1) % 3)),
          difficultyScore: clampScore(7 + ((voterIdx * 3 + realIdx) % 4)),
          comment:
            REAL_TAPA_COMMENTS[(voterIdx + realIdx) % REAL_TAPA_COMMENTS.length] ??
            "",
        });
      }
    }

    if (voteRows.length > 0) {
      await tx
        .insert(votes)
        .values(voteRows)
        .onConflictDoNothing({ target: [votes.voterId, votes.tapaId] });
    }

    await tx
      .insert(contestSettings)
      .values({ id: 1 })
      .onConflictDoNothing({ target: contestSettings.id });

    const currentSettings = await tx.query.contestSettings.findFirst({
      where: eq(contestSettings.id, 1),
    });

    if (currentSettings?.phase === "registration") {
      await tx
        .update(contestSettings)
        .set({ phase: "voting", updatedAt: new Date() })
        .where(eq(contestSettings.id, 1));
    }
  });

  return getSyntheticDataStatus();
}

export async function disableSyntheticData(): Promise<SyntheticDataStatus> {
  await db.transaction(async (tx) => {
    await tx
      .delete(appUsers)
      .where(like(appUsers.id, `${SYNTHETIC_USER_ID_PREFIX}%`));

    const [{ remainingVotes }] = await tx
      .select({ remainingVotes: count() })
      .from(votes);

    if (Number(remainingVotes) === 0) {
      await tx
        .update(contestSettings)
        .set({ phase: "registration", updatedAt: new Date() })
        .where(eq(contestSettings.id, 1));
    }
  });

  return getSyntheticDataStatus();
}

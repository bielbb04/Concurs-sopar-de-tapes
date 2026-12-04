export type TapaCategory = "freda" | "calenta" | "dolca" | "altres";
export type ContestPhase = "registration" | "voting" | "results";
export type UserRole = "admin" | "member";

export type VoteCriterionKey =
  | "tasteScore"
  | "presentationScore"
  | "originalityScore"
  | "elaborationScore"
  | "difficultyScore";

export const VOTE_CRITERIA: {
  key: VoteCriterionKey;
  label: string;
  hint: string;
  barGradient: string;
}[] = [
  {
    key: "tasteScore",
    label: "Sabor",
    hint: "Com està de bona?",
    barGradient: "bg-[#F4B30C]",
  },
  {
    key: "presentationScore",
    label: "Presentació",
    hint: "Entra pels ulls?",
    barGradient: "bg-[#F3F1E9]",
  },
  {
    key: "originalityScore",
    label: "Originalitat",
    hint: "Té un toc únic i sorprenent?",
    barGradient: "bg-[#F3F1E9]",
  },
  {
    key: "elaborationScore",
    label: "Elaboració",
    hint: "Feina, dedicació i cura en el plat",
    barGradient: "bg-[#F3F1E9]",
  },
  {
    key: "difficultyScore",
    label: "Dificultat tècnica",
    hint: "Complexitat de cuina i tècnica",
    barGradient: "bg-[#F3F1E9]",
  },
];

export const CATEGORY_OPTIONS: {
  value: TapaCategory;
  label: string;
  emoji: string;
  description: string;
}[] = [
  {
    value: "freda",
    label: "Tapa freda",
    emoji: "",
    description: "Pintxos, tàrtars, cremes fredes o aperitius sense escalfar.",
  },
  {
    value: "calenta",
    label: "Tapa calenta",
    emoji: "",
    description: "Croquetes, guisats, broquetes o tapes acabades de fer.",
  },
  {
    value: "dolca",
    label: "Tapa dolça",
    emoji: "",
    description: "Postres nadalencs en format tapa o mos dolç.",
  },
  {
    value: "altres",
    label: "Sorpresa / Altres",
    emoji: "",
    description: "Creacions de fusió o formats difícils de classificar.",
  },
];

export const CATEGORY_MAP: Record<
  TapaCategory,
  { label: string; emoji: string; badgeClass: string }
> = {
  freda: {
    label: "Freda",
    emoji: "",
    badgeClass: "border-[#141210]/25 text-[#141210]",
  },
  calenta: {
    label: "Calenta",
    emoji: "",
    badgeClass: "border-[#141210]/25 text-[#141210]",
  },
  dolca: {
    label: "Dolça",
    emoji: "",
    badgeClass: "border-[#141210]/25 text-[#141210]",
  },
  altres: {
    label: "Altres",
    emoji: "",
    badgeClass: "border-[#141210]/25 text-[#141210]",
  },
};

export const ALLERGEN_OPTIONS: {
  value: string;
  label: string;
  short: string;
}[] = [
  { value: "gluten", label: "Conté gluten", short: "Gluten" },
  { value: "lactics", label: "Làctics", short: "Làctics" },
  { value: "ou", label: "Ou", short: "Ou" },
  { value: "fruits-secs", label: "Fruits secs", short: "Fruits secs" },
  { value: "marisc", label: "Marisc / Peix", short: "Marisc/Peix" },
  { value: "picant", label: "Picant", short: "Picant" },
  { value: "vegetariana", label: "Vegetariana", short: "Vegetariana" },
  { value: "vegana", label: "Vegana", short: "Vegana" },
];

export const ALLERGEN_LABEL_MAP: Record<string, string> = Object.fromEntries(
  ALLERGEN_OPTIONS.map((a) => [a.value, a.short])
);

export const PHASE_INFO: Record<
  ContestPhase,
  {
    label: string;
    shortLabel: string;
    description: string;
    badgeClass: string;
  }
> = {
  registration: {
    label: "Inscripcions obertes",
    shortLabel: "01 · Inscripcions",
    description:
      "Els Mangos estan publicant la seva tapa de manera totalment anònima.",
    badgeClass: "border-[#141210] text-[#141210]",
  },
  voting: {
    label: "Votacions en marxa",
    shortLabel: "02 · Votacions",
    description:
      "Tasta les tapes i puntua Sabor, Presentació, Originalitat, Elaboració i Dificultat tècnica de l'1 al 10.",
    badgeClass: "border-[#C81D25] text-[#C81D25]",
  },
  results: {
    label: "Resultats i revelació",
    shortLabel: "03 · Resultats",
    description:
      "S'han tancat les votacions! Descobreix el podi i qui ha cuinat cada tapa.",
    badgeClass: "border-[#141210] bg-[#F4B30C] text-[#141210]",
  },
};

export const SYNTHETIC_USER_ID_PREFIX = "demo-mango-";

export function isSyntheticUserId(id: string): boolean {
  return id.startsWith(SYNTHETIC_USER_ID_PREFIX);
}

export const SYNTHETIC_EVENT_NAME = "mangos:synthetic-changed";

export interface SyntheticDataStatus {
  enabled: boolean;
  syntheticUsers: number;
  syntheticTapas: number;
  syntheticVotes: number;
}

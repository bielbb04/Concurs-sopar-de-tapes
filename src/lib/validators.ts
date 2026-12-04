import { z } from "zod";
import { ALLERGEN_OPTIONS } from "@/lib/constants";

const VALID_ALLERGENS = new Set(ALLERGEN_OPTIONS.map((a) => a.value));

export const tapaInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "El nom de la tapa ha de tenir com a mínim 2 caràcters.")
    .max(80, "El nom de la tapa no pot superar els 80 caràcters."),
  description: z
    .string()
    .trim()
    .min(10, "Explica una mica la tapa (mínim 10 caràcters).")
    .max(600, "La descripció no pot superar els 600 caràcters."),
  category: z.enum(["freda", "calenta", "dolca", "altres"]),
  allergens: z
    .array(z.string())
    .default([])
    .transform((items) =>
      Array.from(new Set(items.filter((i) => VALID_ALLERGENS.has(i))))
    ),
  notes: z
    .string()
    .trim()
    .max(250, "Les notes de servei no poden superar els 250 caràcters.")
    .optional()
    .default(""),
});

export const voteInputSchema = z.object({
  tapaId: z.string().uuid("Identificador de tapa invàlid."),
  tasteScore: z
    .number()
    .int()
    .min(1, "La puntuació de sabor ha de ser entre 1 i 10.")
    .max(10, "La puntuació de sabor ha de ser entre 1 i 10."),
  presentationScore: z
    .number()
    .int()
    .min(1, "La puntuació de presentació ha de ser entre 1 i 10.")
    .max(10, "La puntuació de presentació ha de ser entre 1 i 10."),
  originalityScore: z
    .number()
    .int()
    .min(1, "La puntuació d'originalitat ha de ser entre 1 i 10.")
    .max(10, "La puntuació d'originalitat ha de ser entre 1 i 10."),
  elaborationScore: z
    .number()
    .int()
    .min(1, "La puntuació d'elaboració ha de ser entre 1 i 10.")
    .max(10, "La puntuació d'elaboració ha de ser entre 1 i 10."),
  difficultyScore: z
    .number()
    .int()
    .min(1, "La puntuació de dificultat tècnica ha de ser entre 1 i 10.")
    .max(10, "La puntuació de dificultat tècnica ha de ser entre 1 i 10."),
  comment: z
    .string()
    .trim()
    .max(240, "El comentari no pot superar els 240 caràcters.")
    .optional()
    .default(""),
});

export const adminSettingsSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "El títol és massa curt.")
    .max(100, "El títol és massa llarg."),
  subtitle: z
    .string()
    .trim()
    .min(5, "El subtítol és massa curt.")
    .max(280, "El subtítol és massa llarg."),
  eventDate: z
    .string()
    .trim()
    .min(2, "Indica la data del sopar.")
    .max(80, "La data és massa llarga."),
  location: z
    .string()
    .trim()
    .min(2, "Indica el lloc del sopar.")
    .max(120, "El lloc és massa llarg."),
  rules: z
    .string()
    .trim()
    .min(10, "Les normes són massa curtes.")
    .max(2000, "Les normes són massa llargues."),
  phase: z.enum(["registration", "voting", "results"]),
});

export const adminUserPatchSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "El nom ha de tenir com a mínim 2 caràcters.")
    .max(60, "El nom no pot superar els 60 caràcters.")
    .optional(),
  role: z.enum(["admin", "member"]).optional(),
  isBlocked: z.boolean().optional(),
});

export const adminCreateTapaSchema = tapaInputSchema.extend({
  userId: z.string().min(1, "Cal seleccionar un participant."),
});

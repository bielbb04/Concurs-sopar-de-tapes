import {
  boolean,
  check,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const appUsers = pgTable("app_users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  role: text("role", { enum: ["admin", "member"] })
    .notNull()
    .default("member"),
  isBlocked: boolean("is_blocked").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const contestSettings = pgTable("contest_settings", {
  id: integer("id").primaryKey().default(1),
  title: text("title")
    .notNull()
    .default("Sopar de Tapes de Nadal — Mangos"),
  subtitle: text("subtitle")
    .notNull()
    .default(
      "Concurs gastronòmic secret entre amics. Cuina la teva millor tapa, presenta-la de manera anònima i vota al final del sopar!"
    ),
  eventDate: text("event_date").notNull().default("Desembre 2026"),
  location: text("location").notNull().default("Casa dels Mangos"),
  rules: text("rules")
    .notNull()
    .default(
      "1. Cada participant pot inscriure una única tapa de manera totalment anònima.\n2. Durant el sopar tastarem totes les tapes sense saber qui les ha cuinat.\n3. Quan s'obrin les votacions, cada Mango puntua totes les tapes dels altres en Sabor, Presentació, Originalitat, Elaboració i Dificultat tècnica (de l'1 al 10).\n4. Està prohibit votar la pròpia tapa. Al final revelarem el podi i els xefs!"
    ),
  phase: text("phase", { enum: ["registration", "voting", "results"] })
    .notNull()
    .default("registration"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const tapas = pgTable("tapas", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => appUsers.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description").notNull(),
  category: text("category", {
    enum: ["freda", "calenta", "dolca", "altres"],
  })
    .notNull()
    .default("calenta"),
  allergens: text("allergens")
    .array()
    .notNull()
    .default(sql`'{}'::text[]`),
  notes: text("notes").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const votes = pgTable(
  "votes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    voterId: text("voter_id")
      .notNull()
      .references(() => appUsers.id, { onDelete: "cascade" }),
    tapaId: uuid("tapa_id")
      .notNull()
      .references(() => tapas.id, { onDelete: "cascade" }),
    tasteScore: integer("taste_score").notNull(),
    presentationScore: integer("presentation_score").notNull(),
    originalityScore: integer("originality_score").notNull(),
    elaborationScore: integer("elaboration_score").notNull(),
    difficultyScore: integer("difficulty_score").notNull(),
    comment: text("comment").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("votes_voter_tapa_idx").on(table.voterId, table.tapaId),
    check("taste_range", sql`${table.tasteScore} BETWEEN 1 AND 10`),
    check(
      "presentation_range",
      sql`${table.presentationScore} BETWEEN 1 AND 10`
    ),
    check(
      "originality_range",
      sql`${table.originalityScore} BETWEEN 1 AND 10`
    ),
    check(
      "elaboration_range",
      sql`${table.elaborationScore} BETWEEN 1 AND 10`
    ),
    check(
      "difficulty_range",
      sql`${table.difficultyScore} BETWEEN 1 AND 10`
    ),
  ]
);

export type AppUser = typeof appUsers.$inferSelect;
export type ContestSettings = typeof contestSettings.$inferSelect;
export type Tapa = typeof tapas.$inferSelect;
export type Vote = typeof votes.$inferSelect;

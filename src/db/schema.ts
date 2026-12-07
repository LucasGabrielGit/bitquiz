import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

export type OptionId = "a" | "b" | "c" | "d";

export const QUESTION_LANGUAGES = [
  "typescript",
  "jsx",
  "css",
  "sql",
  "python",
  "java",
  "bash",
  "json",
] as const;

export type QuestionLanguage = (typeof QUESTION_LANGUAGES)[number];

export const TRACK_SLUGS = [
  "fundamentos-web",
  "javascript-typescript",
  "react-nextjs",
  "nodejs-apis",
  "sql-banco-de-dados",
  "python-algoritmos",
  "git-linux-docker",
  "seguranca-arquitetura",
] as const;

export type TrackSlug = (typeof TRACK_SLUGS)[number];

export type QuestionDifficulty = "easy" | "medium" | "hard";

export type QuestionOptionRecord = {
  id: OptionId;
  label: string;
};

export type VariableSpec =
  | { type: "int"; min: number; max: number; step?: number }
  | { type: "choice"; values: (string | number)[] };

export type VariablesSchema = Record<string, VariableSpec>;

export type QuestionStatus = "pending" | "approved";

export type SessionResolvedQuestion = {
  questionId: string;
  prompt: string;
  codeRendered: string;
  language: QuestionLanguage;
  difficulty: QuestionDifficulty;
  options: QuestionOptionRecord[];
  correctOptionId: OptionId;
  explanation: string;
  docUrl: string;
  authorGithub: string;
  resolvedVars: Record<string, string | number>;
};

export type SessionAnswerRecord = {
  questionId: string;
  selectedOptionId: OptionId | null;
  isCorrect: boolean;
  timedOut: boolean;
  elapsedMs: number;
  pointsEarned: number;
  answeredAt: number;
};

// --- Better-Auth Core Tables (PostgreSQL) ---
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  githubHandle: text("github_handle"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// --- BitQuiz Domain Tables ---
export const tracks = pgTable("tracks", {
  slug: text("slug").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  accentColor: text("accent_color").notNull(),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const questions = pgTable("questions", {
  id: text("id").primaryKey(),
  stack: text("stack")
    .notNull()
    .references(() => tracks.slug, { onDelete: "cascade" }),
  difficulty: text("difficulty")
    .$type<QuestionDifficulty>()
    .notNull()
    .default("medium"),
  codeTemplate: text("code_template").notNull(),
  variablesSchema: jsonb("variables_schema").$type<VariablesSchema | null>(),
  language: text("language")
    .$type<QuestionLanguage>()
    .notNull()
    .default("typescript"),
  prompt: text("prompt").notNull(),
  options: jsonb("options").$type<QuestionOptionRecord[]>().notNull(),
  correctOptionId: text("correct_option_id").$type<OptionId>().notNull(),
  explanation: text("explanation").notNull(),
  docUrl: text("doc_url").notNull(),
  authorGithub: text("author_github").notNull(),
  status: text("status").$type<QuestionStatus>().notNull().default("pending"),
  timesShown: integer("times_shown").notNull().default(0),
  timesCorrect: integer("times_correct").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const matchSessions = pgTable("match_sessions", {
  id: text("id").primaryKey(),
  stack: text("stack").notNull(),
  userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
  visitorId: text("visitor_id").notNull(),
  challengeSlug: text("challenge_slug"),
  /**
   * Gabarito resolvido desta rodada (variáveis interpoladas + alternativas embaralhadas).
   * Permanece exclusivamente no servidor.
   */
  resolvedQuestions: jsonb("resolved_questions")
    .$type<SessionResolvedQuestion[]>()
    .notNull(),
  answers: jsonb("answers")
    .$type<Record<string, SessionAnswerRecord>>()
    .notNull()
    .default({}),
  score: integer("score").notNull().default(0),
  points: integer("points").notNull().default(0),
  totalElapsedMs: integer("total_elapsed_ms").notNull().default(0),
  totalQuestions: integer("total_questions").notNull(),
  tabSwitches: integer("tab_switches").notNull().default(0),
  startedAt: timestamp("started_at").notNull().defaultNow(),
  finishedAt: timestamp("finished_at"),
});

export const challenges = pgTable("challenges", {
  slug: text("slug").primaryKey(),
  stack: text("stack").notNull(),
  creatorSessionId: text("creator_session_id").references(
    () => matchSessions.id,
    { onDelete: "set null" }
  ),
  creatorUserId: text("creator_user_id").references(() => user.id, {
    onDelete: "set null",
  }),
  creatorHandle: text("creator_handle").notNull(),
  creatorScore: integer("creator_score").notNull(),
  creatorPoints: integer("creator_points").notNull(),
  creatorTotalMs: integer("creator_total_ms").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  questionSnapshots: jsonb("question_snapshots")
    .$type<SessionResolvedQuestion[]>()
    .notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

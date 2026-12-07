import { eq, and, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  questions as questionsTable,
  matchSessions as matchSessionsTable,
  challenges as challengesTable,
  user as userTable,
  type OptionId,
  type QuestionDifficulty,
  type QuestionLanguage,
  type QuestionOptionRecord,
  type QuestionStatus,
  type SessionAnswerRecord,
  type SessionResolvedQuestion,
  type TrackSlug,
  type VariablesSchema,
} from "@/db/schema";
import {
  INITIAL_QUESTIONS,
  INITIAL_TRACKS,
  type QuestionSeed,
  type TrackSeed,
} from "@/db/seed-data";
import {
  renderTemplate,
  resolveVariables,
  shuffleOptions,
} from "@/lib/template-engine";

export const QUESTION_TIME_LIMIT_SECONDS = 15;
export const QUESTIONS_PER_ROUND = 5;

export interface PublicTrack extends TrackSeed {
  questionCount: number;
  avgAccuracy: number;
  predominantDifficulty: QuestionDifficulty;
  difficultyCounts: Record<QuestionDifficulty, number>;
}

export interface CatalogQuestionSummary {
  id: string;
  stack: TrackSlug;
  difficulty: QuestionDifficulty;
  language: QuestionLanguage;
  searchableText: string;
  timesShown: number;
  timesCorrect: number;
}

/**
 * Strictly sanitized question sent to the client.
 * NEVER includes correctOptionId, explanation, or docUrl before validation.
 */
export interface PublicQuestion {
  id: string;
  trackSlug: string;
  difficulty: QuestionDifficulty;
  prompt: string;
  codeSnippet: string;
  language: QuestionLanguage;
  options: QuestionOptionRecord[];
  authorHandle: string;
}

export interface AnswerValidationResult {
  questionId: string;
  selectedOptionId: OptionId | null;
  correctOptionId: OptionId;
  isCorrect: boolean;
  timedOut: boolean;
  elapsedMs: number;
  pointsEarned: number;
  explanation: string;
  docUrl: string;
  authorHandle: string;
  score: number;
  points: number;
  totalElapsedMs: number;
  answeredCount: number;
  totalQuestions: number;
  isFinished: boolean;
}

export interface PublicChallenge {
  slug: string;
  stack: string;
  track: PublicTrack;
  creatorHandle: string;
  creatorScore: number;
  creatorPoints: number;
  creatorTotalMs: number;
  totalQuestions: number;
  createdAt: string;
}

export interface WeeklyRankingEntry {
  rank: number;
  userId: string;
  githubHandle: string;
  name: string;
  image: string | null;
  totalPoints: number;
  accuracy: number;
  matchesPlayed: number;
  totalCorrect: number;
  totalAnswered: number;
}

interface InMemoryMatchSession {
  id: string;
  stack: string;
  userId: string | null;
  visitorId: string;
  challengeSlug: string | null;
  resolvedQuestions: SessionResolvedQuestion[];
  answers: Record<string, SessionAnswerRecord>;
  score: number;
  points: number;
  totalElapsedMs: number;
  totalQuestions: number;
  tabSwitches: number;
  startedAt: number;
  finishedAt: number | null;
}

interface InMemoryChallenge {
  slug: string;
  stack: string;
  creatorSessionId: string | null;
  creatorUserId: string | null;
  creatorHandle: string;
  creatorScore: number;
  creatorPoints: number;
  creatorTotalMs: number;
  totalQuestions: number;
  questionSnapshots: SessionResolvedQuestion[];
  createdAt: number;
}

const globalForStore = globalThis as unknown as {
  bitquizQuestions: Map<string, QuestionSeed> | undefined;
  bitquizMatchSessions: Map<string, InMemoryMatchSession> | undefined;
  bitquizChallenges: Map<string, InMemoryChallenge> | undefined;
  bitquizVisitorAnswered: Map<string, Set<string>> | undefined;
};

function getMemoryQuestionStore(): Map<string, QuestionSeed> {
  if (!globalForStore.bitquizQuestions) {
    globalForStore.bitquizQuestions = new Map(
      INITIAL_QUESTIONS.map((q) => [q.id, { ...q }])
    );
  }
  return globalForStore.bitquizQuestions;
}

function getMemorySessionStore(): Map<string, InMemoryMatchSession> {
  if (!globalForStore.bitquizMatchSessions) {
    globalForStore.bitquizMatchSessions = new Map();
  }
  return globalForStore.bitquizMatchSessions;
}

function getMemoryChallengeStore(): Map<string, InMemoryChallenge> {
  if (!globalForStore.bitquizChallenges) {
    globalForStore.bitquizChallenges = new Map();
  }
  return globalForStore.bitquizChallenges;
}

function getMemoryVisitorAnsweredStore(): Map<string, Set<string>> {
  if (!globalForStore.bitquizVisitorAnswered) {
    globalForStore.bitquizVisitorAnswered = new Map();
  }
  return globalForStore.bitquizVisitorAnswered;
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function generateChallengeSlug(): string {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  let slug = "";
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  for (let i = 0; i < 8; i++) {
    slug += alphabet[bytes[i] % alphabet.length];
  }
  return slug;
}

function calculateQuestionPoints(isCorrect: boolean, elapsedMs: number): number {
  if (!isCorrect) return 0;
  const maxMs = QUESTION_TIME_LIMIT_SECONDS * 1000;
  const clampedMs = Math.max(0, Math.min(elapsedMs, maxMs));
  const speedRatio = (maxMs - clampedMs) / maxMs;
  // 100 base points + up to 50 speed bonus points
  return 100 + Math.round(speedRatio * 50);
}

function toPublicQuestion(
  stack: string,
  resolved: SessionResolvedQuestion
): PublicQuestion {
  return {
    id: resolved.questionId,
    trackSlug: stack,
    difficulty: resolved.difficulty,
    prompt: resolved.prompt,
    codeSnippet: resolved.codeRendered,
    language: resolved.language,
    options: resolved.options,
    authorHandle: resolved.authorGithub,
  };
}

function resolveQuestionForSession(q: QuestionSeed): SessionResolvedQuestion {
  const resolvedVars = resolveVariables(q.variablesSchema);
  const renderedPrompt = renderTemplate(q.prompt, resolvedVars);
  const renderedCode = renderTemplate(q.codeTemplate, resolvedVars);
  const renderedExplanation = renderTemplate(q.explanation, resolvedVars);
  const renderedOptions: QuestionOptionRecord[] = q.options.map((opt) => ({
    id: opt.id,
    label: renderTemplate(opt.label, resolvedVars),
  }));

  const shuffled = shuffleOptions(renderedOptions, q.correctOptionId);

  return {
    questionId: q.id,
    prompt: renderedPrompt,
    codeRendered: renderedCode,
    language: q.language,
    difficulty: q.difficulty,
    options: shuffled.options,
    correctOptionId: shuffled.correctOptionId,
    explanation: renderedExplanation,
    docUrl: q.docUrl,
    authorGithub: q.authorGithub,
    resolvedVars,
  };
}

async function fetchApprovedQuestions(
  stack?: string
): Promise<QuestionSeed[]> {
  if (db) {
    try {
      const rows = stack && stack !== "all" && stack !== "relampago"
        ? await db
            .select()
            .from(questionsTable)
            .where(
              and(
                eq(questionsTable.stack, stack),
                eq(questionsTable.status, "approved")
              )
            )
        : await db
            .select()
            .from(questionsTable)
            .where(eq(questionsTable.status, "approved"));
      if (rows.length > 0) {
        return rows.map((r) => ({
          id: r.id,
          stack: r.stack as TrackSlug,
          difficulty: r.difficulty,
          codeTemplate: r.codeTemplate,
          variablesSchema: r.variablesSchema ?? null,
          language: r.language,
          prompt: r.prompt,
          options: r.options,
          correctOptionId: r.correctOptionId,
          explanation: r.explanation,
          docUrl: r.docUrl,
          authorGithub: r.authorGithub,
          status: r.status,
          timesShown: r.timesShown,
          timesCorrect: r.timesCorrect,
        }));
      }
    } catch {
      // Fall back to in-memory store if DB is unreachable
    }
  }

  return Array.from(getMemoryQuestionStore().values()).filter(
    (q) =>
      q.status === "approved" &&
      (!stack || stack === "all" || stack === "relampago" || q.stack === stack)
  );
}

async function getPreviouslyAnsweredIds(
  visitorId: string,
  userId?: string | null
): Promise<Set<string>> {
  const answered = new Set<string>();

  const memSet = getMemoryVisitorAnsweredStore().get(userId ?? visitorId);
  if (memSet) {
    for (const id of memSet) answered.add(id);
  }

  if (db) {
    try {
      const sessions = await db
        .select({ answers: matchSessionsTable.answers })
        .from(matchSessionsTable)
        .where(
          userId
            ? eq(matchSessionsTable.userId, userId)
            : eq(matchSessionsTable.visitorId, visitorId)
        );
      for (const s of sessions) {
        for (const qId of Object.keys(s.answers ?? {})) {
          answered.add(qId);
        }
      }
    } catch {
      // Ignore DB fallback errors
    }
  }

  return answered;
}

async function loadSessionById(
  sessionId: string
): Promise<InMemoryMatchSession | null> {
  const memSessions = getMemorySessionStore();
  let session = memSessions.get(sessionId);

  if (!session && db) {
    try {
      const [row] = await db
        .select()
        .from(matchSessionsTable)
        .where(eq(matchSessionsTable.id, sessionId));
      if (row) {
        session = {
          id: row.id,
          stack: row.stack,
          userId: row.userId,
          visitorId: row.visitorId,
          challengeSlug: row.challengeSlug ?? null,
          resolvedQuestions: row.resolvedQuestions,
          answers: row.answers ?? {},
          score: row.score,
          points: row.points,
          totalElapsedMs: row.totalElapsedMs,
          totalQuestions: row.totalQuestions,
          tabSwitches: row.tabSwitches,
          startedAt: row.startedAt.getTime(),
          finishedAt: row.finishedAt ? row.finishedAt.getTime() : null,
        };
        memSessions.set(session.id, session);
      }
    } catch {
      // Ignore DB error
    }
  }

  return session ?? null;
}

function computeTrackStats(
  track: TrackSeed,
  approvedQuestions: QuestionSeed[]
): PublicTrack {
  const trackQs = approvedQuestions.filter((q) => q.stack === track.slug);
  const difficultyCounts: Record<QuestionDifficulty, number> = {
    easy: 0,
    medium: 0,
    hard: 0,
  };
  let shown = 0;
  let correct = 0;
  for (const q of trackQs) {
    difficultyCounts[q.difficulty] += 1;
    shown += q.timesShown;
    correct += q.timesCorrect;
  }

  let predominantDifficulty: QuestionDifficulty = "medium";
  if (
    difficultyCounts.hard >= difficultyCounts.medium &&
    difficultyCounts.hard > difficultyCounts.easy
  ) {
    predominantDifficulty = "hard";
  } else if (
    difficultyCounts.easy > difficultyCounts.medium &&
    difficultyCounts.easy >= difficultyCounts.hard
  ) {
    predominantDifficulty = "easy";
  }

  return {
    ...track,
    questionCount: trackQs.length,
    avgAccuracy: shown > 0 ? Math.round((correct / shown) * 100) : 0,
    predominantDifficulty,
    difficultyCounts,
  };
}

export function getAllTracks(): PublicTrack[] {
  const allApproved = Array.from(getMemoryQuestionStore().values()).filter(
    (q) => q.status === "approved"
  );

  return INITIAL_TRACKS.slice()
    .sort((a, b) => a.order - b.order)
    .map((track) => computeTrackStats(track, allApproved));
}

export function getCatalogData(): {
  tracks: PublicTrack[];
  questions: CatalogQuestionSummary[];
} {
  const allApproved = Array.from(getMemoryQuestionStore().values()).filter(
    (q) => q.status === "approved"
  );
  const tracks = INITIAL_TRACKS.slice()
    .sort((a, b) => a.order - b.order)
    .map((track) => computeTrackStats(track, allApproved));

  const trackKeywordsMap = new Map(
    INITIAL_TRACKS.map((t) => [
      t.slug,
      `${t.title} ${t.description} ${t.keywords.join(" ")}`.toLowerCase(),
    ])
  );

  const questions: CatalogQuestionSummary[] = allApproved.map((q) => ({
    id: q.id,
    stack: q.stack,
    difficulty: q.difficulty,
    language: q.language,
    searchableText: `${trackKeywordsMap.get(q.stack) ?? ""} ${q.language} ${q.prompt} ${q.codeTemplate}`.toLowerCase(),
    timesShown: q.timesShown,
    timesCorrect: q.timesCorrect,
  }));

  return { tracks, questions };
}

export function getTrackBySlug(slug: string): PublicTrack | null {
  const track = INITIAL_TRACKS.find((t) => t.slug === slug);
  if (!track) return null;
  const allApproved = Array.from(getMemoryQuestionStore().values()).filter(
    (q) => q.status === "approved"
  );
  return computeTrackStats(track, allApproved);
}

/**
 * Starts a standard match_session for a track OR a filtered "relampago" match.
 */
export async function startQuizSession(params: {
  trackSlug: string;
  visitorId: string;
  userId?: string | null;
  filterStack?: string;
  difficulty?: QuestionDifficulty | "all";
  query?: string;
}): Promise<{
  sessionId: string;
  track: PublicTrack;
  timeLimitSeconds: number;
  questions: PublicQuestion[];
} | null> {
  const isRelampago = params.trackSlug === "relampago";
  const effectiveStack = isRelampago
    ? params.filterStack && params.filterStack !== "all"
      ? params.filterStack
      : "all"
    : params.trackSlug;

  const baseTrack = isRelampago
    ? ({
        slug: "javascript-typescript" as TrackSlug,
        title: "Desafio Relâmpago",
        description: "5 pegadinhas aleatórias selecionadas pelo seu filtro atual.",
        icon: "braces" as const,
        accentColor: "#D9F99D",
        order: 0,
        keywords: [],
        questionCount: QUESTIONS_PER_ROUND,
        avgAccuracy: 0,
        predominantDifficulty: "medium" as const,
        difficultyCounts: { easy: 0, medium: 0, hard: 0 },
      } satisfies PublicTrack)
    : getTrackBySlug(params.trackSlug);

  if (!baseTrack) return null;

  let approvedPool = await fetchApprovedQuestions(effectiveStack);

  if (params.difficulty && params.difficulty !== "all") {
    approvedPool = approvedPool.filter((q) => q.difficulty === params.difficulty);
  }

  if (params.query && params.query.trim().length > 0) {
    const qLower = params.query.trim().toLowerCase();
    const trackMap = new Map(
      INITIAL_TRACKS.map((t) => [
        t.slug,
        `${t.title} ${t.description} ${t.keywords.join(" ")}`.toLowerCase(),
      ])
    );
    approvedPool = approvedPool.filter((q) => {
      const hay = `${trackMap.get(q.stack) ?? ""} ${q.language} ${q.prompt} ${q.codeTemplate}`.toLowerCase();
      return hay.includes(qLower);
    });
  }

  if (approvedPool.length === 0) return null;

  const previouslyAnswered = await getPreviouslyAnsweredIds(
    params.visitorId,
    params.userId
  );

  const unseen = shuffleArray(
    approvedPool.filter((q) => !previouslyAnswered.has(q.id))
  );
  const seen = shuffleArray(
    approvedPool.filter((q) => previouslyAnswered.has(q.id))
  );

  const selected = [...unseen, ...seen].slice(0, QUESTIONS_PER_ROUND);
  const resolvedQuestions = selected.map(resolveQuestionForSession);

  const sessionStackKey = isRelampago ? "relampago" : params.trackSlug;
  const sessionId = crypto.randomUUID();
  const sessionRecord: InMemoryMatchSession = {
    id: sessionId,
    stack: sessionStackKey,
    userId: params.userId ?? null,
    visitorId: params.visitorId,
    challengeSlug: null,
    resolvedQuestions,
    answers: {},
    score: 0,
    points: 0,
    totalElapsedMs: 0,
    totalQuestions: resolvedQuestions.length,
    tabSwitches: 0,
    startedAt: Date.now(),
    finishedAt: null,
  };

  const memSessions = getMemorySessionStore();
  memSessions.set(sessionId, sessionRecord);
  if (memSessions.size > 500) {
    const oldestKey = memSessions.keys().next().value;
    if (oldestKey) memSessions.delete(oldestKey);
  }

  const memQuestions = getMemoryQuestionStore();
  for (const q of selected) {
    const stored = memQuestions.get(q.id);
    if (stored) stored.timesShown += 1;
  }

  if (db) {
    try {
      await db.insert(matchSessionsTable).values({
        id: sessionId,
        stack: sessionStackKey,
        userId: params.userId ?? null,
        visitorId: params.visitorId,
        challengeSlug: null,
        resolvedQuestions,
        answers: {},
        score: 0,
        points: 0,
        totalElapsedMs: 0,
        totalQuestions: resolvedQuestions.length,
        tabSwitches: 0,
      });

      for (const q of selected) {
        await db
          .update(questionsTable)
          .set({ timesShown: sql`${questionsTable.timesShown} + 1` })
          .where(eq(questionsTable.id, q.id));
      }
    } catch {
      // Fallback already persisted in memory
    }
  }

  return {
    sessionId,
    track: {
      ...baseTrack,
      questionCount: approvedPool.length,
    },
    timeLimitSeconds: QUESTION_TIME_LIMIT_SECONDS,
    questions: resolvedQuestions.map((rq) =>
      toPublicQuestion(sessionStackKey, rq)
    ),
  };
}

export async function validateQuizAnswer(params: {
  sessionId: string;
  questionId: string;
  selectedOptionId: OptionId | null;
  elapsedMs: number;
  timedOut?: boolean;
  tabSwitches?: number;
}): Promise<AnswerValidationResult | { error: string; status: number }> {
  const session = await loadSessionById(params.sessionId);
  if (!session) {
    return {
      error: "Sessão de partida não encontrada ou expirada.",
      status: 404,
    };
  }

  const resolvedQ = session.resolvedQuestions.find(
    (q) => q.questionId === params.questionId
  );
  if (!resolvedQ) {
    return { error: "Questão não pertence a esta sessão.", status: 400 };
  }

  if (
    typeof params.tabSwitches === "number" &&
    params.tabSwitches > session.tabSwitches
  ) {
    session.tabSwitches = params.tabSwitches;
  }

  const existing = session.answers[params.questionId];
  if (existing) {
    const answeredCount = Object.keys(session.answers).length;
    return {
      questionId: resolvedQ.questionId,
      selectedOptionId: existing.selectedOptionId,
      correctOptionId: resolvedQ.correctOptionId,
      isCorrect: existing.isCorrect,
      timedOut: existing.timedOut,
      elapsedMs: existing.elapsedMs,
      pointsEarned: existing.pointsEarned,
      explanation: resolvedQ.explanation,
      docUrl: resolvedQ.docUrl,
      authorHandle: resolvedQ.authorGithub,
      score: session.score,
      points: session.points,
      totalElapsedMs: session.totalElapsedMs,
      answeredCount,
      totalQuestions: session.totalQuestions,
      isFinished: answeredCount >= session.totalQuestions,
    };
  }

  const clampedElapsedMs = Math.max(
    0,
    Math.min(params.elapsedMs, QUESTION_TIME_LIMIT_SECONDS * 1000)
  );
  const timedOut = Boolean(params.timedOut) || params.selectedOptionId === null;
  const isCorrect =
    !timedOut && params.selectedOptionId === resolvedQ.correctOptionId;
  const pointsEarned = calculateQuestionPoints(isCorrect, clampedElapsedMs);

  if (isCorrect) {
    session.score += 1;
    session.points += pointsEarned;
    const storedQ = getMemoryQuestionStore().get(resolvedQ.questionId);
    if (storedQ) storedQ.timesCorrect += 1;
  }
  session.totalElapsedMs += clampedElapsedMs;

  session.answers[params.questionId] = {
    questionId: params.questionId,
    selectedOptionId: params.selectedOptionId,
    isCorrect,
    timedOut,
    elapsedMs: clampedElapsedMs,
    pointsEarned,
    answeredAt: Date.now(),
  };

  const visitorKey = session.userId ?? session.visitorId;
  const visitorStore = getMemoryVisitorAnsweredStore();
  if (!visitorStore.has(visitorKey)) {
    visitorStore.set(visitorKey, new Set());
  }
  visitorStore.get(visitorKey)!.add(params.questionId);

  const answeredCount = Object.keys(session.answers).length;
  const isFinished = answeredCount >= session.totalQuestions;
  if (isFinished && !session.finishedAt) {
    session.finishedAt = Date.now();
  }

  if (db) {
    try {
      await db
        .update(matchSessionsTable)
        .set({
          answers: session.answers,
          score: session.score,
          points: session.points,
          totalElapsedMs: session.totalElapsedMs,
          tabSwitches: session.tabSwitches,
          finishedAt: session.finishedAt ? new Date(session.finishedAt) : null,
        })
        .where(eq(matchSessionsTable.id, session.id));

      if (isCorrect) {
        await db
          .update(questionsTable)
          .set({ timesCorrect: sql`${questionsTable.timesCorrect} + 1` })
          .where(eq(questionsTable.id, resolvedQ.questionId));
      }
    } catch {
      // Fallback already updated in memory
    }
  }

  return {
    questionId: resolvedQ.questionId,
    selectedOptionId: params.selectedOptionId,
    correctOptionId: resolvedQ.correctOptionId,
    isCorrect,
    timedOut,
    elapsedMs: clampedElapsedMs,
    pointsEarned,
    explanation: resolvedQ.explanation,
    docUrl: resolvedQ.docUrl,
    authorHandle: resolvedQ.authorGithub,
    score: session.score,
    points: session.points,
    totalElapsedMs: session.totalElapsedMs,
    answeredCount,
    totalQuestions: session.totalQuestions,
    isFinished,
  };
}

// ==================== ASYNC CHALLENGES / DUEL (/vs/[slug]) ====================

async function loadChallengeRecord(
  slug: string
): Promise<InMemoryChallenge | null> {
  const mem = getMemoryChallengeStore();
  const cached = mem.get(slug);
  if (cached) return cached;

  if (db) {
    try {
      const [row] = await db
        .select()
        .from(challengesTable)
        .where(eq(challengesTable.slug, slug));
      if (row) {
        const record: InMemoryChallenge = {
          slug: row.slug,
          stack: row.stack,
          creatorSessionId: row.creatorSessionId,
          creatorUserId: row.creatorUserId,
          creatorHandle: row.creatorHandle,
          creatorScore: row.creatorScore,
          creatorPoints: row.creatorPoints,
          creatorTotalMs: row.creatorTotalMs,
          totalQuestions: row.totalQuestions,
          questionSnapshots: row.questionSnapshots,
          createdAt: row.createdAt.getTime(),
        };
        mem.set(slug, record);
        return record;
      }
    } catch {
      // Ignore DB fallback error
    }
  }

  return null;
}

export async function createChallengeFromSession(params: {
  sessionId: string;
  creatorUserId?: string | null;
  creatorHandle?: string | null;
}): Promise<{ slug: string } | { error: string; status: number }> {
  const session = await loadSessionById(params.sessionId);
  if (!session) {
    return { error: "Sessão da partida não encontrada.", status: 404 };
  }

  const slug = generateChallengeSlug();
  const handle = params.creatorHandle?.trim() || "Dev Anônimo";

  const record: InMemoryChallenge = {
    slug,
    stack: session.stack,
    creatorSessionId: session.id,
    creatorUserId: params.creatorUserId ?? session.userId ?? null,
    creatorHandle: handle,
    creatorScore: session.score,
    creatorPoints: session.points,
    creatorTotalMs: session.totalElapsedMs,
    totalQuestions: session.totalQuestions,
    questionSnapshots: session.resolvedQuestions,
    createdAt: Date.now(),
  };

  getMemoryChallengeStore().set(slug, record);

  if (db) {
    try {
      await db.insert(challengesTable).values({
        slug: record.slug,
        stack: record.stack,
        creatorSessionId: record.creatorSessionId,
        creatorUserId: record.creatorUserId,
        creatorHandle: record.creatorHandle,
        creatorScore: record.creatorScore,
        creatorPoints: record.creatorPoints,
        creatorTotalMs: record.creatorTotalMs,
        totalQuestions: record.totalQuestions,
        questionSnapshots: record.questionSnapshots,
      });
    } catch {
      // Fallback already persisted in memory
    }
  }

  return { slug };
}

function getTrackOrRelampago(stack: string): PublicTrack | null {
  if (stack === "relampago") {
    return {
      slug: "javascript-typescript",
      title: "Desafio Relâmpago",
      description: "5 pegadinhas aleatórias de múltiplas trilhas.",
      icon: "braces",
      accentColor: "#D9F99D",
      order: 0,
      keywords: [],
      questionCount: QUESTIONS_PER_ROUND,
      avgAccuracy: 0,
      predominantDifficulty: "medium",
      difficultyCounts: { easy: 0, medium: 0, hard: 0 },
    };
  }
  return getTrackBySlug(stack);
}

export async function getPublicChallenge(
  slug: string
): Promise<PublicChallenge | null> {
  const record = await loadChallengeRecord(slug);
  if (!record) return null;

  const track = getTrackOrRelampago(record.stack);
  if (!track) return null;

  return {
    slug: record.slug,
    stack: record.stack,
    track,
    creatorHandle: record.creatorHandle,
    creatorScore: record.creatorScore,
    creatorPoints: record.creatorPoints,
    creatorTotalMs: record.creatorTotalMs,
    totalQuestions: record.totalQuestions,
    createdAt: new Date(record.createdAt).toISOString(),
  };
}

export async function startChallengeSession(params: {
  slug: string;
  visitorId: string;
  userId?: string | null;
}): Promise<{
  sessionId: string;
  track: PublicTrack;
  challenge: PublicChallenge;
  timeLimitSeconds: number;
  questions: PublicQuestion[];
} | null> {
  const record = await loadChallengeRecord(params.slug);
  if (!record) return null;

  const track = getTrackOrRelampago(record.stack);
  if (!track) return null;

  // Use the exact same resolved questions & dynamic variable snapshots from the creator!
  const resolvedQuestions = record.questionSnapshots;
  const sessionId = crypto.randomUUID();

  const sessionRecord: InMemoryMatchSession = {
    id: sessionId,
    stack: record.stack,
    userId: params.userId ?? null,
    visitorId: params.visitorId,
    challengeSlug: record.slug,
    resolvedQuestions,
    answers: {},
    score: 0,
    points: 0,
    totalElapsedMs: 0,
    totalQuestions: resolvedQuestions.length,
    tabSwitches: 0,
    startedAt: Date.now(),
    finishedAt: null,
  };

  getMemorySessionStore().set(sessionId, sessionRecord);

  if (db) {
    try {
      await db.insert(matchSessionsTable).values({
        id: sessionId,
        stack: record.stack,
        userId: params.userId ?? null,
        visitorId: params.visitorId,
        challengeSlug: record.slug,
        resolvedQuestions,
        answers: {},
        score: 0,
        points: 0,
        totalElapsedMs: 0,
        totalQuestions: resolvedQuestions.length,
        tabSwitches: 0,
      });
    } catch {
      // Fallback already persisted in memory
    }
  }

  return {
    sessionId,
    track,
    challenge: {
      slug: record.slug,
      stack: record.stack,
      track,
      creatorHandle: record.creatorHandle,
      creatorScore: record.creatorScore,
      creatorPoints: record.creatorPoints,
      creatorTotalMs: record.creatorTotalMs,
      totalQuestions: record.totalQuestions,
      createdAt: new Date(record.createdAt).toISOString(),
    },
    timeLimitSeconds: QUESTION_TIME_LIMIT_SECONDS,
    questions: resolvedQuestions.map((rq) => toPublicQuestion(record.stack, rq)),
  };
}

// ==================== WEEKLY RANKING (/ranking) ====================

const DEMO_LOCAL_RANKING: Omit<WeeklyRankingEntry, "rank">[] = [
  {
    userId: "demo-1",
    githubHandle: "@carol_css",
    name: "Carol Silva",
    image: null,
    totalPoints: 2140,
    accuracy: 93,
    matchesPlayed: 3,
    totalCorrect: 14,
    totalAnswered: 15,
  },
  {
    userId: "demo-2",
    githubHandle: "@vitor_js",
    name: "Vitor Almeida",
    image: null,
    totalPoints: 1890,
    accuracy: 87,
    matchesPlayed: 3,
    totalCorrect: 13,
    totalAnswered: 15,
  },
  {
    userId: "demo-3",
    githubHandle: "@marina_dba",
    name: "Marina Costa",
    image: null,
    totalPoints: 1420,
    accuracy: 90,
    matchesPlayed: 2,
    totalCorrect: 9,
    totalAnswered: 10,
  },
  {
    userId: "demo-4",
    githubHandle: "@diego_git",
    name: "Diego Santos",
    image: null,
    totalPoints: 1180,
    accuracy: 80,
    matchesPlayed: 2,
    totalCorrect: 8,
    totalAnswered: 10,
  },
  {
    userId: "demo-5",
    githubHandle: "@fernanda_ts",
    name: "Fernanda Rocha",
    image: null,
    totalPoints: 690,
    accuracy: 100,
    matchesPlayed: 1,
    totalCorrect: 5,
    totalAnswered: 5,
  },
];

export async function getWeeklyRanking(): Promise<{
  entries: WeeklyRankingEntry[];
  source: "database" | "local-preview";
}> {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  if (db) {
    try {
      const rows = await db
        .select({
          userId: matchSessionsTable.userId,
          score: matchSessionsTable.score,
          points: matchSessionsTable.points,
          totalQuestions: matchSessionsTable.totalQuestions,
          finishedAt: matchSessionsTable.finishedAt,
          userName: userTable.name,
          userImage: userTable.image,
          githubHandle: userTable.githubHandle,
        })
        .from(matchSessionsTable)
        .innerJoin(userTable, eq(matchSessionsTable.userId, userTable.id))
        .where(gte(matchSessionsTable.startedAt, sevenDaysAgo));

      const agg = new Map<
        string,
        {
          userId: string;
          githubHandle: string;
          name: string;
          image: string | null;
          totalPoints: number;
          totalCorrect: number;
          totalAnswered: number;
          matchesPlayed: number;
        }
      >();

      for (const row of rows) {
        if (!row.userId || !row.finishedAt) continue;
        const rawHandle = row.githubHandle ?? row.userName ?? "dev";
        const formattedHandle = rawHandle.startsWith("@")
          ? rawHandle
          : `@${rawHandle}`;

        const current = agg.get(row.userId) ?? {
          userId: row.userId,
          githubHandle: formattedHandle,
          name: row.userName,
          image: row.userImage ?? null,
          totalPoints: 0,
          totalCorrect: 0,
          totalAnswered: 0,
          matchesPlayed: 0,
        };

        current.totalPoints += row.points;
        current.totalCorrect += row.score;
        current.totalAnswered += row.totalQuestions;
        current.matchesPlayed += 1;
        agg.set(row.userId, current);
      }

      const sorted = Array.from(agg.values())
        .map((item) => ({
          ...item,
          accuracy:
            item.totalAnswered > 0
              ? Math.round((item.totalCorrect / item.totalAnswered) * 100)
              : 0,
        }))
        .sort((a, b) => {
          if (b.totalPoints !== a.totalPoints) {
            return b.totalPoints - a.totalPoints;
          }
          return b.accuracy - a.accuracy;
        })
        .slice(0, 20)
        .map((item, idx) => ({
          rank: idx + 1,
          ...item,
        }));

      return { entries: sorted, source: "database" };
    } catch {
      // Fall through to local preview if DB unavailable
    }
  }

  return {
    entries: DEMO_LOCAL_RANKING.map((item, idx) => ({
      rank: idx + 1,
      ...item,
    })),
    source: "local-preview",
  };
}

// ==================== ADMIN & COMMUNITY SUBMISSION HELPERS ====================

export async function listAllQuestionsForAdmin(): Promise<QuestionSeed[]> {
  if (db) {
    try {
      const rows = await db.select().from(questionsTable);
      if (rows.length > 0) {
        return rows.map((r) => ({
          id: r.id,
          stack: r.stack as TrackSlug,
          difficulty: r.difficulty,
          codeTemplate: r.codeTemplate,
          variablesSchema: r.variablesSchema ?? null,
          language: r.language,
          prompt: r.prompt,
          options: r.options,
          correctOptionId: r.correctOptionId,
          explanation: r.explanation,
          docUrl: r.docUrl,
          authorGithub: r.authorGithub,
          status: r.status,
          timesShown: r.timesShown,
          timesCorrect: r.timesCorrect,
        }));
      }
    } catch {
      // Fall back to memory
    }
  }

  return Array.from(getMemoryQuestionStore().values());
}

export async function setQuestionStatus(
  id: string,
  status: QuestionStatus
): Promise<QuestionSeed | null> {
  const mem = getMemoryQuestionStore();
  const existing = mem.get(id);
  if (existing) {
    existing.status = status;
  }

  if (db) {
    try {
      await db
        .update(questionsTable)
        .set({ status })
        .where(eq(questionsTable.id, id));
    } catch {
      // Ignore DB fallback error
    }
  }

  return existing ?? null;
}

export async function removeQuestionById(id: string): Promise<boolean> {
  const mem = getMemoryQuestionStore();
  const existed = mem.delete(id);

  if (db) {
    try {
      await db.delete(questionsTable).where(eq(questionsTable.id, id));
      return true;
    } catch {
      // Fall back to memory result
    }
  }

  return existed;
}

export interface ImportQuestionInput {
  id?: string;
  stack: TrackSlug;
  difficulty: QuestionDifficulty;
  codeTemplate: string;
  variablesSchema?: VariablesSchema | null;
  language?: QuestionLanguage;
  prompt: string;
  options: QuestionOptionRecord[];
  correctOptionId: OptionId;
  explanation: string;
  docUrl: string;
  authorGithub: string;
  status?: QuestionStatus;
}

function inferLanguageFromStack(stack: string): QuestionLanguage {
  if (stack === "fundamentos-web") return "css";
  if (stack === "react-nextjs") return "jsx";
  if (stack === "sql-banco-de-dados") return "sql";
  if (stack === "python-algoritmos") return "python";
  if (stack === "git-linux-docker") return "bash";
  if (stack === "seguranca-arquitetura") return "json";
  return "typescript";
}

export async function importQuestionsBatch(
  items: ImportQuestionInput[],
  defaultStatus: QuestionStatus = "approved"
): Promise<{ imported: number; ids: string[] }> {
  const mem = getMemoryQuestionStore();
  const ids: string[] = [];

  for (const item of items) {
    const id = item.id?.trim() || `q-${crypto.randomUUID().slice(0, 8)}`;
    const record: QuestionSeed = {
      id,
      stack: item.stack,
      difficulty: item.difficulty,
      codeTemplate: item.codeTemplate,
      variablesSchema: item.variablesSchema ?? null,
      language: item.language ?? inferLanguageFromStack(item.stack),
      prompt: item.prompt,
      options: item.options,
      correctOptionId: item.correctOptionId,
      explanation: item.explanation,
      docUrl: item.docUrl,
      authorGithub: item.authorGithub.startsWith("@")
        ? item.authorGithub
        : `@${item.authorGithub}`,
      status: item.status ?? defaultStatus,
      timesShown: 0,
      timesCorrect: 0,
    };

    mem.set(id, record);
    ids.push(id);

    if (db) {
      try {
        await db
          .insert(questionsTable)
          .values(record)
          .onConflictDoUpdate({
            target: questionsTable.id,
            set: {
              stack: record.stack,
              difficulty: record.difficulty,
              codeTemplate: record.codeTemplate,
              variablesSchema: record.variablesSchema,
              language: record.language,
              prompt: record.prompt,
              options: record.options,
              correctOptionId: record.correctOptionId,
              explanation: record.explanation,
              docUrl: record.docUrl,
              authorGithub: record.authorGithub,
              status: record.status,
            },
          });
      } catch {
        // Fallback already stored in memory
      }
    }
  }

  return { imported: ids.length, ids };
}

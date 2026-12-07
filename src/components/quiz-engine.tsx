"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Coffee,
  ExternalLink,
  EyeOff,
  Gauge,
  Loader2,
  RotateCcw,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Swords,
  Target,
  Trophy,
  UserCheck,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CodeBlock } from "@/components/code-block";
import { CoffeeModal } from "@/components/coffee-modal";
import { TrackIconBadge } from "@/components/track-icon-badge";
import { signInWithGithub } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type { OptionId } from "@/db/seed-data";
import type {
  AnswerValidationResult,
  PublicChallenge,
  PublicQuestion,
  PublicTrack,
} from "@/lib/quiz-service";

interface QuizStartOverride {
  trackSlug: string;
  filterStack?: string;
  difficulty?: "all" | "easy" | "medium" | "hard";
  query?: string;
}

interface QuizEngineProps {
  track: PublicTrack;
  challenge?: PublicChallenge;
  startOverride?: QuizStartOverride;
}

type Phase = "intro" | "playing" | "results";

interface AnsweredRecord {
  question: PublicQuestion;
  result: AnswerValidationResult;
}

const DIFFICULTY_LABEL: Record<PublicQuestion["difficulty"], string> = {
  easy: "Fácil",
  medium: "Médio",
  hard: "Difícil",
};

const OPTION_LETTERS: Record<OptionId, string> = {
  a: "A",
  b: "B",
  c: "C",
  d: "D",
};

function formatSeconds(ms: number): string {
  return `${(ms / 1000).toFixed(1)}s`;
}

export function QuizEngine({
  track,
  challenge,
  startOverride,
}: QuizEngineProps) {
  const [phase, setPhase] = React.useState<Phase>("intro");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Session state
  const [sessionId, setSessionId] = React.useState<string | null>(null);
  const [timeLimit, setTimeLimit] = React.useState(15);
  const [questions, setQuestions] = React.useState<PublicQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = React.useState(0);

  // Per-question state
  const [secondsLeft, setSecondsLeft] = React.useState(15);
  const [submitting, setSubmitting] = React.useState(false);
  const [currentFeedback, setCurrentFeedback] =
    React.useState<AnswerValidationResult | null>(null);
  const [history, setHistory] = React.useState<AnsweredRecord[]>([]);

  // Anti-cheat telemetry
  const [tabSwitches, setTabSwitches] = React.useState(0);
  const [cheatBannerVisible, setCheatBannerVisible] = React.useState(false);
  const lastSwitchAtRef = React.useRef(0);
  const questionStartTimeRef = React.useRef<number>(0);
  const submittedForQuestionRef = React.useRef<string | null>(null);

  // Results actions: Coffee modal, Challenge share link, Auth invite
  const [coffeeOpen, setCoffeeOpen] = React.useState(false);
  const [creatingChallenge, setCreatingChallenge] = React.useState(false);
  const [challengeCopiedUrl, setChallengeCopiedUrl] = React.useState<
    string | null
  >(null);
  const [isLoggedIn, setIsLoggedIn] = React.useState(false);
  const [oauthConfigured, setOauthConfigured] = React.useState(false);
  const [signingIn, setSigningIn] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    fetch("/api/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { configured?: boolean; user?: unknown } | null) => {
        if (!active || !data) return;
        setIsLoggedIn(Boolean(data.user));
        setOauthConfigured(Boolean(data.configured));
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, []);

  const currentQuestion = questions[currentIndex] ?? null;

  async function handleStartQuiz() {
    setLoading(true);
    setError(null);
    setChallengeCopiedUrl(null);
    try {
      const endpoint = challenge
        ? `/api/challenges/${encodeURIComponent(challenge.slug)}/start`
        : "/api/quiz/start";

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: challenge
          ? undefined
          : JSON.stringify(
              startOverride ?? {
                trackSlug: track.slug,
              }
            ),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Não foi possível iniciar o simulado.");
      }

      const data: {
        sessionId: string;
        timeLimitSeconds: number;
        questions: PublicQuestion[];
      } = await res.json();

      setSessionId(data.sessionId);
      setTimeLimit(data.timeLimitSeconds);
      setQuestions(data.questions);
      setCurrentIndex(0);
      setSecondsLeft(data.timeLimitSeconds);
      setCurrentFeedback(null);
      setHistory([]);
      setTabSwitches(0);
      setCheatBannerVisible(false);
      submittedForQuestionRef.current = null;
      questionStartTimeRef.current = Date.now();
      setPhase("playing");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro inesperado ao iniciar."
      );
    } finally {
      setLoading(false);
    }
  }

  const submitAnswer = React.useCallback(
    async (optionId: OptionId | null, timedOut = false) => {
      if (!sessionId || !currentQuestion) return;
      if (submittedForQuestionRef.current === currentQuestion.id) return;

      submittedForQuestionRef.current = currentQuestion.id;
      setSubmitting(true);
      setError(null);

      const elapsedMs = Date.now() - questionStartTimeRef.current;

      try {
        const res = await fetch("/api/quiz/answer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId,
            questionId: currentQuestion.id,
            selectedOptionId: optionId,
            elapsedMs,
            timedOut,
            tabSwitches,
          }),
        });

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error ?? "Erro ao validar resposta.");
        }

        const result: AnswerValidationResult = await res.json();
        setCurrentFeedback(result);
        setHistory((prev) => [...prev, { question: currentQuestion, result }]);
      } catch (err) {
        submittedForQuestionRef.current = null;
        setError(
          err instanceof Error ? err.message : "Erro ao validar resposta."
        );
      } finally {
        setSubmitting(false);
      }
    },
    [sessionId, currentQuestion, tabSwitches]
  );

  // Countdown timer (15s per question)
  React.useEffect(() => {
    if (
      phase !== "playing" ||
      !currentQuestion ||
      currentFeedback ||
      submitting
    ) {
      return;
    }

    if (secondsLeft <= 0) {
      void submitAnswer(null, true);
      return;
    }

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [
    phase,
    currentQuestion,
    currentFeedback,
    submitting,
    secondsLeft,
    submitAnswer,
  ]);

  // Light Anti-Cheat: detect tab switch or window blur during active countdown
  React.useEffect(() => {
    if (phase !== "playing" || currentFeedback) return;

    function registerSwitch() {
      const now = Date.now();
      if (now - lastSwitchAtRef.current < 800) return;
      lastSwitchAtRef.current = now;
      setTabSwitches((prev) => prev + 1);
      setCheatBannerVisible(true);
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        registerSwitch();
      }
    }

    function handleWindowBlur() {
      registerSwitch();
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
    };
  }, [phase, currentFeedback]);

  function handleNextQuestion() {
    if (currentIndex + 1 >= questions.length) {
      setPhase("results");
      return;
    }

    setCurrentIndex((prev) => prev + 1);
    setSecondsLeft(timeLimit);
    setCurrentFeedback(null);
    setCheatBannerVisible(false);
    submittedForQuestionRef.current = null;
    questionStartTimeRef.current = Date.now();
  }

  async function handleCreateChallengeLink() {
    if (!sessionId) return;
    setCreatingChallenge(true);
    setError(null);
    try {
      const res = await fetch("/api/challenges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Não foi possível criar o desafio.");
      }
      const data: { slug: string; url: string } = await res.json();
      const fullUrl = `${window.location.origin}${data.url}`;
      try {
        await navigator.clipboard.writeText(fullUrl);
      } catch {
        // Ignore clipboard errors in non-HTTPS contexts
      }
      setChallengeCopiedUrl(fullUrl);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao gerar link de desafio."
      );
    } finally {
      setCreatingChallenge(false);
    }
  }

  // ==================== PHASE 1: INTRO / DUEL BRIEFING ====================
  if (phase === "intro") {
    return (
      <div className="mx-auto w-full max-w-2xl">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-[#9CA3AF] transition-colors hover:text-[#F9FAFB]"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar às trilhas
        </Link>

        <div className="rounded-3xl border border-[#1F2937] bg-[#111827] p-6 shadow-2xl sm:p-8">
          <div className="flex flex-wrap items-center gap-2.5">
            {challenge ? (
              <Badge variant="solid">
                <Swords className="h-3.5 w-3.5" />
                Modo Duel • Desafio Assíncrono
              </Badge>
            ) : (
              <Badge>
                <Sparkles className="h-3.5 w-3.5" />
                Simulado Cronometrado
              </Badge>
            )}
            <Badge variant="secondary">
              {challenge ? challenge.totalQuestions : track.questionCount}{" "}
              pegadinhas • 15s cada
            </Badge>
          </div>

          <div className="mt-5 flex items-center gap-3.5">
            <TrackIconBadge
              slug={
                startOverride?.trackSlug === "relampago" &&
                (!startOverride.filterStack ||
                  startOverride.filterStack === "all")
                  ? "relampago"
                  : track.slug
              }
            />
            <h1 className="text-2xl font-black tracking-tight text-[#F9FAFB] sm:text-3xl">
              {challenge ? `Desafio de ${challenge.creatorHandle}` : track.title}
            </h1>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
            {challenge
              ? `Você vai responder exatamente as mesmas ${challenge.totalQuestions} pegadinhas da trilha ${track.title} (com os mesmos valores dinâmicos) para tentar bater o placar abaixo.`
              : track.description}
          </p>

          {/* Duel Target Score Box */}
          {challenge && (
            <div className="mt-5 grid grid-cols-3 gap-3 rounded-2xl border border-[#D9F99D]/25 bg-[#0B0F17] p-4">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#9CA3AF]">
                  Acertos a bater
                </p>
                <p className="mt-1 font-mono text-xl font-black text-[#D9F99D]">
                  {challenge.creatorScore}/{challenge.totalQuestions}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#9CA3AF]">
                  Pontuação
                </p>
                <p className="mt-1 font-mono text-xl font-black text-[#F9FAFB]">
                  {challenge.creatorPoints} pts
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#9CA3AF]">
                  Tempo total
                </p>
                <p className="mt-1 font-mono text-xl font-black text-[#F9FAFB]">
                  {formatSeconds(challenge.creatorTotalMs)}
                </p>
              </div>
            </div>
          )}

          {/* Anti-cheat warning box */}
          <div className="mt-6 rounded-2xl border border-amber-500/25 bg-amber-500/5 p-4">
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
              <div>
                <h2 className="text-sm font-bold text-amber-200">
                  Modo Foco (Anti-Cola Leve Ativo)
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#9CA3AF]">
                  Cada questão tem{" "}
                  <strong className="text-[#F9FAFB]">15 segundos</strong> e é
                  validada 100% no servidor. Trocas de aba ou perda de foco na
                  janela durante a contagem são detectadas e registradas no seu
                  Raio-X final.
                </p>
              </div>
            </div>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs text-[#9CA3AF]">
              Sem login necessário • Feedback imediato com documentação oficial
            </span>
            <Button
              type="button"
              size="lg"
              onClick={handleStartQuiz}
              disabled={loading}
              className="w-full sm:w-auto"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Preparando...
                </>
              ) : (
                <>
                  {challenge ? "Aceitar Desafio" : "Iniciar Simulado"}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== PHASE 3: RAIO-X FINAL DA PARTIDA ====================
  if (phase === "results") {
    const total = questions.length;
    const score = history.filter((h) => h.result.isCorrect).length;
    const lastResult = history[history.length - 1]?.result;
    const totalPoints =
      lastResult?.points ??
      history.reduce((acc, h) => acc + h.result.pointsEarned, 0);
    const totalElapsedMs =
      lastResult?.totalElapsedMs ??
      history.reduce((acc, h) => acc + h.result.elapsedMs, 0);
    const avgElapsedMs = total > 0 ? Math.round(totalElapsedMs / total) : 0;
    const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;

    const missedItems = history.filter((h) => !h.result.isCorrect);

    // Duel comparison logic
    let duelOutcome: "win" | "draw" | "loss" | null = null;
    if (challenge) {
      if (
        score > challenge.creatorScore ||
        (score === challenge.creatorScore &&
          totalElapsedMs < challenge.creatorTotalMs)
      ) {
        duelOutcome = "win";
      } else if (
        score === challenge.creatorScore &&
        totalElapsedMs === challenge.creatorTotalMs
      ) {
        duelOutcome = "draw";
      } else {
        duelOutcome = "loss";
      }
    }

    const headline =
      duelOutcome === "win"
        ? `Você venceu ${challenge?.creatorHandle}!`
        : duelOutcome === "draw"
          ? `Empate técnico com ${challenge?.creatorHandle}!`
          : duelOutcome === "loss"
            ? `${challenge?.creatorHandle} levou essa por pouco!`
            : accuracy === 100
              ? "Gabaritou! Nível Sênior desbloqueado."
              : accuracy >= 60
                ? "Bom desempenho! Você domina a base."
                : "Ótimo treino! Cada pegadinha é um bit a mais.";

    return (
      <>
        <div className="mx-auto w-full max-w-3xl space-y-6">
          {/* Main Raio-X Header Card */}
          <div className="rounded-3xl border border-[#1F2937] bg-[#111827] p-6 shadow-2xl sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Badge>Raio-X Final • {track.title}</Badge>
              {tabSwitches === 0 ? (
                <Badge variant="success">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Foco 100% limpo
                </Badge>
              ) : (
                <Badge variant="warning">
                  <EyeOff className="h-3.5 w-3.5" />
                  {tabSwitches} troca{tabSwitches > 1 ? "s" : ""} de aba
                  detectada{tabSwitches > 1 ? "s" : ""}
                </Badge>
              )}
            </div>

            <h1 className="mt-5 text-2xl font-black tracking-tight text-[#F9FAFB] sm:text-3xl">
              {headline}
            </h1>
            <p className="mt-1.5 text-sm text-[#9CA3AF]">
              Confira suas métricas detalhadas, revise onde errou e desafie
              outros devs com exatamente as mesmas questões.
            </p>

            {/* 3 KPI Metric Cards */}
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#D9F99D]/25 bg-[#D9F99D]/10 p-4">
                <div className="flex items-center gap-1.5 text-xs font-medium text-[#D9F99D]">
                  <Trophy className="h-3.5 w-3.5" />
                  Pontuação Total
                </div>
                <p className="mt-1.5 font-mono text-2xl font-black text-[#D9F99D]">
                  {totalPoints}{" "}
                  <span className="text-xs font-semibold opacity-80">pts</span>
                </p>
                <p className="mt-0.5 font-mono text-xs text-[#E5E7EB]">
                  {score}/{total} acertos
                </p>
              </div>

              <div className="rounded-2xl border border-[#1F2937] bg-[#0B0F17] p-4">
                <div className="flex items-center gap-1.5 text-xs font-medium text-[#9CA3AF]">
                  <Gauge className="h-3.5 w-3.5 text-[#D9F99D]" />
                  Tempo Médio / Questão
                </div>
                <p className="mt-1.5 font-mono text-2xl font-black text-[#F9FAFB]">
                  {formatSeconds(avgElapsedMs)}
                </p>
                <p className="mt-0.5 font-mono text-xs text-[#9CA3AF]">
                  Total: {formatSeconds(totalElapsedMs)}
                </p>
              </div>

              <div className="rounded-2xl border border-[#1F2937] bg-[#0B0F17] p-4">
                <div className="flex items-center gap-1.5 text-xs font-medium text-[#9CA3AF]">
                  <Target className="h-3.5 w-3.5 text-[#D9F99D]" />
                  Precisão
                </div>
                <p className="mt-1.5 font-mono text-2xl font-black text-[#F9FAFB]">
                  {accuracy}%
                </p>
                <p className="mt-0.5 font-mono text-xs text-[#9CA3AF]">
                  {missedItems.length === 0
                    ? "Zero erros!"
                    : `${missedItems.length} para revisar`}
                </p>
              </div>
            </div>

            {/* Side-by-Side Duel Comparison */}
            {challenge && (
              <div className="mt-5 rounded-2xl border border-[#1F2937] bg-[#0B0F17] p-5">
                <div className="mb-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#D9F99D]">
                    <Swords className="h-3.5 w-3.5" />
                    Placar Comparativo do Duel
                  </span>
                  <Badge
                    variant={
                      duelOutcome === "win"
                        ? "solid"
                        : duelOutcome === "draw"
                          ? "warning"
                          : "secondary"
                    }
                  >
                    {duelOutcome === "win"
                      ? "🏆 Vitória"
                      : duelOutcome === "draw"
                        ? "🤝 Empate"
                        : "⚡ Tente novamente"}
                  </Badge>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div
                    className={cn(
                      "rounded-xl border p-4",
                      duelOutcome === "win"
                        ? "border-[#D9F99D]/50 bg-[#D9F99D]/10"
                        : "border-[#1F2937] bg-[#111827]"
                    )}
                  >
                    <p className="text-xs font-semibold text-[#9CA3AF]">
                      Você (Desafiante)
                    </p>
                    <p className="mt-1 font-mono text-xl font-black text-[#F9FAFB]">
                      {score}/{total}{" "}
                      <span className="text-xs font-normal text-[#D9F99D]">
                        ({totalPoints} pts)
                      </span>
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-[#9CA3AF]">
                      Tempo total: {formatSeconds(totalElapsedMs)}
                    </p>
                  </div>

                  <div
                    className={cn(
                      "rounded-xl border p-4",
                      duelOutcome === "loss"
                        ? "border-[#D9F99D]/50 bg-[#D9F99D]/10"
                        : "border-[#1F2937] bg-[#111827]"
                    )}
                  >
                    <p className="text-xs font-semibold text-[#9CA3AF]">
                      {challenge.creatorHandle} (Criador)
                    </p>
                    <p className="mt-1 font-mono text-xl font-black text-[#F9FAFB]">
                      {challenge.creatorScore}/{challenge.totalQuestions}{" "}
                      <span className="text-xs font-normal text-[#D9F99D]">
                        ({challenge.creatorPoints} pts)
                      </span>
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-[#9CA3AF]">
                      Tempo total: {formatSeconds(challenge.creatorTotalMs)}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons Row */}
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#1F2937] pt-6">
              <Button
                type="button"
                onClick={handleCreateChallengeLink}
                disabled={creatingChallenge || !sessionId}
              >
                {creatingChallenge ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Gerando link...
                  </>
                ) : challengeCopiedUrl ? (
                  <>
                    <Check className="h-4 w-4" />
                    Link de Desafio Copiado!
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4" />
                    Desafiar um Dev (Copiar Link)
                  </>
                )}
              </Button>

              <Button
                type="button"
                variant="secondary"
                onClick={handleStartQuiz}
                disabled={loading}
              >
                <RotateCcw className="h-4 w-4" />
                Jogar novamente
              </Button>

              <Link
                href="/"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#1F2937] bg-[#0B0F17] px-4 text-sm font-semibold text-[#F9FAFB] transition-colors hover:border-[#374151]"
              >
                Outras trilhas
              </Link>

              <button
                type="button"
                onClick={() => setCoffeeOpen(true)}
                className="ml-auto inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#1F2937] bg-[#0B0F17] px-4 text-sm font-medium text-[#F9FAFB] transition-colors hover:border-[#D9F99D]/40 hover:text-[#D9F99D] cursor-pointer"
              >
                <Coffee className="h-4 w-4 text-[#D9F99D]" />
                ☕ Pague-me um Café
              </button>
            </div>

            {challengeCopiedUrl && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D9F99D]/30 bg-[#D9F99D]/10 px-4 py-2.5 text-xs text-[#D9F99D]">
                <span className="truncate font-mono">{challengeCopiedUrl}</span>
                <Link
                  href={challengeCopiedUrl.replace(
                    typeof window !== "undefined" ? window.location.origin : "",
                    ""
                  )}
                  className="font-bold underline hover:opacity-90"
                >
                  Abrir Duel →
                </Link>
              </div>
            )}

            {error && (
              <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                {error}
              </div>
            )}

            {/* Discreet Ranking Banner for Unauthenticated Visitors */}
            {!isLoggedIn && (
              <div className="mt-5 flex flex-col items-start justify-between gap-3 rounded-2xl border border-[#1F2937] bg-[#0B0F17]/80 px-4 py-3.5 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2.5 text-xs text-[#9CA3AF]">
                  <Trophy className="h-4 w-4 shrink-0 text-[#D9F99D]" />
                  <span>
                    Entre com GitHub para salvar seus{" "}
                    <strong className="text-[#F9FAFB]">
                      {totalPoints} pontos
                    </strong>{" "}
                    no ranking semanal e aparecer no Top 20!
                  </span>
                </div>

                {oauthConfigured ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    disabled={signingIn}
                    onClick={async () => {
                      setSigningIn(true);
                      try {
                        await signInWithGithub();
                      } finally {
                        setSigningIn(false);
                      }
                    }}
                    className="shrink-0 border-[#1F2937] hover:border-[#D9F99D]/50 hover:text-[#D9F99D]"
                  >
                    {signingIn ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : null}
                    Entrar com GitHub
                  </Button>
                ) : (
                  <Link
                    href="/ranking"
                    className="shrink-0 font-mono text-xs font-semibold text-[#D9F99D] hover:underline"
                  >
                    Ver Ranking →
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* Highlighted Mistakes Section */}
          {missedItems.length > 0 && (
            <div className="space-y-3">
              <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-red-300">
                <AlertTriangle className="h-4 w-4" />
                Pontos para Revisar ({missedItems.length})
              </h2>

              {missedItems.map(({ question, result }) => (
                <div
                  key={`missed-${question.id}`}
                  className="rounded-2xl border border-red-500/30 bg-red-500/[0.04] p-5"
                >
                  <div className="flex items-start gap-3">
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
                    <div className="flex-1">
                      <p className="text-sm font-bold text-[#F9FAFB]">
                        {question.prompt}
                      </p>
                      <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[#E5E7EB]">
                        {result.explanation}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-red-500/20 pt-3 text-xs text-[#9CA3AF]">
                    <span className="inline-flex items-center gap-1 font-mono">
                      <UserCheck className="h-3.5 w-3.5 text-[#D9F99D]" />
                      Criada por {result.authorHandle}
                    </span>
                    <a
                      href={result.docUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9F99D]/30 bg-[#D9F99D]/10 px-3 py-1.5 font-semibold text-[#D9F99D] transition-colors hover:bg-[#D9F99D]/20"
                    >
                      Abrir documentação oficial
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Full Detailed Review */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#9CA3AF]">
              Raio-X Completo ({history.length} questões)
            </h2>

            {history.map(({ question, result }, idx) => (
              <div
                key={question.id}
                className="rounded-2xl border border-[#1F2937] bg-[#111827] p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    {result.isCorrect ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#D9F99D]" />
                    ) : (
                      <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
                    )}
                    <div>
                      <p className="text-sm font-semibold text-[#F9FAFB]">
                        {idx + 1}. {question.prompt}
                      </p>
                      <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[#9CA3AF]">
                        {result.explanation}
                      </p>
                    </div>
                  </div>

                  <span className="shrink-0 font-mono text-xs text-[#9CA3AF]">
                    {formatSeconds(result.elapsedMs)}
                    {result.pointsEarned > 0
                      ? ` • +${result.pointsEarned}pts`
                      : ""}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#1F2937]/70 pt-3 text-xs text-[#9CA3AF]">
                  <span className="inline-flex items-center gap-1 font-mono">
                    <UserCheck className="h-3.5 w-3.5 text-[#D9F99D]" />
                    Criada por {result.authorHandle}
                  </span>
                  <a
                    href={result.docUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#D9F99D] hover:underline"
                  >
                    Documentação oficial
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

        <CoffeeModal open={coffeeOpen} onClose={() => setCoffeeOpen(false)} />
      </>
    );
  }

  // ==================== PHASE 2: ACTIVE GAMEPLAY ====================
  if (!currentQuestion) return null;

  const progressPercent =
    ((currentIndex + (currentFeedback ? 1 : 0)) / questions.length) * 100;
  const isDangerTime = secondsLeft <= 3 && !currentFeedback;
  const isWarningTime =
    secondsLeft <= 6 && secondsLeft > 3 && !currentFeedback;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5">
      {/* Top Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="rounded-lg border border-[#1F2937] bg-[#111827] p-2 text-[#9CA3AF] transition-colors hover:border-[#374151] hover:text-[#F9FAFB]"
            title="Sair do simulado"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <TrackIconBadge
            slug={
              startOverride?.trackSlug === "relampago" &&
              (!startOverride.filterStack ||
                startOverride.filterStack === "all")
                ? "relampago"
                : track.slug
            }
            size="sm"
          />
          <div>
            <p className="text-xs font-medium text-[#9CA3AF]">
              {challenge
                ? `Duel vs ${challenge.creatorHandle} • ${track.title}`
                : track.title}
            </p>
            <p className="font-mono text-sm font-bold text-[#F9FAFB]">
              Questão {currentIndex + 1} de {questions.length}
            </p>
          </div>
        </div>

        {/* 15s Countdown Pill */}
        <div
          className={cn(
            "inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 font-mono text-sm font-bold transition-colors",
            currentFeedback
              ? "border-[#1F2937] bg-[#111827] text-[#9CA3AF]"
              : isDangerTime
                ? "animate-pulse border-red-500/50 bg-red-500/15 text-red-400"
                : isWarningTime
                  ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
                  : "border-[#D9F99D]/30 bg-[#D9F99D]/10 text-[#D9F99D]"
          )}
        >
          <Clock className="h-4 w-4" />
          <span>{String(secondsLeft).padStart(2, "0")}s</span>
        </div>
      </div>

      {/* Progress Bar */}
      <Progress value={progressPercent} />

      {/* Anti-Cheat Alert Banner */}
      {cheatBannerVisible && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" />
            <span>
              Troca de aba ou saída de foco detectada ({tabSwitches}x). Mantenha
              esta aba aberta durante o cronômetro!
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCheatBannerVisible(false)}
            className="font-semibold underline hover:text-white cursor-pointer"
          >
            OK
          </button>
        </div>
      )}

      {/* Main Question Card */}
      <div className="rounded-3xl border border-[#1F2937] bg-[#111827] p-5 shadow-2xl sm:p-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <Badge variant="secondary">
            Dificuldade: {DIFFICULTY_LABEL[currentQuestion.difficulty]}
          </Badge>
          <span className="font-mono text-xs text-[#9CA3AF]">
            Criada por {currentQuestion.authorHandle}
          </span>
        </div>

        <h1 className="text-lg font-bold leading-snug text-[#F9FAFB] sm:text-xl">
          {currentQuestion.prompt}
        </h1>

        <CodeBlock
          code={currentQuestion.codeSnippet}
          language={currentQuestion.language}
          className="mt-5"
        />

        {/* 4 Clickable Options */}
        <div className="mt-6 grid gap-3">
          {currentQuestion.options.map((option) => {
            const isSelected = currentFeedback?.selectedOptionId === option.id;
            const isCorrectOption =
              currentFeedback?.correctOptionId === option.id;
            const isWrongSelection = isSelected && !currentFeedback?.isCorrect;

            return (
              <button
                key={option.id}
                type="button"
                disabled={Boolean(currentFeedback) || submitting}
                onClick={() => void submitAnswer(option.id, false)}
                className={cn(
                  "group flex w-full items-center gap-3.5 rounded-xl border p-4 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9F99D]/60",
                  !currentFeedback &&
                    "border-[#1F2937] bg-[#0B0F17] hover:border-[#374151] hover:bg-[#131C2E] cursor-pointer",
                  currentFeedback &&
                    isCorrectOption &&
                    "border-[#D9F99D] bg-[#D9F99D]/10 text-[#F9FAFB]",
                  currentFeedback &&
                    isWrongSelection &&
                    "border-red-500/70 bg-red-500/10 text-red-100",
                  currentFeedback &&
                    !isCorrectOption &&
                    !isWrongSelection &&
                    "border-[#1F2937]/60 bg-[#0B0F17]/50 opacity-55"
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold transition-colors",
                    !currentFeedback &&
                      "border-[#1F2937] bg-[#111827] text-[#9CA3AF] group-hover:border-[#D9F99D]/40 group-hover:text-[#D9F99D]",
                    currentFeedback &&
                      isCorrectOption &&
                      "border-[#D9F99D] bg-[#D9F99D] text-[#0B0F17]",
                    currentFeedback &&
                      isWrongSelection &&
                      "border-red-500 bg-red-500 text-white",
                    currentFeedback &&
                      !isCorrectOption &&
                      !isWrongSelection &&
                      "border-[#1F2937] bg-[#111827] text-[#6B7280]"
                  )}
                >
                  {OPTION_LETTERS[option.id]}
                </span>

                <span className="flex-1 text-sm font-medium leading-snug text-[#F9FAFB]">
                  {option.label}
                </span>

                {currentFeedback && isCorrectOption && (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#D9F99D]" />
                )}
                {currentFeedback && isWrongSelection && (
                  <XCircle className="h-5 w-5 shrink-0 text-red-400" />
                )}
              </button>
            );
          })}
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
            {error}
          </div>
        )}

        {/* Server-Validated Feedback Box */}
        {currentFeedback && (
          <div
            className={cn(
              "mt-6 rounded-2xl border p-5",
              currentFeedback.isCorrect
                ? "border-[#D9F99D]/30 bg-[#D9F99D]/5"
                : "border-red-500/30 bg-red-500/5"
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {currentFeedback.isCorrect ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-[#D9F99D]" />
                    <span className="text-sm font-bold text-[#D9F99D]">
                      Resposta correta! (+{currentFeedback.pointsEarned} pts)
                    </span>
                  </>
                ) : currentFeedback.timedOut ? (
                  <>
                    <Clock className="h-5 w-5 text-red-400" />
                    <span className="text-sm font-bold text-red-300">
                      Tempo esgotado!
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 text-red-400" />
                    <span className="text-sm font-bold text-red-300">
                      Não foi dessa vez!
                    </span>
                  </>
                )}
              </div>

              <span className="font-mono text-xs text-[#9CA3AF]">
                Criada por{" "}
                <strong className="text-[#F9FAFB]">
                  {currentFeedback.authorHandle}
                </strong>
              </span>
            </div>

            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#E5E7EB]">
              {currentFeedback.explanation}
            </p>

            <div className="mt-4 flex flex-col gap-3 border-t border-[#1F2937] pt-4 sm:flex-row sm:items-center sm:justify-between">
              <a
                href={currentFeedback.docUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D9F99D] hover:underline"
              >
                Ler na documentação oficial
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

              <Button type="button" onClick={handleNextQuestion}>
                {currentIndex + 1 >= questions.length
                  ? "Ver Raio-X final"
                  : "Próxima pegadinha"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

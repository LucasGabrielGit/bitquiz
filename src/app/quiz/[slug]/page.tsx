import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { QuizEngine } from "@/components/quiz-engine";
import {
  getAllTracks,
  getTrackBySlug,
  QUESTIONS_PER_ROUND,
  type PublicTrack,
} from "@/lib/quiz-service";
import type { QuestionDifficulty } from "@/db/schema";

export function generateStaticParams() {
  return [
    ...getAllTracks().map((track) => ({ slug: track.slug })),
    { slug: "relampago" },
  ];
}

async function QuizTrackContent({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ stack?: string; difficulty?: string; q?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;

  const difficultyFilter =
    sp.difficulty === "easy" ||
    sp.difficulty === "medium" ||
    sp.difficulty === "hard"
      ? (sp.difficulty as QuestionDifficulty)
      : "all";

  if (slug === "relampago") {
    const filterStack = sp.stack && sp.stack !== "all" ? sp.stack : "all";
    const matchedTrack =
      filterStack !== "all" ? getTrackBySlug(filterStack) : null;

    const relampagoTrack: PublicTrack = {
      slug: matchedTrack?.slug ?? "javascript-typescript",
      title: matchedTrack
        ? `Relâmpago • ${matchedTrack.title}`
        : "Desafio Relâmpago",
      description:
        "5 pegadinhas aleatórias cronometradas selecionadas a partir do seu filtro no catálogo.",
      icon: matchedTrack?.icon ?? "braces",
      accentColor: matchedTrack?.accentColor ?? "#D9F99D",
      order: 0,
      keywords: [],
      questionCount: QUESTIONS_PER_ROUND,
      avgAccuracy: matchedTrack?.avgAccuracy ?? 0,
      predominantDifficulty:
        difficultyFilter !== "all" ? difficultyFilter : "medium",
      difficultyCounts: { easy: 0, medium: 0, hard: 0 },
    };

    return (
      <QuizEngine
        track={relampagoTrack}
        startOverride={{
          trackSlug: "relampago",
          filterStack,
          difficulty: difficultyFilter,
          query: sp.q?.trim() || undefined,
        }}
      />
    );
  }

  const track = getTrackBySlug(slug);
  if (!track) {
    notFound();
  }

  return (
    <QuizEngine
      track={track}
      startOverride={
        difficultyFilter !== "all" || sp.q?.trim()
          ? {
              trackSlug: track.slug,
              difficulty: difficultyFilter,
              query: sp.q?.trim() || undefined,
            }
          : undefined
      }
    />
  );
}

export default function QuizTrackPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ stack?: string; difficulty?: string; q?: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#0B0F17] text-[#F9FAFB]">
      <Navbar />
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-start justify-center px-4 py-10 sm:px-6 sm:py-14">
        <Suspense
          fallback={
            <div className="mx-auto w-full max-w-2xl rounded-3xl border border-[#1F2937] bg-[#111827] p-8 text-center text-sm text-[#9CA3AF]">
              Carregando simulado...
            </div>
          }
        >
          <QuizTrackContent params={params} searchParams={searchParams} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

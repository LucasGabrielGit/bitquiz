"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Layers,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TrackIconBadge } from "@/components/track-icon-badge";
import { cn } from "@/lib/utils";
import type { QuestionDifficulty } from "@/db/schema";
import type {
  CatalogQuestionSummary,
  PublicTrack,
} from "@/lib/quiz-service";

interface ChallengesCatalogProps {
  tracks: PublicTrack[];
  questions: CatalogQuestionSummary[];
}

const DIFFICULTY_OPTIONS: {
  value: "all" | QuestionDifficulty;
  label: string;
}[] = [
  { value: "all", label: "Todos" },
  { value: "easy", label: "Fácil" },
  { value: "medium", label: "Médio" },
  { value: "hard", label: "Difícil" },
];

const DIFFICULTY_BADGE_LABEL: Record<QuestionDifficulty, string> = {
  easy: "Fácil",
  medium: "Médio",
  hard: "Difícil",
};

export function ChallengesCatalog({
  tracks,
  questions,
}: ChallengesCatalogProps) {
  const [selectedStack, setSelectedStack] = React.useState<string>("all");
  const [selectedDifficulty, setSelectedDifficulty] = React.useState<
    "all" | QuestionDifficulty
  >("all");
  const [searchQuery, setSearchQuery] = React.useState("");

  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Filter questions matching current difficulty + search + stack
  const matchingQuestions = React.useMemo(() => {
    return questions.filter((q) => {
      if (selectedStack !== "all" && q.stack !== selectedStack) return false;
      if (selectedDifficulty !== "all" && q.difficulty !== selectedDifficulty) {
        return false;
      }
      if (normalizedQuery && !q.searchableText.includes(normalizedQuery)) {
        return false;
      }
      return true;
    });
  }, [questions, selectedStack, selectedDifficulty, normalizedQuery]);

  // Compute filtered track cards
  const filteredTracks = React.useMemo(() => {
    return tracks
      .filter((t) => selectedStack === "all" || t.slug === selectedStack)
      .map((track) => {
        const trackMatching = matchingQuestions.filter(
          (q) => q.stack === track.slug
        );
        const shown = trackMatching.reduce((acc, q) => acc + q.timesShown, 0);
        const correct = trackMatching.reduce(
          (acc, q) => acc + q.timesCorrect,
          0
        );
        const filteredAccuracy =
          shown > 0 ? Math.round((correct / shown) * 100) : track.avgAccuracy;

        const counts: Record<QuestionDifficulty, number> = {
          easy: 0,
          medium: 0,
          hard: 0,
        };
        for (const q of trackMatching) counts[q.difficulty] += 1;
        let predominant: QuestionDifficulty = track.predominantDifficulty;
        if (selectedDifficulty !== "all") {
          predominant = selectedDifficulty;
        } else if (trackMatching.length > 0) {
          if (counts.hard >= counts.medium && counts.hard > counts.easy) {
            predominant = "hard";
          } else if (counts.easy > counts.medium && counts.easy >= counts.hard) {
            predominant = "easy";
          } else {
            predominant = "medium";
          }
        }

        return {
          ...track,
          filteredCount: trackMatching.length,
          filteredAccuracy,
          filteredPredominant: predominant,
        };
      })
      .filter((t) => t.filteredCount > 0);
  }, [tracks, matchingQuestions, selectedStack, selectedDifficulty]);

  const hasActiveFilters =
    selectedStack !== "all" ||
    selectedDifficulty !== "all" ||
    normalizedQuery.length > 0;

  // Build Desafio Relâmpago URL from active filters
  const relampagoParams = new URLSearchParams();
  if (selectedStack !== "all") relampagoParams.set("stack", selectedStack);
  if (selectedDifficulty !== "all") {
    relampagoParams.set("difficulty", selectedDifficulty);
  }
  if (normalizedQuery) relampagoParams.set("q", searchQuery.trim());
  const relampagoHref = relampagoParams.toString()
    ? `/quiz/relampago?${relampagoParams.toString()}`
    : "/quiz/relampago";

  function resetFilters() {
    setSelectedStack("all");
    setSelectedDifficulty("all");
    setSearchQuery("");
  }

  return (
    <div className="space-y-8">
      {/* Header + Relâmpago CTA */}
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <Badge className="mb-3 uppercase tracking-wider">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Catálogo Completo • {tracks.length} Trilhas
          </Badge>
          <h1 className="text-3xl font-black tracking-tight text-[#F9FAFB] sm:text-4xl">
            Explore todos os{" "}
            <span className="text-[#D9F99D]">desafios.</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
            Filtre por stack, nível de dificuldade ou tecnologia e inicie uma
            trilha completa ou um{" "}
            <strong className="text-[#F9FAFB]">Desafio Relâmpago</strong> com 5
            pegadinhas aleatórias do seu filtro atual.
          </p>
        </div>

        <Link
          href={relampagoHref}
          aria-disabled={matchingQuestions.length === 0}
          className={cn(
            "inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-extrabold transition-all duration-200",
            matchingQuestions.length > 0
              ? "bg-[#D9F99D] text-[#0B0F17] shadow-[0_0_28px_rgba(217,249,157,0.22)] hover:bg-[#BEF264]"
              : "pointer-events-none bg-[#1F2937] text-[#6B7280]"
          )}
        >
          <Zap className="h-4 w-4 fill-current" />
          Desafio Relâmpago ({Math.min(5, matchingQuestions.length)} questões)
        </Link>
      </div>

      {/* Interactive Filter Bar */}
      <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-4 sm:p-5">
        <div className="grid gap-4 lg:grid-cols-12">
          {/* Quick Search Input */}
          <div className="relative lg:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por tecnologia, tópico ou palavra-chave (ex: SQL, React, JWT, Docker)..."
              className="pl-10"
            />
          </div>

          {/* Stack Dropdown */}
          <div className="lg:col-span-4">
            <Select value={selectedStack} onValueChange={setSelectedStack}>
              <SelectTrigger aria-label="Filtrar por trilha ou stack">
                <SelectValue placeholder="Todas as trilhas" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  <span className="flex items-center gap-2">
                    <Layers className="h-3.5 w-3.5 text-indigo-400" />
                    <span>Todas as trilhas ({tracks.length})</span>
                  </span>
                </SelectItem>
                {tracks.map((track) => (
                  <SelectItem key={track.slug} value={track.slug}>
                    <span className="flex items-center gap-2">
                      <TrackIconBadge slug={track.slug} size="xs" />
                      <span className="truncate">{track.title}</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Difficulty Pills */}
          <div className="flex items-center gap-1.5 lg:col-span-3">
            {DIFFICULTY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setSelectedDifficulty(opt.value)}
                className={cn(
                  "h-10 flex-1 rounded-xl border text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 cursor-pointer",
                  selectedDifficulty === opt.value
                    ? "border-[#D9F99D] bg-[#D9F99D] text-[#0B0F17]"
                    : "border-[#1F2937] bg-[#0B0F17] text-[#A1A1AA] hover:border-[#374151] hover:text-[#FAFAFA]"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Stack Quick Chips + Summary */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#1F2937]/80 pt-3.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedStack("all")}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 cursor-pointer",
                selectedStack === "all"
                  ? "border-indigo-500/50 bg-indigo-500/15 text-indigo-300"
                  : "border-[#1F2937] bg-[#0B0F17] text-[#A1A1AA] hover:text-[#FAFAFA]"
              )}
            >
              Todas
            </button>
            {tracks.map((track) => (
              <button
                key={track.slug}
                type="button"
                onClick={() => setSelectedStack(track.slug)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border py-1 pl-1.5 pr-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 cursor-pointer",
                  selectedStack === track.slug
                    ? "border-indigo-500/50 bg-indigo-500/15 text-indigo-300"
                    : "border-[#1F2937] bg-[#0B0F17] text-[#A1A1AA] hover:text-[#FAFAFA]"
                )}
              >
                <TrackIconBadge slug={track.slug} size="xs" />
                <span>{track.title}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs text-[#9CA3AF]">
            <span className="font-mono">
              {matchingQuestions.length} questões encontradas
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 font-semibold text-[#D9F99D] hover:underline cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Limpar
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filtered Tracks Grid */}
      {filteredTracks.length === 0 ? (
        <div className="rounded-3xl border border-[#1F2937] bg-[#111827] p-12 text-center">
          <p className="text-base font-bold text-[#F9FAFB]">
            Nenhum desafio encontrado para esse filtro.
          </p>
          <p className="mt-1 text-sm text-[#9CA3AF]">
            Tente outro termo de busca ou remova o filtro de dificuldade.
          </p>
          <Button
            type="button"
            variant="secondary"
            onClick={resetFilters}
            className="mt-5"
          >
            <RotateCcw className="h-4 w-4" />
            Limpar filtros
          </Button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTracks.map((track) => {
            const trackParams = new URLSearchParams();
            if (selectedDifficulty !== "all") {
              trackParams.set("difficulty", selectedDifficulty);
            }
            if (normalizedQuery) trackParams.set("q", searchQuery.trim());
            const trackHref = trackParams.toString()
              ? `/quiz/${track.slug}?${trackParams.toString()}`
              : `/quiz/${track.slug}`;

            const cardRelampagoParams = new URLSearchParams();
            cardRelampagoParams.set("stack", track.slug);
            if (selectedDifficulty !== "all") {
              cardRelampagoParams.set("difficulty", selectedDifficulty);
            }
            if (normalizedQuery) {
              cardRelampagoParams.set("q", searchQuery.trim());
            }

            return (
              <div
                key={track.slug}
                className="group flex flex-col justify-between rounded-2xl border border-[#1F2937] bg-[#111827] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#374151] hover:bg-[#131C2E] hover:shadow-[0_12px_32px_rgba(0,0,0,0.35)]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <TrackIconBadge slug={track.slug} />
                    <Badge
                      variant={
                        track.filteredPredominant === "hard"
                          ? "destructive"
                          : track.filteredPredominant === "easy"
                            ? "success"
                            : "warning"
                      }
                    >
                      {DIFFICULTY_BADGE_LABEL[track.filteredPredominant]}
                    </Badge>
                  </div>

                  <h2 className="mt-5 text-lg font-bold tracking-tight text-[#F9FAFB] transition-colors group-hover:text-[#D9F99D]">
                    {track.title}
                  </h2>

                  <p className="mt-2 text-sm leading-relaxed text-[#9CA3AF]">
                    {track.description}
                  </p>

                  {/* Metrics Row */}
                  <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full border border-[#1F2937] bg-[#0B0F17] px-2.5 py-1 font-mono text-[#F9FAFB]">
                      {track.filteredCount}{" "}
                      {track.filteredCount === 1 ? "questão" : "questões"}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#1F2937] bg-[#0B0F17] px-2.5 py-1 font-mono text-[#9CA3AF]">
                      <BarChart3 className="h-3 w-3 text-[#D9F99D]" />
                      {track.filteredAccuracy}% acerto médio
                    </span>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="mt-6 flex items-center gap-2.5 border-t border-[#1F2937]/80 pt-4">
                  <Link
                    href={trackHref}
                    className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#D9F99D] px-3 text-xs font-bold text-[#0B0F17] transition-colors hover:bg-[#BEF264]"
                  >
                    Iniciar trilha
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={`/quiz/relampago?${cardRelampagoParams.toString()}`}
                    title="Desafio Relâmpago (5 questões aleatórias)"
                    className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-[#1F2937] bg-[#0B0F17] px-3 text-xs font-semibold text-[#D9F99D] transition-colors hover:border-[#D9F99D]/50"
                  >
                    <Zap className="h-3.5 w-3.5" />
                    Relâmpago
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

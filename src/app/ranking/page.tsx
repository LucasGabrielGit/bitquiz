import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowLeft, ArrowRight, Crown, Medal, Trophy } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Badge } from "@/components/ui/badge";
import { getWeeklyRanking, type WeeklyRankingEntry } from "@/lib/quiz-service";
import { cn } from "@/lib/utils";

function Avatar({ entry }: { entry: WeeklyRankingEntry }) {
  if (entry.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={entry.image}
        alt={entry.githubHandle}
        className="h-9 w-9 rounded-xl border border-[#1F2937] object-cover"
      />
    );
  }
  const initial = entry.githubHandle.replace(/^@/, "").slice(0, 1).toUpperCase();
  return (
    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#1F2937] bg-[#0B0F17] font-mono text-xs font-bold text-[#D9F99D]">
      {initial}
    </span>
  );
}

async function RankingContent() {
  await connection();
  const { entries, source } = await getWeeklyRanking();
  const topThree = entries.slice(0, 3);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Link
            href="/"
            className="mb-4 inline-flex items-center gap-1.5 text-sm text-[#9CA3AF] transition-colors hover:text-[#F9FAFB]"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar às trilhas
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <Badge>
              <Trophy className="h-3.5 w-3.5" />
              Top 20 da Semana
            </Badge>
            {source === "local-preview" && (
              <Badge variant="secondary">Prévia local (sem PostgreSQL)</Badge>
            )}
          </div>

          <h1 className="mt-3 text-3xl font-black tracking-tight text-[#F9FAFB] sm:text-4xl">
            Ranking Semanal
          </h1>
          <p className="mt-1.5 text-sm text-[#9CA3AF]">
            Ordenado por pontuação total (acertos + bônus de velocidade) e taxa
            de precisão nos últimos 7 dias.
          </p>
        </div>

        <Link
          href="/#desafios"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#D9F99D] px-4 text-sm font-bold text-[#0B0F17] transition-colors hover:bg-[#BEF264]"
        >
          Jogar para pontuar
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {entries.length === 0 ? (
        <div className="rounded-3xl border border-[#1F2937] bg-[#111827] p-10 text-center">
          <Trophy className="mx-auto h-9 w-9 text-[#D9F99D]" />
          <h2 className="mt-3 text-lg font-bold text-[#F9FAFB]">
            Ranking aberto esta semana!
          </h2>
          <p className="mt-1 text-sm text-[#9CA3AF]">
            Entre com GitHub e conclua qualquer trilha para inaugurar o Top 20.
          </p>
        </div>
      ) : (
        <>
          {/* Top 3 Podium Cards */}
          {topThree.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-3">
              {topThree.map((entry) => {
                const isFirst = entry.rank === 1;
                const isSecond = entry.rank === 2;

                return (
                  <div
                    key={entry.userId}
                    className={cn(
                      "relative flex flex-col justify-between rounded-2xl border p-5 transition-colors",
                      isFirst
                        ? "border-[#D9F99D]/50 bg-gradient-to-b from-[#D9F99D]/12 to-[#111827] shadow-[0_0_32px_rgba(217,249,157,0.08)]"
                        : isSecond
                          ? "border-[#374151] bg-[#111827]"
                          : "border-amber-500/30 bg-[#111827]"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-xs font-extrabold",
                          isFirst
                            ? "bg-[#D9F99D] text-[#0B0F17]"
                            : isSecond
                              ? "bg-[#1F2937] text-[#E5E7EB]"
                              : "bg-amber-500/15 text-amber-300"
                        )}
                      >
                        {isFirst ? (
                          <Crown className="h-3.5 w-3.5" />
                        ) : (
                          <Medal className="h-3.5 w-3.5" />
                        )}
                        #{entry.rank}
                      </span>
                      <span className="font-mono text-xs text-[#9CA3AF]">
                        {entry.matchesPlayed}{" "}
                        {entry.matchesPlayed === 1 ? "partida" : "partidas"}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center gap-3">
                      <Avatar entry={entry} />
                      <div className="min-w-0">
                        <p className="truncate font-mono text-sm font-bold text-[#F9FAFB]">
                          {entry.githubHandle}
                        </p>
                        <p className="truncate text-xs text-[#9CA3AF]">
                          Precisão: {entry.accuracy}%
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 border-t border-[#1F2937]/80 pt-3">
                      <p className="font-mono text-2xl font-black text-[#D9F99D]">
                        {entry.totalPoints}{" "}
                        <span className="text-xs font-semibold text-[#9CA3AF]">
                          pts
                        </span>
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Full Top 20 Leaderboard Table */}
          <div className="overflow-hidden rounded-2xl border border-[#1F2937] bg-[#111827]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#1F2937] bg-[#0B0F17]/70 text-xs uppercase tracking-wider text-[#9CA3AF]">
                    <th className="px-5 py-3.5 font-semibold">#</th>
                    <th className="px-5 py-3.5 font-semibold">Dev</th>
                    <th className="px-5 py-3.5 text-right font-semibold">
                      Partidas
                    </th>
                    <th className="px-5 py-3.5 text-right font-semibold">
                      Precisão
                    </th>
                    <th className="px-5 py-3.5 text-right font-semibold">
                      Pontuação
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1F2937]/70">
                  {entries.map((entry) => (
                    <tr
                      key={entry.userId}
                      className="transition-colors hover:bg-[#1F2937]/30"
                    >
                      <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#9CA3AF]">
                        #{entry.rank}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar entry={entry} />
                          <div>
                            <p className="font-mono text-sm font-semibold text-[#F9FAFB]">
                              {entry.githubHandle}
                            </p>
                            <p className="text-xs text-[#6B7280]">
                              {entry.totalCorrect}/{entry.totalAnswered} acertos
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs text-[#9CA3AF]">
                        {entry.matchesPlayed}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs font-semibold text-[#F9FAFB]">
                        {entry.accuracy}%
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-sm font-extrabold text-[#D9F99D]">
                        {entry.totalPoints} pts
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function RankingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#0B0F17] text-[#F9FAFB]">
      <Navbar />
      <main className="mx-auto flex w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
        <Suspense
          fallback={
            <div className="mx-auto w-full max-w-4xl rounded-3xl border border-[#1F2937] bg-[#111827] p-8 text-center text-sm text-[#9CA3AF]">
              Carregando ranking semanal...
            </div>
          }
        >
          <RankingContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

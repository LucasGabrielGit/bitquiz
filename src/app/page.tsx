import Link from "next/link";
import { ArrowRight, Clock, ShieldCheck, Zap } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Badge } from "@/components/ui/badge";
import { TrackIconBadge } from "@/components/track-icon-badge";
import { getAllTracks } from "@/lib/quiz-service";

export default function HomePage() {
  const tracks = getAllTracks();
  const totalQuestions = tracks.reduce((acc, t) => acc + t.questionCount, 0);

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0F17] text-[#F9FAFB]">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-20 pt-10 sm:px-6 sm:pt-16">
        {/* Hero Section (2 Columns) */}
        <section className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column */}
          <div className="lg:col-span-6">
            <Badge className="mb-6 uppercase tracking-wider">
              <Zap className="h-3.5 w-3.5 fill-current" />
              CONHECIMENTO EM MODO ON
            </Badge>

            <h1 className="text-4xl font-black leading-[1.05] tracking-tight text-[#F9FAFB] sm:text-5xl lg:text-[3.4rem]">
              Seu próximo nível começa com uma{" "}
              <span className="text-[#D9F99D]">pergunta.</span>
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-[#9CA3AF] sm:text-lg">
              Simulados rápidos de entrevista técnica e pegadinhas reais de
              programação. Escolha uma trilha, encare o cronômetro de 15s e
              aprenda algo novo a cada resposta — sem login.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/desafios"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#D9F99D] px-6 text-sm font-bold text-[#0B0F17] shadow-[0_0_28px_rgba(217,249,157,0.22)] transition-all duration-200 hover:bg-[#BEF264] hover:shadow-[0_0_34px_rgba(217,249,157,0.34)]"
              >
                Escolher desafio agora
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/quiz/relampago"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-[#1F2937] bg-[#111827] px-5 text-sm font-semibold text-[#F9FAFB] transition-colors hover:border-[#374151] hover:bg-[#1F2937]/70"
              >
                <Zap className="h-4 w-4 text-[#D9F99D]" />
                Desafio Relâmpago
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-5 text-xs text-[#9CA3AF]">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#D9F99D]" />
                15s por pegadinha
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#D9F99D]" />
                Validação 100% server-side
              </span>
            </div>
          </div>

          {/* Right Column: Terminal / Editor Card */}
          <div className="lg:col-span-6">
            <div className="bg-terminal-grid relative mx-auto max-w-lg rounded-3xl border border-[#1F2937] bg-[#111827]/70 p-6 shadow-2xl sm:p-9">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-px rounded-3xl bg-gradient-to-br from-[#D9F99D]/10 via-transparent to-indigo-500/10 opacity-70"
              />

              <div className="absolute right-4 top-4 z-20 rotate-6 rounded-xl bg-[#D9F99D] px-3.5 py-1.5 text-xs font-extrabold text-[#0B0F17] shadow-[0_10px_25px_rgba(217,249,157,0.28)] sm:right-6 sm:top-6 sm:text-sm">
                100% você ⚡
              </div>

              <div className="relative z-10 -rotate-2 overflow-hidden rounded-2xl border border-[#1F2937] bg-[#0B0F17] shadow-[0_20px_50px_rgba(0,0,0,0.6)] transition-transform duration-300 hover:rotate-0">
                <div className="flex items-center justify-between border-b border-[#1F2937] bg-[#0D1321] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-[#FF5F56]" />
                    <span className="h-3 w-3 rounded-full bg-[#FFBD2E]" />
                    <span className="h-3 w-3 rounded-full bg-[#27C93F]" />
                  </div>
                  <span className="font-mono text-[11px] text-[#6B7280]">
                    futuro.ts
                  </span>
                </div>

                <div className="p-6 font-mono text-sm leading-7 sm:p-7 sm:text-[15px]">
                  <p>
                    <span className="text-[#C084FC]">const</span>{" "}
                    <span className="text-[#F9FAFB]">futuro</span>{" "}
                    <span className="text-[#9CA3AF]">=</span>{" "}
                    <span className="text-[#F9FAFB]">{"{"}</span>
                  </p>
                  <p className="pl-5">
                    <span className="text-[#F9FAFB]">curiosidade</span>
                    <span className="text-[#9CA3AF]">:</span>{" "}
                    <span className="text-[#D9F99D]">true</span>
                    <span className="text-[#9CA3AF]">,</span>
                  </p>
                  <p className="pl-5">
                    <span className="text-[#F9FAFB]">aprender</span>
                    <span className="text-[#9CA3AF]">:</span>{" "}
                    <span className="text-[#F472B6]">&quot;sempre&quot;</span>
                  </p>
                  <p>
                    <span className="text-[#F9FAFB]">{"}"}</span>
                    <span className="text-[#9CA3AF]">;</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Track Selection Grid */}
        <section id="desafios" className="mt-20 scroll-mt-24 sm:mt-24">
          <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-[#F9FAFB] sm:text-3xl">
                Escolha seu desafio
              </h2>
              <p className="mt-1 text-sm text-[#9CA3AF]">
                Oito trilhas técnicas para colocar sua mente dev à prova.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <p className="font-mono text-xs text-[#9CA3AF]">
                0{tracks.length} trilhas • {totalQuestions} perguntas
              </p>
              <Link
                href="/desafios"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#D9F99D] hover:underline"
              >
                Filtrar catálogo
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {tracks.map((track) => (
              <Link
                key={track.slug}
                href={`/quiz/${track.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-[#1F2937] bg-[#111827] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#374151] hover:bg-[#131C2E] hover:shadow-[0_12px_32px_rgba(0,0,0,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9F99D]/60"
              >
                <div>
                  <TrackIconBadge slug={track.slug} />

                  <h3 className="mt-5 text-lg font-bold tracking-tight text-[#F9FAFB] transition-colors group-hover:text-[#D9F99D]">
                    {track.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-[#9CA3AF]">
                    {track.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#1F2937]/80 pt-4">
                  <span className="rounded-full border border-[#1F2937] bg-[#0B0F17] px-3 py-1 font-mono text-xs text-[#9CA3AF]">
                    {track.questionCount} perguntas
                  </span>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#D9F99D] transition-transform duration-200 group-hover:translate-x-0.5">
                    Começar
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

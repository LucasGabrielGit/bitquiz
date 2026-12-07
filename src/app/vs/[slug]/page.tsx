import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { QuizEngine } from "@/components/quiz-engine";
import { getPublicChallenge } from "@/lib/quiz-service";

async function ChallengeContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const challenge = await getPublicChallenge(slug);

  if (!challenge) {
    notFound();
  }

  return <QuizEngine track={challenge.track} challenge={challenge} />;
}

export default function ChallengeDuelPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#0B0F17] text-[#F9FAFB]">
      <Navbar />
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-start justify-center px-4 py-10 sm:px-6 sm:py-14">
        <Suspense
          fallback={
            <div className="mx-auto w-full max-w-2xl rounded-3xl border border-[#1F2937] bg-[#111827] p-8 text-center text-sm text-[#9CA3AF]">
              Carregando desafio...
            </div>
          }
        >
          <ChallengeContent params={params} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

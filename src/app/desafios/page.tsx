import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { ChallengesCatalog } from "@/components/challenges-catalog";
import { getCatalogData } from "@/lib/quiz-service";

export default function DesafiosPage() {
  const { tracks, questions } = getCatalogData();

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0F17] text-[#F9FAFB]">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
        <ChallengesCatalog tracks={tracks} questions={questions} />
      </main>
      <Footer />
    </div>
  );
}

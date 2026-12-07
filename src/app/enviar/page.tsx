import { Suspense } from "react";
import { headers } from "next/headers";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { SubmitQuestionForm } from "@/components/submit-question-form";
import { auth, isGithubAuthConfigured } from "@/lib/auth";

async function SubmitPageContent() {
  let initialUser: { githubHandle: string; image: string | null } | null = null;

  if (auth && isGithubAuthConfigured) {
    try {
      const reqHeaders = await headers();
      const session = await auth.api.getSession({ headers: reqHeaders });
      const userObj = session?.user as
        | { name?: string | null; image?: string | null; githubHandle?: string | null }
        | undefined;
      if (userObj) {
        const raw = userObj.githubHandle ?? userObj.name ?? "dev";
        initialUser = {
          githubHandle: raw.startsWith("@") ? raw : `@${raw}`,
          image: userObj.image ?? null,
        };
      }
    } catch {
      initialUser = null;
    }
  }

  return (
    <SubmitQuestionForm
      initialUser={initialUser}
      oauthConfigured={isGithubAuthConfigured}
    />
  );
}

export default function EnviarPegadinhaPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#0B0F17] text-[#F9FAFB]">
      <Navbar />
      <main className="mx-auto flex w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
        <Suspense
          fallback={
            <div className="mx-auto w-full max-w-2xl rounded-3xl border border-[#1F2937] bg-[#111827] p-8 text-center text-sm text-[#9CA3AF]">
              Carregando formulário...
            </div>
          }
        >
          <SubmitPageContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

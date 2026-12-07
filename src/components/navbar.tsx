"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, LogOut, Shield, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { signInWithGithub, signOut } from "@/lib/auth-client";

interface MeResponse {
  configured: boolean;
  user: {
    id: string;
    name: string;
    image: string | null;
    githubHandle: string;
  } | null;
  isAdmin: boolean;
}

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

export function Navbar() {
  const router = useRouter();
  const [me, setMe] = React.useState<MeResponse | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [configNoticeOpen, setConfigNoticeOpen] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    fetch("/api/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: MeResponse | null) => {
        if (active && data) setMe(data);
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, []);

  async function handleGithubSignIn() {
    if (me && !me.configured) {
      setConfigNoticeOpen(true);
      return;
    }

    setBusy(true);
    try {
      const result = await signInWithGithub();
      if (result?.error) {
        setConfigNoticeOpen(true);
      }
    } catch {
      setConfigNoticeOpen(true);
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    setBusy(true);
    try {
      await signOut();
      setMe((prev) => (prev ? { ...prev, user: null, isAdmin: false } : null));
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  const user = me?.user ?? null;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#1F2937]/80 bg-[#0B0F17]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="group flex items-center gap-2.5 focus-visible:outline-none"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icon.svg"
              alt="BitQuiz"
              width={36}
              height={36}
              className="h-9 w-9 rounded-xl object-contain transition-transform duration-200 group-hover:scale-105"
            />
            <span className="text-lg font-extrabold tracking-tight">
              <span className="text-[#F9FAFB]">Bit</span>
              <span className="text-[#D9F99D]">Quiz</span>
            </span>
          </Link>

          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/desafios"
              className="text-xs font-semibold text-[#9CA3AF] transition-colors hover:text-[#D9F99D]"
            >
              Desafios
            </Link>

            <span className="hidden items-center gap-1.5 text-xs font-medium text-[#9CA3AF] md:inline-flex">
              <Sparkles className="h-3.5 w-3.5 text-[#D9F99D]" />
              Aprenda um bit de cada vez
            </span>

            {user ? (
              <div className="flex items-center gap-2.5">
                {me?.isAdmin && (
                  <Link
                    href="/admin"
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#D9F99D]/30 bg-[#D9F99D]/10 px-2.5 font-mono text-xs font-semibold text-[#D9F99D] transition-colors hover:bg-[#D9F99D]/20"
                  >
                    <Shield className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">/admin</span>
                  </Link>
                )}

                <div className="flex items-center gap-2 rounded-xl border border-[#1F2937] bg-[#111827] py-1 pl-1.5 pr-3">
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.image}
                      alt={user.githubHandle}
                      className="h-6 w-6 rounded-lg border border-[#1F2937] object-cover"
                    />
                  ) : (
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#D9F99D]/15 font-mono text-[11px] font-bold text-[#D9F99D]">
                      {user.githubHandle.replace(/^@/, "").slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <span className="max-w-[120px] truncate font-mono text-xs font-medium text-[#F9FAFB]">
                    {user.githubHandle}
                  </span>
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={busy}
                  onClick={handleSignOut}
                  title="Sair"
                  className="h-8 gap-1.5 border border-[#1F2937] bg-[#0B0F17] px-2.5 text-xs text-[#9CA3AF] hover:border-[#374151] hover:text-[#F9FAFB]"
                >
                  {busy ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <LogOut className="h-3.5 w-3.5" />
                  )}
                  <span className="hidden sm:inline">Sair</span>
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={busy}
                onClick={handleGithubSignIn}
                className="gap-1.5 border-[#1F2937] bg-[#111827] text-xs text-[#F9FAFB] hover:border-[#D9F99D]/50 hover:text-[#D9F99D]"
              >
                {busy ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <GitHubIcon className="h-3.5 w-3.5" />
                )}
                <span>Entrar com GitHub</span>
              </Button>
            )}
          </div>
        </div>
      </header>

      <Dialog open={configNoticeOpen} onOpenChange={setConfigNoticeOpen}>
        <DialogContent>
          <DialogHeader>
            <div className="mb-2 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#1F2937] bg-[#0B0F17] text-[#D9F99D]">
              <GitHubIcon className="h-5 w-5" />
            </div>
            <DialogTitle>Configure o GitHub OAuth no .env</DialogTitle>
            <DialogDescription>
              Para ativar o login com GitHub localmente, defina{" "}
              <code className="font-mono text-xs text-[#D9F99D]">
                DATABASE_URL
              </code>
              ,{" "}
              <code className="font-mono text-xs text-[#D9F99D]">
                GITHUB_CLIENT_ID
              </code>{" "}
              e{" "}
              <code className="font-mono text-xs text-[#D9F99D]">
                GITHUB_CLIENT_SECRET
              </code>{" "}
              no seu <code className="font-mono text-xs text-[#FAFAFA]">.env</code>{" "}
              e execute{" "}
              <code className="font-mono text-xs text-[#D9F99D]">
                bun run db:push
              </code>
              . Você continua podendo jogar todas as trilhas livremente sem
              login!
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button type="button" onClick={() => setConfigNoticeOpen(false)}>
              Entendi, continuar jogando
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

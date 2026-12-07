"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Send,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CodeBlock } from "@/components/code-block";
import { TrackIconBadge } from "@/components/track-icon-badge";
import { signInWithGithub } from "@/lib/auth-client";
import type {
  OptionId,
  QuestionLanguage,
  TrackSlug,
} from "@/db/schema";

interface SubmitQuestionFormProps {
  initialUser: {
    githubHandle: string;
    image: string | null;
  } | null;
  oauthConfigured: boolean;
}

const STACK_OPTIONS: {
  value: TrackSlug;
  label: string;
  defaultLang: QuestionLanguage;
}[] = [
  {
    value: "fundamentos-web",
    label: "Fundamentos Web — HTML, CSS & Browser",
    defaultLang: "css",
  },
  {
    value: "javascript-typescript",
    label: "JavaScript & TypeScript",
    defaultLang: "typescript",
  },
  {
    value: "react-nextjs",
    label: "React & Next.js",
    defaultLang: "jsx",
  },
  {
    value: "nodejs-apis",
    label: "Node.js, REST & GraphQL",
    defaultLang: "typescript",
  },
  {
    value: "sql-banco-de-dados",
    label: "SQL & Banco de Dados",
    defaultLang: "sql",
  },
  {
    value: "python-algoritmos",
    label: "Python & Estruturas de Dados",
    defaultLang: "python",
  },
  {
    value: "git-linux-docker",
    label: "Git, Linux & DevOps",
    defaultLang: "bash",
  },
  {
    value: "seguranca-arquitetura",
    label: "Segurança Web & Arquitetura",
    defaultLang: "json",
  },
];

const LANGUAGE_OPTIONS: { value: QuestionLanguage; label: string }[] = [
  { value: "typescript", label: "TypeScript / JavaScript" },
  { value: "jsx", label: "React / JSX / TSX" },
  { value: "css", label: "CSS / HTML" },
  { value: "sql", label: "SQL / PostgreSQL" },
  { value: "python", label: "Python" },
  { value: "java", label: "Java / C#" },
  { value: "bash", label: "Bash / Git / Docker" },
  { value: "json", label: "JSON / HTTP / Config" },
];

export function SubmitQuestionForm({
  initialUser,
  oauthConfigured,
}: SubmitQuestionFormProps) {
  const [signingIn, setSigningIn] = React.useState(false);

  const [stack, setStack] = React.useState<TrackSlug>("javascript-typescript");
  const [difficulty, setDifficulty] = React.useState<"easy" | "medium" | "hard">("medium");
  const [language, setLanguage] = React.useState<QuestionLanguage>("typescript");
  const [prompt, setPrompt] = React.useState("");
  const [codeTemplate, setCodeTemplate] = React.useState(
    'const resultado = [1, 2, 3].map(Number);\nconsole.log(resultado);'
  );
  const [options, setOptions] = React.useState<Record<OptionId, string>>({
    a: "",
    b: "",
    c: "",
    d: "",
  });
  const [correctOptionId, setCorrectOptionId] = React.useState<OptionId>("a");
  const [explanation, setExplanation] = React.useState("");
  const [docUrl, setDocUrl] = React.useState("");

  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [submittedId, setSubmittedId] = React.useState<string | null>(null);

  function handleStackChange(nextStack: TrackSlug) {
    setStack(nextStack);
    const match = STACK_OPTIONS.find((s) => s.value === nextStack);
    if (match) setLanguage(match.defaultLang);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSubmittedId(null);

    try {
      const res = await fetch("/api/questions/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stack,
          difficulty,
          language,
          prompt,
          codeTemplate,
          options: (["a", "b", "c", "d"] as OptionId[]).map((id) => ({
            id,
            label: options[id],
          })),
          correctOptionId,
          explanation,
          docUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Não foi possível enviar sua pegadinha.");
        return;
      }

      setSubmittedId(data.id);
      setPrompt("");
      setCodeTemplate("");
      setOptions({ a: "", b: "", c: "", d: "" });
      setExplanation("");
      setDocUrl("");
    } catch {
      setError("Erro de rede ao enviar a pegadinha.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!initialUser) {
    return (
      <div className="mx-auto w-full max-w-xl">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-[#9CA3AF] transition-colors hover:text-[#F9FAFB]"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para a Home
        </Link>

        <div className="rounded-3xl border border-[#1F2937] bg-[#111827] p-6 shadow-2xl sm:p-8">
          <Badge>
            <Sparkles className="h-3.5 w-3.5" />
            Comunidade BitQuiz
          </Badge>

          <h1 className="mt-4 text-2xl font-black tracking-tight text-[#F9FAFB]">
            Enviar Pegadinha Técnica
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#9CA3AF]">
            Compartilhe uma pegadinha real de entrevista ou produção com a
            comunidade! Faça login com GitHub para que possamos exibir seu{" "}
            <code className="font-mono text-xs text-[#D9F99D]">
              @github_handle
            </code>{" "}
            como autor quando a questão for aprovada.
          </p>

          <div className="mt-6">
            {oauthConfigured ? (
              <Button
                type="button"
                size="lg"
                disabled={signingIn}
                onClick={async () => {
                  setSigningIn(true);
                  try {
                    await signInWithGithub("/enviar");
                  } finally {
                    setSigningIn(false);
                  }
                }}
              >
                {signingIn ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Redirecionando para o GitHub...
                  </>
                ) : (
                  "Entrar com GitHub para Enviar"
                )}
              </Button>
            ) : (
              <div className="rounded-xl border border-[#1F2937] bg-[#0B0F17] p-4 text-xs leading-relaxed text-[#9CA3AF]">
                Configure{" "}
                <code className="font-mono text-[#D9F99D]">DATABASE_URL</code>,{" "}
                <code className="font-mono text-[#D9F99D]">GITHUB_CLIENT_ID</code>{" "}
                e{" "}
                <code className="font-mono text-[#D9F99D]">
                  GITHUB_CLIENT_SECRET
                </code>{" "}
                no <code className="font-mono text-[#F9FAFB]">.env</code> para
                habilitar o envio autenticado com GitHub.
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-[#9CA3AF] transition-colors hover:text-[#F9FAFB]"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para a Home
      </Link>

      <div className="rounded-3xl border border-[#1F2937] bg-[#111827] p-6 shadow-2xl sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge>
            <Sparkles className="h-3.5 w-3.5" />
            Contribuição Colaborativa
          </Badge>
          <span className="font-mono text-xs text-[#9CA3AF]">
            Crédito automático:{" "}
            <strong className="text-[#D9F99D]">{initialUser.githubHandle}</strong>
          </span>
        </div>

        <h1 className="mt-4 text-2xl font-black tracking-tight text-[#F9FAFB] sm:text-3xl">
          Enviar Pegadinha
        </h1>
        <p className="mt-1.5 text-sm text-[#9CA3AF]">
          Sua questão entra na fila de curadoria do <code className="font-mono text-xs text-[#D9F99D]">/admin</code> e,
          assim que aprovada, vai direto para as partidas cronometradas.
        </p>

        {submittedId && (
          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#D9F99D]/35 bg-[#D9F99D]/10 p-4 text-sm text-[#D9F99D]">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-bold">Pegadinha enviada com sucesso!</p>
              <p className="mt-0.5 text-xs text-[#E5E7EB]">
                ID <code className="font-mono">{submittedId}</code> — agora está
                na fila de aprovação (<code className="font-mono">status: pending</code>)
                com crédito para <strong>{initialUser.githubHandle}</strong>.
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Stack, Difficulty, Language */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="submit-stack">Trilha (stack)</Label>
              <Select
                value={stack}
                onValueChange={(val) => handleStackChange(val as TrackSlug)}
              >
                <SelectTrigger id="submit-stack">
                  <SelectValue placeholder="Selecione a trilha" />
                </SelectTrigger>
                <SelectContent>
                  {STACK_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      <span className="flex items-center gap-2">
                        <TrackIconBadge slug={opt.value} size="xs" />
                        <span className="truncate">{opt.label}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="submit-difficulty">Dificuldade</Label>
              <Select
                value={difficulty}
                onValueChange={(val) =>
                  setDifficulty(val as "easy" | "medium" | "hard")
                }
              >
                <SelectTrigger id="submit-difficulty">
                  <SelectValue placeholder="Selecione a dificuldade" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="easy">Fácil (easy)</SelectItem>
                  <SelectItem value="medium">Médio (medium)</SelectItem>
                  <SelectItem value="hard">Difícil (hard)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="submit-language">Linguagem do Snippet</Label>
              <Select
                value={language}
                onValueChange={(val) => setLanguage(val as QuestionLanguage)}
              >
                <SelectTrigger id="submit-language">
                  <SelectValue placeholder="Selecione a linguagem" />
                </SelectTrigger>
                <SelectContent>
                  {LANGUAGE_OPTIONS.map((lang) => (
                    <SelectItem key={lang.value} value={lang.value}>
                      {lang.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Prompt */}
          <div className="space-y-1.5">
            <Label htmlFor="submit-prompt">Enunciado (prompt)</Label>
            <Input
              id="submit-prompt"
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ex: Qual será a saída no console ao executar este snippet?"
              required
              className="h-11"
            />
          </div>

          {/* Code Template + Live Preview */}
          <div className="space-y-1.5">
            <Label htmlFor="submit-code">Trecho de Código (codeTemplate)</Label>
            <Textarea
              id="submit-code"
              value={codeTemplate}
              onChange={(e) => setCodeTemplate(e.target.value)}
              rows={5}
              spellCheck={false}
              required
              placeholder="Cole um trecho curto e objetivo (máx. ~8 linhas para 15s)"
              className="p-3.5 font-mono text-xs leading-relaxed"
            />
            {codeTemplate.trim() && (
              <div className="pt-2">
                <p className="mb-1.5 text-[11px] uppercase tracking-wider text-[#6B7280]">
                  Prévia com Syntax Highlight
                </p>
                <CodeBlock code={codeTemplate} language={language} />
              </div>
            )}
          </div>

          {/* 4 Options + Correct selector */}
          <div className="space-y-2">
            <Label>Alternativas (marque a correta)</Label>
            <RadioGroup
              value={correctOptionId}
              onValueChange={(val) => setCorrectOptionId(val as OptionId)}
              className="space-y-2.5"
            >
              {(["a", "b", "c", "d"] as OptionId[]).map((id) => (
                <div
                  key={id}
                  className="flex items-center gap-3 rounded-xl border border-[#1F2937] bg-[#0B0F17] px-3 py-2 transition-colors focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/25"
                >
                  <RadioGroupItem
                    value={id}
                    id={`option-${id}`}
                    aria-label={`Marcar alternativa ${id.toUpperCase()} como correta`}
                  />
                  <Label
                    htmlFor={`option-${id}`}
                    className="w-6 font-mono text-xs font-bold uppercase text-[#D9F99D] cursor-pointer"
                  >
                    {id})
                  </Label>
                  <Input
                    type="text"
                    value={options[id]}
                    onChange={(e) =>
                      setOptions((prev) => ({ ...prev, [id]: e.target.value }))
                    }
                    placeholder={`Texto da alternativa ${id.toUpperCase()}`}
                    required
                    className="h-8 flex-1 border-0 bg-transparent px-0 shadow-none focus-visible:border-transparent focus-visible:ring-0"
                  />
                </div>
              ))}
            </RadioGroup>
          </div>

          {/* Explanation */}
          <div className="space-y-1.5">
            <Label htmlFor="submit-explanation">
              Explicação Técnica (2 linhas objetivas)
            </Label>
            <Textarea
              id="submit-explanation"
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              rows={3}
              required
              placeholder="Explique de forma direta por que a alternativa correta vence e qual a pegadinha."
              className="p-3.5"
            />
          </div>

          {/* Official Doc URL */}
          <div className="space-y-1.5">
            <Label htmlFor="submit-docurl">
              Link da Documentação Oficial (docUrl)
            </Label>
            <Input
              id="submit-docurl"
              type="url"
              value={docUrl}
              onChange={(e) => setDocUrl(e.target.value)}
              placeholder="https://developer.mozilla.org/..."
              required
              className="h-11 font-mono text-xs"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
              {error}
            </div>
          )}

          <div className="flex justify-end pt-2">
            <Button type="submit" size="lg" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Enviando...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Enviar para Aprovação
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

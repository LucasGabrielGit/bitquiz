"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  FileJson,
  Inbox,
  Loader2,
  LogOut,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CodeBlock } from "@/components/code-block";
import { cn } from "@/lib/utils";
import type { QuestionSeed } from "@/db/seed-data";

interface AdminDashboardProps {
  adminLabel: string;
}

interface AdminStats {
  totalApproved: number;
  totalPending: number;
  totalShown: number;
  avgAccuracy: number;
}

const EXAMPLE_IMPORT_JSON = JSON.stringify(
  [
    {
      stack: "javascript-typescript",
      difficulty: "medium",
      codeTemplate:
        "const x = {{a}};\nconst y = {{b}};\nconsole.log([x, y].map(n => n * 2));",
      variablesSchema: {
        a: { type: "int", min: 2, max: 5 },
        b: { type: "int", min: 6, max: 9 },
      },
      prompt: "Qual array será impresso no console ao executar o código abaixo?",
      options: [
        { id: "a", label: "[{{a * 2}}, {{b * 2}}]" },
        { id: "b", label: "[{{a}}, {{b}}]" },
        { id: "c", label: "[{{a + 2}}, {{b + 2}}]" },
        { id: "d", label: "undefined" },
      ],
      correctOptionId: "a",
      explanation:
        "Array.prototype.map() cria um novo array aplicando a função a cada elemento.\nLogo {{a}} vira {{a * 2}} e {{b}} vira {{b * 2}}.",
      docUrl:
        "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map",
      authorGithub: "@dev_bitquiz",
    },
  ],
  null,
  2
);

export function AdminDashboard({ adminLabel }: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = React.useState<"queue" | "import">("queue");
  const [loadingData, setLoadingData] = React.useState(true);
  const [pending, setPending] = React.useState<QuestionSeed[]>([]);
  const [stats, setStats] = React.useState<AdminStats>({
    totalApproved: 0,
    totalPending: 0,
    totalShown: 0,
    avgAccuracy: 0,
  });
  const [actionBusyId, setActionBusyId] = React.useState<string | null>(null);

  // Import JSON state
  const [jsonInput, setJsonInput] = React.useState("");
  const [defaultStatus, setDefaultStatus] = React.useState<
    "approved" | "pending"
  >("approved");
  const [importing, setImporting] = React.useState(false);
  const [importMessage, setImportMessage] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadQuestions = React.useCallback(async () => {
    setLoadingData(true);
    try {
      const res = await fetch("/api/admin/questions");
      if (res.status === 403 || res.status === 401) {
        router.replace("/");
        return;
      }
      if (!res.ok) return;
      const data = await res.json();
      setPending(data.pending ?? []);
      setStats(
        data.stats ?? {
          totalApproved: 0,
          totalPending: 0,
          totalShown: 0,
          avgAccuracy: 0,
        }
      );
    } finally {
      setLoadingData(false);
    }
  }, [router]);

  React.useEffect(() => {
    let active = true;

    fetch("/api/admin/questions")
      .then(async (res) => {
        if (!active) return;
        if (res.status === 403 || res.status === 401) {
          router.replace("/");
          return;
        }
        if (!res.ok) return;
        const data = await res.json();
        if (!active) return;
        setPending(data.pending ?? []);
        setStats(
          data.stats ?? {
            totalApproved: 0,
            totalPending: 0,
            totalShown: 0,
            avgAccuracy: 0,
          }
        );
      })
      .finally(() => {
        if (active) setLoadingData(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  async function handleSignOut() {
    await fetch("/api/auth/sign-out", { method: "POST" }).catch(() => null);
    router.replace("/");
  }

  async function handleModerate(id: string, action: "approve" | "reject") {
    setActionBusyId(id);
    try {
      const res = await fetch(`/api/admin/questions/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (res.status === 403 || res.status === 401) {
        router.replace("/");
        return;
      }
      if (res.ok) {
        await loadQuestions();
      }
    } finally {
      setActionBusyId(null);
    }
  }

  async function handleImportJson() {
    setImportMessage(null);
    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(jsonInput);
    } catch {
      setImportMessage({
        type: "error",
        text: "JSON malformado. Verifique vírgulas, aspas e colchetes.",
      });
      return;
    }

    const questionsArray = Array.isArray(parsedJson)
      ? parsedJson
      : [parsedJson];

    setImporting(true);
    try {
      const res = await fetch("/api/admin/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          defaultStatus,
          questions: questionsArray,
        }),
      });
      if (res.status === 403 || res.status === 401) {
        router.replace("/");
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        const detailText = Array.isArray(data.details)
          ? ` (${data.details
              .map(
                (d: { path: string; message: string }) =>
                  `${d.path}: ${d.message}`
              )
              .join("; ")})`
          : "";
        setImportMessage({
          type: "error",
          text: `${data.error ?? "Falha ao importar."}${detailText}`,
        });
        return;
      }

      setImportMessage({
        type: "success",
        text: `${data.imported} questão(ões) importada(s) com sucesso como "${defaultStatus}"!`,
      });
      setJsonInput("");
      await loadQuestions();
    } catch {
      setImportMessage({
        type: "error",
        text: "Erro de rede ao enviar o lote JSON.",
      });
    } finally {
      setImporting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Badge>
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin • {adminLabel}
            </Badge>
          </div>
          <h1 className="mt-2 text-2xl font-black tracking-tight text-[#F9FAFB] sm:text-3xl">
            Curadoria &amp; Banco de Questões
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#1F2937] bg-[#111827] px-3 text-xs font-semibold text-[#F9FAFB] hover:border-[#374151]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar ao site
          </Link>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleSignOut}
          >
            <LogOut className="h-3.5 w-3.5" />
            Sair
          </Button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-4">
          <p className="text-xs font-medium text-[#9CA3AF]">
            Questões Aprovadas
          </p>
          <p className="mt-1 font-mono text-2xl font-black text-[#D9F99D]">
            {stats.totalApproved}
          </p>
        </div>
        <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-4">
          <p className="text-xs font-medium text-[#9CA3AF]">
            Fila de Aprovação
          </p>
          <p className="mt-1 font-mono text-2xl font-black text-amber-300">
            {stats.totalPending}
          </p>
        </div>
        <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-4">
          <p className="text-xs font-medium text-[#9CA3AF]">
            Taxa Média de Acerto ({stats.totalShown} exibições)
          </p>
          <p className="mt-1 font-mono text-2xl font-black text-[#F9FAFB]">
            {stats.avgAccuracy}%
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#1F2937] pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("queue")}
          className={cn(
            "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer",
            activeTab === "queue"
              ? "bg-[#D9F99D] text-[#0B0F17]"
              : "bg-[#111827] text-[#9CA3AF] hover:text-[#F9FAFB]"
          )}
        >
          <Inbox className="h-4 w-4" />
          Fila de Aprovação
          <span
            className={cn(
              "rounded-full px-2 py-0.5 font-mono text-xs",
              activeTab === "queue"
                ? "bg-[#0B0F17]/15 text-[#0B0F17]"
                : "bg-[#0B0F17] text-[#D9F99D]"
            )}
          >
            {pending.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("import")}
          className={cn(
            "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer",
            activeTab === "import"
              ? "bg-[#D9F99D] text-[#0B0F17]"
              : "bg-[#111827] text-[#9CA3AF] hover:text-[#F9FAFB]"
          )}
        >
          <FileJson className="h-4 w-4" />
          Importar JSON
        </button>
      </div>

      {/* TAB 1: FILA DE APROVAÇÃO */}
      {activeTab === "queue" && (
        <div className="space-y-4">
          {loadingData ? (
            <div className="flex items-center justify-center rounded-2xl border border-[#1F2937] bg-[#111827] p-12 text-sm text-[#9CA3AF]">
              <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#D9F99D]" />
              Carregando fila...
            </div>
          ) : pending.length === 0 ? (
            <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-10 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-[#D9F99D]" />
              <h2 className="mt-3 text-base font-bold text-[#F9FAFB]">
                Fila zerada!
              </h2>
              <p className="mt-1 text-sm text-[#9CA3AF]">
                Nenhuma questão pendente no momento. Use a aba{" "}
                <strong className="text-[#F9FAFB]">Importar JSON</strong> para
                adicionar novas pegadinhas.
              </p>
            </div>
          ) : (
            pending.map((q) => (
              <div
                key={q.id}
                className="rounded-2xl border border-[#1F2937] bg-[#111827] p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge>{q.stack}</Badge>
                    <Badge variant="secondary">{q.difficulty}</Badge>
                    {q.variablesSchema && (
                      <Badge variant="success">
                        <Sparkles className="h-3 w-3" />
                        Parametrizada
                      </Badge>
                    )}
                    <span className="font-mono text-xs text-[#9CA3AF]">
                      {q.authorGithub}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      disabled={actionBusyId === q.id}
                      onClick={() => void handleModerate(q.id, "approve")}
                    >
                      {actionBusyId === q.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Check className="h-3.5 w-3.5" />
                      )}
                      Aprovar
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      disabled={actionBusyId === q.id}
                      onClick={() => void handleModerate(q.id, "reject")}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Rejeitar
                    </Button>
                  </div>
                </div>

                <p className="mt-4 text-sm font-bold text-[#F9FAFB]">
                  {q.prompt}
                </p>

                <CodeBlock
                  code={q.codeTemplate}
                  language={q.language}
                  className="mt-3"
                />

                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt) => (
                    <div
                      key={opt.id}
                      className={cn(
                        "rounded-xl border px-3 py-2 text-xs",
                        opt.id === q.correctOptionId
                          ? "border-[#D9F99D]/50 bg-[#D9F99D]/10 text-[#D9F99D]"
                          : "border-[#1F2937] bg-[#0B0F17] text-[#9CA3AF]"
                      )}
                    >
                      <strong className="mr-1.5 font-mono uppercase">
                        {opt.id})
                      </strong>
                      {opt.label}
                    </div>
                  ))}
                </div>

                <p className="mt-3 whitespace-pre-line text-xs leading-relaxed text-[#9CA3AF]">
                  <strong className="text-[#F9FAFB]">Explicação:</strong>{" "}
                  {q.explanation}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 2: IMPORTAR JSON */}
      {activeTab === "import" && (
        <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-bold text-[#F9FAFB]">
                Importar Lote de Questões (JSON)
              </h2>
              <p className="mt-1 text-xs text-[#9CA3AF]">
                Cole um array JSON com{" "}
                <code className="font-mono text-[#D9F99D]">codeTemplate</code> e{" "}
                <code className="font-mono text-[#D9F99D]">variablesSchema</code>{" "}
                opcional para inserir direto no banco.
              </p>
            </div>

            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => setJsonInput(EXAMPLE_IMPORT_JSON)}
            >
              Carregar exemplo JSON
            </Button>
          </div>

          <Textarea
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            rows={14}
            spellCheck={false}
            placeholder='[{ "stack": "javascript-typescript", "difficulty": "medium", "codeTemplate": "...", "prompt": "...", "options": [...], "correctOptionId": "a", "explanation": "...", "docUrl": "https://...", "authorGithub": "@voce" }]'
            className="mt-4 p-4 font-mono text-xs leading-relaxed"
          />

          {importMessage && (
            <div
              className={cn(
                "mt-4 rounded-xl border p-3 text-xs",
                importMessage.type === "success"
                  ? "border-[#D9F99D]/40 bg-[#D9F99D]/10 text-[#D9F99D]"
                  : "border-red-500/30 bg-red-500/10 text-red-300"
              )}
            >
              {importMessage.text}
            </div>
          )}

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#A1A1AA]">
              <span>Status inicial:</span>
              <RadioGroup
                value={defaultStatus}
                onValueChange={(val) =>
                  setDefaultStatus(val as "approved" | "pending")
                }
                className="flex items-center gap-4"
              >
                <div className="flex items-center gap-1.5">
                  <RadioGroupItem value="approved" id="admin-status-approved" />
                  <Label
                    htmlFor="admin-status-approved"
                    className="text-xs font-medium text-[#FAFAFA] cursor-pointer"
                  >
                    Aprovadas
                  </Label>
                </div>
                <div className="flex items-center gap-1.5">
                  <RadioGroupItem value="pending" id="admin-status-pending" />
                  <Label
                    htmlFor="admin-status-pending"
                    className="text-xs font-medium text-[#FAFAFA] cursor-pointer"
                  >
                    Fila (pending)
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <Button
              type="button"
              disabled={importing || !jsonInput.trim()}
              onClick={() => void handleImportJson()}
            >
              {importing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Importando...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  Importar Lote
                </>
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

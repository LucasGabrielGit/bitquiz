import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { z } from "zod";
import { auth, isGithubAuthConfigured } from "@/lib/auth";
import { importQuestionsBatch } from "@/lib/quiz-service";
import { QUESTION_LANGUAGES, TRACK_SLUGS } from "@/db/schema";

const submitQuestionSchema = z.object({
  stack: z.enum(TRACK_SLUGS),
  difficulty: z.enum(["easy", "medium", "hard"]),
  language: z.enum(QUESTION_LANGUAGES),
  prompt: z.string().trim().min(10, "O enunciado deve ter pelo menos 10 caracteres."),
  codeTemplate: z.string().trim().min(4, "Informe o trecho de código."),
  options: z
    .array(
      z.object({
        id: z.enum(["a", "b", "c", "d"]),
        label: z.string().trim().min(1, "Preencha todas as 4 alternativas."),
      })
    )
    .length(4),
  correctOptionId: z.enum(["a", "b", "c", "d"]),
  explanation: z
    .string()
    .trim()
    .min(10, "A explicação técnica deve ter pelo menos 10 caracteres."),
  docUrl: z.string().trim().url("Informe uma URL válida da documentação oficial."),
});

export async function POST(request: Request) {
  if (!auth || !isGithubAuthConfigured) {
    return NextResponse.json(
      { error: "Login com GitHub é obrigatório para enviar pegadinhas." },
      { status: 401 }
    );
  }

  let authorGithub: string | null = null;
  try {
    const reqHeaders = await headers();
    const session = await auth.api.getSession({ headers: reqHeaders });
    const sessionUser = session?.user as
      | { id?: string; name?: string | null; githubHandle?: string | null }
      | undefined;

    if (!sessionUser?.id) {
      return NextResponse.json(
        { error: "Faça login com GitHub para enviar uma pegadinha." },
        { status: 401 }
      );
    }

    const rawHandle = sessionUser.githubHandle ?? sessionUser.name ?? "dev";
    authorGithub = rawHandle.startsWith("@") ? rawHandle : `@${rawHandle}`;
  } catch {
    return NextResponse.json(
      { error: "Sessão inválida. Faça login novamente com GitHub." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const parsed = submitQuestionSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          error:
            firstIssue?.message ??
            "Verifique os campos obrigatórios do formulário.",
        },
        { status: 400 }
      );
    }

    const result = await importQuestionsBatch(
      [
        {
          ...parsed.data,
          authorGithub,
          status: "pending",
        },
      ],
      "pending"
    );

    return NextResponse.json(
      {
        ok: true,
        id: result.ids[0],
        authorGithub,
        status: "pending",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Erro ao salvar sua pegadinha na fila de aprovação." },
      { status: 500 }
    );
  }
}

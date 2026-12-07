import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAdminSession } from "@/lib/admin-auth";
import { importQuestionsBatch } from "@/lib/quiz-service";
import { QUESTION_LANGUAGES, TRACK_SLUGS } from "@/db/schema";

const variableSpecSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("int"),
    min: z.number().int(),
    max: z.number().int(),
    step: z.number().int().positive().optional(),
  }),
  z.object({
    type: z.literal("choice"),
    values: z.array(z.union([z.string(), z.number()])).min(1),
  }),
]);

const questionItemSchema = z.object({
  id: z.string().min(1).optional(),
  stack: z.enum(TRACK_SLUGS),
  difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
  codeTemplate: z.string().min(1),
  variablesSchema: z.record(z.string(), variableSpecSchema).nullable().optional(),
  language: z.enum(QUESTION_LANGUAGES).optional(),
  prompt: z.string().min(5),
  options: z
    .array(
      z.object({
        id: z.enum(["a", "b", "c", "d"]),
        label: z.string().min(1),
      })
    )
    .length(4),
  correctOptionId: z.enum(["a", "b", "c", "d"]),
  explanation: z.string().min(5),
  docUrl: z.string().url(),
  authorGithub: z.string().min(2),
  status: z.enum(["pending", "approved"]).optional(),
});

const importPayloadSchema = z.object({
  defaultStatus: z.enum(["pending", "approved"]).default("approved"),
  questions: z.array(questionItemSchema).min(1).max(100),
});

export async function POST(request: Request) {
  const identity = await verifyAdminSession();
  if (!identity.authorized) {
    return NextResponse.json(
      { error: "Acesso negado. Restrito ao administrador via GitHub OAuth." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const parsed = importPayloadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "JSON inválido. Verifique os campos obrigatórios das questões.",
          details: parsed.error.issues.slice(0, 5).map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          })),
        },
        { status: 400 }
      );
    }

    const result = await importQuestionsBatch(
      parsed.data.questions,
      parsed.data.defaultStatus
    );

    return NextResponse.json({
      ok: true,
      imported: result.imported,
      ids: result.ids,
    });
  } catch {
    return NextResponse.json(
      { error: "Erro ao importar lote de questões." },
      { status: 500 }
    );
  }
}

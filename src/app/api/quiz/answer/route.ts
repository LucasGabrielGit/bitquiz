import { NextResponse } from "next/server";
import { z } from "zod";
import { validateQuizAnswer } from "@/lib/quiz-service";

const answerSchema = z.object({
  sessionId: z.string().min(1),
  questionId: z.string().min(1),
  selectedOptionId: z.enum(["a", "b", "c", "d"]).nullable(),
  elapsedMs: z.number().int().min(0).max(60000).default(0),
  timedOut: z.boolean().optional(),
  tabSwitches: z.number().int().min(0).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = answerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Payload de resposta inválido." },
        { status: 400 }
      );
    }

    const result = await validateQuizAnswer(parsed.data);

    if ("error" in result) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Erro ao validar resposta no servidor." },
      { status: 500 }
    );
  }
}

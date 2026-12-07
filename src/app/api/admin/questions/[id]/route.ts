import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAdminSession } from "@/lib/admin-auth";
import { removeQuestionById, setQuestionStatus } from "@/lib/quiz-service";

const actionSchema = z.object({
  action: z.enum(["approve", "reject"]),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const identity = await verifyAdminSession();
  if (!identity.authorized) {
    return NextResponse.json(
      { error: "Acesso negado. Restrito ao administrador via GitHub OAuth." },
      { status: 403 }
    );
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = actionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Ação inválida. Use 'approve' ou 'reject'." },
        { status: 400 }
      );
    }

    if (parsed.data.action === "approve") {
      const updated = await setQuestionStatus(id, "approved");
      if (!updated) {
        return NextResponse.json(
          { error: "Questão não encontrada." },
          { status: 404 }
        );
      }
      return NextResponse.json({ ok: true, status: "approved", id });
    }

    const removed = await removeQuestionById(id);
    if (!removed) {
      return NextResponse.json(
        { error: "Questão não encontrada." },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true, status: "rejected", id });
  } catch {
    return NextResponse.json(
      { error: "Erro ao atualizar questão." },
      { status: 500 }
    );
  }
}

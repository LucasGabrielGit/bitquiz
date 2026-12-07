import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/admin-auth";
import { listAllQuestionsForAdmin } from "@/lib/quiz-service";

export async function GET() {
  const identity = await verifyAdminSession();
  if (!identity.authorized) {
    return NextResponse.json(
      { error: "Acesso negado. Restrito ao administrador via GitHub OAuth." },
      { status: 403 }
    );
  }

  const allQuestions = await listAllQuestionsForAdmin();
  const pending = allQuestions.filter((q) => q.status === "pending");
  const approved = allQuestions.filter((q) => q.status === "approved");

  const totalShown = approved.reduce((acc, q) => acc + q.timesShown, 0);
  const totalCorrect = approved.reduce((acc, q) => acc + q.timesCorrect, 0);
  const avgAccuracy =
    totalShown > 0 ? Math.round((totalCorrect / totalShown) * 100) : 0;

  return NextResponse.json({
    admin: identity.githubHandle ?? identity.email,
    stats: {
      totalApproved: approved.length,
      totalPending: pending.length,
      totalShown,
      avgAccuracy,
    },
    pending,
    approved,
  });
}

import { NextResponse } from "next/server";
import { cookies, headers } from "next/headers";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { startQuizSession } from "@/lib/quiz-service";

const VISITOR_COOKIE = "bq_visitor";

const startSchema = z.object({
  trackSlug: z.string().min(1),
  filterStack: z.string().optional(),
  difficulty: z.enum(["all", "easy", "medium", "hard"]).optional(),
  query: z.string().max(100).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = startSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Parâmetros de início inválidos." },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    let visitorId = cookieStore.get(VISITOR_COOKIE)?.value;
    let isNewVisitor = false;
    if (!visitorId) {
      visitorId = crypto.randomUUID();
      isNewVisitor = true;
    }

    let userId: string | null = null;
    if (auth) {
      try {
        const reqHeaders = await headers();
        const authSession = await auth.api.getSession({ headers: reqHeaders });
        userId = authSession?.user?.id ?? null;
      } catch {
        userId = null;
      }
    }

    const session = await startQuizSession({
      trackSlug: parsed.data.trackSlug,
      filterStack: parsed.data.filterStack,
      difficulty: parsed.data.difficulty,
      query: parsed.data.query,
      visitorId,
      userId,
    });

    if (!session) {
      return NextResponse.json(
        {
          error:
            "Nenhuma questão aprovada encontrada para esta trilha/filtro.",
        },
        { status: 404 }
      );
    }

    const response = NextResponse.json(session, { status: 201 });
    if (isNewVisitor) {
      response.cookies.set(VISITOR_COOKIE, visitorId, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 90,
      });
    }

    return response;
  } catch {
    return NextResponse.json(
      { error: "Erro ao iniciar a sessão do quiz." },
      { status: 500 }
    );
  }
}

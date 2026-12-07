import { NextResponse } from "next/server";
import { cookies, headers } from "next/headers";
import { auth } from "@/lib/auth";
import { startChallengeSession } from "@/lib/quiz-service";

const VISITOR_COOKIE = "bq_visitor";

export async function POST(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    if (!slug) {
      return NextResponse.json(
        { error: "Slug do desafio inválido." },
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
        const session = await auth.api.getSession({ headers: reqHeaders });
        userId = session?.user?.id ?? null;
      } catch {
        userId = null;
      }
    }

    const started = await startChallengeSession({
      slug,
      visitorId,
      userId,
    });

    if (!started) {
      return NextResponse.json(
        { error: "Desafio não encontrado ou expirado." },
        { status: 404 }
      );
    }

    const response = NextResponse.json(started, { status: 201 });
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
      { error: "Erro ao iniciar o desafio." },
      { status: 500 }
    );
  }
}

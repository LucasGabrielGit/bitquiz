import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { createChallengeFromSession } from "@/lib/quiz-service";

const createChallengeSchema = z.object({
  sessionId: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createChallengeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "sessionId inválido." },
        { status: 400 }
      );
    }

    let creatorUserId: string | null = null;
    let creatorHandle = "Dev Anônimo";

    if (auth) {
      try {
        const reqHeaders = await headers();
        const session = await auth.api.getSession({ headers: reqHeaders });
        const userObj = session?.user as
          | { id?: string; name?: string | null; githubHandle?: string | null }
          | undefined;
        if (userObj?.id) {
          creatorUserId = userObj.id;
          const raw = userObj.githubHandle ?? userObj.name ?? "Dev Anônimo";
          creatorHandle =
            raw === "Dev Anônimo" || raw.startsWith("@") ? raw : `@${raw}`;
        }
      } catch {
        // Keep anonymous creator handle
      }
    }

    const result = await createChallengeFromSession({
      sessionId: parsed.data.sessionId,
      creatorUserId,
      creatorHandle,
    });

    if ("error" in result) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json(
      {
        slug: result.slug,
        url: `/vs/${result.slug}`,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Erro ao criar link de desafio." },
      { status: 500 }
    );
  }
}

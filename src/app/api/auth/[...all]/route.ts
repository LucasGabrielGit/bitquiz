import { NextResponse } from "next/server";
import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

const handler = auth ? toNextJsHandler(auth) : null;

export async function GET(request: Request) {
  if (!handler) {
    return NextResponse.json(
      {
        configured: false,
        message:
          "GitHub OAuth será habilitado na Etapa 2 ao configurar DATABASE_URL e GITHUB_CLIENT_ID.",
      },
      { status: 501 }
    );
  }
  return handler.GET(request);
}

export async function POST(request: Request) {
  if (!handler) {
    return NextResponse.json(
      {
        configured: false,
        message:
          "GitHub OAuth será habilitado na Etapa 2 ao configurar DATABASE_URL e GITHUB_CLIENT_ID.",
      },
      { status: 501 }
    );
  }
  return handler.POST(request);
}

import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth, isGithubAuthConfigured } from "@/lib/auth";
import { verifyAdminSession } from "@/lib/admin-auth";

export async function GET() {
  if (!auth || !isGithubAuthConfigured) {
    return NextResponse.json({
      configured: false,
      user: null,
      isAdmin: false,
    });
  }

  try {
    const reqHeaders = await headers();
    const session = await auth.api.getSession({ headers: reqHeaders });
    const sessionUser = session?.user as
      | {
          id: string;
          name?: string | null;
          email?: string | null;
          image?: string | null;
          githubHandle?: string | null;
        }
      | undefined;

    if (!sessionUser) {
      return NextResponse.json({
        configured: true,
        user: null,
        isAdmin: false,
      });
    }

    const adminIdentity = await verifyAdminSession();

    const rawHandle = sessionUser.githubHandle ?? sessionUser.name ?? "dev";
    const formattedHandle = rawHandle.startsWith("@")
      ? rawHandle
      : `@${rawHandle}`;

    return NextResponse.json({
      configured: true,
      user: {
        id: sessionUser.id,
        name: sessionUser.name ?? formattedHandle,
        image: sessionUser.image ?? null,
        githubHandle: formattedHandle,
      },
      isAdmin: adminIdentity.authorized,
    });
  } catch {
    return NextResponse.json({
      configured: true,
      user: null,
      isAdmin: false,
    });
  }
}

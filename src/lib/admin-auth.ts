import { headers } from "next/headers";
import { eq, and } from "drizzle-orm";
import { auth, isGithubAuthConfigured } from "@/lib/auth";
import { db } from "@/db";
import { account as accountTable } from "@/db/schema";

function normalizeHandle(raw: string | null | undefined): string {
  return (raw ?? "").trim().replace(/^@/, "").toLowerCase();
}

function normalizeEmail(raw: string | null | undefined): string {
  return (raw ?? "").trim().toLowerCase();
}

export interface AdminIdentity {
  authorized: boolean;
  githubHandle: string | null;
  email: string | null;
}

/**
 * Strictly validates on the server that:
 * 1. GitHub OAuth (Better-Auth) is configured and the request has a valid session.
 * 2. The authenticated user has a linked GitHub OAuth account.
 * 3. The user matches `ADMIN_GITHUB_HANDLE` OR `ADMIN_EMAIL` from environment variables.
 *
 * Returns `{ authorized: false }` for any unauthenticated visitor or non-admin user.
 */
export async function verifyAdminSession(): Promise<AdminIdentity> {
  const configuredAdminHandle = normalizeHandle(process.env.ADMIN_GITHUB_HANDLE);
  const configuredAdminEmail = normalizeEmail(process.env.ADMIN_EMAIL);

  // Fail closed if GitHub OAuth or admin identity env vars are not configured
  if (!auth || !isGithubAuthConfigured) {
    return { authorized: false, githubHandle: null, email: null };
  }
  if (!configuredAdminHandle && !configuredAdminEmail) {
    return { authorized: false, githubHandle: null, email: null };
  }

  try {
    const reqHeaders = await headers();
    const session = await auth.api.getSession({ headers: reqHeaders });
    const sessionUser = session?.user as
      | {
          id?: string;
          name?: string;
          email?: string;
          githubHandle?: string | null;
        }
      | undefined;

    if (!sessionUser?.id) {
      return { authorized: false, githubHandle: null, email: null };
    }

    // Confirm the user has a linked GitHub OAuth account in PostgreSQL
    if (db) {
      const [githubAccount] = await db
        .select({ id: accountTable.id })
        .from(accountTable)
        .where(
          and(
            eq(accountTable.userId, sessionUser.id),
            eq(accountTable.providerId, "github")
          )
        )
        .limit(1);

      if (!githubAccount) {
        return { authorized: false, githubHandle: null, email: null };
      }
    }

    const userHandle = normalizeHandle(sessionUser.githubHandle);
    const userEmail = normalizeEmail(sessionUser.email);

    const handleMatches =
      Boolean(configuredAdminHandle) &&
      Boolean(userHandle) &&
      userHandle === configuredAdminHandle;

    const emailMatches =
      Boolean(configuredAdminEmail) &&
      Boolean(userEmail) &&
      userEmail === configuredAdminEmail;

    if (!handleMatches && !emailMatches) {
      return { authorized: false, githubHandle: null, email: null };
    }

    return {
      authorized: true,
      githubHandle: userHandle ? `@${userHandle}` : null,
      email: userEmail || null,
    };
  } catch {
    return { authorized: false, githubHandle: null, email: null };
  }
}

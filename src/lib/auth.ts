import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db";
import * as schema from "@/db/schema";

export const isGithubAuthConfigured = Boolean(
  process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET
);

/**
 * Better-Auth configuration for PostgreSQL (Drizzle) + GitHub OAuth.
 * Saves GitHub `@username` into `user.githubHandle` for question credits,
 * weekly rankings, and server-side `/admin` authorization.
 */
export const auth =
  db && isGithubAuthConfigured
    ? betterAuth({
        baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
        secret: process.env.BETTER_AUTH_SECRET,
        database: drizzleAdapter(db, {
          provider: "pg",
          schema,
        }),
        user: {
          additionalFields: {
            githubHandle: {
              type: "string",
              required: false,
            },
          },
        },
        socialProviders: {
          github: {
            clientId: process.env.GITHUB_CLIENT_ID!,
            clientSecret: process.env.GITHUB_CLIENT_SECRET!,
            mapProfileToUser: (profile) => ({
              githubHandle: profile.login ? `@${profile.login}` : undefined,
            }),
          },
        },
      })
    : null;

export type AuthInstance = NonNullable<typeof auth>;

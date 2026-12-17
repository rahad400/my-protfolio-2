import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { getDb } from "@/server/db/mongodb";
import { getAdminEmails } from "@/server/auth/admin-emails";

// Better Auth setup for the admin dashboard.
// - Email + password only, stored in MongoDB (user/session/account).
// - Public sign-up is disabled: only the admin emails from
//   ADMIN_EMAIL / ADMIN_EMAILS can ever have an account. The account
//   is created automatically on first login (see admin-auth.ts).

export function getAuthSecret(): string {
  // SESSION_SECRET is the old name, kept so existing Vercel env works.
  return process.env.BETTER_AUTH_SECRET || process.env.SESSION_SECRET || "";
}

function createAuth() {
  const db = getDb();
  const secret = getAuthSecret();
  if (!db || !secret) return null;

  const baseURL = process.env.BETTER_AUTH_URL || undefined;

  return betterAuth({
    database: mongodbAdapter(db),
    secret,
    baseURL,
    trustedOrigins: baseURL ? [baseURL] : undefined,
    emailAndPassword: {
      enabled: true,
      // Nobody can register from the website. Admin accounts are
      // created server-side on first login only.
      disableSignUp: true,
      minPasswordLength: 1,
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7, // 7 days
    },
    databaseHooks: {
      user: {
        create: {
          // Extra safety: even server-side, only admin emails.
          before: async (user) => {
            if (!getAdminEmails().includes(user.email.toLowerCase())) {
              return false;
            }
          },
        },
      },
    },
  });
}

type Auth = NonNullable<ReturnType<typeof createAuth>>;

let cachedAuth: Auth | null | undefined;

export function getAuth(): Auth | null {
  if (cachedAuth === undefined) {
    cachedAuth = createAuth();
  }
  return cachedAuth;
}

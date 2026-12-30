import { timingSafeEqual } from "node:crypto";
import { headers } from "next/headers";
import { getAuth, getAuthSecret } from "@/server/auth/better-auth";
import { getAdminEmails } from "@/server/auth/admin-emails";
import { getMongoUri } from "@/server/db/mongodb";

// Admin auth with Better Auth.
// Only emails in ADMIN_EMAIL / ADMIN_EMAILS can log in, all with the
// shared ADMIN_PASSWORD. Public sign-up is disabled in auth.ts, so
// the Better Auth account is created here, server-side, the first
// time an admin logs in with the correct env password.

export { getAdminEmails };

export function isAdminConfigured(): boolean {
  return Boolean(
    getAdminEmails().length &&
      (process.env.ADMIN_PASSWORD || process.env.ADMIN_PASS) &&
      getAuthSecret() &&
      getMongoUri(),
  );
}

// Compare two strings without leaking timing information.
function safeEqual(a: string, b: string): boolean {
  const bufferA = Buffer.from(a);
  const bufferB = Buffer.from(b);
  if (bufferA.length !== bufferB.length) return false;
  return timingSafeEqual(bufferA, bufferB);
}

// Env values pasted in Vercel sometimes carry spaces or quotes.
function cleanEnv(value: string | undefined): string {
  return (value ?? "").trim().replace(/^["']|["']$/g, "");
}

// Accept ADMIN_PASSWORD or ADMIN_PASS: if an old value is still set
// under one name in Vercel, the password set under the other name
// must still work.
export function getAdminPasswords(): string[] {
  const passwords = [
    cleanEnv(process.env.ADMIN_PASSWORD),
    cleanEnv(process.env.ADMIN_PASS),
  ].filter(Boolean);
  return [...new Set(passwords)];
}

export function checkAdminCredentials(email: string, password: string): boolean {
  const adminPasswords = getAdminPasswords();
  if (!adminPasswords.length) return false;

  const enteredEmail = email.trim().toLowerCase();
  const emailOk = getAdminEmails().some((adminEmail) =>
    safeEqual(enteredEmail, adminEmail),
  );
  const passwordOk = adminPasswords.some((adminPassword) =>
    safeEqual(password, adminPassword),
  );
  return emailOk && passwordOk;
}

// Make sure a Better Auth user exists for this admin email, with the
// env ADMIN_PASSWORD as its password. Called only after
// checkAdminCredentials passed, so only Rahad can trigger it.
// If the env password was changed in Vercel, the stored password is
// updated to match, so login keeps working with the new password.
export async function ensureAdminUser(
  email: string,
  enteredPassword?: string,
): Promise<boolean> {
  const auth = getAuth();
  // Sync DB hash to the exact password that passed the env check.
  const adminPassword =
    enteredPassword && getAdminPasswords().includes(enteredPassword)
      ? enteredPassword
      : getAdminPasswords()[0] || "";
  if (!auth || !adminPassword) return false;

  const normalizedEmail = email.trim().toLowerCase();
  const ctx = await auth.$context;
  const existing = await ctx.internalAdapter.findUserByEmail(normalizedEmail);
  const passwordHash = await ctx.password.hash(adminPassword);

  if (!existing) {
    const user = await ctx.internalAdapter.createUser(
      { email: normalizedEmail, name: "Admin", emailVerified: true },
      { method: "email" },
    );
    await ctx.internalAdapter.createAccount({
      userId: user.id,
      providerId: "credential",
      accountId: user.id,
      password: passwordHash,
    });
    return true;
  }

  // Keep the stored password in sync with ADMIN_PASSWORD.
  await ctx.internalAdapter.updatePassword(existing.user.id, passwordHash);
  return true;
}

export async function isAdminLoggedIn(): Promise<boolean> {
  const auth = getAuth();
  if (!auth) return false;
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) return false;
    // Session alone is not enough: the email must be an admin email.
    return getAdminEmails().includes(session.user.email.toLowerCase());
  } catch {
    return false;
  }
}

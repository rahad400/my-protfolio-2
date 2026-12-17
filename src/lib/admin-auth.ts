import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

// Simple single-admin auth.
// Rahad logs in with ADMIN_EMAIL + ADMIN_PASSWORD (from environment
// variables). After login we set a signed httpOnly cookie. The cookie
// value is "expiry.signature" where the signature is an HMAC made with
// SESSION_SECRET, so nobody can fake it without the secret.

export const ADMIN_COOKIE = "portfolio_admin_session";
const SESSION_DAYS = 7;

function getSecret(): string {
  return process.env.SESSION_SECRET ?? "";
}

// All admin emails: ADMIN_EMAIL plus optional ADMIN_EMAILS
// (comma-separated) for extra admin accounts.
export function getAdminEmails(): string[] {
  const emails = [process.env.ADMIN_EMAIL ?? "", process.env.ADMIN_EMAILS ?? ""]
    .join(",")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  return [...new Set(emails)];
}

export function isAdminConfigured(): boolean {
  return Boolean(
    getAdminEmails().length && process.env.ADMIN_PASSWORD && getSecret(),
  );
}

// Compare two strings without leaking timing information.
function safeEqual(a: string, b: string): boolean {
  const bufferA = Buffer.from(a);
  const bufferB = Buffer.from(b);
  if (bufferA.length !== bufferB.length) return false;
  return timingSafeEqual(bufferA, bufferB);
}

export function checkAdminCredentials(email: string, password: string): boolean {
  const adminPassword = process.env.ADMIN_PASSWORD ?? "";
  if (!adminPassword) return false;

  const enteredEmail = email.trim().toLowerCase();
  const emailOk = getAdminEmails().some((adminEmail) =>
    safeEqual(enteredEmail, adminEmail),
  );
  const passwordOk = safeEqual(password, adminPassword);
  return emailOk && passwordOk;
}

function sign(value: string): string {
  return createHmac("sha256", getSecret()).update(value).digest("hex");
}

export function createSessionValue(): string {
  const expiry = String(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  return `${expiry}.${sign(expiry)}`;
}

export function isValidSessionValue(value: string | undefined): boolean {
  if (!value || !getSecret()) return false;
  const [expiry, signature] = value.split(".");
  if (!expiry || !signature) return false;
  if (Number(expiry) < Date.now()) return false;
  return safeEqual(signature, sign(expiry));
}

export async function isAdminLoggedIn(): Promise<boolean> {
  const cookieStore = await cookies();
  return isValidSessionValue(cookieStore.get(ADMIN_COOKIE)?.value);
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_DAYS * 24 * 60 * 60,
};

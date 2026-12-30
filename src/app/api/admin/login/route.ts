import { NextResponse } from "next/server";
import {
  checkAdminCredentials,
  ensureAdminUser,
  isAdminConfigured,
} from "@/server/auth/admin";

// First step of admin login. The login page then signs in with
// Better Auth (authClient.signIn.email).
//
// Public sign-up is disabled, so this route creates the Better Auth
// account server-side the first time an admin email logs in with the
// correct ADMIN_PASSWORD. Wrong email/password fails generically.
export async function POST(request: Request) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      {
        error:
          "Admin login is not configured yet. Set ADMIN_EMAIL, ADMIN_PASSWORD, BETTER_AUTH_SECRET and MongoDB env vars.",
      },
      { status: 503 },
    );
  }

  const body = (await request.json().catch(() => null)) as
    | { email?: string; password?: string }
    | null;

  if (
    !body?.email ||
    !body?.password ||
    !checkAdminCredentials(body.email, body.password)
  ) {
    return NextResponse.json(
      { error: "Wrong email or password." },
      { status: 401 },
    );
  }

  try {
    const ok = await ensureAdminUser(body.email, body.password);
    if (!ok) throw new Error("ensure failed");
  } catch {
    return NextResponse.json(
      { error: "Database is not connected. Check MongoDB env vars." },
      { status: 503 },
    );
  }

  return NextResponse.json({ ok: true });
}

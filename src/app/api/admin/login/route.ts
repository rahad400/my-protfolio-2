import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  ADMIN_COOKIE,
  checkAdminCredentials,
  createSessionValue,
  isAdminConfigured,
  sessionCookieOptions,
} from "@/lib/admin-auth";

export async function POST(request: Request) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      { error: "Admin login is not configured yet. Set ADMIN_EMAIL, ADMIN_PASSWORD and SESSION_SECRET." },
      { status: 503 },
    );
  }

  const body = (await request.json().catch(() => null)) as
    | { email?: string; password?: string }
    | null;

  if (!body?.email || !body?.password || !checkAdminCredentials(body.email, body.password)) {
    return NextResponse.json({ error: "Wrong email or password." }, { status: 401 });
  }

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, createSessionValue(), sessionCookieOptions);
  return NextResponse.json({ ok: true });
}

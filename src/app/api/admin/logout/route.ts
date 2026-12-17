import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { getAuth } from "@/server/auth/better-auth";

// Kept for compatibility; the dashboard normally signs out with
// Better Auth directly (authClient.signOut).
export async function POST() {
  const auth = getAuth();
  if (auth) {
    try {
      await auth.api.signOut({ headers: await headers() });
    } catch {
      // Already signed out — nothing to do.
    }
  }
  return NextResponse.json({ ok: true });
}

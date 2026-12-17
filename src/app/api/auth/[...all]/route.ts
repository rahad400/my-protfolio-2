import { NextResponse } from "next/server";
import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/server/auth/better-auth";

// Better Auth endpoints: /api/auth/sign-in/email, /api/auth/sign-out,
// /api/auth/get-session, ... Sign-up is disabled in src/lib/auth.ts.

function handler(request: Request) {
  const auth = getAuth();
  if (!auth) {
    return NextResponse.json(
      { error: "Admin auth is not configured yet." },
      { status: 503 },
    );
  }
  const handlers = toNextJsHandler(auth);
  return request.method === "POST"
    ? handlers.POST(request)
    : handlers.GET(request);
}

export const GET = handler;
export const POST = handler;

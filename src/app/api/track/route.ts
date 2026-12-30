import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { recordPageView, touchPageView } from "@/server/db/page-views";

// Receives page views from the tracker component.
// The visitor id is a random value in a cookie, only used to count
// unique visitors. No name, email or IP address is stored.

const VISITOR_COOKIE = "visitor_id";
const BOT_PATTERN =
  /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|headless/i;

export async function POST(request: Request) {
  const userAgent = request.headers.get("user-agent") || "";
  if (BOT_PATTERN.test(userAgent)) {
    return NextResponse.json({ ok: true, viewId: null });
  }

  const body = (await request.json().catch(() => null)) as {
    path?: string;
  } | null;
  const path = typeof body?.path === "string" ? body.path : "/";
  // Never track the admin area itself.
  if (path.startsWith("/admin") || path.startsWith("/api")) {
    return NextResponse.json({ ok: true, viewId: null });
  }

  const cookieStore = await cookies();
  let visitorId = cookieStore.get(VISITOR_COOKIE)?.value;
  const isNewVisitor = !visitorId;
  if (!visitorId) visitorId = randomUUID();

  const viewId = await recordPageView(visitorId, path.slice(0, 200));
  const response = NextResponse.json({ ok: true, viewId });
  if (isNewVisitor) {
    response.cookies.set(VISITOR_COOKIE, visitorId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 365,
      path: "/",
    });
  }
  return response;
}

// Heartbeat: the open page pings every 15 seconds so the dashboard
// can show how many visitors are live right now.
export async function PATCH(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    viewId?: string;
  } | null;
  if (typeof body?.viewId === "string") {
    await touchPageView(body.viewId);
  }
  return NextResponse.json({ ok: true });
}

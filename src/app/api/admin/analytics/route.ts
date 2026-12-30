import { NextResponse } from "next/server";
import { isAdminLoggedIn } from "@/server/auth/admin";
import { getAnalytics, type RangeKey } from "@/server/db/page-views";

// Analytics numbers for the admin dashboard. Admin login required.

const VALID_RANGES: RangeKey[] = ["24h", "7d", "30d", "365d"];

export async function GET(request: Request) {
  if (!(await isAdminLoggedIn())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const rangeParam = new URL(request.url).searchParams.get("range");
  const range: RangeKey = VALID_RANGES.includes(rangeParam as RangeKey)
    ? (rangeParam as RangeKey)
    : "24h";
  const stats = await getAnalytics(range);
  return NextResponse.json(stats);
}

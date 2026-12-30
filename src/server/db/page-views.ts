import { ObjectId } from "mongodb";
import { getDb } from "@/server/db/mongodb";

// Page view tracking for the admin analytics dashboard.
// One document per page view: which page, an anonymous visitor id
// (random cookie value, no personal data), and timestamps.
// lastSeenAt is refreshed by a heartbeat while the visitor stays,
// so "live now" = visitors seen in the last 30 seconds.

type PageViewDoc = {
  visitorId: string;
  path: string;
  createdAt: Date;
  lastSeenAt: Date;
};

function getCollection() {
  const db = getDb();
  return db ? db.collection<PageViewDoc>("pageViews") : null;
}

export async function recordPageView(
  visitorId: string,
  path: string,
): Promise<string | null> {
  const collection = getCollection();
  if (!collection) return null;
  const now = new Date();
  const result = await collection.insertOne({
    visitorId,
    path,
    createdAt: now,
    lastSeenAt: now,
  });
  return result.insertedId.toString();
}

export async function touchPageView(viewId: string): Promise<void> {
  const collection = getCollection();
  if (!collection || !ObjectId.isValid(viewId)) return;
  await collection.updateOne(
    { _id: new ObjectId(viewId) },
    { $set: { lastSeenAt: new Date() } },
  );
}

export type RangeKey = "24h" | "7d" | "30d" | "365d";

const RANGE_MS: Record<RangeKey, number> = {
  "24h": 24 * 60 * 60 * 1000,
  "7d": 7 * 24 * 60 * 60 * 1000,
  "30d": 30 * 24 * 60 * 60 * 1000,
  "365d": 365 * 24 * 60 * 60 * 1000,
};

// How many bars each chart shows, and how wide one bar is.
const RANGE_BARS: Record<RangeKey, number> = {
  "24h": 24, // one bar per hour
  "7d": 7, // one bar per day
  "30d": 30, // one bar per day
  "365d": 12, // one bar per month (approx)
};

export type AnalyticsStats = {
  liveNow: number;
  totalViews: number;
  uniqueVisitors: number;
  rangeViews: number;
  rangeUniqueVisitors: number;
  bars: { label: string; views: number }[];
  topPages: { path: string; views: number }[];
};

export async function getAnalytics(range: RangeKey): Promise<AnalyticsStats> {
  const empty: AnalyticsStats = {
    liveNow: 0,
    totalViews: 0,
    uniqueVisitors: 0,
    rangeViews: 0,
    rangeUniqueVisitors: 0,
    bars: [],
    topPages: [],
  };
  const collection = getCollection();
  if (!collection) return empty;

  const now = Date.now();
  const rangeStart = new Date(now - RANGE_MS[range]);
  const liveStart = new Date(now - 30 * 1000);

  const [totalViews, uniqueList, liveList, rangeDocs, topPages] =
    await Promise.all([
      collection.countDocuments(),
      collection.distinct("visitorId"),
      collection.distinct("visitorId", { lastSeenAt: { $gte: liveStart } }),
      collection
        .find(
          { createdAt: { $gte: rangeStart } },
          { projection: { visitorId: 1, createdAt: 1 } },
        )
        .toArray(),
      collection
        .aggregate<{ _id: string; views: number }>([
          { $match: { createdAt: { $gte: rangeStart } } },
          { $group: { _id: "$path", views: { $sum: 1 } } },
          { $sort: { views: -1 } },
          { $limit: 5 },
        ])
        .toArray(),
    ]);

  // Split the range into equal bars and count views in each.
  const barCount = RANGE_BARS[range];
  const barMs = RANGE_MS[range] / barCount;
  const bars = Array.from({ length: barCount }, (_, index) => {
    const barStart = new Date(rangeStart.getTime() + index * barMs);
    return { label: formatBarLabel(range, barStart), views: 0 };
  });
  for (const doc of rangeDocs) {
    const index = Math.floor(
      (doc.createdAt.getTime() - rangeStart.getTime()) / barMs,
    );
    if (index >= 0 && index < barCount) bars[index].views += 1;
  }

  return {
    liveNow: liveList.length,
    totalViews,
    uniqueVisitors: uniqueList.length,
    rangeViews: rangeDocs.length,
    rangeUniqueVisitors: new Set(rangeDocs.map((doc) => doc.visitorId)).size,
    bars,
    topPages: topPages.map((page) => ({ path: page._id, views: page.views })),
  };
}

function formatBarLabel(range: RangeKey, date: Date): string {
  if (range === "24h") {
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      timeZone: "Asia/Dhaka",
    });
  }
  if (range === "365d") {
    return date.toLocaleDateString("en-US", {
      month: "short",
      timeZone: "Asia/Dhaka",
    });
  }
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "Asia/Dhaka",
  });
}

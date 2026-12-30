"use client";

import { useEffect, useState } from "react";

// Live analytics: numbers refresh every 3 seconds by polling the
// admin API. Chart is simple CSS bars, no chart library needed.

type RangeKey = "24h" | "7d" | "30d" | "365d";

type Stats = {
  liveNow: number;
  totalViews: number;
  uniqueVisitors: number;
  rangeViews: number;
  rangeUniqueVisitors: number;
  bars: { label: string; views: number }[];
  topPages: { path: string; views: number }[];
};

const RANGES: { key: RangeKey; label: string }[] = [
  { key: "24h", label: "24 Hours" },
  { key: "7d", label: "7 Days" },
  { key: "30d", label: "1 Month" },
  { key: "365d", label: "1 Year" },
];

export default function AnalyticsDashboard() {
  const [range, setRange] = useState<RangeKey>("24h");
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const response = await fetch(`/api/admin/analytics?range=${range}`, {
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Failed to load analytics");
        const data = (await response.json()) as Stats;
        if (!cancelled) {
          setStats(data);
          setError("");
        }
      } catch {
        if (!cancelled) setError("Analytics load hocche na, abar try koro.");
      }
    }
    load();
    const timer = setInterval(load, 3000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [range]);

  const maxBar = Math.max(1, ...(stats?.bars.map((bar) => bar.views) ?? [1]));

  return (
    <div className="mt-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <p className="flex items-center gap-2 text-sm text-secondary">
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2.5 rounded-full bg-emerald-400" />
            </span>
            Live now
          </p>
          <p className="mt-2 text-4xl font-bold text-white">
            {stats ? stats.liveNow : "—"}
          </p>
          <p className="mt-1 text-xs text-secondary">
            visitor ekhon site-e ache
          </p>
        </div>
        <StatCard
          label="Total views"
          value={stats?.totalViews}
          hint="sob somoy mile"
        />
        <StatCard
          label="Unique visitors"
          value={stats?.uniqueVisitors}
          hint="alada alada manush"
        />
        <StatCard
          label="Views in range"
          value={stats?.rangeViews}
          hint={
            stats
              ? `${stats.rangeUniqueVisitors} unique visitor`
              : "selected range-e"
          }
        />
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {RANGES.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setRange(item.key)}
            className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
              range === item.key
                ? "bg-neon text-black"
                : "bg-white/5 text-white hover:bg-white/10"
            }`}
          >
            {item.label}
          </button>
        ))}
        <span className="ml-auto self-center text-xs text-secondary">
          Proti 3 second-e auto update
        </span>
      </div>

      {error ? <p className="mt-4 text-sm text-red-400">{error}</p> : null}

      <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-5">
        <div className="flex h-48 items-end gap-1">
          {(stats?.bars ?? []).map((bar, index) => (
            <div
              key={index}
              className="group relative flex flex-1 flex-col items-center justify-end"
              title={`${bar.label}: ${bar.views} views`}
            >
              <span className="mb-1 text-[10px] text-secondary opacity-0 transition-opacity group-hover:opacity-100">
                {bar.views}
              </span>
              <div
                className="w-full rounded-t bg-neon/80 transition-all duration-500"
                style={{
                  height: `${Math.max(2, (bar.views / maxBar) * 150)}px`,
                }}
              />
            </div>
          ))}
          {!stats ? (
            <p className="w-full text-center text-sm text-secondary">
              Loading...
            </p>
          ) : null}
        </div>
        <div className="mt-2 flex gap-1">
          {(stats?.bars ?? []).map((bar, index) => (
            <span
              key={index}
              className="flex-1 truncate text-center text-[10px] text-secondary"
            >
              {bar.label}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-5">
        <h2 className="text-base font-semibold text-white">Top pages</h2>
        {stats && stats.topPages.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {stats.topPages.map((page) => (
              <li
                key={page.path}
                className="flex items-center justify-between text-sm"
              >
                <span className="text-secondary">{page.path}</span>
                <span className="font-semibold text-white">
                  {page.views} views
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-secondary">
            Ekhono view record hoy nai. Keu site khulle ekhane dekhabe.
          </p>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value?: number;
  hint: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
      <p className="text-sm text-secondary">{label}</p>
      <p className="mt-2 text-4xl font-bold text-white">
        {value === undefined ? "—" : value}
      </p>
      <p className="mt-1 text-xs text-secondary">{hint}</p>
    </div>
  );
}

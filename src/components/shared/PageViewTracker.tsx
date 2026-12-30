"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Sends one page view per page open, then a small heartbeat every
// 15 seconds while the page stays open (for the live counter).
// Admin pages are not tracked.

export default function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    let viewId: string | null = null;
    let cancelled = false;

    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: pathname }),
      keepalive: true,
    })
      .then((response) => response.json())
      .then((data: { viewId?: string | null }) => {
        if (!cancelled) viewId = data.viewId ?? null;
      })
      .catch(() => {});

    const heartbeat = setInterval(() => {
      if (!viewId || document.visibilityState !== "visible") return;
      fetch("/api/track", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ viewId }),
        keepalive: true,
      }).catch(() => {});
    }, 15000);

    return () => {
      cancelled = true;
      clearInterval(heartbeat);
    };
  }, [pathname]);

  return null;
}

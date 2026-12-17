import type { NextFunction, Request, Response } from "express";

// Simple in-memory rate limit so spam cannot crash or slow the server.
// Each IP gets `max` requests per `windowMs` on the route using this.

export function rateLimit(max: number, windowMs: number) {
  const hits = new Map<string, { count: number; resetAt: number }>();

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const ip = req.ip ?? "unknown";
    const entry = hits.get(ip);

    if (!entry || now > entry.resetAt) {
      hits.set(ip, { count: 1, resetAt: now + windowMs });
      return next();
    }

    entry.count += 1;
    if (entry.count > max) {
      return res
        .status(429)
        .json({ error: "Too many requests. Please try again later." });
    }
    return next();
  };
}

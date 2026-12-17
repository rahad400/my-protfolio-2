import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

// JWT verification for the Express server.
// Admin login gives a token; protected routes check it here.

export type AdminToken = {
  email: string;
  role: "admin";
};

export function getJwtSecret(): string {
  return process.env.JWT_SECRET || process.env.BETTER_AUTH_SECRET || "";
}

// Express Request with the verified admin attached.
export type AdminRequest = Request & { admin?: AdminToken };

export function verifyToken(
  req: AdminRequest,
  res: Response,
  next: NextFunction,
) {
  const secret = getJwtSecret();
  if (!secret) {
    return res.status(503).json({ error: "JWT_SECRET is not set." });
  }

  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) {
    return res.status(401).json({ error: "No token. Please log in." });
  }

  try {
    const decoded = jwt.verify(token, secret) as AdminToken;
    req.admin = { email: decoded.email, role: decoded.role };
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token." });
  }
}

export function verifyAdmin(
  req: AdminRequest,
  res: Response,
  next: NextFunction,
) {
  if (req.admin?.role !== "admin") {
    return res.status(403).json({ error: "Admin access only." });
  }
  return next();
}

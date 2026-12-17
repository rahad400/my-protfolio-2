import { timingSafeEqual } from "node:crypto";
import { Router, type Request, type Response } from "express";
import jwt from "jsonwebtoken";
import { getAdminEmails } from "../../auth/admin-emails";
import { getJwtSecret } from "../middleware/verify-jwt";
import { rateLimit } from "../middleware/rate-limit";

// POST /api/auth/login  { email, password }
// Only admin emails can log in. Returns a JWT token for 7 days.

const router = Router();

function passwordMatches(given: string, expected: string): boolean {
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

type LoginBody = { email?: string; password?: string };

router.post(
  "/login",
  rateLimit(10, 15 * 60 * 1000),
  (req: Request<unknown, unknown, LoginBody>, res: Response) => {
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const password = String(req.body?.password ?? "");
  const adminPassword = process.env.ADMIN_PASSWORD || process.env.ADMIN_PASS || "";
  const secret = getJwtSecret();

  if (!adminPassword || !secret) {
    return res.status(503).json({ error: "Server login is not configured." });
  }
  if (!getAdminEmails().includes(email) || !passwordMatches(password, adminPassword)) {
    return res.status(401).json({ error: "Wrong email or password." });
  }

  const token = jwt.sign({ email, role: "admin" }, secret, {
    expiresIn: "7d",
  });
    return res.json({ token, email, role: "admin" });
  },
);

export default router;

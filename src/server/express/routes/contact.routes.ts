import { Router, type Request, type Response } from "express";
import { saveMessage } from "../../db/messages";
import { sendContactEmail } from "../../mail/send-email";
import { rateLimit } from "../middleware/rate-limit";

// POST /api/contact  { name, email, subject, message }
// Saves the message in MongoDB and emails it to Rahad's Gmail.

const router = Router();

type ContactBody = {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
};

router.post(
  "/",
  rateLimit(5, 10 * 60 * 1000),
  async (req: Request<unknown, unknown, ContactBody>, res: Response) => {
  const name = String(req.body?.name ?? "").trim().slice(0, 100);
  const email = String(req.body?.email ?? "").trim().slice(0, 200);
  const subject = String(req.body?.subject ?? "").trim().slice(0, 200);
  const message = String(req.body?.message ?? "").trim().slice(0, 5000);

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !subject || message.length < 10) {
    return res.status(400).json({ error: "Please fill the form correctly." });
  }

  const [saved, emailed] = await Promise.all([
    saveMessage({ name, email, subject, message }),
    sendContactEmail({ name, email, subject, message }),
  ]);

  if (!saved && !emailed) {
    return res.status(502).json({ error: "Message could not be sent." });
  }
    return res.json({ success: true, saved, emailed });
  },
);

export default router;

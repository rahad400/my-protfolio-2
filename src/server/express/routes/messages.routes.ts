import { Router } from "express";
import {
  deleteMessage,
  getMessageById,
  getMessages,
  markReplied,
  saveSentMessage,
} from "../../db/messages";
import { sendNewEmail, sendReplyEmail } from "../../mail/send-email";
import { verifyAdmin, verifyToken } from "../middleware/verify-jwt";

// Admin Mailbox API. Every route needs a valid admin JWT:
//   Authorization: Bearer <token from POST /api/auth/login>

const router = Router();
router.use(verifyToken, verifyAdmin);

router.get("/", async (_req, res) => {
  res.json(await getMessages());
});

router.delete("/:id", async (req, res) => {
  const deleted = await deleteMessage(req.params.id);
  res.status(deleted ? 200 : 404).json({ ok: deleted });
});

router.post("/reply", async (req, res) => {
  const id = String(req.body?.id ?? "");
  const replyText = String(req.body?.message ?? "").trim().slice(0, 5000);
  if (!id || !replyText) {
    return res.status(400).json({ error: "Write a reply first." });
  }

  const original = await getMessageById(id);
  if (!original) {
    return res.status(404).json({ error: "Message not found." });
  }

  const sent = await sendReplyEmail({
    to: original.email,
    subject: original.subject,
    message: replyText,
    originalMessage: original.message,
  });
  if (!sent) {
    return res.status(502).json({ error: "Reply could not be sent." });
  }

  await markReplied(original.id, replyText);
  return res.json({ ok: true });
});

router.post("/send", async (req, res) => {
  const to = String(req.body?.to ?? "").trim().slice(0, 200);
  const subject = String(req.body?.subject ?? "").trim().slice(0, 200);
  const message = String(req.body?.message ?? "").trim().slice(0, 5000);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to) || !subject || !message) {
    return res.status(400).json({ error: "Write a correct email, subject and message." });
  }

  const sent = await sendNewEmail({ to, subject, message });
  if (!sent) {
    return res.status(502).json({ error: "Mail could not be sent." });
  }

  const saved = await saveSentMessage({ to, subject, message });
  return res.json({ ok: true, message: saved });
});

export default router;

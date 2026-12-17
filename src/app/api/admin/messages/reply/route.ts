import { NextResponse, after } from "next/server";
import { isAdminLoggedIn } from "@/server/auth/admin";
import { getMessageById, markReplied } from "@/server/db/messages";
import { sendReplyEmail } from "@/server/mail/send-email";

// Reply to a contact message from the admin Mailbox.
// The reply goes from Rahad's Gmail to the sender's email.

export async function POST(request: Request) {
  if (!(await isAdminLoggedIn())) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    id?: string;
    message?: string;
  };
  const replyText = (body.message ?? "").trim().slice(0, 5000);
  if (!body.id || replyText.length < 1) {
    return NextResponse.json(
      { error: "Write a reply first." },
      { status: 400 },
    );
  }

  const original = await getMessageById(body.id);
  if (!original) {
    return NextResponse.json({ error: "Message not found." }, { status: 404 });
  }

  const sent = await sendReplyEmail({
    to: original.email,
    subject: original.subject,
    message: replyText,
    originalMessage: original.message,
  });
  if (!sent) {
    return NextResponse.json(
      { error: "Reply could not be sent. Check GMAIL_APP_PASSWORD in Vercel." },
      { status: 502 },
    );
  }

  // Record the reply after responding, so it does not add wait time.
  after(async () => {
    await markReplied(original.id, replyText);
  });
  return NextResponse.json({ ok: true });
}

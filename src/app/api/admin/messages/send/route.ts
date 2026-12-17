import { NextResponse } from "next/server";
import { isAdminLoggedIn } from "@/server/auth/admin";
import { saveSentMessage } from "@/server/db/messages";
import { sendNewEmail } from "@/server/mail/send-email";

// Send a new mail from the admin Mailbox "Sent" box.
// It goes from Rahad's Gmail and is saved in the Replied box.

export async function POST(request: Request) {
  if (!(await isAdminLoggedIn())) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    to?: string;
    subject?: string;
    message?: string;
  };
  const to = (body.to ?? "").trim().slice(0, 200);
  const subject = (body.subject ?? "").trim().slice(0, 200);
  const message = (body.message ?? "").trim().slice(0, 5000);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
    return NextResponse.json(
      { error: "Write a correct email address." },
      { status: 400 },
    );
  }
  if (!subject || message.length < 1) {
    return NextResponse.json(
      { error: "Write a subject and message first." },
      { status: 400 },
    );
  }

  const sent = await sendNewEmail({ to, subject, message });
  if (!sent) {
    return NextResponse.json(
      { error: "Mail could not be sent. Check GMAIL_APP_PASSWORD in Vercel." },
      { status: 502 },
    );
  }

  const saved = await saveSentMessage({ to, subject, message });
  return NextResponse.json({ ok: true, message: saved });
}

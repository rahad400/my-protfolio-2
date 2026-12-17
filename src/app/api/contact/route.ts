import { NextResponse } from "next/server";
import { saveMessage } from "@/server/db/messages";
import { sendContactEmail } from "@/server/mail/send-email";

// Contact form: save the message in MongoDB (admin inbox) and email
// it to rahad56709@gmail.com when GMAIL_APP_PASSWORD is set in Vercel.

type ContactPayload = {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
};

export async function POST(request: Request) {
  let payload: ContactPayload;

  try {
    payload = (await request.json()) as ContactPayload;
  } catch {
    return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  }

  const name = (payload.name ?? "").trim().slice(0, 100);
  const email = (payload.email ?? "").trim().slice(0, 200);
  const subject = (payload.subject ?? "").trim().slice(0, 200);
  const message = (payload.message ?? "").trim().slice(0, 5000);

  if (
    !name ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !subject ||
    message.length < 10
  ) {
    return NextResponse.json(
      { message: "Please check the form fields and try again." },
      { status: 400 },
    );
  }

  const input = { name, email, subject, message };

  // The form UI already shows success instantly and sends in the
  // background, so it is fine for this to take a few seconds.
  // saved/emailed in the response help debug the setup.
  const [saved, emailed] = await Promise.all([
    saveMessage(input),
    sendContactEmail(input),
  ]);

  if (!saved && !emailed) {
    return NextResponse.json(
      { message: "Your message could not be sent. Please try again.", saved, emailed },
      { status: 502 },
    );
  }

  return NextResponse.json({ success: true, saved, emailed });
}

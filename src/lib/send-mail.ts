import nodemailer from "nodemailer";

// Sends contact form messages to Rahad's Gmail inbox.
// Needs one Vercel env var: GMAIL_APP_PASSWORD
// (Google Account -> Security -> App passwords -> create one for Mail).
// GMAIL_USER is optional, it defaults to the recipient address.
// CONTACT_EMAIL is optional too, default rahad56709@gmail.com.

export const CONTACT_RECIPIENT =
  process.env.CONTACT_EMAIL || "rahad56709@gmail.com";

export async function sendContactEmail(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<boolean> {
  // Google shows app passwords with spaces ("xxxx xxxx xxxx xxxx");
  // remove them so login does not fail if they were pasted as shown.
  const appPassword = (process.env.GMAIL_APP_PASSWORD ?? "").replace(/\s+/g, "");
  if (!appPassword) return false;

  const gmailUser = process.env.GMAIL_USER || CONTACT_RECIPIENT;

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: gmailUser, pass: appPassword },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });

    await transporter.sendMail({
      from: `"Portfolio Contact" <${gmailUser}>`,
      to: CONTACT_RECIPIENT,
      replyTo: input.email,
      subject: `[Portfolio] ${input.subject}`,
      text: [
        `Name: ${input.name}`,
        `Email: ${input.email}`,
        `Subject: ${input.subject}`,
        "",
        input.message,
      ].join("\n"),
    });
    return true;
  } catch (error) {
    console.error(
      "Contact email failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return false;
  }
}

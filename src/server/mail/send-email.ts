import nodemailer, { type Transporter } from "nodemailer";

// Sends contact form messages to Rahad's Gmail inbox, and replies
// from the admin Mailbox back to the sender.
// Needs one Vercel env var: GMAIL_APP_PASSWORD
// (Google Account -> Security -> App passwords -> create one for Mail).
// GMAIL_USER is optional, it defaults to the recipient address.
// CONTACT_EMAIL is optional too, default rahad56709@gmail.com.

export const CONTACT_RECIPIENT =
  process.env.CONTACT_EMAIL || "rahad56709@gmail.com";

// Reuse one pooled Gmail connection between requests (faster).
const globalForMail = globalThis as unknown as {
  portfolioMailer?: Transporter;
};

function getTransporter() {
  // Google shows app passwords with spaces ("xxxx xxxx xxxx xxxx");
  // remove them so login does not fail if they were pasted as shown.
  const appPassword = (process.env.GMAIL_APP_PASSWORD ?? "").replace(/\s+/g, "");
  if (!appPassword) return null;

  const gmailUser = process.env.GMAIL_USER || CONTACT_RECIPIENT;
  if (!globalForMail.portfolioMailer) {
    globalForMail.portfolioMailer = nodemailer.createTransport({
      service: "gmail",
      pool: true,
      maxConnections: 2,
      auth: { user: gmailUser, pass: appPassword },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });
  }
  return { transporter: globalForMail.portfolioMailer, gmailUser };
}

export async function sendContactEmail(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<boolean> {
  const mail = getTransporter();
  if (!mail) return false;

  try {
    await mail.transporter.sendMail({
      from: `"Portfolio Contact" <${mail.gmailUser}>`,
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

// Reply from the admin Mailbox: goes from Rahad's Gmail to the
// person who sent the contact message.
export async function sendReplyEmail(input: {
  to: string;
  subject: string;
  message: string;
  originalMessage: string;
}): Promise<boolean> {
  const mail = getTransporter();
  if (!mail) return false;

  try {
    await mail.transporter.sendMail({
      from: `"Rahad" <${mail.gmailUser}>`,
      to: input.to,
      replyTo: CONTACT_RECIPIENT,
      subject: input.subject.toLowerCase().startsWith("re:")
        ? input.subject
        : `Re: ${input.subject}`,
      text: [
        input.message,
        "",
        "---",
        "Your original message:",
        input.originalMessage,
      ].join("\n"),
    });
    return true;
  } catch (error) {
    console.error(
      "Reply email failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return false;
  }
}

// New mail from the admin Mailbox "Sent" box: Rahad writes to anyone.
export async function sendNewEmail(input: {
  to: string;
  subject: string;
  message: string;
}): Promise<boolean> {
  const mail = getTransporter();
  if (!mail) return false;

  try {
    await mail.transporter.sendMail({
      from: `"Rahad" <${mail.gmailUser}>`,
      to: input.to,
      replyTo: CONTACT_RECIPIENT,
      subject: input.subject,
      text: input.message,
    });
    return true;
  } catch (error) {
    console.error(
      "New email failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return false;
  }
}

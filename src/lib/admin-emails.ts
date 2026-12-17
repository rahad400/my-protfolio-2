// All admin emails: ADMIN_EMAIL plus optional ADMIN_EMAILS
// (comma-separated) for extra admin accounts.
// All admin emails share the same ADMIN_PASSWORD.
export function getAdminEmails(): string[] {
  const emails = [process.env.ADMIN_EMAIL ?? "", process.env.ADMIN_EMAILS ?? "", process.env.ADMIN_MAIL ?? "", process.env.ADMIN_MAIL2 ?? "", process.env.ADMIN_MAIL3 ?? ""]
    .join(",")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  return [...new Set(emails)];
}

// All admin emails: ADMIN_EMAIL plus optional ADMIN_EMAILS
// (comma-separated) for extra admin accounts.
// All admin emails share the same ADMIN_PASSWORD.
export function getAdminEmails(): string[] {
  const emails = [process.env.ADMIN_EMAIL ?? "", process.env.ADMIN_EMAILS ?? ""]
    .join(",")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  return [...new Set(emails)];
}

import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Mailbox } from "lucide-react";
import { isAdminLoggedIn } from "@/server/auth/admin";
import { getMessages } from "@/server/db/messages";
import AdminMessages from "@/components/admin/AdminMessages";

// Mailbox page: contact form messages, only for the logged-in admin.

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  if (!(await isAdminLoggedIn())) {
    redirect("/admin/login");
  }

  const messages = await getMessages();

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <Link
        href="/admin"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary transition-colors hover:text-neon"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to Admin Dashboard
      </Link>
      <h1 className="mt-4 flex items-center gap-3 text-3xl font-bold tracking-tight text-white">
        <Mailbox className="size-8 text-neon" aria-hidden="true" />
        Mailbox
      </h1>
      <p className="mt-2 text-sm text-secondary">
        Contact form theke asha sob message ekhane. Gmail-eo copy jay.
      </p>
      <AdminMessages initialMessages={messages} />
    </section>
  );
}

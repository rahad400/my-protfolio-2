import Link from "next/link";
import { redirect } from "next/navigation";
import { BarChart3, Mailbox } from "lucide-react";
import { isAdminLoggedIn } from "@/server/auth/admin";
import { getAllProjects } from "@/server/db/projects";
import { getMessages } from "@/server/db/messages";
import AdminProjectsManager from "@/components/admin/AdminProjectsManager";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAdminLoggedIn())) {
    redirect("/admin/login");
  }

  const [projects, messages] = await Promise.all([
    getAllProjects(),
    getMessages(),
  ]);

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Admin Dashboard</h1>
          <p className="mt-2 text-sm text-secondary">
            Add, edit or delete projects. Control which ones show on the homepage,
            which are featured, and their order.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
        <Link
          href="/admin/analytics"
          className="inline-flex items-center gap-2 rounded-full bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-transform hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none"
        >
          <BarChart3 className="size-5" aria-hidden="true" />
          Live Views
        </Link>
        <Link
          href="/admin/messages"
          className="relative inline-flex items-center gap-2 rounded-full bg-neon px-6 py-3 text-sm font-semibold text-black transition-transform hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none"
        >
          <Mailbox className="size-5" aria-hidden="true" />
          Mailbox
          {messages.filter((message) => !message.repliedAt).length > 0 ? (
            <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-black px-1.5 py-0.5 text-xs font-bold text-neon">
              {messages.filter((message) => !message.repliedAt).length}
            </span>
          ) : null}
        </Link>
        </div>
      </div>
      <AdminProjectsManager initialProjects={projects} />
    </section>
  );
}

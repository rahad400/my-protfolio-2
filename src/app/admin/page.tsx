import { redirect } from "next/navigation";
import { isAdminLoggedIn } from "@/lib/admin-auth";
import { getAllProjects } from "@/lib/projects-db";
import { getMessages } from "@/lib/messages-db";
import AdminProjectsManager from "@/components/admin/AdminProjectsManager";
import AdminMessages from "@/components/admin/AdminMessages";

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
      <h1 className="text-3xl font-bold tracking-tight text-white">Admin Dashboard</h1>
      <p className="mt-2 text-sm text-secondary">
        Add, edit or delete projects. Control which ones show on the homepage,
        which are featured, and their order.
      </p>
      <AdminProjectsManager initialProjects={projects} />
      <AdminMessages initialMessages={messages} />
    </section>
  );
}

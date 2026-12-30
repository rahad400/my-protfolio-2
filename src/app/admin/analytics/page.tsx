import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { isAdminLoggedIn } from "@/server/auth/admin";
import AnalyticsDashboard from "@/components/admin/AnalyticsDashboard";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  if (!(await isAdminLoggedIn())) {
    redirect("/admin/login");
  }

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <Link
        href="/admin"
        className="inline-flex items-center gap-2 text-sm text-secondary transition-colors hover:text-white"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to Admin
      </Link>
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-white">
        Live Views
      </h1>
      <p className="mt-2 text-sm text-secondary">
        Koto jon ekhon portfolio dekhche, ar 24 hour / 7 day / 1 month /
        1 year-e koto view hoise.
      </p>
      <AnalyticsDashboard />
    </section>
  );
}

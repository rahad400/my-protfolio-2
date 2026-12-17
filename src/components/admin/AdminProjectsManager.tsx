"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LogOut, Pencil, Plus, Star, Trash2 } from "lucide-react";
import type { PortfolioProject } from "@/server/db/projects";
import { authClient } from "@/server/auth/client";

type FormState = {
  id: string;
  title: string;
  description: string;
  image: string;
  liveUrl: string;
  githubUrl: string;
  backendGithubUrl: string;
  tags: string;
  featured: boolean;
  visibleOnHome: boolean;
  order: string;
};

const emptyForm: FormState = {
  id: "",
  title: "",
  description: "",
  image: "",
  liveUrl: "",
  githubUrl: "",
  backendGithubUrl: "",
  tags: "",
  featured: false,
  visibleOnHome: true,
  order: "99",
};

const inputClass =
  "w-full rounded-xl border border-border bg-background/60 px-4 py-2.5 text-sm text-white placeholder:text-secondary focus:border-neon/60 focus:outline-none";

export default function AdminProjectsManager({
  initialProjects,
}: {
  initialProjects: PortfolioProject[] | null;
}) {
  const router = useRouter();
  const [projects, setProjects] = useState<PortfolioProject[]>(initialProjects ?? []);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const dbReady = initialProjects !== null;
  const homeSelectedCount = projects.filter((project) => project.visibleOnHome).length;

  function showMessage(text: string) {
    setMessage(text);
    setError("");
  }

  function showError(text: string) {
    setError(text);
    setMessage("");
  }

  // Buttons update the screen instantly (optimistic) and save in the
  // background. No extra refetch or page refresh after every click,
  // so Feature / Show / Hide / Order / Delete feel immediate.
  function updateLocalProject(updated: PortfolioProject) {
    setProjects((current) =>
      current.map((project) => (project.id === updated.id ? updated : project)),
    );
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const payload = {
        id: form.id || undefined,
        title: form.title,
        description: form.description,
        image: form.image,
        liveUrl: form.liveUrl,
        githubUrl: form.githubUrl,
        backendGithubUrl: form.backendGithubUrl,
        tags: form.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
        featured: form.featured,
        visibleOnHome: form.visibleOnHome,
        order: Number(form.order) || 99,
      };
      const response = await fetch("/api/admin/projects", {
        method: form.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        id?: string;
      };
      if (!response.ok) {
        showError(data.error ?? "Could not save the project.");
        return;
      }
      showMessage(form.id ? "Project updated." : "Project added.");
      if (form.id) {
        const existing = projects.find((project) => project.id === form.id);
        if (existing) {
          updateLocalProject({
            ...existing,
            ...payload,
            id: existing.id,
            updatedAt: new Date().toISOString(),
          });
        }
      } else if (data.id) {
        const now = new Date().toISOString();
        setProjects((current) => [
          ...current,
          { ...payload, id: data.id as string, createdAt: now, updatedAt: now },
        ]);
      }
      setForm(emptyForm);
    } catch {
      showError("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  }

  function startEdit(project: PortfolioProject) {
    setForm({
      id: project.id,
      title: project.title,
      description: project.description,
      image: project.image,
      liveUrl: project.liveUrl,
      githubUrl: project.githubUrl,
      backendGithubUrl: project.backendGithubUrl,
      tags: project.tags.join(", "),
      featured: project.featured,
      visibleOnHome: project.visibleOnHome,
      order: String(project.order),
    });
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  async function saveProject(project: PortfolioProject, changes: Partial<PortfolioProject>) {
    const updated = { ...project, ...changes };
    updateLocalProject(updated);
    try {
      const response = await fetch("/api/admin/projects", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      if (!response.ok) throw new Error("save failed");
      showMessage("Project updated.");
    } catch {
      updateLocalProject(project);
      showError("Could not update the project. Change reverted.");
    }
  }

  async function deleteProject(project: PortfolioProject) {
    if (!window.confirm(`Delete "${project.title}"? This cannot be undone.`)) return;
    const previous = projects;
    setProjects((current) => current.filter((item) => item.id !== project.id));
    try {
      const response = await fetch(`/api/admin/projects?id=${project.id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("delete failed");
      showMessage("Project deleted.");
    } catch {
      setProjects(previous);
      showError("Could not delete the project. It is back in the list.");
    }
  }

  async function seedProjects() {
    setBusy(true);
    try {
      const response = await fetch("/api/admin/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seed: true }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        projects?: PortfolioProject[];
      };
      if (!response.ok) {
        showError("Could not seed projects.");
        return;
      }
      showMessage("Starter projects added.");
      if (data.projects) setProjects(data.projects);
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await authClient.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="mt-10 flex flex-col gap-10">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={seedProjects}
          disabled={busy || !dbReady}
          className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-neon/60 disabled:opacity-60"
        >
          Add starter projects (Equipora, Bazar-Dor, Fit-Log)
        </button>
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-red-400/60"
        >
          <LogOut className="size-4" aria-hidden="true" /> Logout
        </button>
      </div>

      <p className="rounded-2xl border border-border bg-card/60 px-5 py-4 text-sm text-secondary">
        Homepage projects:{" "}
        <span className="font-bold text-white">{Math.min(homeSelectedCount, 3)}/3 selected</span>
        {homeSelectedCount < 3
          ? ` — aro ${3 - homeSelectedCount}ta project-e Show click kore homepage-er jonno select koro.`
          : homeSelectedCount > 3
            ? " — 3tar beshi select kora ache, homepage-e prothom 3tai dekhabe (Featured ar Order onujayi)."
            : " — perfect, homepage-e ei 3tai dekhabe."}{" "}
        Projects page-e sob project dekhabe.
      </p>

      {!dbReady ? (
        <p role="alert" className="rounded-2xl border border-red-500/40 bg-red-500/10 px-5 py-4 text-sm text-red-200">
          Database is not connected yet. Add MONGO_URL (or MONGODB_URI) in Vercel environment
          variables, then redeploy. Until then the homepage shows the static
          project list.
        </p>
      ) : null}
      {message ? (
        <p role="status" className="rounded-2xl border border-neon/40 bg-neon/10 px-5 py-4 text-sm text-white">
          {message}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="rounded-2xl border border-red-500/40 bg-red-500/10 px-5 py-4 text-sm text-red-200">
          {error}
        </p>
      ) : null}

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-border bg-card/60 p-6"
      >
        <h2 className="flex items-center gap-2 text-lg font-bold text-white">
          {form.id ? <Pencil className="size-5" aria-hidden="true" /> : <Plus className="size-5" aria-hidden="true" />}
          {form.id ? "Edit project" : "Add new project"}
        </h2>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm text-secondary">
            Title *
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Equipora" className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-secondary">
            Image URL
            <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="/projects/equipora.png or https://..." className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-secondary md:col-span-2">
            Description *
            <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What does this project do?" className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-secondary">
            Live URL
            <input value={form.liveUrl} onChange={(e) => setForm({ ...form, liveUrl: e.target.value })} placeholder="https://..." className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-secondary">
            GitHub URL
            <input value={form.githubUrl} onChange={(e) => setForm({ ...form, githubUrl: e.target.value })} placeholder="https://github.com/..." className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-secondary">
            Backend GitHub URL (optional)
            <input value={form.backendGithubUrl} onChange={(e) => setForm({ ...form, backendGithubUrl: e.target.value })} placeholder="https://github.com/..." className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-secondary">
            Tech stack (comma separated)
            <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="Next.js, TypeScript, MongoDB" className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-secondary">
            Order (smaller = first)
            <input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} className={inputClass} />
          </label>
          <div className="flex flex-wrap items-end gap-6 pb-1">
            <label className="flex items-center gap-2 text-sm text-white">
              <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="size-4 accent-[#c2f800]" />
              Featured
            </label>
            <label className="flex items-center gap-2 text-sm text-white">
              <input type="checkbox" checked={form.visibleOnHome} onChange={(e) => setForm({ ...form, visibleOnHome: e.target.checked })} className="size-4 accent-[#c2f800]" />
              Show on homepage
            </label>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button type="submit" disabled={busy || !dbReady} className="rounded-full bg-neon px-6 py-3 text-sm font-semibold text-black transition-transform hover:scale-[1.02] disabled:opacity-60">
            {busy ? "Saving..." : form.id ? "Save changes" : "Add project"}
          </button>
          {form.id ? (
            <button type="button" onClick={() => setForm(emptyForm)} className="rounded-full border border-border px-6 py-3 text-sm font-semibold text-white hover:border-neon/60">
              Cancel edit
            </button>
          ) : null}
        </div>
      </form>

      <div className="flex flex-col gap-4">
        <h2 className="text-lg font-bold text-white">Your projects ({projects.length})</h2>
        {projects.length === 0 ? (
          <p className="text-sm text-secondary">
            No projects yet. Use the starter button above or add one with the form.
          </p>
        ) : (
          projects.map((project) => (
            <article key={project.id} className="rounded-3xl border border-border bg-card/60 p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="flex flex-wrap items-center gap-2 font-bold text-white">
                    {project.title}
                    {project.featured ? (
                      <span className="rounded-full bg-neon px-2.5 py-0.5 text-[11px] font-bold text-black uppercase">Featured</span>
                    ) : null}
                    <span className="rounded-full border border-border px-2.5 py-0.5 text-[11px] text-secondary">
                      {project.visibleOnHome ? "On homepage" : "Hidden"}
                    </span>
                    <span className="text-xs font-normal text-secondary">Order {project.order}</span>
                  </h3>
                  <p className="mt-1 max-w-2xl text-sm text-secondary">{project.description}</p>
                  <p className="mt-2 text-xs text-secondary">{project.tags.join(" · ")}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => startEdit(project)} className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm font-semibold text-white hover:border-neon/60">
                    <Pencil className="size-4" aria-hidden="true" /> Edit
                  </button>
                  <button type="button" onClick={() => saveProject(project, { featured: !project.featured })} className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm font-semibold text-white hover:border-neon/60">
                    <Star className="size-4" aria-hidden="true" /> {project.featured ? "Unfeature" : "Feature"}
                  </button>
                  <button type="button" onClick={() => saveProject(project, { visibleOnHome: !project.visibleOnHome })} className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm font-semibold text-white hover:border-neon/60">
                    {project.visibleOnHome ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
                    {project.visibleOnHome ? "Hide" : "Show"}
                  </button>
                  <label className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm text-secondary">
                    Order
                    <input
                      key={project.order}
                      type="number"
                      defaultValue={project.order}
                      onBlur={(e) => {
                        const order = Number(e.target.value);
                        if (Number.isFinite(order) && order !== project.order) {
                          saveProject(project, { order });
                        }
                      }}
                      className="w-16 bg-transparent text-white focus:outline-none"
                    />
                  </label>
                  <button type="button" onClick={() => deleteProject(project)} className="inline-flex items-center gap-1.5 rounded-full border border-red-500/40 px-4 py-2 text-sm font-semibold text-red-300 hover:border-red-400">
                    <Trash2 className="size-4" aria-hidden="true" /> Delete
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}

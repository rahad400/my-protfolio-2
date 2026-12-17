import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getAllPublicProjects, getHomeProjects } from "@/server/db/projects";
import ProjectCard from "@/components/ui/ProjectCard";
import SectionTitle from "@/components/ui/SectionTitle";
import SectionDivider from "@/components/ui/SectionDivider";

// Server component: projects come from MongoDB (managed in /admin).
// Homepage shows the 3 projects selected in admin; the /projects
// page (showAll) shows every project.
export default async function Projects({ showAll = false }: { showAll?: boolean }) {
  const projects = showAll ? await getAllPublicProjects() : await getHomeProjects();

  return (
    <section id="projects" aria-labelledby="projects-heading" className="relative overflow-hidden py-20 lg:py-28">
      <SectionDivider  position="top" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_55%_45%_at_50%_10%,rgba(194,248,0,0.06),transparent_70%)]"
      />
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow={showAll ? "All work" : "Selected work"}
          title={showAll ? "All my projects." : "Things I've been building."}
          description={
            showAll
              ? "Every project I have built — real projects with live demos and source code."
              : "A look at what I'm building — real projects with live demos and source code."
          }
        />
        <ul className="mt-14 grid gap-8 md:grid-cols-3">
          {projects.map((project, index) => (
            <li key={project.title}>
              <ProjectCard project={project} index={index} />
            </li>
          ))}
        </ul>
        {!showAll ? (
          <div className="mt-12 flex justify-center">
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 rounded-full border border-neon/60 px-6 py-3 text-sm font-semibold text-neon transition-colors hover:bg-neon hover:text-black focus-visible:ring-2 focus-visible:ring-neon focus-visible:outline-none"
            >
              View all projects
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}

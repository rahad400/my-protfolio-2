import { getHomeProjects } from "@/lib/projects-db";
import ProjectCard from "@/components/ui/ProjectCard";
import SectionTitle from "@/components/ui/SectionTitle";
import SectionDivider from "@/components/ui/SectionDivider";

// Server component: projects come from MongoDB (managed in /admin).
// If the database is not set up yet, getHomeProjects falls back to
// the static list so this section always renders.
export default async function Projects() {
  const projects = await getHomeProjects();

  return (
    <section id="projects" aria-labelledby="projects-heading" className="relative overflow-hidden py-20 lg:py-28">
      <SectionDivider  position="top" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_55%_45%_at_50%_10%,rgba(194,248,0,0.06),transparent_70%)]"
      />
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Selected work"
          title="Things I've been building."
          description="A look at what I'm building — real projects with live demos and source code."
        />
        <ul className="mt-14 grid gap-8 md:grid-cols-3">
          {projects.map((project, index) => (
            <li key={project.title}>
              <ProjectCard project={project} index={index} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

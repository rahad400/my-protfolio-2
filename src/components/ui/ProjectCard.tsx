"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, CodeXml, Eye, X } from "lucide-react";
import { isPlaceholderHref, type Project } from "@/types";
import ProjectPreviewFrame from "@/components/ui/ProjectPreviewFrame";

type ProjectCardProps = {
  project: Project;
  index?: number;
};

export default function ProjectCard({ project, index = 0 }: ProjectCardProps) {
  const reduceMotion = useReducedMotion();
  const [showDetails, setShowDetails] = useState(false);

  const livePlaceholder = isPlaceholderHref(project.liveUrl);
  const githubPlaceholder = isPlaceholderHref(project.githubUrl);

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay: index * 0.1, ease: "easeOut" }}
      whileHover={reduceMotion ? undefined : { y: -6 }}
      className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-card/60 transition-colors hover:border-neon/50 hover:bg-card"
    >
      {/* Responsive Browser-Style Iframe Preview */}
      <ProjectPreviewFrame project={project} />

      {/* Body */}
      <div className="flex flex-1 flex-col gap-4 p-6">
        <div className="flex items-center gap-3">
          <h3 className="text-xl font-bold tracking-tight text-white">{project.title}</h3>
          {project.featured ? (
            <span className="rounded-full bg-neon px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-black uppercase">
              Featured
            </span>
          ) : null}
        </div>

        <ul aria-label="Technologies used" className="flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <li
              key={tag}
              className="rounded-full border border-border bg-background/60 px-3 py-1 text-xs font-medium text-secondary"
            >
              {tag}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => setShowDetails(true)}
            className="inline-flex items-center gap-2 rounded-full border border-neon/60 px-5 py-2.5 text-sm font-semibold text-neon transition-colors hover:bg-neon hover:text-black focus-visible:ring-2 focus-visible:ring-neon focus-visible:outline-none"
          >
            <Eye className="size-4" aria-hidden="true" />
            View
          </button>
          <a
            href={project.liveUrl ?? "#"}
            {...(livePlaceholder ? { "aria-disabled": "true" } : { target: "_blank", rel: "noreferrer noopener" })}
            className="inline-flex items-center gap-2 rounded-full bg-neon px-5 py-2.5 text-sm font-semibold text-black transition-transform hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none aria-disabled:opacity-60"
          >
            Live Demo
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
          <a
            href={project.githubUrl ?? "#"}
            {...(githubPlaceholder ? { "aria-disabled": "true" } : { target: "_blank", rel: "noreferrer noopener" })}
            className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-neon/60 focus-visible:ring-2 focus-visible:ring-neon focus-visible:outline-none aria-disabled:opacity-60"
          >
            <CodeXml className="size-4" aria-hidden="true" />
            GitHub
          </a>
          {project.backendGithubUrl && !isPlaceholderHref(project.backendGithubUrl) ? (
            <a
              href={project.backendGithubUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-neon/60 focus-visible:ring-2 focus-visible:ring-neon focus-visible:outline-none"
            >
              <CodeXml className="size-4" aria-hidden="true" />
              Backend
            </a>
          ) : null}
        </div>
        {livePlaceholder || githubPlaceholder ? (
          <p className="font-mono text-[10px] tracking-widest text-secondary uppercase">
            Placeholder links — replace in src/data/projects.ts
          </p>
        ) : null}
      </div>
      {showDetails ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} details`}
          onClick={() => setShowDetails(false)}
        >
          <div
            className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-border bg-card p-6"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <h3 className="text-2xl font-bold tracking-tight text-white">{project.title}</h3>
                {project.featured ? (
                  <span className="rounded-full bg-neon px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-black uppercase">
                    Featured
                  </span>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => setShowDetails(false)}
                aria-label="Close details"
                className="rounded-full border border-border p-2 text-white transition-colors hover:border-neon/60"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-secondary">{project.description}</p>
            <ul aria-label="Technologies used" className="mt-4 flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full border border-border bg-background/60 px-3 py-1 text-xs font-medium text-secondary"
                >
                  {tag}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {!livePlaceholder ? (
                <a href={project.liveUrl} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-2 rounded-full bg-neon px-5 py-2.5 text-sm font-semibold text-black">
                  Live Demo
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              ) : null}
              {!githubPlaceholder ? (
                <a href={project.githubUrl} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-white">
                  <CodeXml className="size-4" aria-hidden="true" />
                  GitHub
                </a>
              ) : null}
              {project.backendGithubUrl && !isPlaceholderHref(project.backendGithubUrl) ? (
                <a href={project.backendGithubUrl} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-white">
                  <CodeXml className="size-4" aria-hidden="true" />
                  Backend
                </a>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </motion.article>
  );
}

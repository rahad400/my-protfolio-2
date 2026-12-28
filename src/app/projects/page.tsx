import Projects from "@/components/sections/Projects";


import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Live full-stack projects by Rahad, a junior developer from Bangladesh — Equipora, Bazar-Dor and more, built with Next.js, React, TypeScript, Express and MongoDB.",
  alternates: { canonical: "/projects" },
};

export const revalidate = 60;

export default function ProjectsPage() {
  return <Projects showAll />;
}

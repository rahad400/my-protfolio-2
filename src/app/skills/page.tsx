import Skills from "@/components/sections/Skills";


import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Skills",
  description:
    "Rahad's skills: React, Next.js, TypeScript, JavaScript, Tailwind CSS, Node.js, Express.js, MongoDB, Better Auth, Git and Figma.",
  alternates: { canonical: "/skills" },
};

export default function SkillsPage() {
  return <Skills />;
}

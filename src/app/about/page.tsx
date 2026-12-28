import About from "@/components/sections/About";


import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Rahad",
  description:
    "About Rahad, a junior full-stack developer from Bangladesh who builds modern web applications with React, Next.js, TypeScript and Node.js.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return <About />;
}

import Journey from "@/components/sections/Journey";


import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Journey",
  description:
    "Rahad's programming journey — from learning fundamentals to building full-stack web applications with Next.js, Express and MongoDB.",
  alternates: { canonical: "/journey" },
};

export default function JourneyPage() {
  return <Journey />;
}

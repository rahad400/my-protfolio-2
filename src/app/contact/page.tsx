import Contact from "@/components/sections/Contact";


import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Rahad",
  description:
    "Contact Rahad, junior full-stack developer from Bangladesh, for web development opportunities and project ideas.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return <Contact />;
}

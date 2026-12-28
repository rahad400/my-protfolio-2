import Education from "@/components/sections/Education";


import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Education",
  description:
    "Rahad's education — Higher Secondary Certificate (HSC), currently studying in 2nd year in Bangladesh.",
  alternates: { canonical: "/education" },
};

export default function EducationPage() {
  return <Education />;
}

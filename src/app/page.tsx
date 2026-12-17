
import About from "@/components/sections/About";
import Skills from "@/components/sections/Skills";
import Projects from "@/components/sections/Projects";
import Contact from "@/components/sections/Contact";
import Hero from "@/components/sections/Hero";
import Journey from "@/components/sections/Journey";
import Education from "@/components/sections/Education";

// Re-check the projects database every minute so admin changes
// (add/edit/featured/visibility) show up on the homepage.
export const revalidate = 60;

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <Skills />
      <Projects />
      <Journey />
      <Education />
      <Contact />
    </>
  );
}

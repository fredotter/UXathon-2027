import { AltitudeRail } from "@/components/AltitudeRail";
import { Nav } from "@/components/Nav";
import { PageTransition } from "@/components/PageTransition";
import { ProgressiveBlur } from "@/components/ProgressiveBlur";
import { Apply } from "@/components/sections/Apply";
import { Awards } from "@/components/sections/Awards";
import { Day } from "@/components/sections/Day";
import { Footer } from "@/components/sections/Footer";
import { Hero } from "@/components/sections/Hero";
import { Judges } from "@/components/sections/Judges";
import { Mentors } from "@/components/sections/Mentors";
import { Partners } from "@/components/sections/Partners";

/** The page is a hike from a meadow to a snowy summit. */
export default function Home() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Nav />
      <PageTransition />
      <ProgressiveBlur />
      <AltitudeRail />
      <main id="main">
        <Hero />
        <Day />
        <Judges />
        <Mentors />
        <Partners />
        <Awards />
        <Apply />
      </main>
      <Footer />
    </>
  );
}

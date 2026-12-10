import { AltitudeRail } from "@/components/AltitudeRail";
import { Nav } from "@/components/Nav";
import { PageTransition } from "@/components/PageTransition";
import { ProgressiveBlur } from "@/components/ProgressiveBlur";
import { Apply } from "@/components/sections/Apply";
import { About, Climb } from "@/components/sections/AboutClimb";
import { Footer } from "@/components/sections/Footer";
import { Hero } from "@/components/sections/Hero";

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
        <About />
        <Climb />
        <Apply />
      </main>
      <Footer />
    </>
  );
}

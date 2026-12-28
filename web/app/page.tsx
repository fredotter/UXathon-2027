import { AltitudeRail } from "@/components/AltitudeRail";
import { CardStack } from "@/components/CardStack";
import { Nav } from "@/components/Nav";
import { PageTransition } from "@/components/PageTransition";
import { ProgressiveBlur } from "@/components/ProgressiveBlur";
import { About, Climb } from "@/components/sections/AboutClimb";
import { Awards } from "@/components/sections/Awards";
import { Prizes } from "@/components/sections/Prizes";
import { Footer } from "@/components/sections/Footer";
import { Gives } from "@/components/sections/Gives";
import { Hero } from "@/components/sections/Hero";
import { Judges } from "@/components/sections/Judges";
import { Mentors } from "@/components/sections/Mentors";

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
      <CardStack />
      <AltitudeRail />
      <main id="main">
        <div className="hstack">
          <Hero />
          <About />
        </div>
        <Mentors />
        <Gives />
        <Judges />
        <Awards />
        <Prizes />
        <Climb />
      </main>
      <Footer />
    </>
  );
}

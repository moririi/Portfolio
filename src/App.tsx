import { useEffect } from "react";
import Header from "./components/Header";
import Wipe from "./components/Wipe";
import Intro from "./components/Intro";
import IntroOld from "./components/IntroOld"; // TEMPORARY: before/after comparison
import IntroCompare, { introVariant } from "./components/IntroCompare"; // TEMPORARY
import Hero from "./components/Hero";
import About from "./components/About";
import Journey from "./components/Journey";
import Orbit from "./components/Orbit";
import Projects from "./components/Projects";
import Skills from "./components/Skills";
import Contact, { Footer } from "./components/Contact";
import { ScrollTrigger, startSmoothScroll } from "./lib/smooth";
import { useLang } from "./i18n/LangProvider";

export default function App() {
  const { lang } = useLang();

  useEffect(() => startSmoothScroll(), []);

  // Japanese and English set to different heights; re-measure triggers after a switch.
  // The pinned sections rebuild on a switch, after the triggers below them, so put every
  // trigger back in page order first or the ones further down measure without the pin space.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(id);
  }, [lang]);

  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, []);

  return (
    <>
      {introVariant() === "old" ? <IntroOld /> : <Intro />}
      <IntroCompare />
      <Header />
      <Wipe />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <About />
        <Journey />
        <Orbit />
        <Projects />
        <Skills />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

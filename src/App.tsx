import { useEffect } from "react";
import Header from "./components/Header";
import Intro from "./components/Intro";
import Hero from "./components/Hero";
import About from "./components/About";
import Journey from "./components/Journey";
import Projects from "./components/Projects";
import Skills from "./components/Skills";
import Contact, { Footer } from "./components/Contact";
import { ScrollTrigger, startSmoothScroll } from "./lib/smooth";
import { useLang } from "./i18n/LangProvider";

export default function App() {
  const { lang } = useLang();

  useEffect(() => startSmoothScroll(), []);

  // Japanese and English set to different heights; re-measure triggers after a switch.
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [lang]);

  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, []);

  return (
    <>
      <Intro />
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <About />
        <Journey />
        <Projects />
        <Skills />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

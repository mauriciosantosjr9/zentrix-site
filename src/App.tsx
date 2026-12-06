import { useEffect } from "react";
import Header from "./components/Header";
import Rail from "./components/Rail";
import Depth from "./components/Depth";
import PageInicio from "./components/PageInicio";
import PageOfertas from "./components/PageOfertas";
import PageSolucoes from "./components/PageSolucoes";
import PagePortfolio from "./components/PagePortfolio";
import PageBrinque from "./components/PageBrinque";
import PageProcesso from "./components/PageProcesso";
import PageContato from "./components/PageContato";
import Floating from "./components/Floating";
import { initApp } from "./legacy/app.js";
import { initMascot } from "./legacy/mascot.js";
import { initAssistant } from "./legacy/assistant.js";
import { initTracker } from "./legacy/tracker.js";

let started = false;

export default function App() {
  // telas, ZEN, ofertas, formulário e medição: mesma ordem dos scripts do site original
  useEffect(() => {
    if (started) return;
    started = true;
    initApp();
    initMascot();
    initAssistant();
    initTracker();
  }, []);

  return (
    <>
      <Header />
      <Rail />
      <Depth />
      <main id="inicio">
        <PageInicio />
        <PageOfertas />
        <PageSolucoes />
        <PagePortfolio />
        <PageBrinque />
        <PageProcesso />
        <PageContato />
      </main>
      <Floating />
    </>
  );
}

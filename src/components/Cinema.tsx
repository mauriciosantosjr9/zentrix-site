import { useEffect, useRef, useState } from "react";

/* Abertura cinematográfica da tela inicial: a rolagem conduz três cenas com o ZEN,
   letras 3D, tipografia gigante e projetos flutuando. Tudo em CSS 3D, sem bibliotecas. */

const LETRAS = ["Z", "E", "N", "T", "R", "I", "X"];
const FAIXAS = ["SITES / PERSONAGENS 3D / ", "APLICATIVOS / NFC / ", "IDENTIDADE / DIGITAL / ", "INOVAÇÃO / ZENTRIX / "];
const LEGENDAS = ["Inteligência e inovação digital.", "Sites, personagens 3D, aplicativos e NFC.", "Projetos feitos para deixar marca."];
const PROJETOS = ["projeto-morada", "projeto-cuidado", "projeto-mestre"];

export default function Cinema() {
  const raiz = useRef<HTMLDivElement>(null);
  const [cena, setCena] = useState(0);

  useEffect(() => {
    const el = raiz.current!;
    const pagina = el.closest(".page") as HTMLElement | null;
    const rolador: HTMLElement | Window = pagina && getComputedStyle(pagina).overflowY === "auto" ? pagina : window;
    let alvo = 0, atual = 0, quadro = 0;

    const medir = () => {
      const r = el.getBoundingClientRect();
      const topo = rolador === window ? 0 : (rolador as HTMLElement).getBoundingClientRect().top;
      const altura = rolador === window ? innerHeight : (rolador as HTMLElement).clientHeight;
      el.style.setProperty("--ch", altura + "px");
      alvo = Math.min(1, Math.max(0, (topo - r.top) / Math.max(1, r.height - altura)));
      if (!quadro) quadro = requestAnimationFrame(passo);
    };
    // suaviza a rolagem: o filme "desliza" até a posição em vez de pular
    const passo = () => {
      atual += (alvo - atual) * 0.12;
      if (Math.abs(alvo - atual) < 0.0005) atual = alvo;
      el.style.setProperty("--p", atual.toFixed(4));
      setCena(atual < 0.34 ? 0 : atual < 0.67 ? 1 : 2);
      // o ZEN que passeia pelo site some enquanto o filme está na tela
      const ativa = !pagina || pagina.classList.contains("ativa");
      document.body.classList.toggle("cine-on", ativa && atual < 0.94);
      quadro = atual === alvo ? 0 : requestAnimationFrame(passo);
    };
    const ponteiro = (e: PointerEvent) => {
      el.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
      el.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
    };
    const tela = () => medir();

    rolador.addEventListener("scroll", medir, { passive: true });
    addEventListener("resize", medir);
    addEventListener("pointermove", ponteiro, { passive: true });
    document.addEventListener("zx:tela", tela);
    medir();
    return () => {
      rolador.removeEventListener("scroll", medir);
      removeEventListener("resize", medir);
      removeEventListener("pointermove", ponteiro);
      document.removeEventListener("zx:tela", tela);
      cancelAnimationFrame(quadro);
      document.body.classList.remove("cine-on");
    };
  }, []);

  const explorar = () => {
    const pagina = raiz.current!.closest(".page") as HTMLElement | null;
    const destino = raiz.current!.nextElementSibling as HTMLElement | null;
    if (pagina && destino) pagina.scrollTo({ top: destino.offsetTop, behavior: "smooth" });
    else destino?.scrollIntoView({ behavior: "smooth" });
  };
  const abrirZen = () => (window as unknown as { zenMascot?: { onOpen?: () => void } }).zenMascot?.onOpen?.();

  return (
    <div className="cine" ref={raiz} data-cena={cena}>
      <div className="cine-palco">
        <div className="cine-fundo" aria-hidden="true" />
        <div className="cine-chao" aria-hidden="true" />

        <div className="cine-faixas" aria-hidden="true">
          {FAIXAS.map((t, i) => (
            <div className="cine-faixa" key={t} style={{ "--i": i } as React.CSSProperties}>
              <span>{t.repeat(4)}</span>
            </div>
          ))}
        </div>

        <div className="cine-telas" aria-hidden="true">
          {PROJETOS.map((p, i) => (
            <figure className="cine-tela" key={p} style={{ "--i": i } as React.CSSProperties}>
              <img src={`assets/${p}.webp`} alt="" loading="lazy" />
            </figure>
          ))}
        </div>

        <div className="cine-letras" aria-hidden="true">
          {LETRAS.map((l, i) => (
            <b key={i} style={{ "--i": i } as React.CSSProperties}>{l}</b>
          ))}
        </div>

        <button type="button" className="cine-zen" onClick={abrirZen} aria-label="Falar com o ZEN, assistente da Zentrix">
          <span className="cine-zen-sprite" />
          <span className="cine-zen-sombra" />
        </button>

        <div className="cine-marca" aria-hidden="true">
          <img src="assets/nome.webp" alt="" />
        </div>

        <p className="cine-legenda" aria-live="polite">
          {LEGENDAS.map((t, i) => (
            <span key={t} className={i === cena ? "on" : ""}>{t}</span>
          ))}
        </p>

        <button type="button" className="cine-explorar" onClick={explorar}>
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <defs><path id="cine-circ" d="M50 50m-38 0a38 38 0 1 1 76 0a38 38 0 1 1-76 0" /></defs>
            <text><textPath href="#cine-circ">ROLE PARA EXPLORAR · ZENTRIX · ROLE PARA EXPLORAR · </textPath></text>
          </svg>
          <span>Explorar</span>
        </button>

        <ol className="cine-pontos" aria-hidden="true">
          {LEGENDAS.map((t, i) => <li key={t} className={i === cena ? "on" : ""} />)}
        </ol>
        <div className="cine-grao" aria-hidden="true" />
      </div>
    </div>
  );
}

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
    let alvo = 0, atual = 0, quadro = 0, alturaAntes = 0, antes = 0, cenaAntes = -1;
    let pausado = false, pausei = false;
    const toque = matchMedia("(pointer: coarse)").matches;

    // o ZEN que passeia pelo site some (e para de medir a página) enquanto o filme está na tela
    const aplicar = () => {
      const ativa = !pagina || pagina.classList.contains("ativa");
      const emCena = ativa && atual < 0.94;
      const zen = (window as unknown as { zenMascot?: { hidden: boolean; setHidden: (v: boolean) => void } }).zenMascot;
      if (emCena === pausado || !zen) return;
      document.body.classList.toggle("cine-on", emCena);
      if (emCena && !zen.hidden) { zen.setHidden(true); pausei = true; }       // não mexe se a pessoa o escondeu
      else if (!emCena && pausei) { zen.setHidden(false); pausei = false; }
      pausado = emCena;
    };
    const medir = () => {
      const r = el.getBoundingClientRect();
      const topo = rolador === window ? 0 : (rolador as HTMLElement).getBoundingClientRect().top;
      const altura = rolador === window ? innerHeight : (rolador as HTMLElement).clientHeight;
      if (altura !== alturaAntes) { alturaAntes = altura; el.style.setProperty("--ch", altura + "px"); }
      alvo = Math.min(1, Math.max(0, (topo - r.top) / Math.max(1, r.height - altura)));
      aplicar();
      if (!quadro) quadro = requestAnimationFrame(passo);
    };
    // suaviza a rolagem: o filme "desliza" até a posição em vez de pular
    // no celular o dedo já dá inércia: a resposta é quase imediata
    const passo = (agora: number) => {
      const dt = Math.min(64, antes ? agora - antes : 16); antes = agora;
      atual += (alvo - atual) * (1 - Math.pow(1 - (toque ? 0.45 : 0.2), dt / 16.7));
      if (Math.abs(alvo - atual) < 0.0005) atual = alvo;
      el.style.setProperty("--p", atual.toFixed(4));
      const c = atual < 0.34 ? 0 : atual < 0.67 ? 1 : 2;
      if (c !== cenaAntes) { cenaAntes = c; setCena(c); }
      aplicar();
      if (atual === alvo) { quadro = 0; antes = 0; } else quadro = requestAnimationFrame(passo);
    };
    const ponteiro = (e: PointerEvent) => {
      el.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
      el.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
    };
    const tela = () => { medir(); setTimeout(medir, 1100); };

    rolador.addEventListener("scroll", medir, { passive: true });
    addEventListener("resize", medir);
    addEventListener("pointermove", ponteiro, { passive: true });
    document.addEventListener("zx:tela", tela);
    medir();
    const inicio = setTimeout(medir, 800); // o roteador e o ZEN ficam prontos logo depois
    return () => {
      rolador.removeEventListener("scroll", medir);
      removeEventListener("resize", medir);
      removeEventListener("pointermove", ponteiro);
      document.removeEventListener("zx:tela", tela);
      cancelAnimationFrame(quadro);
      clearTimeout(inicio);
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

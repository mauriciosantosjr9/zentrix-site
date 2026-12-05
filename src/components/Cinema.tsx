import { useEffect, useRef } from "react";

/* Abertura da tela inicial: a marca e o ZEN em destaque, com uma transição curta e suave
   conduzida pela rolagem até o conteúdo. Poucos elementos, tudo leve para o celular. */

type Zen = { hidden: boolean; setHidden: (v: boolean) => void; onOpen?: () => void };
const zen = () => (window as unknown as { zenMascot?: Zen }).zenMascot;

export default function Cinema() {
  const raiz = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = raiz.current!;
    const pagina = el.closest(".page") as HTMLElement | null;
    // no site em telas quem rola é a própria tela (decidido na hora: o modo "telas" liga depois do React)
    const rolaATela = () => !!pagina && getComputedStyle(pagina).overflowY === "auto";
    const toque = matchMedia("(pointer: coarse)").matches;
    let alvo = 0, atual = 0, quadro = 0, alturaAntes = 0, antes = 0, pausado = false, pausei = false;

    // o ZEN que passeia pelo site descansa (e para de medir a página) enquanto a abertura está na tela
    const aplicar = () => {
      const emCena = (!pagina || pagina.classList.contains("ativa")) && atual < 0.6;
      if (emCena !== pausado) { document.body.classList.toggle("cine-on", emCena); pausado = emCena; }
      const z = zen();
      if (!z) return;
      if (emCena && !pausei && !z.hidden) { z.setHidden(true); pausei = true; }   // não mexe se a pessoa o escondeu
      else if (!emCena && pausei) { z.setHidden(false); pausei = false; }
    };
    const passo = (agora: number) => {
      const dt = Math.min(64, antes ? agora - antes : 16); antes = agora;
      atual += (alvo - atual) * (1 - Math.pow(1 - (toque ? 0.5 : 0.22), dt / 16.7));
      if (Math.abs(alvo - atual) < 0.0005) atual = alvo;
      el.style.setProperty("--p", atual.toFixed(4));
      aplicar();
      if (atual === alvo) { quadro = 0; antes = 0; } else quadro = requestAnimationFrame(passo);
    };
    const medir = () => {
      const r = el.getBoundingClientRect();
      const naTela = rolaATela();
      const topo = naTela ? pagina!.getBoundingClientRect().top : 0;
      const altura = naTela ? pagina!.clientHeight : innerHeight;
      if (altura !== alturaAntes) { alturaAntes = altura; el.style.setProperty("--ch", altura + "px"); }
      alvo = Math.min(1, Math.max(0, (topo - r.top) / Math.max(1, r.height - altura)));
      aplicar();
      if (!quadro) quadro = requestAnimationFrame(passo);
    };
    const ponteiro = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      el.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
      el.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
    };
    const tela = () => { medir(); setTimeout(medir, 1100); };

    pagina?.addEventListener("scroll", medir, { passive: true });
    addEventListener("scroll", medir, { passive: true });
    addEventListener("resize", medir);
    // a altura da tela muda no celular (barra do navegador, giro): o palco acompanha
    const obs = new ResizeObserver(medir);
    obs.observe(pagina ?? document.documentElement);
    addEventListener("pointermove", ponteiro, { passive: true });
    document.addEventListener("zx:tela", tela);
    medir();
    const inicio = setTimeout(medir, 800); // o roteador e o ZEN ficam prontos logo depois
    return () => {
      pagina?.removeEventListener("scroll", medir);
      removeEventListener("scroll", medir);
      removeEventListener("resize", medir);
      obs.disconnect();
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

  return (
    <div className="cine" ref={raiz}>
      <div className="cine-palco">
        <div className="cine-fundo" aria-hidden="true" />
        <div className="cine-chao" aria-hidden="true" />

        <div className="cine-conteudo">
          <p className="cine-sobre">Inteligência e inovação digital</p>
          <img className="cine-marca" src="assets/nome.webp" alt="Zentrix" />
          <button type="button" className="cine-zen" onClick={() => zen()?.onOpen?.()} aria-label="Falar com o ZEN, assistente da Zentrix">
            <span className="cine-zen-sprite" />
            <span className="cine-zen-sombra" />
          </button>
          <p className="cine-legenda">Sites, personagens 3D, aplicativos e NFC para a sua marca.</p>
        </div>

        <button type="button" className="cine-explorar" onClick={explorar}>
          <span>Explorar</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
        </button>
      </div>
    </div>
  );
}

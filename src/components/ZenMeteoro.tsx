import { useEffect, useRef, useState } from "react";

/* Mini jogo "ZEN x Meteoros" (estilo o jogo do dinossauro): o ZEN corre, meteoros vêm em direção a ele
   e a pessoa toca/aperta espaço para pular. Cada meteoro desviado vale 1 ponto. */

type Meteoro = { x: number; y: number; r: number; vy: number; contou: boolean; giro: number };
type Estado = "pronto" | "jogando" | "fim";

const CHAVE = "zx-meteoro-recorde";

export default function ZenMeteoro() {
  const tela = useRef<HTMLCanvasElement>(null);
  const caixa = useRef<HTMLDivElement>(null);
  const [estado, setEstado] = useState<Estado>("pronto");
  const [pontos, setPontos] = useState(0);
  const [recorde, setRecorde] = useState(() => Number(localStorage.getItem(CHAVE) || 0));
  const jogo = useRef({ estado: "pronto" as Estado, pular: () => {} });

  useEffect(() => {
    const el = tela.current!, pen = el.getContext("2d")!, area = caixa.current!;
    const folhas: Record<string, HTMLImageElement> = {};
    ["walk", "fly", "shock"].forEach((n) => { const i = new Image(); i.src = `assets/mascote/${n}-hd.webp`; i.decode().then(() => (folhas[n] = i)).catch(() => {}); });

    let L = 0, A = 0, dpr = 1, quadro = 0, antes = performance.now(), t = 0;
    let y = 0, vy = 0, chao = 0, Z = 0, vel = 0, prox = 0, pts = 0, fimEm = 0;
    let mets: Meteoro[] = [];
    const estrelas = Array.from({ length: 40 }, () => ({ x: Math.random(), y: Math.random() * 0.7, s: Math.random() * 1.5 + 0.3 }));

    const medir = () => {
      dpr = Math.min(devicePixelRatio || 1, 2); L = area.clientWidth; A = area.clientHeight;
      el.width = L * dpr; el.height = A * dpr; el.style.width = L + "px"; el.style.height = A + "px";
      pen.setTransform(dpr, 0, 0, dpr, 0, 0);
      chao = A - 34; Z = Math.min(120, A * 0.5);
    };
    const reiniciar = () => { y = 0; vy = 0; vel = Math.max(260, L * 0.45); prox = 1.1; pts = 0; mets = []; setPontos(0); };
    const pular = () => {
      const s = jogo.current.estado;
      if (s !== "jogando") {
        if (s === "fim" && performance.now() - fimEm < 450) return;
        reiniciar(); jogo.current.estado = "jogando"; setEstado("jogando"); return;
      }
      if (y === 0) vy = -Math.sqrt(2 * 2600 * Z * 1.15);
    };
    jogo.current.pular = pular;

    const sprite = (nome: string, n: number, ms: number, x: number, yy: number, S: number) => {
      const f = folhas[nome]; if (!f) return false;
      const i = Math.floor(((t * 1000) % ms) / ms * n);
      pen.drawImage(f, (i % 6) * 360, Math.floor(i / 6) * 360, 360, 360, x, yy, S, S);
      return true;
    };

    const laco = (agora: number) => {
      const dt = Math.min(0.05, (agora - antes) / 1000); antes = agora; t += dt;
      const s = jogo.current.estado;
      if (s === "jogando") {
        vel += dt * 9;
        vy += 2600 * dt; y = Math.min(0, y + vy * dt); if (y === 0) vy = 0;
        prox -= dt;
        if (prox <= 0) {
          const r = 13 + Math.random() * 9;
          const alto = pts > 4 && Math.random() < 0.25; // às vezes um meteoro rasante mais alto: melhor não pular
          mets.push({ x: L + r, y: alto ? chao - Z * 1.05 : chao - r, r, vy: 0, contou: false, giro: Math.random() * 6 });
          prox = Math.max(0.55, 1.5 - pts * 0.03) + Math.random() * 0.9;
        }
        const zx = L * 0.14, zy = chao + y;
        for (const m of mets) {
          m.x -= vel * dt * (m.y < chao - Z * 0.6 ? 1.15 : 1); m.giro += dt * 6;
          if (!m.contou && m.x + m.r < zx - Z * 0.2) { m.contou = true; pts++; setPontos(pts); }
          // colisão com o corpo do ZEN (caixa mais justa que o sprite)
          const cx = Math.max(zx - Z * 0.18, Math.min(m.x, zx + Z * 0.18)), cy = Math.max(zy - Z * 0.78, Math.min(m.y, zy - Z * 0.05));
          if ((m.x - cx) ** 2 + (m.y - cy) ** 2 < (m.r * 0.8) ** 2) {
            jogo.current.estado = "fim"; fimEm = performance.now(); setEstado("fim");
            const rec = Number(localStorage.getItem(CHAVE) || 0);
            if (pts > rec) { localStorage.setItem(CHAVE, String(pts)); setRecorde(pts); }
          }
        }
        mets = mets.filter((m) => m.x > -60);
      }

      // desenho
      pen.clearRect(0, 0, L, A);
      const andar = s === "jogando" ? t * vel : t * 40;
      for (const e of estrelas) {
        const x = ((e.x * L - andar * 0.05 * e.s) % L + L) % L;
        pen.fillStyle = `rgba(160,230,255,${0.25 + e.s * 0.3})`; pen.fillRect(x, e.y * A, e.s, e.s);
      }
      pen.strokeStyle = "rgba(0,229,255,.55)"; pen.lineWidth = 1.5;
      pen.beginPath(); pen.moveTo(0, chao); pen.lineTo(L, chao); pen.stroke();
      pen.fillStyle = "rgba(0,229,255,.25)";
      for (let x = -(andar % 48); x < L; x += 48) pen.fillRect(x, chao + 8, 14, 2);

      for (const m of mets) {
        const g = pen.createLinearGradient(m.x, m.y, m.x + m.r * 5, m.y - m.r * 1.6);
        g.addColorStop(0, "rgba(255,140,60,.75)"); g.addColorStop(1, "rgba(255,80,40,0)");
        pen.fillStyle = g; pen.beginPath(); pen.moveTo(m.x, m.y - m.r * 0.8); pen.lineTo(m.x + m.r * 5, m.y - m.r * 1.6); pen.lineTo(m.x, m.y + m.r * 0.8); pen.fill();
        const rg = pen.createRadialGradient(m.x - m.r * 0.3, m.y - m.r * 0.3, 1, m.x, m.y, m.r);
        rg.addColorStop(0, "#ffd08a"); rg.addColorStop(0.5, "#ff7a3c"); rg.addColorStop(1, "#7a2a12");
        pen.fillStyle = rg; pen.beginPath(); pen.arc(m.x, m.y, m.r, 0, 7); pen.fill();
        pen.fillStyle = "rgba(60,20,10,.5)";
        pen.beginPath(); pen.arc(m.x + Math.cos(m.giro) * m.r * 0.4, m.y + Math.sin(m.giro) * m.r * 0.4, m.r * 0.22, 0, 7); pen.fill();
      }

      const zx = L * 0.14, zy = chao + y;
      pen.save(); pen.translate(zx, 0); pen.scale(-1, 1); pen.translate(-zx, 0);
      const nome = s === "fim" ? "shock" : y < 0 ? "fly" : "walk";
      const [n, ms] = nome === "shock" ? [26, 2610] : nome === "fly" ? [6, 720] : [24, s === "jogando" ? 640 : 960];
      if (!sprite(nome, n, ms, zx - Z / 2, zy - Z * 0.95, Z)) { pen.fillStyle = "#00e5ff"; pen.fillRect(zx - 14, zy - 50, 28, 50); }
      pen.restore();

      quadro = requestAnimationFrame(laco);
    };

    const tecla = (e: KeyboardEvent) => {
      if ((e.code === "Space" || e.code === "ArrowUp") && document.querySelector("#pg-brinque.ativa") && !(e.target as HTMLElement).closest("input,textarea,button,a")) {
        e.preventDefault(); pular();
      }
    };
    medir(); reiniciar();
    const ro = new ResizeObserver(medir); ro.observe(area);
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(quadro); quadro = 0;
      if (e.isIntersecting) { antes = performance.now(); quadro = requestAnimationFrame(laco); }
      else if (jogo.current.estado === "jogando") { jogo.current.estado = "pronto"; setEstado("pronto"); }
    });
    io.observe(area);
    addEventListener("keydown", tecla);
    return () => { cancelAnimationFrame(quadro); ro.disconnect(); io.disconnect(); removeEventListener("keydown", tecla); };
  }, []);

  return (
    <div className="zm">
      <div className="zm-topo">
        <h3>ZEN x Meteoros</h3>
        <div className="zm-placar" role="status"><span>Pontos <b>{pontos}</b></span><span>Recorde <b>{recorde}</b></span></div>
      </div>
      <div className="zm-area" ref={caixa} onPointerDown={(e) => { e.preventDefault(); jogo.current.pular(); }}>
        <canvas ref={tela} role="img" aria-label="Jogo: o ZEN pula para desviar de meteoros" />
        {estado !== "jogando" && (
          <div className="zm-aviso">
            {estado === "fim" ? <><b>Bum! {pontos} {pontos === 1 ? "ponto" : "pontos"}</b><span>Toque para tentar de novo</span></> : <><b>Toque ou aperte espaço para começar</b><span>Pule os meteoros. Cada desvio vale 1 ponto!</span></>}
          </div>
        )}
      </div>
    </div>
  );
}

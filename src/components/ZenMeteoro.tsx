import { useEffect, useRef, useState } from "react";

/* Mini jogo "ZEN x Meteoros" (estilo o jogo do dinossauro): o ZEN corre, meteoros vêm em direção a ele
   e a pessoa toca/aperta espaço para pular. Cada meteoro desviado vale 1 ponto. */

type Meteoro = { x: number; y: number; r: number; contou: boolean; giro: number; vg: number; pedra: number };
type Brasa = { x: number; y: number; vx: number; vy: number; vida: number; max: number; t: number };

// pedra do meteoro desenhada uma vez numa tela fora da vista (contorno irregular, crateras e borda em brasa)
function criarPedra(semente: number) {
  const T = 128, c = document.createElement("canvas"); c.width = c.height = T;
  const g = c.getContext("2d")!, R = T * 0.42, m = T / 2;
  let a = semente * 9301 + 49297; const rnd = () => ((a = (a * 9301 + 49297) % 233280) / 233280);
  const pts = Array.from({ length: 11 }, (_, i) => { const ang = (i / 11) * Math.PI * 2, rr = R * (0.8 + rnd() * 0.22); return [m + Math.cos(ang) * rr, m + Math.sin(ang) * rr]; });
  const contorno = () => { g.beginPath(); pts.forEach(([x, y], i) => { const [nx, ny] = pts[(i + 1) % pts.length]; if (!i) g.moveTo((x + nx) / 2, (y + ny) / 2); else g.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2); }); const [x, y] = pts[0], [nx, ny] = pts[1]; g.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2); g.closePath(); };
  contorno();
  const corpo = g.createRadialGradient(m - R * 0.35, m - R * 0.35, R * 0.1, m, m, R * 1.05);
  corpo.addColorStop(0, "#8a6a5a"); corpo.addColorStop(0.55, "#4a352e"); corpo.addColorStop(1, "#1e1411");
  g.fillStyle = corpo; g.fill();
  g.save(); contorno(); g.clip();
  for (let i = 0; i < 6; i++) {
    const cx = m + (rnd() - 0.5) * R * 1.3, cy = m + (rnd() - 0.5) * R * 1.3, cr = R * (0.1 + rnd() * 0.16);
    g.fillStyle = "rgba(15,8,6,.55)"; g.beginPath(); g.arc(cx, cy, cr, 0, 7); g.fill();
    g.fillStyle = "rgba(180,140,120,.25)"; g.beginPath(); g.arc(cx - cr * 0.3, cy - cr * 0.3, cr * 0.55, 0, 7); g.fill();
  }
  // lado que enfrenta o ar (esquerda) incandescente
  const brasa = g.createLinearGradient(m - R, 0, m + R * 0.4, 0);
  brasa.addColorStop(0, "rgba(255,190,90,.95)"); brasa.addColorStop(0.35, "rgba(255,110,40,.55)"); brasa.addColorStop(1, "rgba(255,80,30,0)");
  g.globalCompositeOperation = "lighter"; g.fillStyle = brasa; g.fillRect(0, 0, T, T);
  g.restore();
  g.globalCompositeOperation = "source-over"; g.lineWidth = 2; g.strokeStyle = "rgba(255,150,70,.55)"; contorno(); g.stroke();
  return c;
}

// brilho redondo reaproveitado para o halo e para as brasas
function criarBrilho() {
  const T = 64, c = document.createElement("canvas"); c.width = c.height = T;
  const g = c.getContext("2d")!, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,230,170,1)"); gr.addColorStop(0.3, "rgba(255,140,50,.7)"); gr.addColorStop(1, "rgba(255,60,20,0)");
  g.fillStyle = gr; g.fillRect(0, 0, T, T); return c;
}
type Estado = "pronto" | "jogando" | "fim";

const CHAVE = "zx-meteoro-recorde";

export default function ZenMeteoro() {
  const tela = useRef<HTMLCanvasElement>(null);
  const caixa = useRef<HTMLDivElement>(null);
  const [estado, setEstado] = useState<Estado>("pronto");
  const [pontos, setPontos] = useState(0);
  const [recorde, setRecorde] = useState(() => Number(localStorage.getItem(CHAVE) || 0));
  const placar = useRef<HTMLElement>(null);
  const jogo = useRef({ estado: "pronto" as Estado, pular: () => {} });

  useEffect(() => {
    const el = tela.current!, pen = el.getContext("2d")!, area = caixa.current!;
    const folhas: Record<string, HTMLImageElement> = {};
    ["walk", "fly", "shock"].forEach((n) => { const i = new Image(); i.src = `assets/mascote/${n}-hd.webp`; i.decode().then(() => (folhas[n] = i)).catch(() => {}); });

    let L = 0, A = 0, dpr = 1, quadro = 0, antes = performance.now(), t = 0;
    let y = 0, vy = 0, chao = 0, Z = 0, vel = 0, prox = 0, pts = 0, fimEm = 0;
    let mets: Meteoro[] = [], brasas: Brasa[] = [];
    const pedras = [1, 2, 3].map(criarPedra), brilho = criarBrilho();
    const estrelas = Array.from({ length: 40 }, () => ({ x: Math.random(), y: Math.random() * 0.7, s: Math.random() * 1.5 + 0.3 }));

    const medir = () => {
      dpr = Math.min(devicePixelRatio || 1, 2); L = area.clientWidth; A = area.clientHeight;
      el.width = L * dpr; el.height = A * dpr; el.style.width = L + "px"; el.style.height = A + "px";
      pen.setTransform(dpr, 0, 0, dpr, 0, 0);
      chao = A - 34; Z = Math.min(120, A * 0.5);
    };
    const reiniciar = () => { y = 0; vy = 0; vel = Math.max(260, L * 0.45); prox = 1.1; pts = 0; mets = []; brasas = []; setPontos(0); if (placar.current) placar.current.textContent = "0"; };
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
          mets.push({ x: L + r * 3, y: alto ? chao - Z * 1.05 : chao - r, r, contou: false, giro: Math.random() * 6, vg: -(2 + Math.random() * 3), pedra: Math.floor(Math.random() * 3) });
          prox = Math.max(0.55, 1.5 - pts * 0.03) + Math.random() * 0.9;
        }
        const zx = L * 0.14, zy = chao + y;
        for (const m of mets) {
          m.x -= vel * dt * (m.y < chao - Z * 0.6 ? 1.15 : 1); m.giro += dt * m.vg;
          if (Math.random() < dt * 40) brasas.push({ x: m.x + m.r * 0.6, y: m.y + (Math.random() - 0.5) * m.r, vx: 40 + Math.random() * 80, vy: -20 - Math.random() * 40, vida: 0, max: 0.35 + Math.random() * 0.4, t: 2 + Math.random() * 3 });
          if (!m.contou && m.x + m.r < zx - Z * 0.2) { m.contou = true; pts++; if (placar.current) placar.current.textContent = String(pts); }
          // colisão com o corpo do ZEN (caixa mais justa que o sprite)
          const cx = Math.max(zx - Z * 0.18, Math.min(m.x, zx + Z * 0.18)), cy = Math.max(zy - Z * 0.78, Math.min(m.y, zy - Z * 0.05));
          if ((m.x - cx) ** 2 + (m.y - cy) ** 2 < (m.r * 0.8) ** 2) {
            jogo.current.estado = "fim"; fimEm = performance.now(); setEstado("fim"); setPontos(pts);
            const rec = Number(localStorage.getItem(CHAVE) || 0);
            if (pts > rec) { localStorage.setItem(CHAVE, String(pts)); setRecorde(pts); }
          }
        }
        mets = mets.filter((m) => m.x > -60);
      }
      for (const b of brasas) { b.vida += dt; b.x += b.vx * dt; b.y += b.vy * dt; }
      brasas = brasas.filter((b) => b.vida < b.max);
      if (s === "jogando") {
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

      pen.globalCompositeOperation = "lighter";
      for (const b of brasas) { const k = 1 - b.vida / b.max, d = b.t * k * 2.2; pen.globalAlpha = k; pen.drawImage(brilho, b.x - d, b.y - d, d * 2, d * 2); }
      for (const m of mets) {
        // cauda de fogo: faixas sobrepostas que afinam para trás
        const cauda = m.r * 6.5, g = pen.createLinearGradient(m.x, 0, m.x + cauda, 0);
        g.addColorStop(0, "rgba(255,170,80,.75)"); g.addColorStop(0.4, "rgba(255,90,40,.35)"); g.addColorStop(1, "rgba(255,40,20,0)");
        pen.globalAlpha = 1; pen.fillStyle = g;
        pen.beginPath(); pen.moveTo(m.x, m.y - m.r * 0.95);
        pen.quadraticCurveTo(m.x + cauda * 0.5, m.y - m.r * 0.5, m.x + cauda, m.y - m.r * 0.15 + Math.sin(t * 20 + m.giro) * 2);
        pen.quadraticCurveTo(m.x + cauda * 0.5, m.y + m.r * 0.5, m.x, m.y + m.r * 0.95); pen.fill();
        pen.globalAlpha = 0.55 + Math.sin(t * 18 + m.giro) * 0.1;
        pen.drawImage(brilho, m.x - m.r * 2.1, m.y - m.r * 2.1, m.r * 4.2, m.r * 4.2);
      }
      pen.globalAlpha = 1; pen.globalCompositeOperation = "source-over";
      for (const m of mets) {
        pen.save(); pen.translate(m.x, m.y); pen.rotate(m.giro);
        const d = m.r * 2.45; pen.drawImage(pedras[m.pedra], -d / 2, -d / 2, d, d);
        pen.restore();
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
        <h3>Ajude o ZEN a chegar à Lua</h3>
        <div className="zm-placar" role="status"><span>Pontos <b ref={placar}>{pontos}</b></span><span>Recorde <b>{recorde}</b></span></div>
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

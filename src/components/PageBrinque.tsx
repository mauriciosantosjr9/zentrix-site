import ZenMeteoro from "./ZenMeteoro";
import { useCallback, useEffect, useRef, useState } from "react";

/* Tela "Brinque com o ZEN": um palco só dele. Toque no chão para o ZEN ir até você, toque nele
   para um truque surpresa, ou escolha um dos 15 truques. Descubra todos e troque a cor do personagem:
   mostra, brincando, o que um personagem pode fazer pela marca do cliente. */

const QUADROS: Record<string, [number, number]> = {
  walk: [24, 960], stand: [16, 2600], cheer: [16, 1700], love: [16, 1900], fall: [8, 500], land: [10, 520],
  vanish: [12, 1200], appear: [14, 1350], glitch: [22, 2190], shock: [26, 2610], crown: [46, 4590], dab: [30, 3000], trip: [30, 3000], fly: [6, 720], wave: [16, 1900],
  jump: [10, 700], sit: [16, 2200], point: [16, 1700],
};
const UMA_VEZ = new Set(["vanish", "appear", "glitch", "shock", "crown", "dab", "trip", "land"]);

// pulo = altura do salto (fração do palco); girar = voltas no próprio eixo; mover = desliza de lado (moonwalk: anda para trás)
type Passo = { a: string; ms: number; subir?: boolean; sumir?: boolean; pulo?: number; girar?: number; mover?: number };
type Truque = { id: string; nome: string; falas: string[]; passos: Passo[] };

const TRUQUES: Truque[] = [
  { id: "dab", nome: "Dançar", falas: ["Missão cumprida! Pago em baterias.", "Entreguei no prazo. Até eu me surpreendi!"], passos: [{ a: "dab", ms: 3000 }] },
  { id: "fly", nome: "Voar", falas: ["Piuuu! Sem avião e sem aeroporto!", "Decolei! Não contem pra gravidade."], passos: [{ a: "fly", ms: 2300, subir: true }, { a: "land", ms: 520 }] },
  { id: "vanish", nome: "Sumir e voltar", falas: ["Puf! Já volto, esqueci uma aba aberta.", "Tcharam! Sentiram minha falta?"], passos: [{ a: "vanish", ms: 1200 }, { a: "", ms: 400, sumir: true }, { a: "appear", ms: 1350 }] },
  { id: "shock", nome: "Ideia genial", falas: ["Eita! Acabei de ter uma ideia genial!", "Queimou um fusível de tanta ideia."], passos: [{ a: "shock", ms: 2610 }] },
  { id: "crown", nome: "Coroa", falas: ["Todo rei começou pelo CSS.", "Reverenciem o ZEN!"], passos: [{ a: "crown", ms: 4590 }] },
  { id: "trip", nome: "Tropeçar", falas: ["Ops! Foi o cabo. Sempre é o cabo.", "Tropecei no código! Já corrigi o bug."], passos: [{ a: "trip", ms: 3000 }] },
  { id: "glitch", nome: "Glitch", falas: ["Glitch? Que glitch? Foi de propósito!", "Ensaio de holograma."], passos: [{ a: "glitch", ms: 2190 }] },
  { id: "love", nome: "Coração", falas: ["Adoro quem cuida da própria marca!", "Isso aqui é amor por pixels."], passos: [{ a: "love", ms: 1900 }] },
  { id: "pulo", nome: "Pulo duplo", falas: ["Hop, hop! Leveza de quem roda em nuvem.", "Pulo duplo! O triplo fica pro próximo update."], passos: [{ a: "jump", ms: 700, pulo: 0.22 }, { a: "jump", ms: 760, pulo: 0.34 }, { a: "land", ms: 520 }] },
  { id: "pirueta", nome: "Pirueta", falas: ["Rodopio carregado em 60 quadros por segundo!", "Tô até tonto... de tanto estilo."], passos: [{ a: "cheer", ms: 1500, girar: 2 }, { a: "wave", ms: 900 }] },
  { id: "moon", nome: "Moonwalk", falas: ["Andando pra trás com estilo. Hee-hee!", "Deslizando mais macio que site otimizado."], passos: [{ a: "walk", ms: 1800, mover: 0.24 }, { a: "walk", ms: 1800, mover: -0.24 }] },
  { id: "sentar", nome: "Sentar", falas: ["Pausa pro café... digo, pra bateria.", "Sentado, mas o servidor segue de pé!"], passos: [{ a: "sit", ms: 3000 }] },
  { id: "apontar", nome: "Apontar", falas: ["Olha ali: o seu próximo projeto!", "Tá vendo aquele botão? Ele muda a sua marca."], passos: [{ a: "point", ms: 1700 }, { a: "point", ms: 1000 }] },
  { id: "acenar", nome: "Acenar", falas: ["Oiê! Bem-vindo à casa do ZEN!", "Tchau, tchau... brincadeira, fica mais!"], passos: [{ a: "wave", ms: 1900, pulo: 0.06 }] },
  { id: "cheer", nome: "Torcida", falas: ["Vai, vai, vai! Essa marca vai longe!", "Aplausos para você!"], passos: [{ a: "cheer", ms: 1700 }] },
];

const CORES = [
  { id: "ciano", nome: "Ciano", cor: "#00e5ff", giro: 0 },
  { id: "violeta", nome: "Violeta", cor: "#a77bff", giro: 80 },
  { id: "rosa", nome: "Rosa", cor: "#ff5fa8", giro: 135 },
  { id: "ouro", nome: "Ouro", cor: "#ffc93c", giro: -145 },
  { id: "verde", nome: "Verde", cor: "#35e08a", giro: -50 },
];

type Motor = {
  anim: string; t0: number; flip: boolean; x: number; alvo: number | null; subida: number; subidaAlvo: number;
  oculto: boolean; ocupado: boolean; ef: { ini: number; dur: number; pulo: number; girar: number; de: number; ate: number } | null; fala: string; falaAte: number; ultimoToque: number;
};

export default function PageBrinque() {
  const palco = useRef<HTMLDivElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const balao = useRef<HTMLDivElement>(null);
  const motor = useRef<Motor>({ anim: "stand", t0: 0, flip: false, x: 0.5, alvo: null, subida: 0, subidaAlvo: 0, oculto: false, ocupado: false, ef: null, fala: "", falaAte: 0, ultimoToque: 0 });
  const timers = useRef<number[]>([]);
  const [feitos, setFeitos] = useState<string[]>([]);
  const [cor, setCor] = useState("ciano");
  const [ocupado, setOcupado] = useState(false);
  const feitosRef = useRef<string[]>([]);

  const falar = (texto: string, ms = 3200) => { const m = motor.current; m.fala = texto; m.falaAte = performance.now() + ms; };
  const tocar = (nome: string) => { const m = motor.current; if (m.anim !== nome) { m.anim = nome; m.t0 = performance.now(); } };

  const fazer = useCallback((id: string) => {
    const m = motor.current, t = TRUQUES.find((x) => x.id === id);
    if (!t || m.ocupado) return;
    m.ocupado = true; m.alvo = null; setOcupado(true);
    falar(t.falas[Math.floor(Math.random() * t.falas.length)], t.passos.reduce((s, p) => s + p.ms, 0));
    if (!feitosRef.current.includes(id)) {
      feitosRef.current = [...feitosRef.current, id]; setFeitos(feitosRef.current);
      document.dispatchEvent(new CustomEvent("zx:assunto", { detail: "brinque" }));
    }
    let acumulado = 0;
    t.passos.forEach((p) => {
      timers.current.push(window.setTimeout(() => {
        if (p.a) tocar(p.a);
        const ate = p.mover ? Math.max(0.12, Math.min(0.88, m.x + p.mover)) : m.x;
        m.ef = p.pulo || p.girar || p.mover ? { ini: performance.now(), dur: p.ms, pulo: p.pulo || 0, girar: p.girar || 0, de: m.x, ate } : null;
        if (p.mover) m.flip = p.mover < 0; // olha para um lado e desliza para o outro
        m.subidaAlvo = p.subir ? 1 : 0;
        if (p.sumir) { m.oculto = true; m.x = 0.18 + Math.random() * 0.64; } else m.oculto = false;
      }, acumulado));
      acumulado += p.ms;
    });
    timers.current.push(window.setTimeout(() => {
      m.ocupado = false; m.oculto = false; m.ef = null; m.subidaAlvo = 0; tocar("stand"); setOcupado(false);
    }, acumulado + 40));
  }, []);

  // motor do personagem: desenha o quadro certo da folha de sprites e anda até onde a pessoa tocou
  useEffect(() => {
    const el = tela.current!, pen = el.getContext("2d")!, area = palco.current!, m = motor.current;
    const folhas: Record<string, HTMLImageElement | undefined> = {};
    Object.keys(QUADROS).forEach((n) => { const i = new Image(); i.src = `assets/mascote/${n}-hd.webp`; i.decode().then(() => (folhas[n] = i)).catch(() => {}); });
    m.t0 = performance.now();
    let quadro = 0, visivel = true, antes = performance.now(), desenhado = "";
    const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const laco = (agora: number) => {
      const dt = Math.min(0.1, (agora - antes) / 1000); antes = agora;
      const L = area.clientWidth, A = area.clientHeight;
      const S = Math.round(Math.min(330, L * 0.72, A * 0.92));
      const px = Math.round(S * Math.min(devicePixelRatio || 1, 2));
      if (el.width !== px) { el.width = el.height = px; desenhado = ""; }
      el.style.width = el.style.height = S + "px";

      if (!m.ocupado && m.alvo !== null) {
        const d = m.alvo - m.x, passo = (0.34 * dt) * (S / 260);
        m.flip = d > 0; tocar("walk");
        if (Math.abs(d) <= passo) { m.x = m.alvo; m.alvo = null; tocar("stand"); } else m.x += Math.sign(d) * passo;
      }
      m.subida += (m.subidaAlvo - m.subida) * Math.min(1, dt * 4);

      const [n, ms] = QUADROS[m.anim] || QUADROS.stand, t = agora - m.t0;
      const f = Math.max(0, Math.min(n - 1, Math.floor((UMA_VEZ.has(m.anim) ? Math.min(0.999, t / ms) : (t % ms) / ms) * n)));
      const folha = folhas[m.anim], chave = `${m.anim}:${f}:${px}`;
      if (folha && chave !== desenhado) {
        desenhado = chave; pen.imageSmoothingQuality = "high"; pen.clearRect(0, 0, px, px);
        pen.drawImage(folha, (f % 6) * 360, Math.floor(f / 6) * 360, 360, 360, 0, 0, px, px);
      }
      let salto = 0, escala = m.flip ? -1 : 1;
      if (m.ef) {
        const p = Math.max(0, Math.min(1, (agora - m.ef.ini) / m.ef.dur));
        if (m.ef.pulo) salto = 4 * p * (1 - p) * m.ef.pulo * A;
        if (m.ef.girar) escala *= Math.cos(p * Math.PI * 2 * m.ef.girar) || 0.02;
        if (m.ef.ate !== m.ef.de) m.x = m.ef.de + (m.ef.ate - m.ef.de) * (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);
      }
      const cx = Math.max(S * 0.3, Math.min(L - S * 0.3, m.x * L));
      el.style.transform = `translate(${cx - S / 2}px, ${-m.subida * A * 0.28 - salto}px) scaleX(${escala})`;
      el.style.opacity = m.oculto ? "0" : "1";
      const b = balao.current;
      if (b) {
        const vis = !!m.fala && agora < m.falaAte && !m.oculto;
        if (vis && b.textContent !== m.fala) b.textContent = m.fala;
        b.style.opacity = vis ? "1" : "0";
        b.style.transform = `translate(${Math.max(8, Math.min(L - b.offsetWidth - 8, cx - b.offsetWidth / 2))}px, ${A - S * 0.86 - b.offsetHeight - m.subida * A * 0.28}px)`;
      }
      quadro = !calmo && visivel && !document.hidden ? requestAnimationFrame(laco) : 0;
    };
    const retomar = () => { if (!quadro && visivel && !document.hidden) { antes = performance.now(); quadro = requestAnimationFrame(laco); } };
    const io = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; retomar(); });
    io.observe(area);
    document.addEventListener("visibilitychange", retomar);
    quadro = requestAnimationFrame(laco);
    // o primeiro "oi" quando a tela abre
    const oi = (e: Event) => { if ((e as CustomEvent).detail === "brinque" && !m.ocupado) { tocar("wave"); falar("Oi! Toque no chão ou escolha um truque!", 3600); timers.current.push(window.setTimeout(() => !m.ocupado && tocar("stand"), 1900)); } };
    document.addEventListener("zx:tela", oi);
    return () => { cancelAnimationFrame(quadro); io.disconnect(); document.removeEventListener("visibilitychange", retomar); document.removeEventListener("zx:tela", oi); timers.current.forEach(clearTimeout); };
  }, []);

  // enquanto esta tela está aberta, o ZEN que passeia pelo site descansa (o astro agora é o do palco)
  useEffect(() => {
    let escondi = false;
    const z = () => (window as unknown as { zenMascot?: { hidden: boolean; setHidden: (v: boolean) => void } }).zenMascot;
    // confere também pela aba ativa: ao recarregar já em #pg-brinque o evento pode chegar antes do mascote existir
    const ao = (e?: Event) => {
      const aqui = e ? (e as CustomEvent).detail === "brinque" : !!document.querySelector("#pg-brinque.ativa") || location.hash === "#pg-brinque", zen = z();
      if (!zen) return;
      if (aqui && !zen.hidden) { zen.setHidden(true); escondi = true; }
      else if (!aqui && escondi) { zen.setHidden(false); escondi = false; }
    };
    document.addEventListener("zx:tela", ao);
    const checagens = [0, 300, 1000, 2500, 5000].map((ms) => window.setTimeout(() => ao(), ms));
    return () => { document.removeEventListener("zx:tela", ao); checagens.forEach(clearTimeout); };
  }, []);

  // toque no palco: no ZEN = truque surpresa; no chão = o ZEN anda até lá
  const tocarNoPalco = (e: React.PointerEvent) => {
    const m = motor.current, area = palco.current!, r = area.getBoundingClientRect();
    const px = e.clientX - r.left, S = tela.current!.clientWidth, cx = m.x * r.width;
    if (m.ocupado) return;
    if (Math.abs(px - cx) < S * 0.3 && e.clientY - r.top > r.height - S) {
      const novos = TRUQUES.filter((t) => !feitosRef.current.includes(t.id));
      const lista = novos.length ? novos : TRUQUES;
      fazer(lista[Math.floor(Math.random() * lista.length)].id);
    } else m.alvo = Math.max(0.1, Math.min(0.9, px / r.width));
  };

  const giro = CORES.find((c) => c.id === cor)!;
  const completo = feitos.length === TRUQUES.length;

  return (
    <div className="page" id="pg-brinque" data-titulo="Brinque com o ZEN">
      <section id="brinque" className="bz" aria-labelledby="bz-titulo">
        <div className="wrap">
          <div className="head">
            <span className="eyebrow">Brinque</span>
            <h2 id="bz-titulo">Brinque com o <span className="grad">ZEN</span></h2>
            <p>Toque no chão para o ZEN ir até você, ou toque nele para um truque surpresa. Descubra os {TRUQUES.length} truques e escolha a cor dele.</p>
          </div>

          <div className="bz-palco" ref={palco} onPointerDown={tocarNoPalco} style={{ "--aura": giro.cor, "--giro": giro.giro + "deg" } as React.CSSProperties}>
            <div className="bz-aura" aria-hidden="true" />
            <div className="bz-chao" aria-hidden="true" />
            <canvas ref={tela} className="bz-zen" role="img" aria-label="ZEN, o personagem da Zentrix, brincando" />
            <div className="bz-balao" ref={balao} aria-live="polite" />
          </div>

          <div className="bz-painel">
            <div className="bz-progresso" role="status">
              <div className="bz-contagem"><b>{feitos.length}</b> de {TRUQUES.length} truques descobertos</div>
              <div className="bz-barra"><i style={{ width: (feitos.length / TRUQUES.length) * 100 + "%" }} /></div>
            </div>

            <div className="bz-truques" role="group" aria-label="Truques do ZEN">
              {TRUQUES.map((t) => (
                <button key={t.id} type="button" className={feitos.includes(t.id) ? "feito" : ""} disabled={ocupado} onClick={() => fazer(t.id)}>
                  {t.nome}
                </button>
              ))}
            </div>

            <div className="bz-cores" role="group" aria-label="Cor do personagem">
              <span>Cor do personagem</span>
              {CORES.map((c) => (
                <button key={c.id} type="button" className={c.id === cor ? "on" : ""} style={{ "--c": c.cor } as React.CSSProperties} aria-label={c.nome} aria-pressed={c.id === cor} onClick={() => { setCor(c.id); falar(`Fiquei ${c.nome.toLowerCase()}! Combinou comigo?`, 2600); }} />
              ))}
            </div>
          </div>

          <ZenMeteoro />

          <div className={"bz-convite" + (completo ? " ok" : "")}>
            <div>
              <h3>{completo ? "Você descobriu todos os truques!" : "Imagine um personagem assim, com a cara da sua marca."}</h3>
              <p>{completo ? "Que tal ter um personagem desses representando a sua empresa? Cada detalhe é feito sob medida." : "Criamos personagens 3D sob medida: nome, cores e jeito de ser da sua empresa, com movimentos como estes."}</p>
            </div>
            <a className="btn" href="https://wa.me/5531982498648" data-pkg="Personagem 3D" target="_blank" rel="noopener noreferrer">Quero um personagem assim →</a>
          </div>
        </div>
      </section>
      <a className="pg-next" href="#pg-processo"><small>Próximo</small><span>Como funciona</span><b aria-hidden="true">→</b></a>
    </div>
  );
}

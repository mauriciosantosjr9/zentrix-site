(() => {
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = document.getElementById("inicio"), tela = document.getElementById("colar"), c = tela.getContext("2d");
    const CORES = [["grad", "#03101a"], ["#111a2a", "#00e5ff"], ["#2f8cff", "#ffffff"]];
  const fitas = [];
  let atual = null, L = 0, A = 0, pedido = 0;

  // uma fita: faixa com pontas picotadas e o texto da marca repetido
  function fita({ x1, y1, x2, y2, cor }) {
    const comp = Math.hypot(x2 - x1, y2 - y1); if (comp < 8) return;
    const alt = L < 600 ? 34 : 48, [fundo, letra] = CORES[cor];
    c.save(); c.translate(x1, y1); c.rotate(Math.atan2(y2 - y1, x2 - x1));
    c.beginPath(); c.moveTo(0, -alt / 2); c.lineTo(comp, -alt / 2);
    for (let i = 1; i <= 6; i++) c.lineTo(comp + (i % 2 ? -7 : 0), -alt / 2 + (alt / 6) * i);
    c.lineTo(0, alt / 2);
    for (let i = 5; i >= 0; i--) c.lineTo(i % 2 ? 7 : 0, -alt / 2 + (alt / 6) * i);
    c.shadowColor = "rgba(0,20,50,.35)"; c.shadowBlur = 12; c.shadowOffsetY = 5; const gr = c.createLinearGradient(0, 0, comp, 0); gr.addColorStop(0, "#00e5ff"); gr.addColorStop(1, "#2f8cff"); c.fillStyle = fundo === "grad" ? gr : fundo; c.fill();
    c.shadowColor = "transparent"; c.clip();
    c.fillStyle = "rgba(255,255,255,.14)"; c.fillRect(0, -alt / 2, comp, alt * 0.35);
    c.fillStyle = letra; c.font = `900 ${alt * 0.42}px "Segoe UI",system-ui,sans-serif`; c.textBaseline = "middle";
    c.fillText("ZENTRIX ✦ GRUDA NA CABEÇA ✦ ".repeat(8), 14, 1);
    c.restore();
  }
  const pintar = () => { c.clearRect(0, 0, L, A); fitas.forEach(fita); if (atual) fita(atual); };
  function medir() {
    const d = Math.min(devicePixelRatio || 1, 2); L = hero.clientWidth; A = hero.clientHeight;
    tela.width = L * d; tela.height = A * d; c.setTransform(d, 0, 0, d, 0, 0); pintar();
  }
  const ponto = (e) => { const r = hero.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  hero.addEventListener("pointerdown", (e) => { if (e.button || e.target.closest("a")) return; const [x, y] = ponto(e); atual = { x1: x, y1: y, x2: x, y2: y, cor: fitas.length % 3 }; });
  addEventListener("pointermove", (e) => { if (!atual) return; [atual.x2, atual.y2] = ponto(e); pintar(); });
  addEventListener("pointerup", () => { if (!atual) return; if (Math.hypot(atual.x2 - atual.x1, atual.y2 - atual.y1) > 30) { fitas.push(atual); if (fitas.length > 8) fitas.shift(); } atual = null; pintar(); });
  addEventListener("pointercancel", () => { atual = null; pintar(); });

  // o "Z" da Zentrix em 3D: camadas escuras dão a espessura, a frente gira devagar e solta riscos de luz
  const logo = new Image(); logo.src = "../assets/simbolo.webp";
  let sombra = null, aura = null;
  function emblema(g, cx, cy, R, giro) {
    if (!logo.complete || !logo.width) return;
    if (!sombra) { sombra = document.createElement("canvas"); sombra.width = logo.width; sombra.height = logo.height; const q = sombra.getContext("2d"); q.drawImage(logo, 0, 0); q.globalCompositeOperation = "source-in"; q.fillStyle = "#0b3f86"; q.fillRect(0, 0, logo.width, logo.height);
      aura = document.createElement("canvas"); aura.width = aura.height = 512; const a = aura.getContext("2d"), aw = 340, ah = aw * logo.height / logo.width;
      a.shadowColor = "rgba(0,140,255,.9)"; a.shadowBlur = 60; a.shadowOffsetX = 1000; a.drawImage(logo, 256 - aw / 2 - 1000, 256 - ah / 2, aw, ah); }
    const w = R * 2.5, h = w * logo.height / logo.width, vira = Math.sin(giro), sx = 1 - Math.abs(vira) * 0.18;
    g.save(); g.translate(cx, cy);
    g.lineCap = "round";
    for (let i = 0; i < 6; i++) { // riscos de velocidade
      const y = -h * 0.4 + (h * 0.8 * i) / 5, fase = (giro * 1.7 + i * 0.37) % 1, x0 = -w * 0.55 - fase * R * 0.8;
      g.strokeStyle = `rgba(0,229,255,${0.75 * (1 - Math.abs(fase))})`; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 - R * (0.3 + (i % 3) * 0.18), y); g.stroke();
    }
    g.transform(sx, 0, -0.08 * vira, 1, 0, 0);
    const aw = w * 512 / 340; g.drawImage(aura, -aw / 2, -aw / 2, aw, aw);
    for (let k = 10; k > 0; k--) g.drawImage(sombra, -w / 2 - k * vira * 2.2, -h / 2 + k * 1.2, w, h);
    g.drawImage(logo, -w / 2, -h / 2, w, h);
    g.restore();
  }
  // base holográfica angular sob o símbolo
  function base(g, cx, y, R, t) {
    g.save(); g.translate(cx, y);
    [1, 0.72, 0.46].forEach((k, i) => {
      const a = R * 1.45 * k, b = R * 0.2 * k;
      g.beginPath(); g.moveTo(-a, 0); g.lineTo(-a * 0.6, -b); g.lineTo(a * 0.6, -b); g.lineTo(a, 0); g.lineTo(a * 0.6, b); g.lineTo(-a * 0.6, b); g.closePath();
      g.setLineDash(i === 1 ? [18, 10] : []); g.lineDashOffset = -t / 30; g.strokeStyle = i ? "#00e5ff" : "#eef7ff"; g.lineWidth = 3 - i * 0.6; g.stroke(); g.globalAlpha = 0.18; g.lineWidth += 7; g.stroke(); g.globalAlpha = 1;
    });
    g.restore();
  }
  const tamanhos = new WeakMap();
  const olho = new ResizeObserver((es) => es.forEach((e) => tamanhos.set(e.target, [e.contentRect.width, e.contentRect.height])));
  function ajustar(cv) {
    if (!tamanhos.has(cv)) { tamanhos.set(cv, [cv.clientWidth, cv.clientHeight]); olho.observe(cv); }
    const d = Math.min(devicePixelRatio || 1, 2), [w, h] = tamanhos.get(cv), g = cv.getContext("2d");
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); return [g, w, h];
  }
  const roloCv = document.querySelector(".rolo"), mini = document.querySelector(".mini");

  // letras do título caem uma a uma
  let n = 0;
  document.querySelectorAll("h1 .linha").forEach((l) => { const t = l.textContent; l.textContent = ""; [...t].forEach((ch) => { const s = document.createElement("span"); s.className = "l"; s.setAttribute("aria-hidden", "true"); s.textContent = ch === " " ? "\u00a0" : ch; s.style.setProperty("--i", n++); l.appendChild(s); }); });

  // cena em que o símbolo atravessa a tela desenrolando uma fita gigante, com o ZEN correndo na frente
  const cena = document.querySelector(".desenrola"), palco = document.querySelector(".palco"), pista = document.querySelector(".pista"), palavra = document.querySelector(".palavra");
  const zenAnda = new Image(); zenAnda.src = "../assets/mascote/walk-hd.webp";
  const PASSOS = [["Sites", "#05070d"], ["Persona\u00adgens 3D", "#090d17"], ["Apps", "#05070d"], ["NFC", "#090d17"]];
  let passo = -1, suave = 0;
  const ESTRELAS = Array.from({ length: 70 }, (_, i) => ({ x: (i * 0.6180339) % 1, y: (i * 0.3819) % 1, z: 0.25 + ((i * 7) % 10) / 13 }));
  function desenrolar(t, dt) {
    const r = cena.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const alvo = Math.max(0, Math.min(1, -r.top / (r.height - innerHeight)));
    suave += (alvo - suave) * (calmo ? 1 : 1 - Math.exp(-dt / 110));
    const k = Math.min(3, Math.floor(suave * 4));
    if (k !== passo) { passo = k; const [txt, fundo] = PASSOS[k]; palavra.textContent = txt; palco.style.background = fundo; palavra.classList.remove("troca"); void palavra.offsetWidth; palavra.classList.add("troca"); }
    const [g, w, h] = ajustar(pista);
    for (const e of ESTRELAS) { // estrelas em profundidade correndo para trás
      const px = ((((e.x - suave * e.z * 1.6 - (calmo ? 0 : t * 0.000012 * e.z)) % 1) + 1) % 1) * w;
      g.fillStyle = `rgba(143,244,255,${e.z * 0.7})`; g.fillRect(px, e.y * h, e.z * 26, e.z * 1.8);
    }
    g.save(); g.font = `900 ${Math.min(h * 0.32, w * 0.34)}px "Bahnschrift","Segoe UI",sans-serif`; g.textBaseline = "middle"; g.strokeStyle = "rgba(0,229,255,.09)"; g.lineWidth = 2;
    g.strokeText("ZENTRIX ZENTRIX", w * 0.1 - suave * w * 1.4, h * 0.52); g.restore();
    // a fita vai se abrindo sob os pés do ZEN, que caminha em cima dela até o fim da tela
    const S = Math.min(340, w * 0.5, h * 0.38), chao = h * 0.74, alt = Math.max(44, Math.min(96, w * 0.08));
    const zx = S * 0.4 + (w - S * 0.8) * suave, x = zx + S * 0.25;
    const onda = (px) => chao + alt / 2 + Math.sin(px / 140) * 8;
    g.beginPath(); g.moveTo(-20, onda(-20) - alt / 2);
    for (let px = -20; px <= x; px += 12) g.lineTo(px, onda(px) - alt / 2);
    for (let px = x; px >= -20; px -= 12) g.lineTo(px, onda(px) + alt / 2);
    const gf = g.createLinearGradient(0, 0, w, 0); gf.addColorStop(0, "#00e5ff"); gf.addColorStop(1, "#2f8cff");
    g.save(); g.strokeStyle = "rgba(0,229,255,.16)"; g.lineWidth = 18; g.stroke(); g.fillStyle = gf; g.fill(); g.clip();
    g.fillStyle = "#030a16"; g.font = `900 ${alt * 0.46}px "Segoe UI",system-ui,sans-serif`; g.textBaseline = "middle";
    g.fillText("ZENTRIX ✦ SUA MARCA GRUDANDO ✦ ".repeat(8), -suave * 260, chao + alt / 2 + 2);
    g.restore();
    const f = Math.floor(suave * 190) % 24, pe = onda(zx) - alt / 2;
    if (zenAnda.width) { g.save(); g.translate(zx, 0); g.scale(-1, 1); g.drawImage(zenAnda, (f % 6) * 360, Math.floor(f / 6) * 360, 360, 360, -S / 2, pe - S * 0.95, S, S); g.restore(); }
  }

  // o nome digitado gruda nas faixas
  const faixas = [...document.querySelectorAll(".faixa div")], campo = document.getElementById("marca"), quero = document.getElementById("quero");
  let ciclos = [900, 900, 900];
  function escrever() {
    const nome = campo.value.trim() || "Sua marca";
    faixas.forEach((f, i) => (f.textContent = `${nome} ✦ ${["Gruda na cabeça", "Feita pela Zentrix", "Impossível esquecer"][i]} ✦\u00a0`.repeat(24)));
    ciclos = faixas.map((f) => f.offsetWidth / 24 || 900);
    quero.href = "https://wa.me/5531982498648?text=" + encodeURIComponent(`Olá, Zentrix! Quero a marca ${campo.value.trim() || "da minha empresa"} grudando na cabeça.`);
  }
  campo.addEventListener("input", escrever); escrever();

  // fotos do mural podem ser arrastadas
  document.querySelectorAll("figure").forEach((fig) => {
    let ini = null, dx = 0, dy = 0;
    fig.addEventListener("pointerdown", (e) => { ini = [e.clientX - dx, e.clientY - dy]; fig.setPointerCapture(e.pointerId); });
    fig.addEventListener("pointermove", (e) => { if (!ini) return; dx = e.clientX - ini[0]; dy = e.clientY - ini[1]; fig.style.translate = `${dx}px ${dy}px`; });
    const solta = () => (ini = null); fig.addEventListener("pointerup", solta); fig.addEventListener("pointercancel", solta);
  });

  // pedacinhos de fita voando a cada clique num botão ou fita colada
  function festa(x, y) {
    if (calmo) return;
    for (let i = 0; i < 16; i++) {
      const p = document.createElement("i"); p.className = "confete"; p.style.cssText = `left:${x}px;top:${y}px;background:${["#00e5ff", "#2f8cff", "#f4f7fb", "#8ff4ff"][i % 4]}`; document.body.appendChild(p);
      const a = Math.random() * 6.28, d = 70 + Math.random() * 150;
      p.animate([{ transform: "translate(0,0) rotate(0)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 90}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }], { duration: 900, easing: "cubic-bezier(.15,.7,.4,1)" }).onfinish = () => p.remove();
    }
  }
  addEventListener("click", (e) => { if (e.target.closest(".botao,.adesivo")) festa(e.clientX, e.clientY); });

  // barra de progresso, luz que segue o ponteiro e cartões que inclinam
  const barra = document.createElement("i"), luz = document.createElement("i");
  barra.className = "progresso"; luz.className = "luz"; document.body.append(barra, luz);
  let mx = -600, my = -600, lx = -600, ly = -600, total = 1;
  const medirPagina = () => (total = Math.max(1, document.documentElement.scrollHeight - innerHeight));
  new ResizeObserver(medirPagina).observe(document.body); medirPagina();
  if (matchMedia("(hover: hover)").matches && !calmo) {
    addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
    document.querySelectorAll(".etiquetas article, figure").forEach((el) => {
      el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); el.style.transform = `perspective(700px) rotateX(${(0.5 - (e.clientY - r.top) / r.height) * 10}deg) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 12}deg)`; });
      el.addEventListener("pointerleave", () => (el.style.transform = ""));
    });
    document.querySelectorAll(".botao, .pill").forEach((el) => {
      el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); el.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.18}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`; });
      el.addEventListener("pointerleave", () => (el.style.translate = ""));
    });
  }

  // um laço só para tudo que se mexe; só desenha o que está na tela
  const caixaFaixas = document.querySelector(".teste .faixas"), zen = document.querySelector(".zen");
  const visiveis = new Set();
  const ver = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? visiveis.add(e.target) : visiveis.delete(e.target))), { rootMargin: "120px" });
  [hero, cena, caixaFaixas, zen].forEach((el) => ver.observe(el));
  let giro = 0, antes = scrollY, anterior = performance.now(), anda = 0, quadroZen = -1, pos = -1;
  function quadro(t) {
    const dt = Math.min(64, Math.max(1, t - anterior)), y = scrollY, delta = y - antes; anterior = t; antes = y;
    giro += delta * 0.012 + (calmo ? 0 : dt * 0.0005);
    if (y !== pos) { pos = y; barra.style.transform = `scaleX(${Math.min(1, y / total)})`; }
    lx += (mx - lx) * (1 - Math.exp(-dt / 90)); ly += (my - ly) * (1 - Math.exp(-dt / 90));
    luz.style.transform = `translate3d(${lx}px,${ly}px,0)`;
    if (visiveis.has(hero)) { const [g, w, h] = ajustar(roloCv); const R = w * 0.3; base(g, w / 2, h * 0.84, R, t); emblema(g, w / 2, h * 0.45 + (calmo ? 0 : Math.sin(t / 600) * 7), R, giro); }
    if (visiveis.has(cena)) desenrolar(t, dt);
    if (visiveis.has(caixaFaixas)) {
      anda += Math.abs(delta) * 0.4 + (calmo ? 0 : dt * 0.045);
      faixas.forEach((f, i) => { const m = anda % ciclos[i]; f.style.transform = `translate3d(${i % 2 ? m - ciclos[i] : -m}px,0,0)`; });
    }
    if (!calmo && visiveis.has(zen)) { const f = Math.floor(t / 118) % 16; if (f !== quadroZen) { quadroZen = f; zen.style.backgroundPosition = `${(f % 6) * 20}% ${Math.floor(f / 6) * 50}%`; } }
    requestAnimationFrame(quadro);
  }

  // abertura: "desenrolando" 0 a 100%
  const carga = document.querySelector(".carga"), num = carga.querySelector("b"), comeco = performance.now();
  function abrir(t) {
    const p = Math.max(0, Math.min(1, (t - comeco) / (calmo ? 1 : 1100)));
    num.textContent = Math.round(p * 100) + "%";
    const [g, w, h] = ajustar(mini); emblema(g, w / 2, h / 2, w * 0.34, p * 6.283);
    if (p < 1) requestAnimationFrame(abrir);
    else { carga.classList.add("fora"); hero.classList.add("pronto"); setTimeout(() => (carga.style.display = "none"), 900); }
  }

  // entradas ao rolar
  document.documentElement.classList.add("js");
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); } }), { threshold: 0.15 });
  document.querySelectorAll(".sobe").forEach((el) => io.observe(el));

  // a aba Ofertas some quando a promoção acaba, como no site
  if (Date.now() >= Date.parse("2027-01-03T00:00:00-03:00")) document.querySelector('.abas a[data-pg="ofertas"]')?.remove();
  new ResizeObserver(medir).observe(hero);
  document.fonts?.ready.then(escrever);
  medir();
  pintar(); requestAnimationFrame(quadro); requestAnimationFrame(abrir);
})();

/* No computador, abre a conversa direto no WhatsApp Web (o wa.me oferece baixar o aplicativo). */
if (!/Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent))
  addEventListener("click", e => {
    const a = e.target.closest?.('a[href^="https://wa.me/"]');
    if (!a || e.defaultPrevented) return;
    e.preventDefault();
    const u = new URL(a.href), q = new URLSearchParams({ phone: u.pathname.slice(1) });
    if (u.searchParams.get("text")) q.set("text", u.searchParams.get("text"));
    window.open(`https://web.whatsapp.com/send?${q}`, "_blank", "noopener,noreferrer");
  });

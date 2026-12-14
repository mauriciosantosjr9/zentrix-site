(() => {
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = document.getElementById("inicio"), tela = document.getElementById("colar"), c = tela.getContext("2d");
    const CORES = [["#030a16", "#00e5ff"], ["#2f8cff", "#ffffff"], ["#ffffff", "#0a4fb3"]];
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
    c.shadowColor = "rgba(0,20,50,.35)"; c.shadowBlur = 12; c.shadowOffsetY = 5; c.fillStyle = fundo; c.fill();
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

  // bobina 3D desenhada: aro de fita, lateral com volume, miolo com a marca girando
  const logo = new Image(); logo.src = "../assets/simbolo.webp";
  function bobina(g, cx, cy, R, giro) {
    const prof = R * 0.62, rx = R * 0.8;
    const elipse = (x, r1, r2, cor) => { g.beginPath(); g.ellipse(x, cy, r1, r2, 0, 0, 7); g.fillStyle = cor; g.fill(); };
    g.save(); g.filter = `blur(${R * 0.08}px)`; elipse(cx, R * 1.15, 0, "#0000"); g.beginPath(); g.ellipse(cx, cy + R * 1.02, R * 1.1, R * 0.12, 0, 0, 7); g.fillStyle = "rgba(0,10,30,.4)"; g.fill(); g.restore();
    const lado = g.createLinearGradient(0, cy - R, 0, cy + R); lado.addColorStop(0, "#7fc0ff"); lado.addColorStop(0.35, "#2f8cff"); lado.addColorStop(1, "#0a2f6b");
    elipse(cx - prof / 2, rx, R, lado); g.fillStyle = lado; g.fillRect(cx - prof / 2, cy - R, prof, R * 2); elipse(cx + prof / 2, rx, R, lado);
    const fx = cx + prof / 2, face = g.createLinearGradient(fx - rx, cy - R, fx + rx, cy + R);
    face.addColorStop(0, "#d9fbff"); face.addColorStop(0.5, "#4fc3ff"); face.addColorStop(1, "#1553ad");
    elipse(fx, rx, R, face);
    g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 1;
    for (let k = 0.62; k < 0.98; k += 0.055) { g.beginPath(); g.ellipse(fx, cy, rx * k, R * k, 0, 0, 7); g.stroke(); }
    elipse(fx, rx * 0.57, R * 0.57, "#eef7ff"); elipse(fx, rx * 0.46, R * 0.46, "#030a16");
    g.save(); g.translate(fx, cy); g.scale(0.8, 1); g.rotate(giro); if (logo.complete && logo.width) { const w = R * 0.62; g.drawImage(logo, -w / 2, -w * logo.height / logo.width / 2, w, w * logo.height / logo.width); } g.restore();
  }
  function ajustar(cv) {
    const d = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight, g = cv.getContext("2d");
    if (cv.width !== Math.round(w * d)) { cv.width = w * d; cv.height = h * d; }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); return [g, w, h];
  }
  const roloCv = document.querySelector(".rolo"), mini = document.querySelector(".mini");

  // letras do título caem uma a uma
  let n = 0;
  document.querySelectorAll("h1 .linha").forEach((l) => { const t = l.textContent; l.textContent = ""; [...t].forEach((ch) => { const s = document.createElement("span"); s.className = "l"; s.setAttribute("aria-hidden", "true"); s.textContent = ch === " " ? "\u00a0" : ch; s.style.setProperty("--i", n++); l.appendChild(s); }); });

  // cena em que a bobina atravessa a tela desenrolando uma fita gigante, com o ZEN correndo na frente
  const cena = document.querySelector(".desenrola"), palco = document.querySelector(".palco"), pista = document.querySelector(".pista"), palavra = document.querySelector(".palavra");
  const zenAnda = new Image(); zenAnda.src = "../assets/mascote/walk-hd.webp";
  const PASSOS = [["Sites", "#030a16", "#00e5ff"], ["Persona\u00adgens 3D", "#061b3a", "#8ff6ff"], ["Apps", "#030a16", "#2f8cff"], ["NFC", "#04142b", "#00e5ff"]];
  let passo = -1, suave = 0;
  function desenrolar(t) {
    const r = cena.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const alvo = Math.max(0, Math.min(1, -r.top / (r.height - innerHeight)));
    suave += (alvo - suave) * (calmo ? 1 : 0.14);
    const k = Math.min(3, Math.floor(suave * 4));
    if (k !== passo) { passo = k; const [txt, fundo, cor] = PASSOS[k]; palavra.textContent = txt; palavra.style.color = cor; palco.style.background = fundo; palavra.classList.remove("troca"); void palavra.offsetWidth; palavra.classList.add("troca"); }
    const [g, w, h] = ajustar(pista);
    const R = Math.min(170, w * 0.2), chao = h * 0.7, x = R + Math.max(0, w - R * 1.7 - Math.min(340, w * 0.5) * 0.8) * suave, alt = R * 0.62;
    const onda = (px) => chao + R - alt / 2 + Math.sin(px / 140) * 10 * Math.min(1, (x - px) / 200);
    g.beginPath(); g.moveTo(-20, onda(-20) - alt / 2);
    for (let px = -20; px <= x; px += 12) g.lineTo(px, onda(px) - alt / 2);
    for (let px = x; px >= -20; px -= 12) g.lineTo(px, onda(px) + alt / 2);
    g.save(); g.shadowColor = "#00e5ff"; g.shadowBlur = 40; g.fillStyle = PASSOS[k][2]; g.fill(); g.shadowBlur = 0; g.clip();
    g.fillStyle = "#030a16"; g.font = `900 ${alt * 0.46}px "Segoe UI",system-ui,sans-serif`; g.textBaseline = "middle";
    g.fillText("ZENTRIX ✦ SUA MARCA GRUDANDO ✦ ".repeat(8), -((suave * 300) % 200), chao + R - alt / 2 + 2);
    g.restore();
    bobina(g, x, chao, R, x / R);
    const S = Math.min(340, w * 0.5), f = Math.floor(suave * 190) % 24, zx = x + R * 0.7 + S * 0.35;
    if (zenAnda.width) { g.save(); g.translate(zx, 0); g.scale(-1, 1); g.drawImage(zenAnda, (f % 6) * 360, Math.floor(f / 6) * 360, 360, 360, -S / 2, chao + R - S * 0.95, S, S); g.restore(); }
  }

  // o nome digitado gruda nas faixas
  const faixas = [...document.querySelectorAll(".faixa div")], campo = document.getElementById("marca"), quero = document.getElementById("quero");
  function escrever() {
    const nome = campo.value.trim() || "Sua marca";
    faixas.forEach((f, i) => (f.textContent = `${nome} ✦ ${["Gruda na cabeça", "Feita pela Zentrix", "Impossível esquecer"][i]} ✦ `.repeat(14)));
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
      const p = document.createElement("i"); p.className = "confete"; p.style.cssText = `left:${x}px;top:${y}px;background:${["#00e5ff", "#2f8cff", "#fff", "#030a16"][i % 4]}`; document.body.appendChild(p);
      const a = Math.random() * 6.28, d = 70 + Math.random() * 150;
      p.animate([{ transform: "translate(0,0) rotate(0)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 90}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }], { duration: 900, easing: "cubic-bezier(.15,.7,.4,1)" }).onfinish = () => p.remove();
    }
  }
  addEventListener("click", (e) => { if (e.target.closest(".botao,.adesivo")) festa(e.clientX, e.clientY); });

  // um laço só para tudo que se mexe: bobina, cena e faixas
  let giro = 0, antes = scrollY;
  function quadro(t) {
    const y = scrollY; giro += (y - antes) * 0.012 + (calmo ? 0 : 0.008); antes = y;
    if (y < hero.offsetHeight) { const [g, w, h] = ajustar(roloCv); bobina(g, w / 2, h * 0.5 + (calmo ? 0 : Math.sin(t / 600) * 6), h * 0.38, giro); }
    desenrolar(t);
    const anda = (y * 0.4 + (calmo ? 0 : t * 0.04)) % 900;
    faixas.forEach((f, i) => (f.style.translate = `${i % 2 ? -900 + anda : -anda}px 0`));
    requestAnimationFrame(quadro);
  }

  // abertura: "desenrolando" 0 a 100%
  const carga = document.querySelector(".carga"), num = carga.querySelector("b"), comeco = performance.now();
  function abrir(t) {
    const p = Math.max(0, Math.min(1, (t - comeco) / (calmo ? 1 : 1100)));
    num.textContent = Math.round(p * 100) + "%";
    const [g, w, h] = ajustar(mini); bobina(g, w / 2, h / 2, h * 0.38, p * 12);
    if (p < 1) requestAnimationFrame(abrir);
    else { carga.classList.add("fora"); hero.classList.add("pronto"); setTimeout(() => (carga.style.display = "none"), 900); }
  }

  // entradas ao rolar
  document.documentElement.classList.add("js");
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); } }), { threshold: 0.15 });
  document.querySelectorAll(".sobe").forEach((el) => io.observe(el));

  // ZEN acenando (folha 6 colunas x 3 linhas)
  const zen = document.querySelector(".zen");
  if (!calmo) setInterval(() => { const f = Math.floor(performance.now() / 118) % 16; zen.style.backgroundPosition = `${(f % 6) * 20}% ${Math.floor(f / 6) * 50}%`; }, 60);

  addEventListener("resize", medir);
  // uma fita já colada de exemplo, para mostrar que dá para arrastar
  medir();
  fitas.push({ x1: L * 0.55, y1: A * 0.16, x2: L * 1.05, y2: A * 0.26, cor: 0 });
  pintar(); requestAnimationFrame(quadro); requestAnimationFrame(abrir);
})();

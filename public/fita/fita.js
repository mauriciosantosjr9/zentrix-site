(() => {
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = document.getElementById("inicio"), tela = document.getElementById("colar"), c = tela.getContext("2d");
  const rolo = document.querySelector(".rolo");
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
  addEventListener("pointermove", (e) => { if (!atual) return; [atual.x2, atual.y2] = ponto(e); rolo.style.setProperty("--x", "0"); pintar(); });
  addEventListener("pointerup", () => { if (!atual) return; if (Math.hypot(atual.x2 - atual.x1, atual.y2 - atual.y1) > 30) { fitas.push(atual); if (fitas.length > 8) fitas.shift(); } atual = null; pintar(); });
  addEventListener("pointercancel", () => { atual = null; pintar(); });

  // fitas que correm e rolo que gira conforme a rolagem
  const faixas = [...document.querySelectorAll(".faixa div")];
  faixas.forEach((f, i) => (f.textContent = (i ? "Sites ✦ Personagens 3D ✦ Apps ✦ NFC ✦ " : "Zentrix ✦ Gruda na cabeça ✦ ").repeat(12)));
  const face = document.querySelector(".face");
  function rolar() {
    pedido = 0; const y = scrollY;
    face.style.setProperty("--giro", y * 0.6 + "deg");
    faixas[0].style.translate = -(y * 0.35) % 900 + "px 0";
    faixas[1].style.translate = -900 + ((y * 0.35) % 900) + "px 0";
  }
  addEventListener("scroll", () => { if (!calmo && !pedido) pedido = requestAnimationFrame(rolar); }, { passive: true });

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
  pintar(); rolar();
})();

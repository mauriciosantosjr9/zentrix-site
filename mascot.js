/* Mascote virtual ZEN: anda sobre as palavras da página, escala letras, senta, cai,
   pode ser arrastado e abre o assistente. Coordenadas = posição dos pés no documento. */
(() => {
  "use strict";
  const FRAMES = { walk: 24, stand: 16, sit: 16, climb: 18, jump: 10, fall: 8, land: 10, cheer: 16, point: 16, wave: 16, love: 16 };
  const LOOP_MS = { walk: 960, stand: 2600, sit: 2200, climb: 1500, jump: 700, fall: 500, land: 520, cheer: 1700, point: 1700, wave: 1900, love: 1900 };
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rnd = (a, b) => a + Math.random() * (b - a);

  const layer = document.createElement("div");
  layer.id = "mascot-layer";
  const el = document.createElement("button");
  el.id = "mascot"; el.type = "button";
  el.setAttribute("aria-label", "ZEN, mascote da Zentrix. Abrir assistente virtual");
  // o canvas mantém o último quadro desenhado: a troca de animação não deixa a tela em branco
  const sprite = document.createElement("canvas");
  const pen = sprite.getContext("2d");
  const say = document.createElement("span");
  say.id = "mascot-say"; say.hidden = true;
  const spark = document.createElement("span");
  spark.id = "mascot-spark";
  el.append(sprite);
  layer.append(spark, el, say);
  document.body.append(layer);

  const bigness = () => innerWidth < 600 ? 140 : 195;
  let size = bigness(), drawn = "";
  let x = 0, y = 0, anim = "", animStart = 0, flip = false, steps = null, step = null, hidden = false, drag = null, last = 0, lostSince = 0;

  const sheets = {};
  Object.keys(FRAMES).forEach(name => {
    const img = new Image();
    img.src = `assets/mascote/${name}-hd.webp`;
    img.decode().then(() => sheets[name] = img).catch(() => {});
  });

  function play(name, now) {
    if (anim === name) return;
    anim = name; animStart = now;
  }

  /* ---------- apoios: o topo de cada palavra dos títulos, botões e cartões ---------- */
  function wordsIn(root) {
    const list = [], walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node; (node = walker.nextNode());) {
      for (const match of node.textContent.matchAll(/\S+/g)) {
        const range = document.createRange();
        range.setStart(node, match.index); range.setEnd(node, match.index + match[0].length);
        const r = range.getBoundingClientRect();
        const heading = node.parentElement.closest("h1,h2,h3");
        if (r.width > 24 && heading) list.push({ r, top: r.top + r.height * .17, bottom: r.bottom - r.height * .14, word: true });
      }
    }
    return list;
  }
  function platforms() {
    const out = [];
    const visible = r => r.bottom > -100 && r.top < innerHeight + 100 && r.width > 0;
    document.querySelectorAll("h1,h2,h3").forEach(h => { if (visible(h.getBoundingClientRect())) out.push(...wordsIn(h)); });
    document.querySelectorAll("main .btn,.card,.zp-card,.flow li,details,#brief").forEach(box => {
      const r = box.getBoundingClientRect();
      if (visible(r)) out.push({ r, top: r.top, bottom: r.bottom, word: false });
    });
    return out.map(p => ({ left: p.r.left + scrollX, right: p.r.right + scrollX, top: p.top + scrollY, bottom: p.bottom + scrollY, word: p.word }));
  }
  const floor = () => scrollY + innerHeight - 6;
  const maxX = () => document.documentElement.clientWidth - size * .35;
  const clampX = v => Math.max(size * .35, Math.min(maxX(), v));
  function landing(px, from) {
    let best = floor();
    for (const p of platforms()) if (px >= p.left - 4 && px <= p.right + 4 && p.top >= from - 2 && p.top < best) best = p.top;
    return best;
  }

  /* ---------- passos de um roteiro ---------- */
  const walkTo = tx => ({ type: "walk", tx: clampX(tx) });
  const act = (name, ms) => ({ type: "act", name, ms });
  const jumpTo = (tx, ty) => ({ type: "jump", tx, ty });
  const climbTo = (wall, side, ty) => ({ type: "climb", wall, side, ty });
  const fall = () => ({ type: "fall", v: 0 });

  /* escolhe uma palavra visível, salta até a base, escala a lateral e passeia em cima */
  function plan() {
    const headroom = scrollY + 76 + size * .75;
    const targets = platforms().filter(p => p.top > headroom && p.top < floor() - 20);
    const words = targets.filter(p => p.word);
    const pool = words.length && Math.random() < .85 ? words : targets;
    if (!pool.length) return [walkTo(x + rnd(-260, 260)), act("stand", rnd(1200, 2600)), act("wave", 1900)];
    const p = pool[Math.floor(rnd(0, pool.length))];
    const side = x < (p.left + p.right) / 2 ? -1 : 1;            // -1: lado esquerdo da palavra
    const wall = side < 0 ? p.left : p.right;
    const hang = clampX(wall + side * size * .2);
    const startY = Math.min(p.bottom + size * .45, floor());
    const inner = Math.min(size * .18, (p.right - p.left) / 2);
    const far = side < 0 ? p.right - inner : p.left + inner;
    const rest = Math.random() < .5 ? [act("sit", rnd(2600, 4800))] : [act(["cheer", "love", "wave", "point"][Math.floor(rnd(0, 4))], 1900)];
    return [walkTo(hang), jumpTo(hang, startY), climbTo(wall, side, p.top + size * .12),
      jumpTo(clampX(wall - side * inner), p.top), walkTo(far), ...rest, walkTo(far + side * rnd(20, 160)), fall(), act("stand", rnd(600, 1800))];
  }

  function next(now) {
    if (!steps || !steps.length) steps = calm ? [act("stand", 4000)] : plan();
    step = steps.shift(); step.start = now; step.fx = x; step.fy = y;
  }

  function update(now, dt) {
    if (!step) next(now);
    const s = step, t = now - s.start;
    let done = false;
    if (s.type === "walk") {
      play("walk", now);
      const d = s.tx - x, move = 105 * dt * (size / 130);
      flip = d > 0;
      if (Math.abs(d) <= move) { x = s.tx; done = true; } else x += Math.sign(d) * move;
    } else if (s.type === "act") {
      play(s.name, now); done = t > s.ms;
    } else if (s.type === "jump") {
      play("jump", now);
      const dur = Math.min(900, 380 + Math.hypot(s.tx - s.fx, s.ty - s.fy)), k = Math.min(1, t / dur);
      flip = s.tx > s.fx;
      x = s.fx + (s.tx - s.fx) * k;
      y = s.fy + (s.ty - s.fy) * k - Math.sin(Math.PI * k) * 55;
      done = k === 1;
      if (done) touch(x, s.ty);
    } else if (s.type === "climb") {
      play("climb", now);
      flip = s.side < 0;                                          // o desenho olha para a esquerda
      x = s.wall + s.side * size * .46;
      y = Math.max(s.ty, y - 75 * dt);
      touch(s.wall, y - size * .5);
      done = y === s.ty;
    } else if (s.type === "fall") {
      play("fall", now);
      s.v = Math.min(900, s.v + 1500 * dt);
      const target = landing(x, y);
      y = Math.min(target, y + s.v * dt);
      if (y >= target) { touch(x, y); steps = [act("land", 520), ...(steps || [])]; done = true; }
    }
    if (done) step = null;
  }

  /* brilho na letra tocada */
  let sparkAt = 0;
  function touch(px, py) {
    const now = performance.now();
    if (now - sparkAt < 260) return;
    sparkAt = now;
    spark.style.left = px + "px"; spark.style.top = py + "px";
    spark.classList.remove("on"); void spark.offsetWidth; spark.classList.add("on");
  }

  /* quando a pessoa rola a página, o mascote volta caindo do alto da tela */
  function keepNear(now) {
    const gone = y < scrollY + 40 || y - size > scrollY + innerHeight;
    if (!gone) { lostSince = 0; return; }
    lostSince ||= now;
    if (now - lostSince > 700) {
      x = clampX(rnd(.55, .9) * document.documentElement.clientWidth);
      y = scrollY + 90;
      steps = [fall(), act("wave", 1600)]; step = null; lostSince = 0;
    }
  }

  function paint(frame) {
    const sheet = sheets[anim];
    if (!sheet) return;                                          // ainda carregando: fica o quadro anterior
    const px = Math.round(size * Math.min(devicePixelRatio || 1, 2));
    const key = `${anim}:${frame}:${px}`;
    if (key === drawn) return;
    drawn = key;
    if (sprite.width !== px) sprite.width = sprite.height = px;
    pen.imageSmoothingQuality = "high";
    pen.clearRect(0, 0, px, px);
    pen.drawImage(sheet, (frame % 6) * 360, Math.floor(frame / 6) * 360, 360, 360, 0, 0, px, px);
  }

  function render(now) {
    const frame = Math.floor(((now - animStart) % LOOP_MS[anim]) / LOOP_MS[anim] * FRAMES[anim]);
    paint(Math.max(0, Math.min(FRAMES[anim] - 1, frame)));
    el.style.width = el.style.height = size + "px";
    el.style.transform = `translate(${x - size / 2}px, ${y - size}px)`;
    sprite.style.transform = flip ? "scaleX(-1)" : "";
    if (!say.hidden) {
      const w = say.offsetWidth, left = Math.max(8, Math.min(document.documentElement.clientWidth - w - 8, x - w / 2));
      say.style.transform = `translate(${left}px, ${y - size * .78 - say.offsetHeight - 8}px)`;
    }
  }

  function tick(now) {
    const dt = Math.min(.25, (now - last) / 1000 || 0); last = now;
    if (!hidden) {
      if (drag?.moved) play("fall", now);
      else if (document.body.classList.contains("chat-open")) {   // fica ao lado da conversa
        play(api.talking > now ? "point" : "stand", now);
        const wide = innerWidth > 700;
        x = wide ? document.documentElement.clientWidth - 470 : document.documentElement.clientWidth - size * .45;
        y = wide ? floor() : scrollY + 76 + size;
        flip = wide; step = null; steps = null;
      } else if (calm) {
        play("stand", now); x = maxX() - 70; y = floor(); flip = false;
      } else { update(now, dt); keepNear(now); }
      if (anim) render(now);
    }
    requestAnimationFrame(tick);
  }

  /* arrastar e soltar */
  el.addEventListener("pointerdown", e => {
    drag = { sx: e.clientX, sy: e.clientY, dx: e.pageX - x, dy: e.pageY - y, moved: false };
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener("pointermove", e => {
    if (!drag) return;
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 8) drag.moved = true;
    if (drag.moved) { x = clampX(e.pageX - drag.dx); y = e.pageY - drag.dy; say.hidden = true; }
  });
  const release = () => {
    if (!drag) return;
    const moved = drag.moved; drag = null;
    if (moved) { steps = [fall(), act("wave", 1500)]; step = null; el.dataset.dragged = "1"; setTimeout(() => delete el.dataset.dragged, 50); }
  };
  el.addEventListener("pointerup", release);
  el.addEventListener("pointercancel", release);
  el.addEventListener("click", () => { if (!el.dataset.dragged) api.onOpen?.(); });

  let sayTimer;
  const api = window.zenMascot = {
    talking: 0, onOpen: null,
    say(text, ms = 3800) { if (hidden) return; say.textContent = text; say.hidden = false; clearTimeout(sayTimer); sayTimer = setTimeout(() => say.hidden = true, ms); },
    hush() { say.hidden = true; },
    react(name) { steps = [act(name, 1900)]; step = null; },
    setHidden(v) { hidden = v; layer.hidden = v; },
    get hidden() { return hidden; }
  };

  addEventListener("resize", () => { size = bigness(); step = null; steps = null; });
  // entra caindo do alto
  x = clampX(document.documentElement.clientWidth * .82); y = scrollY + 90;
  steps = [fall(), act("wave", 1900)];
  setTimeout(() => api.say("Oi! Eu sou o ZEN. Toque em mim para conversar."), 1800);
  requestAnimationFrame(tick);
})();

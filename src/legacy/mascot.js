/* Comportamento original do site, executado depois que o React monta a página. */
export function initMascot() {
/* Mascote virtual ZEN: anda sobre as palavras da página, escala letras, senta, cai,
   pode ser arrastado e abre o assistente. Coordenadas = posição dos pés no documento. */
(() => {
  "use strict";
  const FRAMES = { walk: 24, stand: 16, sit: 16, climb: 18, jump: 10, fall: 8, land: 10, cheer: 16, point: 16, wave: 16, love: 16 };
  const LOOP_MS = { walk: 960, stand: 2600, sit: 2200, climb: 1500, jump: 700, fall: 500, land: 520, cheer: 1700, point: 1700, wave: 1900, love: 1900 };
  // animações extras (carregadas depois que a página fica pronta). ONCE = tocam uma vez.
  Object.assign(FRAMES, { vanish: 12, appear: 14, glitch: 22, shock: 26, crown: 46, dab: 30, trip: 30, fly: 6 });
  Object.assign(LOOP_MS, { vanish: 1200, appear: 1350, glitch: 2190, shock: 2610, crown: 4590, dab: 3000, trip: 3000, fly: 720 });
  const ONCE = new Set(["vanish", "appear", "glitch", "shock", "crown", "dab", "trip"]);
  const EXTRA = ["vanish", "appear", "glitch", "shock", "crown", "dab", "trip", "fly"];

  // frases por situação; combinam com o jeito tecnológico da Zentrix
  const PHRASES = {
    enter:  ["Oi! Eu sou o ZEN. Não mordo, só escalo!", "Cheguei! Alguém pediu um robô com estilo?", "Sistema online. Café? Só aceito eletricidade."],
    climb:  ["Escalando! Meu personal trainer é o Wi-Fi.", "Essa letra é lisa! Segura, ZEN!", "Subindo pelo título, sem corda e sem plano B."],
    sit:    ["Vista boa! Só falta uma pipoca.", "Pausa pro café. Elétrico, claro.", "Daqui eu vejo todos os seus pixels."],
    fly:    ["Piuuu! Sem avião e sem aeroporto!", "Voando! Não contem pra gravidade.", "Decolei! Cadê o aplauso?"],
    vanish: ["Puf! Vou atualizar meu bom humor.", "Teleporte! Não tentem isso em casa.", "Já volto, esqueci uma aba aberta."],
    appear: ["Tcharam! Sentiram minha falta?", "Voltei! Nem precisou de login.", "Reiniciei e estou novinho em folha!"],
    land:   ["Nota 10! O juiz deu 6, mas tudo bem.", "Pousei! Sem turbulência e sem atraso."],
    trip:   ["Ops! Foi o cabo. Sempre é o cabo.", "Tropecei no código! Já corrigi o bug.", "Tá tudo sob controle! (Não está.)"],
    shock:  ["Eita! Acabei de ter uma ideia genial!", "Alerta! Queimou um fusível de tanta ideia."],
    crown:  ["Todo rei começou pelo CSS.", "Reverenciem o ZEN! Ou só cliquem em mim."],
    dab:    ["Missão cumprida! Pago em baterias.", "Entreguei no prazo. Até eu me surpreendi!"],
    glitch: ["Glitch? Que glitch? Foi de propósito!", "A tela tremeu? Ensaio de holograma."],
    idle:   ["Quer um site que vende? Fale com a gente!", "Sou um personagem digital. Seu negócio também pode ter um!", "NFC: encosta e pronto. Mágica com ciência.", "Me chama pra conversar. Respondo rapidinho!"],
    drag:   ["Ei! Me solta com carinho, sou delicado.", "Uau, que altura! Meu GPS ficou tonto."]
  };
  let lastSpeak = 0, lastPhrase = "";
  function speak(kind, force) {
    const now = performance.now();
    if (!PHRASES[kind] || document.body.classList.contains("chat-open") || drag?.moved && kind !== "drag") return;
    if (docked && !force) return;                                  // quietinho no canto não fica falando
    if (!force && now - lastSpeak < 6500) return;
    const list = PHRASES[kind].filter(t => t !== lastPhrase);
    const text = list[Math.floor(Math.random() * list.length)];
    lastSpeak = now; lastPhrase = text;
    api.say(text, 2600 + text.length * 40);
  }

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

  const bigness = () => innerWidth < 600 ? 190 : 195;
  const DOCK = () => innerWidth < 600 ? .5 : .58;                  // quietinho no canto: menor e sem atrapalhar
  let base = bigness(), size = base * DOCK(), drawn = "";
  /* DINÂMICA "NÃO ATRAPALHA": o ZEN fica parado no canto inferior direito enquanto a pessoa lê ou usa o site.
     Só sai para passear quando fica um tempo sem mexer em nada, por poucos segundos, e volta ao canto
     assim que a pessoa rola, toca, digita ou mexe o mouse. Passeando ele nunca bloqueia cliques. */
  let docked = true, transition = false, needDock = false, lastInput = performance.now(), lastMouse = null, awakeUntil = 0, nextRoam = performance.now() + 14000;
  const IDLE_MS = 12000, ROAM_MS = 7000, REST_MS = 45000;
  const dockX = () => document.documentElement.clientWidth - size * .5 - 10;
  const dockY = () => floor() - (innerWidth <= 860 ? 148 : 78);    // acima do botão do WhatsApp e da barra de telas
  let x = 0, y = 0, anim = "", animStart = 0, flip = false, steps = null, step = null, hidden = false, drag = null, last = 0, lostSince = 0;

  const sheets = {};
  const load = name => {
    const img = new Image();
    img.src = `assets/mascote/${name}-hd.webp`;
    img.decode().then(() => sheets[name] = img).catch(() => {});
  };
  Object.keys(FRAMES).filter(n => !EXTRA.includes(n)).forEach(load);
  setTimeout(() => EXTRA.forEach(load), 2500);                    // extras depois, para o site abrir rápido
  const have = (...names) => names.every(n => sheets[n]);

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
  const act = (name, ms, say) => ({ type: "act", name, ms, say });
  const once = (name, say) => act(name, LOOP_MS[name] + 60, say);
  const flyTo = (tx, ty, say) => ({ type: "fly", tx, ty, say });
  const warp = (tx, ty) => ({ type: "warp", tx, ty });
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
    const rest = Math.random() < .5 ? [act("sit", rnd(2600, 4800), "sit")] : [act(["cheer", "love", "wave", "point"][Math.floor(rnd(0, 4))], 1900)];
    const roll = Math.random(), onTop = clampX(rnd(p.left + inner, p.right - inner)), leave = [walkTo(onTop + side * rnd(20, 140)), fall(), act("stand", rnd(600, 1600))];
    if (have("fly") && roll < .22) return [act("stand", 500, "fly"), flyTo(onTop, p.top), ...rest, ...leave];
    if (have("vanish", "appear") && roll < .40) return [once("vanish", "vanish"), warp(onTop, p.top), once("appear", "appear"), ...rest, ...leave];
    if (roll < .52) {
      const gestures = ["shock", "crown", "dab", "glitch", "trip"].filter(g => have(g));
      if (gestures.length) { const g = gestures[Math.floor(rnd(0, gestures.length))]; return [once(g, g), walkTo(x + rnd(-220, 220)), act("stand", rnd(800, 1800), "idle")]; }
    }
    return [act("stand", 200, "climb"), walkTo(hang), jumpTo(hang, startY), climbTo(wall, side, p.top + size * .12),
      jumpTo(clampX(wall - side * inner), p.top), walkTo(far), ...rest, walkTo(far + side * rnd(20, 160)), fall(), act("stand", rnd(600, 1800), "idle")];
  }

  function dock(now) {
    docked = true; needDock = false; transition = true; layer.classList.remove("roam");
    nextRoam = now + REST_MS;
    steps = have("vanish", "appear") ? [once("vanish"), warp(dockX(), dockY()), once("appear"), { type: "flag" }] : [warp(dockX(), dockY()), { type: "flag" }];
    step = null;
  }
  function wake(now) {
    docked = false; transition = false; layer.classList.add("roam");
    awakeUntil = now + ROAM_MS;
    steps = [fall(), act("stand", 500, "idle")]; step = null;
  }
  function next(now) {
    if (!steps || !steps.length) steps = calm ? [act("stand", 4000)] : plan();
    step = steps.shift(); step.start = now; step.fx = x; step.fy = y;
    if (step.say) speak(step.say);
    if (step.type === "warp") { x = step.tx; y = step.ty; el.style.visibility = "hidden"; }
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
    } else if (s.type === "fly") {
      play("fly", now);
      const dist = Math.hypot(s.tx - s.fx, s.ty - s.fy), dur = Math.min(1800, 900 + dist * .9), k = Math.min(1, t / dur), e = k * k * (3 - 2 * k);
      flip = s.tx > s.fx;
      x = s.fx + (s.tx - s.fx) * e;
      y = s.fy + (s.ty - s.fy) * e - Math.sin(Math.PI * k) * Math.min(320, 120 + dist * .25);
      touch(x, y - size * .35);                                   // rastro de brilho durante o voo
      done = k === 1;
      if (done) touch(x, s.ty);
    } else if (s.type === "flag") {
      transition = false; done = true;
    } else if (s.type === "warp") {
      done = t > 420; if (done) el.style.visibility = "";
    } else if (s.type === "fall") {
      play("fall", now);
      s.v = Math.min(900, s.v + 1500 * dt);
      const target = landing(x, y);
      y = Math.min(target, y + s.v * dt);
      if (y >= target) { touch(x, y); steps = [act("land", 520, Math.random() < .5 ? "land" : ""), ...(steps || [])]; done = true; }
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
      steps = have("appear") ? [once("appear", "appear"), fall(), act("wave", 1600)] : [fall(), act("wave", 1600)];
      step = null; lostSince = 0; el.style.visibility = "";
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
    const span = LOOP_MS[anim], t = now - animStart;
    const frame = Math.floor((ONCE.has(anim) ? Math.min(.999, t / span) : (t % span) / span) * FRAMES[anim]);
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
        flip = wide; step = null; steps = null; el.style.visibility = "";
      } else if (calm) {
        play("stand", now); x = maxX() - 70; y = floor(); flip = false;
      } else {
        size += (base * (docked ? DOCK() : 1) - size) * Math.min(1, dt * 5);
        if (docked) {
          if (!transition && now - lastInput > IDLE_MS && now > nextRoam) wake(now);
          else if (!step && !(steps && steps.length)) steps = [act(Math.random() < .55 ? "stand" : "sit", rnd(3500, 7000))];
        } else if (needDock || now > awakeUntil) dock(now);
        update(now, dt);
        if (docked && !transition) { x = dockX(); y = dockY(); flip = false; }   // fixo no canto, mesmo com a página rolando
        else if (!docked) keepNear(now);
      }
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
    if (drag.moved) { x = clampX(e.pageX - drag.dx); y = e.pageY - drag.dy; if (!drag.said) { drag.said = true; say.hidden = true; setTimeout(() => speak("drag", true), 150); } }
  });
  const release = () => {
    if (!drag) return;
    const moved = drag.moved; drag = null;
    if (moved) { docked = false; transition = false; layer.classList.add("roam"); awakeUntil = performance.now() + 6000; steps = [fall(), act("wave", 1500)]; step = null; el.dataset.dragged = "1"; setTimeout(() => delete el.dataset.dragged, 50); }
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
    // dispara um movimento específico (usado em testes e demonstrações)
    demo(kind) {
      const top = platforms().filter(p => p.word && p.top > scrollY + 76 + size * .75 && p.top < floor() - 20)[0];
      const tx = top ? clampX((top.left + top.right) / 2) : clampX(x), ty = top ? top.top : y;
      el.style.visibility = ""; step = null;
      if (kind === "fly") steps = [act("stand", 300, "fly"), flyTo(tx, ty), act("sit", 1800, "sit"), fall()];
      else if (kind === "vanish") steps = [once("vanish", "vanish"), warp(tx, ty), once("appear", "appear"), act("stand", 1200), fall()];
      else steps = [once(kind, kind), act("stand", 800)];
    },
    setHidden(v) { hidden = v; layer.hidden = v; },
    get hidden() { return hidden; }
  };

  addEventListener("resize", () => { base = bigness(); size = base * (docked ? DOCK() : 1); step = null; steps = null; if (docked) { x = dockX(); y = dockY(); } });
  // entra caindo do alto
  x = clampX(document.documentElement.clientWidth * .82); y = scrollY + 90;
  x = dockX(); y = dockY();
  steps = have("appear") ? [once("appear"), { type: "flag" }] : [{ type: "flag" }]; transition = true;
  setTimeout(() => speak("enter", true), 1800);

  // qualquer sinal de que a pessoa está usando o site manda o ZEN de volta ao canto
  const sinal = () => { lastInput = performance.now(); if (!docked && !drag) needDock = true; };
  ["wheel", "touchstart", "touchmove", "keydown", "pointerdown"].forEach(ev => addEventListener(ev, e => { if (!el.contains(e.target)) sinal(); }, { passive: true, capture: true }));
  addEventListener("scroll", sinal, { passive: true, capture: true });
  addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    if (!lastMouse || Math.hypot(e.clientX - lastMouse.x, e.clientY - lastMouse.y) > 60) { lastMouse = { x: e.clientX, y: e.clientY }; sinal(); }
  }, { passive: true });
  requestAnimationFrame(tick);
})();
}

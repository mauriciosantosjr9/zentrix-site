/* Comportamento original do site, executado depois que o React monta a página. */
import { direct } from "../whatsapp";

export function initApp() {
const $ = id => document.getElementById(id);
const WHATSAPP = "5531982498648"; // número da Zentrix: país + DDD + telefone
$("ano").textContent = new Date().getFullYear();

function setOpen(button, panelOpen) { button.setAttribute("aria-expanded", panelOpen); }
$("menu").onclick = () => setOpen($("menu"), $("links").classList.toggle("open"));
$("links").onclick = e => { if (e.target.closest("a")) { $("links").classList.remove("open"); setOpen($("menu"), false); } };

// campos obrigatórios não aceitam somente espaços
const required = [...$("brief").querySelectorAll("[required]")];
required.forEach(field => field.addEventListener("input", () => field.setCustomValidity("")));

$("brief").addEventListener("submit", e => {
  e.preventDefault();
  required.forEach(field => field.setCustomValidity(field.value.trim() ? "" : "Preencha este campo."));
  if (!e.target.reportValidity()) return;
  const d = new FormData(e.target);
  const extra = (r, v) => (v && String(v).trim() ? "\n" + r + ": " + String(v).trim() : "");
  $("result").value = "Olá, Zentrix! Sou " + d.get("nome").trim() + ".\nTenho interesse em: " + d.get("solucao") + "\nPrazo: " + d.get("prazo") + extra("Empresa", d.get("empresa")) + extra("Detalhes", d.get("projeto")) + extra("Referência", d.get("projeto_referencia")) + "\n(Vim pelo site)";
  $("result").hidden = $("copy").hidden = false;
  document.dispatchEvent(new CustomEvent("zx:briefing"));
  // abre a conversa com o briefing preenchido; a pessoa confirma o envio no WhatsApp
  const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent($("result").value)}`;
  window.open(direct(url), "_blank", "noopener,noreferrer");
  // link direto de reserva: se o celular bloquear a abertura automática, um toque resolve
  const st = $("status"); st.textContent = "Abrindo o WhatsApp. Se não abrir sozinho, toque aqui: ";
  const go = document.createElement("a"); go.className = "wa-go pronto"; go.dataset.direct = "1"; go.href = url; go.target = "_blank"; go.rel = "noopener noreferrer"; go.textContent = "Abrir WhatsApp";
  st.append(go);
});
$("copy").onclick = async () => {
  let copied = false;
  try { await navigator.clipboard.writeText($("result").value); copied = true; }
  catch {
    $("result").focus(); $("result").select();
    try { copied = document.execCommand("copy"); } catch {}
  }
  $("status").textContent = copied ? "Briefing copiado." : "Selecione e copie o texto manualmente.";
};
// leva o projeto escolhido no portfólio para o formulário
document.querySelectorAll("[data-zp-project]").forEach(a => a.addEventListener("click", () => {
  $("brief").elements.projeto_referencia.value = a.dataset.zpProject;
}));
// entrada suave das seções
if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("js");
  const reveal = new IntersectionObserver(list => list.forEach(x => {
    if (x.isIntersecting) { x.target.classList.add("in"); reveal.unobserve(x.target); }
  }), { threshold: .08 });
  document.querySelectorAll(".head,.card,.zp-card,.flow li,.steps li,details,#brief").forEach(el => { el.classList.add("reveal"); reveal.observe(el); });
  // destaca no menu a seção visível
  const spy = new IntersectionObserver(list => list.forEach(x => {
    const a = document.querySelector(`#links a:not(.btn)[href="#${x.target.id}"]`);
    if (a) x.isIntersecting ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
  }), { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("section[id]").forEach(s => spy.observe(s));
}
// vídeo institucional: carrega só quando tocado; celular usa a versão vertical
const clip = $("clip");
if (clip) {
  const narrow = matchMedia("(max-width: 700px)");
  const pick = () => {
    if (clip.dataset.started) return;
    const fmt = narrow.matches ? "vertical" : "horizontal";
    if ($("clipbox").dataset.fmt === fmt) return;
    $("clipbox").dataset.fmt = fmt;
    clip.poster = `assets/video/capa-${fmt}.jpg`;
    clip.src = `assets/video/promo-${fmt}.mp4`;
  };
  pick(); narrow.addEventListener("change", pick);
  clip.addEventListener("play", () => {
    clip.dataset.started = "1";
    if ($("music").getAttribute("aria-pressed") === "true") $("music").click();   // pausa a música do site
  });
  clip.addEventListener("play", () => document.dispatchEvent(new CustomEvent("zx:video")), { once: true });
}
// barra de progresso de leitura
const progress = () => $("progress").style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`;
addEventListener("scroll", progress, { passive: true }); progress();

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!calm) {
  // luz que acompanha o mouse nos cartões
  document.querySelectorAll(".card,.zp-card,.flow li,#brief").forEach(el => {
    el.classList.add("glow");
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--x", e.clientX - r.left + "px");
      el.style.setProperty("--y", e.clientY - r.top + "px");
    });
  });

  // rede de partículas conectadas no topo (só se a tela inicial antiga existir)
  if (document.getElementById("net")) {
  const canvas = $("net"), ctx = canvas.getContext("2d"), hero = canvas.parentElement;
  let w, h, dots = [], frame = 0, visible = true, mouse = null;
  const size = () => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    w = hero.clientWidth; h = hero.clientHeight;
    canvas.width = w * ratio; canvas.height = h * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    dots = Array.from({ length: Math.min(80, Math.round(w * h / 14000)) }, () => ({
      x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }));
  };
  const line = (a, b, max, alpha) => {
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (d >= max) return;
    ctx.strokeStyle = `rgba(0,229,255,${(1 - d / max) * alpha})`;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  };
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    dots.forEach((p, i) => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      ctx.fillStyle = "rgba(0,229,255,.55)";
      ctx.fillRect(p.x - 1, p.y - 1, 2, 2);
      for (let j = i + 1; j < dots.length; j++) line(p, dots[j], 120, .2);
      if (mouse) line(p, mouse, 170, .55);
    });
    frame = visible ? requestAnimationFrame(draw) : 0;
  };
  size(); draw();
  new ResizeObserver(size).observe(hero);
  // pausa fora da tela para poupar bateria
  if ("IntersectionObserver" in window) new IntersectionObserver(([x]) => {
    visible = x.isIntersecting;
    if (visible && !frame) draw();
  }).observe(hero);

  // o "Z" inclina conforme o mouse
  hero.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    const r = hero.getBoundingClientRect();
    mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
    if ($("stage")) $("stage").style.transform = `perspective(900px) rotateY(${(mouse.x / r.width - .5) * 16}deg) rotateX(${(.5 - mouse.y / r.height) * 12}deg)`;
  });
  hero.addEventListener("pointerleave", () => { mouse = null; if ($("stage")) $("stage").style.transform = ""; });
  }
}
// trilha ambiente original, sintetizada no navegador (sem gravações de terceiros)
(() => {
  const Audio = window.AudioContext || window.webkitAudioContext;
  const button = $("music");
  if (!Audio) { button.hidden = true; return; }
  const chords = [[57, 60, 64, 71], [53, 57, 60, 64], [48, 55, 64, 71], [55, 59, 62, 69]];
  const beat = 0.375, bar = beat * 16;
  let ctx, master, echo, timer, next = 0, step = 0, on = false;
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);

  function note(n, start, length, volume, type, attack, delayed) {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type; osc.frequency.value = hz(n);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain); gain.connect(master);
    if (delayed) gain.connect(echo);
    osc.start(start); osc.stop(start + length + 0.05);
  }
  function schedule() {
    while (next < ctx.currentTime + 1) {
      const chord = chords[step % chords.length];
      chord.forEach(n => note(n, next, bar + 1.5, 0.07, "triangle", 1.8));
      note(chord[0] - 12, next, bar, 0.14, "sine", 0.4);
      [0, 2, 1, 3, 2, 1, 3, 0].forEach((k, i) => note(chord[k] + 12, next + i * beat * 2, 0.9, 0.05, "sine", 0.02, true));
      next += bar; step++;
    }
  }
  function setup() {
    ctx = new Audio();
    master = ctx.createGain(); master.gain.value = 0;
    const filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 2200;
    master.connect(filter); filter.connect(ctx.destination);
    echo = ctx.createDelay(2); echo.delayTime.value = beat * 1.5;
    const feedback = ctx.createGain(); feedback.gain.value = 0.35;
    echo.connect(feedback); feedback.connect(echo); echo.connect(master);
    next = ctx.currentTime + 0.1;
  }
  button.addEventListener("click", async () => {
    on = !on;
    button.setAttribute("aria-pressed", on);
    button.querySelector("span").textContent = on ? "Pausar música" : "Ativar música";
    if (!ctx) setup();
    clearInterval(timer);
    master.gain.cancelScheduledValues(ctx.currentTime);
    if (on) {
      await ctx.resume();
      master.gain.setTargetAtTime(0.6, ctx.currentTime, 0.4);
      schedule(); timer = setInterval(schedule, 250);
    } else {
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
      setTimeout(() => { if (!on) ctx.suspend(); }, 450);
    }
  });
})();

// a tecla Esc fecha o menu
addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  if ($("links").classList.contains("open")) { $("links").classList.remove("open"); setOpen($("menu"), false); $("menu").focus(); }
});

// Black Friday: cronômetro até 1º de janeiro (horário de Brasília); a seção some depois de 2 de janeiro.
(() => {
  const box = document.getElementById("ofertas");
  if (!box) return;
  const FIM = Date.parse("2027-01-01T00:00:00-03:00"), SAI = Date.parse("2027-01-03T00:00:00-03:00");
  const $id = id => document.getElementById(id), dois = n => String(n).padStart(2, "0");
  let timer;
  function tick() {
    const agora = Date.now();
    if (agora >= SAI) { box.hidden = true; document.querySelector('#rail a[data-pg="ofertas"]')?.remove(); document.getElementById('pg-ofertas')?.remove(); document.querySelectorAll('a[href="#pg-ofertas"]').forEach(x => { x.href = '#pg-solucoes'; const s = x.querySelector('span'); if (s) s.textContent = 'Soluções'; }); document.querySelector('.dd-pacotes')?.remove(); document.querySelectorAll('footer a[href="#ofertas"]').forEach(a => a.remove()); clearInterval(timer); return; }
    const falta = Math.max(0, FIM - agora);
    if (!falta) {
      $id("bf-label").textContent = "Última chance: preços válidos até 2 de janeiro";
      $id("bf-count").hidden = true; clearInterval(timer); return;
    }
    const t = Math.floor(falta / 1000);
    $id("bf-d").textContent = Math.floor(t / 86400);
    $id("bf-h").textContent = dois(Math.floor(t / 3600) % 24);
    $id("bf-m").textContent = dois(Math.floor(t / 60) % 60);
    $id("bf-s").textContent = dois(t % 60);
  }
  tick(); timer = setInterval(tick, 1000);
})();

/* Black Friday: cards entram ao aparecer na tela e inclinam com o mouse */
(() => {
  const sec = document.getElementById("ofertas");
  if (!sec) return;
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { sec.classList.add("on"); o.disconnect(); } }, { threshold: 0.15 }).observe(sec);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(hover: hover)").matches) return;
  sec.querySelectorAll(".bf-card").forEach((c) => {
    c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty("--mx", x * 100 + "%"); c.style.setProperty("--my", y * 100 + "%");
    });

  });
})();

/* Refinamento: cabeçalho compacto, revelação ao rolar, brilho nos cards e linha do processo */
(() => {
  const hd = document.querySelector("header");
  const onScroll = () => hd && hd.classList.toggle("min", scrollY > 40);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const alvos = document.querySelectorAll("section:not(#ofertas):not(#chat) .head, .card, .zp-card, .steps li, .flow li, .faq details, #brief");
  if (!calmo && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    alvos.forEach((el, i) => { if (el.classList.contains("reveal")) return; el.classList.add("rv"); el.style.transitionDelay = (i % 4) * 80 + "ms"; io.observe(el); });
    const st = document.querySelector(".steps");
    if (st) new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { st.style.setProperty("--p", "100%"); o.disconnect(); } }, { threshold: 0.3 }).observe(st);
  } else document.querySelector(".steps")?.style.setProperty("--p", "100%");
  document.querySelectorAll(".card").forEach((c) => c.addEventListener("pointermove", (e) => {
    const r = c.getBoundingClientRect();
    c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px");
  }));
})();

/* Menu com painéis: abre ao passar o mouse (computador) ou ao tocar; Esc e clique fora fecham */
(() => {
  const dds = [...document.querySelectorAll(".dd")];
  const fecha = (x) => dds.forEach((d) => { if (d !== x) { d.classList.remove("open"); d.querySelector(".dd-t").setAttribute("aria-expanded", "false"); } });
  const abre = (d, v) => { fecha(d); d.classList.toggle("open", v); d.querySelector(".dd-t").setAttribute("aria-expanded", String(v)); };
  const mouse = matchMedia("(hover: hover) and (min-width: 861px)");
  dds.forEach((d) => {
    let t;
    d.querySelector(".dd-t").addEventListener("click", () => abre(d, !d.classList.contains("open")));
    d.addEventListener("mouseenter", () => { if (mouse.matches) { clearTimeout(t); abre(d, true); } });
    d.addEventListener("mouseleave", () => { if (mouse.matches) t = setTimeout(() => abre(d, false), 150); });
    d.addEventListener("click", (e) => { if (e.target.closest("a")) abre(d, false); });
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".dd")) fecha(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && dds.some((d) => d.classList.contains("open"))) { const d = dds.find((x) => x.classList.contains("open")); fecha(); d.querySelector(".dd-t").focus(); } });
})();

/* Barra: indicador deslizante sob o item ativo ou sob o mouse */
(() => {
  const links = document.getElementById("links"), ind = links && links.querySelector(".nav-ind");
  if (!ind) return;
  const itens = [...links.querySelectorAll(":scope > a:not(.btn), .dd-t")];
  const ir = (el) => {
    if (!el) { ind.style.opacity = 0; return; }
    const r = el.getBoundingClientRect(), b = links.getBoundingClientRect();
    ind.style.left = r.left - b.left + "px"; ind.style.width = r.width + "px"; ind.style.opacity = 1;
  };
  const ativo = () => links.querySelector(':scope > a[aria-current]:not(.btn)');
  itens.forEach((el) => el.addEventListener("mouseenter", () => ir(el)));
  links.addEventListener("mouseleave", () => ir(ativo()));
  new MutationObserver(() => { if (!links.matches(":hover")) ir(ativo()); }).observe(links, { subtree: true, attributes: true, attributeFilter: ["aria-current"] });
  addEventListener("resize", () => ir(ativo()));
})();

/* Profundidade: objetos 3D se deslocam em velocidades diferentes ao rolar e seguem levemente o mouse */
(() => {
  const objs = [...document.querySelectorAll("#depth .obj")];
  if (!objs.length || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const vel = [0.35, -0.22, 0.5, -0.4, 0.28, -0.15];
  let mx = 0, my = 0, pend = false;
  const draw = () => {
    pend = false;
    const y = window.zxScrollY ? window.zxScrollY() : scrollY;
    objs.forEach((o, i) => {
      const z = innerWidth < 861 ? 0 : (i % 3) * 80 - 60, ty = Math.sin(y * 0.0015 * Math.abs(vel[i]) + i) * (innerWidth < 861 ? 90 : 160) * Math.sign(vel[i]);
      o.style.transform = `translate3d(${mx * (i + 1) * 4}px, ${ty + my * (i + 1) * 3}px, ${z}px) rotateZ(${y * 0.04 * (i % 2 ? 1 : -1)}deg)`;
    });
  };
  const pedir = () => { if (!pend) { pend = true; requestAnimationFrame(draw); } };
  addEventListener("scroll", pedir, { passive: true });
  if (matchMedia("(hover: hover)").matches) addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; pedir(); }, { passive: true });
  draw();
})();

/* ===== Telas: o site deixa de ser uma página longa e passa a trocar de tela com movimento 3D ===== */
(() => {
  const main = document.querySelector("main");
  const pages = [...document.querySelectorAll("main > .page")], rail = document.getElementById("rail");
  if (pages.length < 2 || !rail) return;
  document.body.classList.add("paged");
  const ids = pages.map((p) => p.id.replace("pg-", ""));
  const links = [...rail.querySelectorAll("a[data-pg]")], ind = rail.querySelector(".rail-ind");
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let atual = -1, ocupado = false;
  const tot = rail.querySelector(".rail-count"); if (tot) tot.lastChild.textContent = " / " + String(pages.length).padStart(2, "0");

  const moverInd = () => {
    const a = links[atual]; if (!a || !ind) return;
    const horiz = innerWidth <= 860;
    ind.style.transform = horiz ? `translateX(${a.offsetLeft}px)` : `translateY(${a.offsetTop}px)`;
    if (horiz) { ind.style.width = a.offsetWidth + "px"; ind.style.height = ""; } else { ind.style.height = a.offsetHeight + "px"; ind.style.width = ""; }
  };
  const marcar = () => {
    links.forEach((a, i) => (i === atual ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
    const n = document.getElementById("pg-n"); if (n) n.textContent = String(atual + 1).padStart(2, "0");
    const pr = document.getElementById("progress"); if (pr) pr.style.transform = `scaleX(${(atual + 1) / pages.length})`;
    document.title = `${pages[atual].dataset.titulo} | ZENTRIX`;
    document.dispatchEvent(new CustomEvent("zx:tela", { detail: ids[atual] }));
    moverInd();
  };
  // pede aos efeitos que dependem de rolagem (ZEN, objetos 3D) para se recalcularem
  const avisar = () => dispatchEvent(new Event("scroll"));
  pages.forEach((p) => p.addEventListener("scroll", avisar, { passive: true }));
  window.zxScrollY = () => (pages[atual] ? pages[atual].scrollTop : 0);

  function ir(i, alvo, hist = true) {
    if (i < 0 || i >= pages.length) return;
    const destino = alvo && alvo !== pages[i] ? alvo : null;
    if (i === atual) { if (destino) destino.scrollIntoView({ behavior: calmo ? "auto" : "smooth", block: "start" }); else pages[i].scrollTo({ top: 0, behavior: "smooth" }); return; }
    if (ocupado) return;
    const de = pages[atual], para = pages[i], frente = i > atual;
    atual = i; marcar();
    if (hist) history.replaceState(null, "", "#" + (destino && destino.id ? destino.id : "pg-" + ids[i]));
    para.scrollTop = 0;
    if (destino) requestAnimationFrame(() => { para.scrollTop = destino.offsetTop - 10; });
    if (!de || calmo) { pages.forEach((p) => p.classList.toggle("ativa", p === para)); avisar(); return; }
    ocupado = true;
    const fx = "fx-" + ids[i], d = frente ? 1 : -1;
    main.dataset.fx = ids[i]; main.style.setProperty("--d", d);
    const link = links[i]?.getBoundingClientRect(), mr = main.getBoundingClientRect();
    if (link) { main.style.setProperty("--cx", ((link.left + link.width / 2 - mr.left) / mr.width * 100) + "%"); main.style.setProperty("--cy", ((link.top + link.height / 2 - mr.top) / mr.height * 100) + "%"); }
    main.classList.remove("troca"); void main.offsetWidth; main.classList.add("troca");
    de.classList.add("anim", "sai", fx); de.classList.remove("ativa");
    para.classList.add("ativa", "anim", "entra", fx);
    setTimeout(() => {
      de.classList.remove("anim", "sai", fx); para.classList.remove("anim", "entra", fx);
      ocupado = false; avisar();
    }, 1000);
    setTimeout(avisar, 120);
  }
  const achar = (id) => {
    const el = id && document.getElementById(id);
    if (!el) return null;
    const pg = el.closest(".page");
    return pg ? { i: pages.indexOf(pg), el: el === pg ? null : el } : null;
  };
  window.zxGo = (id) => { const r = achar(id); if (r) ir(r.i, r.el); return !!r; };

  // todo link interno (#algo) troca de tela em vez de rolar
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    const id = a.getAttribute("href").slice(1);
    if (id === "inicio") { e.preventDefault(); ir(0); return; }
    const r = achar(id);
    if (r) { e.preventDefault(); ir(r.i, r.el); }
  });
  addEventListener("keydown", (e) => {
    if (e.target.closest("input,textarea,select,[contenteditable]") || e.altKey || e.ctrlKey || e.metaKey) return;
    if (!document.getElementById("chat")?.hidden) return;
    if (e.key === "ArrowRight" || e.key === "PageDown" && pages[atual].scrollTop + pages[atual].clientHeight >= pages[atual].scrollHeight - 4) { ir(atual + 1); }
    else if (e.key === "ArrowLeft") ir(atual - 1);
  });
  addEventListener("resize", moverInd);
  addEventListener("hashchange", () => { const r = achar(location.hash.slice(1)); if (r) ir(r.i, r.el, false); });

  const inicial = achar(location.hash.slice(1));
  ir(inicial ? inicial.i : 0, inicial ? inicial.el : null, false);
  // o ZEN mostra o caminho na primeira visita
  setTimeout(() => window.zenMascot?.say?.(innerWidth > 860 ? "Use o menu ao lado para navegar pelas telas!" : "Use o menu embaixo para trocar de tela!"), 2500);
})();
}

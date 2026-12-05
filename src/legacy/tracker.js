/* Comportamento original do site, executado depois que o React monta a página. */
export function initTracker() {
/* Medição de acessos da Zentrix. Sem cookies, sem nomes, sem textos digitados e sem guardar IP na tabela.
   Fica totalmente desligada enquanto URL e CHAVE estiverem vazias.
   CHAVE = chave PÚBLICA (anon/publishable) do Supabase. Nunca colocar aqui a chave secreta. */
(() => {
  "use strict";
  const URL_BASE = "https://txyromwoilvjhmkcvghp.supabase.co";
  const CHAVE = "sb_publishable_HBuFD9cZFALXdjyTsWRTWA_cRQuycKr";
  if (!URL_BASE || !CHAVE) return;

  const store = (area, key, value) => { try { if (value !== undefined) area.setItem(key, value); return area.getItem(key); } catch { return null; } };
  const refused = navigator.globalPrivacyControl || navigator.doNotTrack === "1";
  const off = () => refused || store(localStorage, "zx-sem-medicao") === "1";

  // aviso e opção de desligar, no rodapé
  const legal = document.querySelector("footer .legal");
  if (legal) {
    const note = document.createElement("p"), button = document.createElement("button");
    note.className = "legal"; button.type = "button"; button.className = "medicao";
    const label = () => button.textContent = off() ? "Medição desativada" : "Desativar medição";
    note.append("Medimos o uso do site sem nomes, mensagens ou cookies, usando um código aleatório neste aparelho. ", button);
    button.onclick = () => {
      const turnOff = store(localStorage, "zx-sem-medicao") !== "1";
      store(localStorage, "zx-sem-medicao", turnOff ? "1" : "0");
      if (turnOff) try { localStorage.removeItem("zx-v"); } catch {}
      label();
    };
    label(); legal.after(note);
  }
  if (off()) return;

  const uuid = () => crypto.randomUUID();
  // o código do visitante é trocado a cada 30 dias
  let visitor;
  try { visitor = JSON.parse(store(localStorage, "zx-v")); } catch {}
  if (!visitor || Date.now() - visitor.t > 30 * 864e5) { visitor = { id: uuid(), t: Date.now() }; store(localStorage, "zx-v", JSON.stringify(visitor)); }
  let session = store(sessionStorage, "zx-s");
  const isNew = !session;
  if (isNew) { session = uuid(); store(sessionStorage, "zx-s", session); }

  const params = new URLSearchParams(location.search);
  const clean = v => v ? v.toLowerCase().replace(/[^a-z0-9 _.:-]/gi, "").slice(0, 60) || null : null;
  function source() {
    const tagged = clean(params.get("utm_source"));
    if (tagged) return tagged;
    let host = "";
    try { host = new URL(document.referrer).hostname.replace(/^www\./, ""); } catch {}
    if (!host || host === location.hostname) return "direto";
    const known = [["instagram", /instagram/], ["tiktok", /tiktok/], ["google", /google/], ["facebook", /facebook|fb\./], ["whatsapp", /whatsapp|wa\.me/], ["bing", /bing/], ["youtube", /youtu/]];
    return known.find(([, re]) => re.test(host))?.[0] || host.slice(0, 60);
  }
  const ua = navigator.userAgent;
  const base = {
    visitante: visitor.id, sessao: session, origem: source(), campanha: clean(params.get("utm_campaign")),
    aparelho: /Mobi|Android|iPhone|iPad/i.test(ua) ? "celular" : "computador",
    navegador: /Instagram/.test(ua) ? "Instagram" : /TikTok|musical_ly/i.test(ua) ? "TikTok" : /Edg\//.test(ua) ? "Edge" : /SamsungBrowser/.test(ua) ? "Samsung" : /Firefox|FxiOS/.test(ua) ? "Firefox" : /Chrome|CriOS/.test(ua) ? "Chrome" : /Safari/.test(ua) ? "Safari" : "Outro"
  };

  function send(tipo, nome = null, segundos = null) {
    if (off()) return;
    fetch(`${URL_BASE}/rest/v1/eventos`, {
      method: "POST", keepalive: true,
      headers: { apikey: CHAVE, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ ...base, tipo, nome: nome && String(nome).slice(0, 60), segundos })
    }).catch(() => {});                                   // a medição nunca atrapalha o site
  }

  if (isNew) send("visita");

  if ("IntersectionObserver" in window) {
    const seen = new IntersectionObserver(list => list.forEach(x => {
      if (x.isIntersecting) { send("secao", x.target.id); seen.unobserve(x.target); }
    }), { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("section[id]:not(#chat)").forEach(s => seen.observe(s));
  }

  document.addEventListener("click", e => {
    const link = e.target.closest("a[href]");
    if (e.target.closest("#chat-open, #mascot")) send("chat");
    if (!link) return;
    const href = link.href;
    if (href.includes("wa.me/")) send("clique", "whatsapp");
    else if (href.includes("instagram.com/")) send("clique", "instagram");
    else if (href.includes("tiktok.com/")) send("clique", "tiktok");
    else if (link.classList.contains("zp-link") && href.includes(".vercel.app")) send("clique", "projeto:" + (link.closest("article")?.querySelector("h3")?.textContent || "outro"));
  }, true);

  document.addEventListener("zx:briefing", () => send("briefing"));
  document.addEventListener("zx:video", () => send("clique", "video"));
  document.addEventListener("zx:assunto", e => send("assunto", e.detail));

  // tempo com a página visível
  let total = Number(store(sessionStorage, "zx-t")) || 0, since = document.hidden ? 0 : Date.now();
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && since) { total += (Date.now() - since) / 1000; since = 0; store(sessionStorage, "zx-t", total); send("tempo", null, Math.min(86400, Math.round(total))); }
    else if (!document.hidden) since = Date.now();
  });
})();
}

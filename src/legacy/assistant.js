/* Comportamento original do site, executado depois que o React monta a página. */
export function initAssistant() {
/* Assistente do ZEN: responde no próprio navegador, com base no conteúdo do site.
   Não envia nada a servidores. Todo texto é inserido com textContent. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const panel = $("chat"), log = $("chat-log"), form = $("chat-form"), input = $("chat-input"), chips = $("chat-chips"), opener = $("chat-open");
  const mascot = () => window.zenMascot;
  const plain = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  function goTo(id) {
    if (innerWidth <= 700) close();
    if (!(window.zxGo && window.zxGo(id))) $(id).scrollIntoView({ behavior: "smooth" });
  }
  function briefing(solution) {
    const f = $("brief");
    if (solution) f.elements.solucao.value = solution;
    goTo("contato");
    setTimeout(() => f.elements.nome.focus({ preventScroll: true }), 700);
  }
  const see = (label, id) => [label, () => goTo(id)];
  const want = (label, solution) => [label, () => briefing(solution)];

  // a ordem importa: assuntos específicos vêm antes dos gerais
  const TOPICS = [
    { keys: /preco|valor|custa|quanto|orcamento/, text: "Na Black Friday (até 2 de janeiro) os pacotes vão de R$ 394,50 (Web) a R$ 1.999,50 (Complete). Quer que eu já te encaminhe?", actions: [["Escolher pacote", () => lead()], see("Ver pacotes", "ofertas")] },
    { keys: /prazo|demora|quando fica|tempo para/, text: "O prazo depende do pacote e do conteúdo. Me diga o que você quer contratar que a equipe responde com o prazo pelo WhatsApp.", actions: [want("Montar briefing")] },
    { keys: /whats|contato|telefone|email|e-mail|falar com|atendente|humano/, text: "Você pode falar com a Zentrix pelo WhatsApp, ou preencher o formulário para enviar seu briefing.", actions: [["Abrir WhatsApp", () => lead()], want("Ir ao formulário")] },
    { keys: /nfc|chaveiro|tag|aproxima/, text: "No NFC, um chaveiro ou tag configurado abre o seu endereço digital quando é aproximado de um aparelho compatível.", actions: [["Quero NFC", () => lead("Chaveiro/tag NFC")]] },
    { keys: /personagem|mascote|avatar|robo/, text: "Criamos personagens personalizados para representar a sua empresa e gerar reconhecimento. Eu sou um exemplo de personagem no site!", actions: [["Quero um personagem", () => lead("Personagem 3D")]], move: "cheer" },
    { keys: /aplicativo|\bapps?\b|android/, text: "Planejamos aplicativos e experiências interativas que aproximam a sua marca do dia a dia do cliente.", actions: [["Quero um aplicativo", () => lead("Aplicativo Android")]] },
    { keys: /portfolio|projeto.*(feito|criado|pronto)|exemplo|trabalho|morada|cuidado|manipulacao/, text: "Você pode conhecer três projetos: Morada Lume, Cuidado Além do Tempo e Mestre da Manipulação.", actions: [see("Ver portfólio", "portfolio")], move: "point" },
    { keys: /celular|mobile|responsivo/, text: "Sim. Todo site é feito e testado para celular, tablet e computador.", actions: [see("Ver dúvidas", "duvidas")] },
    { keys: /como funciona|processo|etapa|metodo/, text: "São quatro etapas: diagnóstico, estratégia, criação e entrega.", actions: [see("Ver o método", "processo")] },
    { keys: /site|landing|pagina|loja/, text: "Criamos landing pages e sites comerciais responsivos, com navegação clara, conteúdo estratégico e foco em conversão.", actions: [["Quero um site", () => lead("Zentrix Web (R$ 394,50)")]] },
    { keys: /servico|solucao|solucoes|oferec|fazem|faz o que|ajuda/, text: "Temos quatro soluções: sites, personagens digitais, aplicativos e NFC. Você pode começar com uma e evoluir depois.", actions: [see("Ver soluções", "solucoes"), ["Projeto completo", () => lead("Zentrix Complete (R$ 1.999,50)")]] },
    { keys: /quem (e|es) voce|voce e (uma )?(ia|pessoa|robo)|seu nome/, text: "Sou o ZEN, assistente virtual automático da Zentrix. Respondo sobre o conteúdo deste site. Não sou uma pessoa." },
    { keys: /brincar|brinque|jogo|jogar|divert|truque/, text: "Tem uma tela só para brincar comigo! Toque no chão para eu ir até você e descubra os 15 truques.", actions: [see("Brincar com o ZEN", "brinque")], move: "cheer" },
    { keys: /obrigad|valeu|gostei|legal|top|parabens/, text: "Eu que agradeço! Quando quiser, ajudo a montar seu briefing.", actions: [want("Montar briefing")], move: "love" },
    { keys: /^(oi|ola|bom dia|boa tarde|boa noite|e ai)\b/, text: "Olá! Posso explicar as soluções, mostrar o portfólio ou ajudar com seu briefing. O que você procura?", move: "wave" }
  ];
  const UNKNOWN = { text: "Ainda não sei responder isso. Posso falar sobre soluções, portfólio, método e orçamento. Se for sobre o seu projeto, coloque no briefing.", actions: [want("Montar briefing"), see("Ver dúvidas", "duvidas")] };

  function add(text, who) {
    const p = document.createElement("p");
    p.className = who; p.textContent = text;
    log.append(p); log.scrollTop = log.scrollHeight;
    return p;
  }
  function answer(question) {
    add(question, "user");
    const topic = TOPICS.find(t => t.keys.test(plain(question))) || UNKNOWN;
    // só o assunto é medido; o texto digitado não sai do navegador
    document.dispatchEvent(new CustomEvent("zx:assunto", { detail: topic.keys ? topic.keys.source.split("|")[0].replace(/[^a-z ]/g, "") : "outros" }));
    setTimeout(() => {
      add(topic.text, "bot");
      if (topic.actions) {
        const row = document.createElement("div"); row.className = "chat-actions";
        topic.actions.forEach(([label, run]) => {
          const b = document.createElement("button"); b.type = "button"; b.textContent = label; b.onclick = run; row.append(b);
        });
        log.append(row);
      }
      log.scrollTop = log.scrollHeight;
      if (mascot()) mascot().talking = performance.now() + 2600;
    }, 350);
  }

  function open() {
    panel.hidden = false; document.body.classList.add("chat-open"); opener.setAttribute("aria-expanded", "true"); mascot()?.hush();
    if (!log.children.length) add("Olá! Sou o ZEN, assistente virtual automático da Zentrix. Como posso ajudar?", "bot");
    if (innerWidth > 700) input.focus({ preventScroll: true });
  }
  function close(refocus) {
    panel.hidden = true; document.body.classList.remove("chat-open"); opener.setAttribute("aria-expanded", "false");
    if (refocus) opener.focus({ preventScroll: true });
  }

  opener.onclick = () => panel.hidden ? open() : close();
  $("chat-close").onclick = () => close(true);
  $("chat-mascot").onclick = e => {
    const hide = !mascot().hidden;
    mascot().setHidden(hide); e.target.textContent = hide ? "Mostrar mascote" : "Esconder mascote"; document.body.classList.toggle("zen-off", hide);
  };
  form.addEventListener("submit", e => {
    e.preventDefault();
    const q = input.value.trim();
    if (q) { answer(q); input.value = ""; }
  });
  chips.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.id === "chip-lead") lead(); else answer(b.textContent); });
  addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) close(true); });
  if (mascot()) mascot().onOpen = open; else document.body.classList.add("zen-off");
  // o próprio ZEN abre o painel; o botão "Falar com o ZEN" só aparece se o mascote estiver escondido
  if (mascot()?.hidden) document.body.classList.add("zen-off");


  /* ===== Atendimento rápido: 2 toques + nome, e o WhatsApp abre já com o pedido definido ===== */
  const WA = "5531982498648";
  const PACOTES = [
    ["Zentrix Web · R$ 394,50", "Zentrix Web (R$ 394,50)"],
    ["Zentrix Web 3D · R$ 724,50", "Zentrix Web 3D (R$ 724,50)"],
    ["Zentrix Business · R$ 1.474,50", "Zentrix Business (R$ 1.474,50)"],
    ["Zentrix Complete · R$ 1.999,50", "Zentrix Complete (R$ 1.999,50)"],
    ["Personagem 3D", "Personagem 3D"], ["Aplicativo", "Aplicativo Android"], ["NFC", "Chaveiro/tag NFC"],
    ["Ainda não sei", "Ainda não sei, quero uma indicação"]
  ];
  const PRAZOS = ["O quanto antes", "Neste mês", "Só pesquisando"];
  function botoes(lista, onPick) {
    const row = document.createElement("div"); row.className = "chat-actions lead";
    lista.forEach(([rotulo, valor]) => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = rotulo;
      b.onclick = () => { row.querySelectorAll("button").forEach(x => x.disabled = true); b.classList.add("on"); add(rotulo, "user"); onPick(valor); };
      row.append(b);
    });
    log.append(row); log.scrollTop = log.scrollHeight;
  }
  function falar(texto, depois) {
    setTimeout(() => { add(texto, "bot"); if (mascot()) mascot().talking = performance.now() + 2000; depois && depois(); }, 300);
  }
  function lead(pacote) {
    open(); panel.classList.add("lead-on");
    const pedido = {};
    const passoPrazo = () => falar("Para quando você precisa?", () => botoes(PRAZOS.map(x => [x, x]), v => { pedido.prazo = v; passoNome(); }));
    const passoNome = () => falar("Último passo: como posso te chamar?", () => {
      // o botão final é um link de verdade: celulares (inclusive iPhone) nunca bloqueiam
      const f = document.createElement("div"); f.className = "lead-nome";
      const i = document.createElement("input"); i.maxLength = 60; i.placeholder = "Seu nome"; i.autocomplete = "name"; i.enterKeyHint = "go"; i.setAttribute("aria-label", "Seu nome");
      const b = document.createElement("a"); b.className = "wa-go"; b.dataset.direct = "1"; b.target = "_blank"; b.rel = "noopener noreferrer"; b.textContent = "Abrir WhatsApp";
      const montar = () => {
        const nome = i.value.trim();
        const msg = `Olá, Zentrix!${nome ? " Sou " + nome + "." : ""}
Tenho interesse em: ${pedido.pacote}
Prazo: ${pedido.prazo}
(Vim pelo site)`;
        b.href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
        b.classList.toggle("pronto", !!nome);
      };
      i.addEventListener("input", montar); montar();
      i.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); b.click(); } });
      b.addEventListener("click", e => {
        if (!i.value.trim()) { e.preventDefault(); i.focus(); i.placeholder = "Digite seu nome primeiro"; return; }
        document.dispatchEvent(new CustomEvent("zx:assunto", { detail: "lead" }));
        falar("Pronto! O WhatsApp abriu com sua mensagem. É só tocar em enviar.");
      });
      f.append(i, b); log.append(f); log.scrollTop = log.scrollHeight;
      if (innerWidth > 700) i.focus({ preventScroll: true });
    });
    if (pacote) { pedido.pacote = pacote; falar(`Ótima escolha: ${pacote}.`, passoPrazo); }
    else falar("Para te atender mais rápido: o que você quer contratar?", () => botoes(PACOTES, v => { pedido.pacote = v; passoPrazo(); }));
  }
  window.zxLead = lead;
  // todo link de WhatsApp do site passa pelas perguntas rápidas
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href*="wa.me"]');
    if (!a || a.dataset.direct || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    lead(a.dataset.pkg || null);
  });
  // o mascote comenta a seção que está na tela (uma vez cada)
  const TIPS = { solucoes: "Quatro soluções para a sua marca!", portfolio: "Olha os projetos que já ganharam forma.", processo: "Da ideia ao lançamento, passo a passo.", duvidas: "Ficou com dúvida? Me chame.", contato: "Vamos montar seu briefing?" };
  const ditas = new Set();
  const dica = id => { if (TIPS[id] && !ditas.has(id) && panel.hidden) { ditas.add(id); mascot()?.say(TIPS[id]); } };
  if (document.body.classList.contains("paged")) {
    // site em telas: a dica vem quando a pessoa abre a tela
    document.addEventListener("zx:tela", e => { const pg = $("pg-" + e.detail); const id = pg && Object.keys(TIPS).find(k => pg.contains($(k))); if (id) setTimeout(() => dica(id), 1100); });
  } else if ("IntersectionObserver" in window) {
    const seen = new IntersectionObserver(list => list.forEach(entry => { if (entry.isIntersecting) { dica(entry.target.id); seen.unobserve(entry.target); } }), { rootMargin: "-40% 0px -45% 0px" });
    Object.keys(TIPS).forEach(id => $(id) && seen.observe($(id)));
  }
})();
}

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
    $(id).scrollIntoView({ behavior: "smooth" });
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
    { keys: /preco|valor|custa|quanto|orcamento/, text: "O orçamento depende das funcionalidades, do conteúdo e da complexidade. Monte seu briefing para definirmos o escopo.", actions: [want("Montar briefing")] },
    { keys: /prazo|demora|quando fica|tempo para/, text: "Ainda não tenho um prazo padrão para informar. Ele depende do escopo do projeto. Descreva sua ideia no briefing.", actions: [want("Montar briefing")] },
    { keys: /whats|contato|telefone|email|e-mail|falar com|atendente|humano/, text: "Você pode falar com a Zentrix pelo WhatsApp, ou preencher o formulário para enviar seu briefing.", actions: [["Abrir WhatsApp", () => window.open($("whats").href, "_blank", "noopener,noreferrer")], want("Ir ao formulário")] },
    { keys: /nfc|chaveiro|tag|aproxima/, text: "No NFC, um chaveiro ou tag configurado abre o seu endereço digital quando é aproximado de um aparelho compatível.", actions: [want("Quero NFC", "NFC")] },
    { keys: /personagem|mascote|avatar|robo/, text: "Criamos personagens personalizados para representar a sua empresa e gerar reconhecimento. Eu sou um exemplo de personagem no site!", actions: [want("Quero um personagem", "Personagem digital")], move: "cheer" },
    { keys: /aplicativo|\bapps?\b|android/, text: "Planejamos aplicativos e experiências interativas que aproximam a sua marca do dia a dia do cliente.", actions: [want("Quero um aplicativo", "Aplicativo")] },
    { keys: /portfolio|projeto.*(feito|criado|pronto)|exemplo|trabalho|morada|cuidado|manipulacao/, text: "Você pode conhecer três projetos: Morada Lume, Cuidado Além do Tempo e Mestre da Manipulação.", actions: [see("Ver portfólio", "portfolio")], move: "point" },
    { keys: /celular|mobile|responsivo/, text: "O desenvolvimento web é planejado para diferentes tamanhos de tela, inclusive celular.", actions: [see("Ver dúvidas", "duvidas")] },
    { keys: /como funciona|processo|etapa|metodo/, text: "São quatro etapas: diagnóstico, estratégia, criação e entrega.", actions: [see("Ver o método", "processo")] },
    { keys: /site|landing|pagina|loja/, text: "Criamos landing pages e sites comerciais responsivos, com navegação clara, conteúdo estratégico e foco em conversão.", actions: [want("Quero um site", "Site profissional")] },
    { keys: /servico|solucao|solucoes|oferec|fazem|faz o que|ajuda/, text: "Temos quatro soluções: sites, personagens digitais, aplicativos e NFC. Você pode começar com uma e evoluir depois.", actions: [see("Ver soluções", "solucoes"), want("Projeto completo", "Projeto completo")] },
    { keys: /quem (e|es) voce|voce e (uma )?(ia|pessoa|robo)|seu nome/, text: "Sou o ZEN, assistente virtual automático da Zentrix. Respondo sobre o conteúdo deste site. Não sou uma pessoa." },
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
    mascot().setHidden(hide); e.target.textContent = hide ? "Mostrar mascote" : "Esconder mascote";
  };
  form.addEventListener("submit", e => {
    e.preventDefault();
    const q = input.value.trim();
    if (q) { answer(q); input.value = ""; }
  });
  chips.addEventListener("click", e => { const b = e.target.closest("button"); if (b) answer(b.textContent); });
  addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) close(true); });
  if (mascot()) mascot().onOpen = open;

  // o mascote comenta a seção que está na tela (uma vez cada)
  const TIPS = { solucoes: "Quatro soluções para a sua marca!", portfolio: "Olha os projetos que já ganharam forma.", processo: "Da ideia ao lançamento, passo a passo.", duvidas: "Ficou com dúvida? Me chame.", contato: "Vamos montar seu briefing?" };
  if ("IntersectionObserver" in window) {
    const seen = new IntersectionObserver(list => list.forEach(entry => {
      if (entry.isIntersecting && panel.hidden) { mascot()?.say(TIPS[entry.target.id]); seen.unobserve(entry.target); }
    }), { rootMargin: "-40% 0px -45% 0px" });
    Object.keys(TIPS).forEach(id => seen.observe($(id)));
  }
})();

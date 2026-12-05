import React from 'react';

/* Mesma marcação e classes do index.html original. */
export default function Floating() {
  return (
    <>
<button id="music" type="button" aria-pressed="false"><i aria-hidden="true"><b></b><b></b><b></b></i><span>Ativar música</span></button>

<a id="whats" data-direct="1" href="https://wa.me/5531982498648?text=Ol%C3%A1%2C%20Zentrix!%20Vim%20pelo%20site%20e%20quero%20saber%20mais." target="_blank" rel="noopener noreferrer" aria-label="Conversar com a Zentrix no WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /><path d="M8.8 7.8c.5-.4 1.1-.3 1.4.3l.8 1.8-.8 1.1c.8 1.6 1.9 2.7 3.5 3.5l1-.9 1.9.9c.5.3.5 1 .1 1.5-.8 1-2.1 1.3-3.4.9-2.8-.9-5-3.1-5.8-5.6-.3-1.3.2-2.7 1.3-3.5Z" fill="currentColor" /></svg><span>WhatsApp</span></a>
<button id="chat-open" type="button" aria-expanded="false" aria-controls="chat"><img src="assets/simbolo.webp" alt="" width="42" height={24} /><span>Falar com o ZEN</span></button>
<section id="chat" role="dialog" aria-labelledby="chat-title" hidden>
  <header className="chat-head"><div><strong id="chat-title">ZEN</strong><small>Assistente virtual automático</small></div><button id="chat-close" type="button" aria-label="Fechar assistente">×</button></header>
  <div id="chat-log" role="log" aria-live="polite"></div>
  <div id="chat-chips"><button type="button" id="chip-lead">Quero contratar</button><button type="button">Quais são as soluções?</button><button type="button">Ver portfólio</button><button type="button">Quanto custa?</button><button type="button">Como funciona?</button></div>
  <form id="chat-form"><input id="chat-input" aria-label="Sua pergunta" placeholder="Escreva sua pergunta" maxLength={200} autoComplete="off" /><button type="submit">Enviar</button></form>
  <div className="chat-foot"><span>Respostas automáticas. A conversa não é enviada.</span><button id="chat-mascot" type="button">Esconder mascote</button></div>
</section>
    </>
  );
}

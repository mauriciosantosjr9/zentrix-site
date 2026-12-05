import React from 'react';

/* Mesma marcação e classes do index.html original. */
export default function PageSolucoes() {
  return (
    <>
<div className="page" id="pg-solucoes" data-titulo="Soluções">
<section id="video" className="alt">
  <div className="wrap">
    <div className="head vhead">
      <span className="eyebrow">Zentrix em ação</span>
      <h2>A Zentrix em 50 segundos</h2>
      <p>Nossas soluções, personagens e projetos reais. Vídeo sem narração.</p>
    </div>
    <div className="video-wrap" id="clipbox" data-fmt="horizontal">
      <video id="clip" controls preload="none" playsInline controlsList="nodownload" poster="assets/video/capa-horizontal.jpg" src="assets/video/promo-horizontal.mp4" aria-label="Vídeo institucional da Zentrix"></video>
    </div>
    
  </div>
</section>

<section id="solucoes">
  <div className="wrap">
    <div className="head"><span className="eyebrow">Nosso ecossistema</span><h2>O que fazemos</h2><p>Tudo sai do mesmo estúdio, com as mesmas cores, fontes e tom de voz. Comece pelo que sua empresa precisa agora; as outras peças entram depois, sem refazer o que já existe.</p></div>
    <div className="grid">
      <article className="card"><div className="icon"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18M7 6.5h.01M10 6.5h.01" /></svg></div><h3>Sites que trabalham pela sua marca</h3><p>Landing pages e sites comerciais responsivos, com navegação clara, conteúdo estratégico e foco em conversão.</p></article>
      <article className="card"><div className="icon"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="8" width="14" height="11" rx="3" /><path d="M12 8V4M9 13h.01M15 13h.01M9.5 16h5M2 12v3M22 12v3" /></svg></div><h3>Uma identidade que ganha vida</h3><p>Personagens personalizados para representar sua empresa, criar reconhecimento e enriquecer experiências digitais.</p></article>
      <article className="card"><div className="icon"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2" width="10" height="20" rx="2.5" /><path d="M11 18h2" /></svg></div><h3>Sua marca além do navegador</h3><p>Aplicativos e experiências interativas planejados para aproximar sua marca do cotidiano dos clientes.</p></article>
      <article className="card"><div className="icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8.5a6 6 0 0 1 0 7M10 6a10 10 0 0 1 0 12M14 3.5a14 14 0 0 1 0 17" /></svg></div><h3>Do mundo físico ao digital, em um toque</h3><p>Chaveiros e tags NFC configurados para abrir seu site em dispositivos compatíveis.</p></article>
    </div>
  </div>
</section>
<a className="pg-next" href="#pg-portfolio"><small>Próximo</small><span>Portfólio</span><b aria-hidden="true">→</b></a>
</div>
    </>
  );
}

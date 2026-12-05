import React from 'react';

/* Mesma marcação e classes do index.html original. */
export default function PageOfertas() {
  return (
    <>
<div className="page" id="pg-ofertas" data-titulo="Black Friday">
<section id="ofertas" className="bf" aria-labelledby="bf-title">
  <div className="wrap">
    <div className="head bf-head">
      <span className="eyebrow">Black Friday Zentrix</span>
      <h2 id="bf-title">Até <span className="grad">50% de desconto</span> nos pacotes.</h2>
      <p>Oferta por tempo limitado, válida até 2 de janeiro.</p>
    </div>
    <div className="bf-timer" id="bf-timer" role="timer" aria-live="off">
      <p className="bf-label" id="bf-label">A oferta termina em</p>
      <div className="bf-count" id="bf-count">
        <span><b id="bf-d">--</b><small>dias</small></span>
        <span><b id="bf-h">--</b><small>horas</small></span>
        <span><b id="bf-m">--</b><small>min</small></span>
        <span><b id="bf-s">--</b><small>seg</small></span>
      </div>
    </div>
    <div className="bf-grid">
      <article className="bf-card" style={{"--i": "0"} as React.CSSProperties}>
        <div className="bf-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v11H3zM1 19h22M10 9l-2 2 2 2M14 9l2 2-2 2" /></svg></div>
        <h3><small>Zentrix</small>Web</h3>
        <ul><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>Site ou landing page profissional</li><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>Design exclusivo da sua landing page</li><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>Adaptado para celulares e computadores</li><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>Integração com WhatsApp e redes sociais</li></ul>
        <div className="bf-price"><div className="bf-old"><s>R$ 789,00</s><span className="bf-off">-50%</span></div>
          <p><small>por apenas</small><b>R$ 394<i>,50</i></b></p></div>
        <a className="bf-buy" data-pkg="Zentrix Web (R$ 394,50)" href="https://wa.me/5531982498648?text=Ol%C3%A1%2C%20Zentrix%21%20Quero%20o%20pacote%20Web%20da%20Black%20Friday." target="_blank" rel="noopener noreferrer">Quero este</a>
      </article>
      <article className="bf-card" style={{"--i": "1"} as React.CSSProperties}>
        <div className="bf-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10" /></svg></div>
        <h3><small>Zentrix</small>Web 3D</h3>
        <ul><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>Tudo do pacote Web</li><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>Criação de personagem 3D exclusivo</li><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>Personagem interativo integrado ao site</li><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>Animações personalizadas</li></ul>
        <div className="bf-price"><div className="bf-old"><s>R$ 1.449,00</s><span className="bf-off">-50%</span></div>
          <p><small>por apenas</small><b>R$ 724<i>,50</i></b></p></div>
        <a className="bf-buy" data-pkg="Zentrix Web 3D (R$ 724,50)" href="https://wa.me/5531982498648?text=Ol%C3%A1%2C%20Zentrix%21%20Quero%20o%20pacote%20Web%203D%20da%20Black%20Friday." target="_blank" rel="noopener noreferrer">Quero este</a>
      </article>
      <article className="bf-card" style={{"--i": "2"} as React.CSSProperties}>
        <div className="bf-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2.5" /><path d="M10 18h4" /></svg></div>
        <h3><small>Zentrix</small>Business</h3>
        <ul><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>Tudo do pacote Web 3D</li><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>Aplicativo Android personalizado</li><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>Integração entre site e aplicativo</li><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>Banco de dados</li><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>Painel administrativo e estatísticas de visitas</li></ul>
        <div className="bf-price"><div className="bf-old"><s>R$ 2.949,00</s><span className="bf-off">-50%</span></div>
          <p><small>por apenas</small><b>R$ 1.474<i>,50</i></b></p></div>
        <a className="bf-buy" data-pkg="Zentrix Business (R$ 1.474,50)" href="https://wa.me/5531982498648?text=Ol%C3%A1%2C%20Zentrix%21%20Quero%20o%20pacote%20Business%20da%20Black%20Friday." target="_blank" rel="noopener noreferrer">Quero este</a>
      </article>
      <article className="bf-card bf-gold" style={{"--i": "3"} as React.CSSProperties}><span className="bf-tag">Mais completo</span>
        <div className="bf-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" /></svg></div>
        <h3><small>Zentrix</small>Complete</h3>
        <ul><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>Tudo do pacote Business</li><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>Criação de logomarca</li><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>Identidade visual completa</li><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>Paleta de cores e tipografia</li><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>Aplicativo Shimeji personalizado</li><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>Estruturação completa da presença digital</li></ul>
        <div className="bf-price"><div className="bf-old"><s>R$ 3.999,00</s><span className="bf-off">-50%</span></div>
          <p><small>por apenas</small><b>R$ 1.999<i>,50</i></b></p></div>
        <a className="bf-buy" data-pkg="Zentrix Complete (R$ 1.999,50)" href="https://wa.me/5531982498648?text=Ol%C3%A1%2C%20Zentrix%21%20Quero%20o%20pacote%20Complete%20da%20Black%20Friday." target="_blank" rel="noopener noreferrer">Quero este</a>
      </article>
    </div>
    <div className="bf-extras">
      <div className="bf-extra bf-marca"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 100 18c1.2 0 1.6-.9 1.2-1.8-.5-1 .2-2.2 1.3-2.2H17a4 4 0 004-4c0-5-4-10-9-10z" /><circle cx="7.5" cy="11" r="1" /><circle cx="10" cy="7" r="1" /><circle cx="15" cy="7.5" r="1" /></svg>
        <div><h3>Sua empresa ainda não tem logomarca?</h3><p>Criamos a logomarca e a identidade visual (cores, fontes e manual de uso) para o site, redes sociais e impressos. Adicional para os pacotes Web, Web 3D e Business. Já vem incluso no Complete.</p>
        <a className="bf-marca-btn" href="https://wa.me/5531982498648" data-pkg="Logomarca e identidade visual (R$ 150,00)">Quero minha marca</a></div>
        <div className="bf-mini"><s>R$ 300,00</s><b>R$ 150,00</b></div></div>
      <div className="bf-extra"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" /></svg>
        <div className="bf-man"><h3>Manutenção mensal</h3><p>Suporte, atualizações e ajustes para o seu projeto sempre no ar.</p>
          <ul className="bf-man-l"><li><span>Web</span><b>R$ 49,90</b></li><li><span>Web 3D</span><b>R$ 79,90</b></li><li><span>Business</span><b>R$ 149,90</b></li><li><span>Complete</span><b>R$ 199,90</b></li></ul><small className="bf-man-n">por mês</small></div></div>
    </div>
    <p className="bf-cta"><a className="btn" href="https://wa.me/5531982498648?text=Ol%C3%A1%2C%20Zentrix!%20Quero%20aproveitar%20a%20Black%20Friday." target="_blank" rel="noopener noreferrer">Quero aproveitar a oferta</a></p>
  </div>
</section>
<a className="pg-next" href="#pg-solucoes"><small>Próximo</small><span>Soluções</span><b aria-hidden="true">→</b></a>
</div>
    </>
  );
}

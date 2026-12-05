import React from 'react';
import Cinema from './Cinema';

/* Mesma marcação e classes do index.html original. */
export default function PageInicio() {
  return (
    <>
<div className="page" id="pg-inicio" data-titulo="Início">
<Cinema />
<div className="hero">
  <canvas id="net" aria-hidden="true"></canvas>
  <div className="wrap">
    <div>
      <span className="eyebrow">Inteligência e inovação digital</span>
      <h1>Sua marca merece mais que <span className="grad">um site.</span></h1>
      <p className="lead">Sites, personagens 3D, aplicativos e NFC para pequenas e médias empresas. Atendimento direto pelo WhatsApp, do primeiro contato à publicação.</p>
      <div className="actions">
        <a className="btn" href="#contato">Quero transformar minha marca →</a>
        <a className="btn ghost" href="#portfolio">Explorar projetos</a>
      </div>
      
      
    </div>
    <div className="stage" id="stage"><span className="orbit" aria-hidden="true"></span><span className="orbit two" aria-hidden="true"></span><img className="emblem" src="assets/simbolo.webp" width="900" height={513} alt="" /></div>
  </div>
</div>

<div className="strip" aria-label="Serviços"><div className="mq"><ul><li>Desenvolvimento web</li><li>Personagens digitais</li><li>Aplicativos Android</li><li>Conectividade NFC</li><li>Identidade visual</li><li>Landing pages</li><li>Painéis administrativos</li></ul><ul aria-hidden="true"><li>Desenvolvimento web</li><li>Personagens digitais</li><li>Aplicativos Android</li><li>Conectividade NFC</li><li>Identidade visual</li><li>Landing pages</li><li>Painéis administrativos</li></ul></div></div>
<a className="pg-next" href="#pg-ofertas"><small>Próximo</small><span>Black Friday</span><b aria-hidden="true">→</b></a>
</div>
    </>
  );
}

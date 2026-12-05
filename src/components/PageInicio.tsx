import React from 'react';
import HeroShader from './HeroShader';

/* Mesma marcação e classes do index.html original. */
export default function PageInicio() {
  return (
    <>
<div className="page" id="pg-inicio" data-titulo="Início">
<HeroShader />

<div className="strip" aria-label="Serviços"><div className="mq"><ul><li>Desenvolvimento web</li><li>Personagens digitais</li><li>Aplicativos Android</li><li>Conectividade NFC</li><li>Identidade visual</li><li>Landing pages</li><li>Painéis administrativos</li></ul><ul aria-hidden="true"><li>Desenvolvimento web</li><li>Personagens digitais</li><li>Aplicativos Android</li><li>Conectividade NFC</li><li>Identidade visual</li><li>Landing pages</li><li>Painéis administrativos</li></ul></div></div>
<a className="pg-next" href="#pg-ofertas"><small>Próximo</small><span>Black Friday</span><b aria-hidden="true">→</b></a>
</div>
    </>
  );
}

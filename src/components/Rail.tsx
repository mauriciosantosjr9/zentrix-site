import React from 'react';

/* Mesma marcação e classes do index.html original. */
export default function Rail() {
  return (
    <>
<nav id="rail" aria-label="Telas do site"><span className="rail-ind" aria-hidden="true"></span><a href="#pg-inicio" data-pg="inicio"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6h-6v6H4a1 1 0 01-1-1z" /></svg><span>Início</span></a><a href="#pg-ofertas" data-pg="ofertas"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12V3h9l9 9-9 9z" /><circle cx="7.5" cy="7.5" r="1.3" /></svg><span>Ofertas</span></a><a href="#pg-solucoes" data-pg="solucoes"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg><span>Soluções</span></a><a href="#pg-portfolio" data-pg="portfolio"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 15l5-4 4 3 3-2 6 4" /></svg><span>Portfólio</span></a><a href="#pg-brinque" data-pg="brinque"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9h12a3 3 0 013 3v2a3 3 0 01-5.2 2L14 14h-4l-1.8 2A3 3 0 013 14v-2a3 3 0 013-3z" /><path d="M8 11v3M6.5 12.5h3" /><circle cx="15.5" cy="11.5" r=".8" /><circle cx="17.5" cy="13" r=".8" /></svg><span>Brincar</span></a><a href="#pg-processo" data-pg="processo"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="6" r="2" /><circle cx="19" cy="18" r="2" /><path d="M7 6h7a3 3 0 010 6h-4a3 3 0 000 6h7" /></svg><span>Método</span></a><a href="#pg-contato" data-pg="contato"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H8l-4 4z" /></svg><span>Contato</span></a><div className="rail-count" aria-hidden="true"><b id="pg-n">01</b> / 06</div></nav>
    </>
  );
}

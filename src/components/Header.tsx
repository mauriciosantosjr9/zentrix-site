import React from 'react';

/* Mesma marcação e classes do index.html original. */
export default function Header() {
  return (
    <>
<div id="progress" aria-hidden="true"></div>
<a className="skip" href="#solucoes">Pular para o conteúdo</a>
<header>
  <nav className="wrap" aria-label="Principal">
    <a className="brand" href="#inicio" aria-label="Zentrix, voltar ao início">
      <img className="s" src="assets/simbolo.webp" alt="" /><img className="n" src="assets/nome.webp" alt="Zentrix" />
    </a>
    <button id="menu" aria-expanded="false" aria-controls="links">Menu</button>
    <div className="links" id="links">
      <div className="dd dd-pacotes"><button className="dd-t" type="button" aria-expanded="false" aria-controls="dd-p">Black Friday<svg className="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" /></svg></button>
        <div className="dd-p dd-2" id="dd-p"><p className="dd-h">Até 50% de desconto · até 2 de janeiro</p><div className="dd-g"><a className="mi" href="#ofertas"><span className="mi-i"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12V3h9l9 9-9 9z" /><circle cx="7.5" cy="7.5" r="1.2" /></svg></span><span><b>Zentrix Web</b><small><s>R$ 789</s> R$ 394,50</small></span></a><a className="mi" href="#ofertas"><span className="mi-i"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12V3h9l9 9-9 9z" /><circle cx="7.5" cy="7.5" r="1.2" /></svg></span><span><b>Zentrix Web 3D</b><small><s>R$ 1.449</s> R$ 724,50</small></span></a><a className="mi" href="#ofertas"><span className="mi-i"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12V3h9l9 9-9 9z" /><circle cx="7.5" cy="7.5" r="1.2" /></svg></span><span><b>Zentrix Business</b><small><s>R$ 2.949</s> R$ 1.474,50</small></span></a><a className="mi" href="#ofertas"><span className="mi-i"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12V3h9l9 9-9 9z" /><circle cx="7.5" cy="7.5" r="1.2" /></svg></span><span><b>Zentrix Complete</b><small><s>R$ 3.999</s> R$ 1.999,50</small></span></a></div><a className="dd-foot" href="#ofertas">Ver todos os detalhes →</a></div></div>
      <div className="dd"><button className="dd-t" type="button" aria-expanded="false" aria-controls="dd-s">Soluções<svg className="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" /></svg></button>
        <div className="dd-p dd-2" id="dd-s"><p className="dd-h">O que fazemos</p><div className="dd-g"><a className="mi" href="#solucoes"><span className="mi-i"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18" /></svg></span><span><b>Sites</b><small>Landing pages e sites comerciais</small></span></a><a className="mi" href="#solucoes"><span className="mi-i"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="8" width="14" height="11" rx="3" /><path d="M12 8V4M9 13h.01M15 13h.01" /></svg></span><span><b>Personagens</b><small>Mascotes 3D para sua marca</small></span></a><a className="mi" href="#solucoes"><span className="mi-i"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2" width="10" height="20" rx="2.5" /><path d="M11 18h2" /></svg></span><span><b>Aplicativos</b><small>Apps Android personalizados</small></span></a><a className="mi" href="#solucoes"><span className="mi-i"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8.5a6 6 0 0 1 0 7M10 6a10 10 0 0 1 0 12M14 3.5a14 14 0 0 1 0 17" /></svg></span><span><b>NFC</b><small>Tags que abrem seu site num toque</small></span></a></div><a className="dd-foot" href="#contato">Não sabe por onde começar? Fale com a gente →</a></div></div>
      <a href="#portfolio">Portfólio</a>
      <a href="#processo">Como funciona</a>
      <a href="#duvidas">Dúvidas</a>
      <span className="nav-ind" aria-hidden="true"></span>
      <a className="btn" href="#contato">Solicitar projeto</a>
    </div>
  </nav>
</header>
    </>
  );
}

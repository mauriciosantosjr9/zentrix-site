import React from 'react';

/* Mesma marcação e classes do index.html original. */
export default function PageContato() {
  return (
    <>
<div className="page" id="pg-contato" data-titulo="Contato">
<section className="alt" id="contato">
  <div className="wrap split">
    <div>
      <span className="eyebrow">Seu próximo passo</span>
      <h2>Conte o que você precisa.</h2>
      <p>Preencha os campos e o WhatsApp abre com a mensagem pronta. Respondemos com os próximos passos e o valor.</p>
      <div className="social in-contact"><a href="https://www.instagram.com/tecnologiazentrix" target="_blank" rel="noopener noreferrer" aria-label="Zentrix no Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.3 6.7h.01" /></svg><span>Instagram</span></a><a href="https://www.tiktok.com/@zentrix.tecnologia" target="_blank" rel="noopener noreferrer" aria-label="Zentrix no TikTok"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3v12.2a4 4 0 1 1-4-4M14 3c.4 3 2.4 4.8 5.5 5" /></svg><span>TikTok</span></a></div>
    </div>
    <form id="brief">
      <label>Seu nome<input name="nome" required autoComplete="name" /></label>
      <label>Empresa (opcional)<input name="empresa" autoComplete="organization" /></label>
      <label>O que você quer contratar<select name="solucao"><option>Zentrix Web (R$ 394,50)</option><option>Zentrix Web 3D (R$ 724,50)</option><option>Zentrix Business (R$ 1.474,50)</option><option>Zentrix Complete (R$ 1.999,50)</option><option>Personagem 3D</option><option>Aplicativo Android</option><option>Chaveiro/tag NFC</option><option>Ainda não sei, quero uma indicação</option></select></label>
      <label>Prazo<select name="prazo"><option>O quanto antes</option><option>Neste mês</option><option>Só pesquisando</option></select></label>
      
      <label>Detalhes (opcional)<textarea name="projeto" rows={3} placeholder="Ex.: loja de roupas, quero vender pelo site"></textarea></label>
      <label>Projeto de referência (opcional)<input name="projeto_referencia" placeholder="Ex.: um site do nosso portfólio" /></label>
      <button className="btn" type="submit">Enviar pelo WhatsApp →</button>
      <small id="status" role="status">O WhatsApp abre com o texto pronto. A mensagem só é enviada quando você confirmar no aplicativo.</small>
      <textarea id="result" readOnly hidden aria-label="Briefing preparado"></textarea>
      <button type="button" id="copy" className="btn ghost" hidden>Copiar briefing</button>
    </form>
  </div>
</section>

<footer>
  <div className="wrap">
    <div className="fcols">
      <div className="fbrand"><img src="assets/logo-transparente.webp" alt="Zentrix, inteligência e inovação digital" loading="lazy" /><p>Sites, personagens digitais, aplicativos e NFC para empresas que querem ser reconhecidas.</p><div className="social in-footer"><a href="https://www.instagram.com/tecnologiazentrix" target="_blank" rel="noopener noreferrer" aria-label="Zentrix no Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.3 6.7h.01" /></svg><span>Instagram</span></a><a href="https://www.tiktok.com/@zentrix.tecnologia" target="_blank" rel="noopener noreferrer" aria-label="Zentrix no TikTok"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3v12.2a4 4 0 1 1-4-4M14 3c.4 3 2.4 4.8 5.5 5" /></svg><span>TikTok</span></a></div>
    </div>
      <nav aria-label="Soluções"><h4>Soluções</h4><a href="#solucoes">Sites</a><a href="#solucoes">Personagens</a><a href="#solucoes">Aplicativos</a><a href="#solucoes">NFC</a></nav>
      <nav aria-label="Empresa"><h4>Empresa</h4><a href="#portfolio">Portfólio</a><a href="#processo">Como trabalhamos</a><a href="#duvidas">Dúvidas</a><a href="#ofertas">Black Friday</a></nav>
      <div><h4>Contato</h4><a className="flink" data-direct="1" href="https://wa.me/5531982498648?text=Ol%C3%A1%2C%20Zentrix!%20Vim%20pelo%20site%20e%20quero%20saber%20mais." target="_blank" rel="noopener noreferrer">WhatsApp (31) 98249-8648</a><a className="flink" href="#contato">Enviar briefing</a></div>
    </div>
    <div className="fbar"><p className="legal">© <span id="ano">2026</span> ZENTRIX. Inteligência e Inovação Digital.</p><a href="#inicio">Voltar ao topo ↑</a></div>
  </div>
</footer>
</div>
    </>
  );
}

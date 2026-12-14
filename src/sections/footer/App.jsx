const solucoes = [
  {title:'Zentrix Web',links:[['Visão geral','/#pg-solucoes'],['Preços','/#pg-ofertas']]},
  {title:'Zentrix Web 3D',links:[['Visão geral','/#pg-solucoes'],['Brinque com o ZEN','/#pg-brinque']]},
  {title:'Zentrix Business',links:[['Visão geral','/#pg-solucoes'],['Preços','/#pg-ofertas']]}
];
const empresa = [
  {title:'Zentrix',links:[['Nossa história','/historia/'],['Portfólio','/#pg-portfolio'],['Como trabalhamos','/#pg-processo']]},
  {title:'Contato',links:[['WhatsApp','https://wa.me/5531982498648?text=Vim%20pelo%20site.'],['Enviar briefing','/#pg-contato']]}
];
const social = [['Instagram','https://www.instagram.com/tecnologiazentrix'],['TikTok','https://www.tiktok.com/@zentrix.tecnologia']];
function Links({links,label}){return <ul className="navigation-links" aria-label={label}>{links.map(([text,url])=><li key={text} className="navigation-link"><a href={url} target={url.startsWith('/')?undefined:'_blank'} rel={url.startsWith('/')?undefined:'noopener noreferrer'}>{text}</a></li>)}</ul>}
function Group({items,children}){return <div className="footer-group">{items.map(({title,links})=><section className="footer-section" key={title}><h3>{title}</h3><Links links={links} label={title}/></section>)}{children}</div>}
function MiniNav({mobile=false}){return <div className={'mini-navs'+(mobile?' mobile-only':'')}><Links links={social} label="Redes sociais"/></div>}
export default function App(){return <footer className="site-footer"><div className="container brand"><img className="footer-wordmark" src="/assets/nome.webp" alt="Zentrix"/><p className="footer-byline">Inteligência e inovação digital.</p></div><nav className="container" aria-label="Rodapé"><div className="footer-main"><Group items={solucoes}/><Group items={empresa}><MiniNav mobile/></Group></div><div className="footer-mini"><div className="acknow"><span>Feito no Brasil.</span><br/>© 2026 ZENTRIX Soluções Tecnológicas.</div><MiniNav/></div></nav></footer>}

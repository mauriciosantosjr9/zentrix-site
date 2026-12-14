import React, {useEffect, useRef, useState} from 'react';

const apps = [
  {name:'Zentrix Web', details:'Sites e landing pages.', image:'/assets/icone.png', href:'/#pg-solucoes'},
  {name:'Zentrix Web 3D', details:'Personagem interativo.', image:'/assets/vitrine/av-2.webp', href:'/#pg-solucoes'},
  {name:'Zentrix Business', details:'Site e app Android.', image:'/assets/simbolo.webp', href:'/#pg-ofertas'},
];
const learning = [
  {name:'Portfólio', details:'Projetos que já fizemos.', href:'/#pg-portfolio'},
  {name:'Como trabalhamos', details:'Do diagnóstico à entrega.', href:'/#pg-processo'},
  {name:'Brinque com o ZEN', details:'Ajude o ZEN a chegar à lua.', href:'/#pg-brinque'},
];
const company = [
  {name:'Nossa história',details:'Contada em 3D.',href:'/historia/'},
  {name:'Black Friday',details:'Até 50% de desconto.',href:'/#pg-ofertas'},
  {name:'Contato',details:'Fale pelo WhatsApp.',href:'/#pg-contato'},
];
const groups = [{name:'Soluções',items:apps},{name:'Conheça',items:learning},{name:'Zentrix',items:company}];
function Arrow(){return <svg className="chevron" viewBox="0 0 32 32" aria-hidden="true"><path d="m14 24 2 2 16-16-4-4-12 12L4 6l-4 4Z"/></svg>}
function MenuLink({item,app=false,mobile=false}){return <a href={item.href} className={app?'app-link':'menu-link'}>
  {app && <img src={item.image} width="42" height="42" alt=""/>}
  <span className="link-copy"><span className="link-title">{item.name}{!mobile && item.external && <svg className="external" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3h8v8M13 3 3 13"/></svg>}{!mobile && item.count && <span className="count">{item.count}</span>}</span>{(!mobile || app) && <span className="link-detail">{item.details}</span>}</span>
</a>}
export default function App(){
 const [open,setOpen]=useState(null); const [mobile,setMobile]=useState(false); const nav=useRef(null); const buttons=useRef({});
 useEffect(()=>{const outside=e=>{if(!nav.current?.contains(e.target))setOpen(null)};const key=e=>{if(e.key==='Escape'){if(open)buttons.current[open]?.focus();setOpen(null);setMobile(false)}};document.addEventListener('pointerdown',outside);document.addEventListener('keydown',key);return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',key)}},[open]);
 useEffect(()=>{if(!mobile)return;const old=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=old}},[mobile]);
 return <div className="standalone">
  <header ref={nav} className={mobile?'site-header mobile-open':'site-header'}>
    <a className="skip" href="#page-content">Pular para o conteúdo</a>
    <nav className="navigation" aria-label="Menu principal">
      <div className="nav-row"><a className="logo" href="/" title="Zentrix – Início"><img src="/assets/nome.webp" alt="Zentrix"/></a>
        <div className="desktop-menus">{groups.map(group=><div className={'menu-group '+(group.name==='Soluções'?'apps':'')} key={group.name}>
          <button ref={e=>buttons.current[group.name]=e} aria-expanded={open===group.name} aria-controls={'menu-'+groups.indexOf(group)} onClick={()=>setOpen(open===group.name?null:group.name)}>{group.name}<Arrow/></button>
          <div id={'menu-'+groups.indexOf(group)} className={'dropdown '+(open===group.name?'is-open':'')} aria-label={group.name} inert={open!==group.name}>
            <div className="dropdown-surface"><div className="dropdown-links">{group.items.map(item=><MenuLink key={item.name} item={item} app={group.name==='Soluções'}/>)}</div></div>
          </div>
        </div>)}</div>
        <button className="mobile-toggle" aria-label={mobile?'Fechar menu':'Abrir menu'} aria-expanded={mobile} onClick={()=>setMobile(!mobile)}><span/></button>
      </div>
      <div className={'mobile-drawer '+(mobile?'visible':'')} inert={!mobile}>{groups.map(group=><div className="mobile-group" key={group.name}><h3>{group.name}</h3>{group.items.map(item=><MenuLink key={item.name} item={item} app={group.name==='Soluções'} mobile/>)}</div>)}</div>
    </nav>
  </header>
  <main id="page-content"><section className="hero" aria-labelledby="hero-title">
    <div className="hero-background" aria-hidden="true"><video src="/assets/vitrine/topo.mp4" poster="/assets/vitrine/topo.jpg" autoPlay loop muted playsInline disableRemotePlayback/><img className="reduced-poster" src="/assets/vitrine/topo.jpg" alt=""/></div>
    <div className="hero-copy"><p className="eyebrow">Inteligência e inovação digital</p><h1 id="hero-title">Sua marca merece mais.</h1><p className="description">Sites, personagens 3D, aplicativos e NFC para empresas que querem ser reconhecidas.</p></div>
  </section></main>
 </div>
}

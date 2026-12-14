const products = [
  {id:'procreate',name:'Zentrix Web',heading:'Seu site completo.',price:'R$ 394,50',image:'/assets/projeto-morada.webp',buy:'https://wa.me/5531982498648?text=Quero%20o%20pacote%20Web.'},
  {id:'pocket',name:'Zentrix Web 3D',heading:'Sua marca ganha vida.',price:'R$ 724,50',image:'/assets/vitrine/zen-wave.webp',buy:'https://wa.me/5531982498648?text=Quero%20o%20pacote%20Web%203D.'},
  {id:'dreams',name:'Zentrix Business',heading:'Site e aplicativo.',price:'R$ 1.474,50',image:'/assets/projeto-mestre.webp',buy:'https://wa.me/5531982498648?text=Quero%20o%20pacote%20Business.'}
];
function Product({product:p}) {const href='/#pg-ofertas';return <article className={`product ${p.id}`}>
  <div className="backdrop"/>
  <div className="copy">
    <a className="card-link" href={href} tabIndex={-1} aria-label={`Ver ${p.name}`}/>
    <p className="wordmark">{p.name}</p>
    <h2>{p.heading}</h2>
    <div className="buttons"><a className="btn" href={href} aria-label={`${p.name} – Saiba mais`}>Saiba mais</a><a className="btn primary" href={p.buy} target="_blank" rel="noreferrer" aria-label={`Quero o ${p.name}`}>Quero este</a></div>
    <p className="price">{p.price} na Black Friday.</p>
  </div>
  <div className="media"><img src={p.image} alt=""/></div>
</article>}
export default function App(){return <main><section className="products" aria-label="Pacotes"><div className="grid">{products.map(p=><Product key={p.id} product={p}/>)}<article className="product resources">
  <div className="backdrop"><img src="/assets/projeto-cuidado.webp" alt="Site desenvolvido pela Zentrix"/><div className="gradient"/></div>
  <div className="copy"><a className="card-link" href="/#pg-portfolio" tabIndex={-1} aria-label="Ver o portfólio"/>
  <p className="eyebrow"><svg viewBox="0 0 24 22" aria-hidden="true"><path fill="currentColor" d="M15 3c1 7 2 8 9 10-7 1-8 2-9 9-2-7-3-8-9-9 6-2 7-3 9-10ZM5 0c1 4 1 4 5 5-4 1-4 2-5 5C4 7 4 6 0 5c4-1 4-1 5-5Z"/></svg>Portfólio</p>
  <h2>Veja o que já colocamos no&nbsp;ar.</h2><a className="btn resource-button" href="/#pg-portfolio" target="_blank" rel="noreferrer">Ver projetos</a></div>
</article></div></section></main>}

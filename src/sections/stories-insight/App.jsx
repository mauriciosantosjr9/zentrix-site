const stories = [
  { image: '/assets/black-friday.webp', href: '/#pg-ofertas', category: 'Oferta', date: 'Até 2 de janeiro',
    title: 'Black Friday: pacotes com até 50% de desconto.' },
  { image: '/assets/video/capa-horizontal.jpg', href: '/#pg-solucoes', category: 'Em vídeo', date: '50 segundos',
    title: 'Conheça a Zentrix, nossas soluções e personagens.' }
];
function StoryCard({ story }) {
  return <article className="story-column">
    <a className="story-card" href={story.href}
       title={`${story.category} - ${story.title}`}
       aria-label={`${story.title} - ${story.category} - ${story.date}`}>
      <div className="story-art"><img src={story.image} alt="" /></div>
      <div className="story-copy" aria-hidden="true">
        <div className="story-meta"><span>{story.category}</span><span>{story.date}</span></div>
        <h3>{story.title}</h3>
      </div>
    </a>
  </article>;
}

export default function App() {
  return <main><section className="stories-section" aria-labelledby="stories-title">
    <div className="stories-grid">
      <div className="intro">
        <h2 id="stories-title">Novidades</h2>
        <p className="headline">O que há de novo na Zentrix.</p>
        <p className="description">Ofertas, projetos e bastidores do nosso estúdio digital.</p>
        <div><a className="read-more" href="/#pg-portfolio">Ver mais</a></div>
      </div>
      {stories.map(story => <StoryCard key={story.href} story={story} />)}
    </div>
  </section></main>;
}

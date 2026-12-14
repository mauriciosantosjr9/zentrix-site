import { useEffect, useState } from 'react';

// Three portrait groups advance together, with staggered crossfades.
const portraits = [1, 2, 3].map(a => [0, 1, 2].map(i => `/assets/vitrine/av-${((a + i - 1) % 3) + 1}.webp`));
function TeamPortraits() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setActive(index => (index + 1) % 3), 6000);
    return () => window.clearInterval(timer);
  }, []);
  return <div className="portraits" aria-hidden="true">
    {portraits.map((group, groupIndex) => <div className="portrait-group" key={groupIndex}>
      {group.map((src, index) => <span className={`portrait${index === active ? ' active' : ''}`} key={src}>
        <img src={src} alt="" />
      </span>)}
    </div>)}
  </div>;
}

export default function App() {
  return <main>
    <section className="engineering-section" aria-labelledby="engineering-title">
      <div className="engineering-card">
        <h2 id="engineering-title">Vamos criar o seu projeto.</h2>
        <div className="card-details">
          <div className="team-copy">
            <TeamPortraits />
            <p>Conte o que você precisa. Respondemos com os próximos passos e o valor.</p>
          </div>
          <div className="actions">
            <a className="button learn" href="/#pg-processo">Como funciona</a>
            <a className="button apply" href="https://wa.me/5531982498648?text=Quero%20um%20or%C3%A7amento.">Pedir orçamento</a>
          </div>
        </div>
      </div>
    </section>
  </main>;
}

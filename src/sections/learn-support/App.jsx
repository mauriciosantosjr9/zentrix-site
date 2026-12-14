function PlayIcon() {
  return <svg viewBox="0 0 22 22" className="play-icon" aria-hidden="true"><path fill="currentColor" d="M20.441 8.876a2.176 2.176 0 0 1 0 3.924L3.398 21.417C1.855 22.197 0 21.126 0 19.455V2.222C0 .55 1.855-.52 3.398.26z" /></svg>;
}
function ArrowIcon() {
  return <svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M26.342 20.75c0 1.148-.875 2.037-1.942 2.037s-1.886-.889-1.886-2.01v-5.222l.191-4.348-2.133 2.393-12.1 12.086c-.437.423-.943.656-1.462.656-1.053 0-2.01-.97-2.01-2.01 0-.52.246-1.025.67-1.463l12.072-12.1 2.393-2.119-4.498.164h-5.072c-1.122 0-2.01-.82-2.01-1.873C8.555 5.875 9.416 5 10.578 5h13.7c1.244 0 2.078.834 2.078 2.064z" /></svg>;
}
export default function App() {
  return <main><section className="learning-section" aria-labelledby="learning-title">
    <div className="intro"><h2 id="learning-title">Soluções</h2><p>Tudo para sua marca aparecer.</p></div>
    <div className="cards">
      <a className="learning-card" href="/historia/" aria-label="Nossa história em 3D">
        <div className="card-image"><img src="/assets/vitrine/historia.webp" alt=""/><span className="prompt"><PlayIcon/></span></div>
        <div className="card-copy"><h3>Nossa história em 3D</h3><p>Role a tela e veja como uma ideia vira presença digital.</p></div>
      </a>
      <a className="learning-card" href="/#pg-solucoes" aria-label="Chaveiros e tags NFC">
        <div className="card-image"><img src="/assets/vitrine/nfc.webp" alt=""/><span className="prompt prompt-light"><ArrowIcon/></span></div>
        <div className="card-copy"><h3>Do físico ao digital</h3><p>Chaveiros e tags NFC que abrem seu site com um toque.</p></div>
      </a>
    </div>
  </section></main>;
}

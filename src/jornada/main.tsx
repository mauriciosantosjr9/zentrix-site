import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { startEngine } from "./engine";
import { startSpark } from "./spark";
import { startBust } from "./bust";
import { initTracker } from "../legacy/tracker.js";
import "../whatsapp";
import "./jornada.css";

// links antigos (ex.: /#pg-contato) continuam funcionando no site completo
const old = location.hash.slice(1);
if (/^(pg-|inicio|ofertas|solucoes|video|portfolio|brinque|processo|duvidas|contato)/.test(old)) location.replace("/site.html" + location.hash);

const wa = (t: string) => `https://wa.me/5531982498648?text=${encodeURIComponent(t)}`;
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;
const i = (n: number) => ({ "--i": n }) as CSSProperties;

// o fio da história: uma frase curta por capítulo
const BEATS = ["Era só uma faísca.", "E quase ninguém via.", "Até alguém acreditar nela.", "Então ela abriu os olhos.", "E ganhou o mundo.", "Nada mais ficou solto.", "Agora a escolha é sua.", ""];

const CHAPTERS = ["O Despertar", "O Desafio", "A Criação", "Ganha Vida", "Projetos", "Ecossistema", "A Escolha", "Seu Capítulo"];

function Scene({ n, id, label, len, children }: { n: number; id: string; label: string; len: number; children: ReactNode }) {
  return (
    <section className={`scene s${n}`} id={id} data-scene style={{ "--len": len } as CSSProperties} aria-label={label}>
      <div className="stage">
        <span className="kicker">Capítulo 0{n} — {label}</span>
        {children}
        {BEATS[n - 1] && <em className="beat">{BEATS[n - 1]}</em>}
      </div>
    </section>
  );
}

// palavras entram uma a uma conforme a rolagem
function Title({ text, hi, as: H = "h2" }: { text: string; hi: string; as?: "h1" | "h2" }) {
  const a = text.split(" "), b = hi.split(" ");
  return (
    <H className="title">
      {[...a, ...b].map((w, k) => <span key={k} style={i(k)} className={k >= a.length ? "hi" : ""}>{w} </span>)}
    </H>
  );
}

// ZEN em pontos; "form" = trecho da rolagem em que ele se forma (vazio = na abertura)
function Zen({ form, className = "zen" }: { form?: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => startBust(ref.current!), []);
  return <canvas ref={ref} className={`${className} bust`} data-form={form} role="img" aria-label="ZEN, personagem da Zentrix, feito de pontos" />;
}

const PROJECTS = [
  ["morada", "Morada Lume", "Vitrine digital com catálogo, seleção de fragrâncias e carrinho.", "https://morada-lume.vercel.app/"],
  ["cuidado", "Cuidado Além do Tempo", "Site institucional humanizado, com serviços e solicitação de atendimento.", "https://cuidadoalemdotempo.vercel.app/"],
  ["mestre", "Mestre da Manipulação", "Landing page comercial com identidade autoral, checkout e FAQ.", "https://mestredamanipulacao.vercel.app/"],
];

const ECO = ["Sites profissionais", "Aplicativos Android", "Personagens 3D", "ZEN Shimeji", "ZENTRIX ONE", "Tecnologia NFC", "ZEN AI · em desenvolvimento"];

const PLANS = [
  ["Web", "789,00", "394,50", "49,90", ["Site ou landing page profissional", "Design exclusivo", "Celular e computador", "WhatsApp e redes sociais"]],
  ["Web 3D", "1.449,00", "724,50", "79,90", ["Tudo do Web", "Personagem 3D exclusivo", "Personagem interativo no site", "Animações personalizadas"]],
  ["Business", "2.949,00", "1.474,50", "149,90", ["Tudo do Web 3D", "Aplicativo Android", "Integração site e app", "Banco de dados e painel"]],
  ["Complete", "3.999,00", "1.999,50", "199,90", ["Tudo do Business", "Logomarca e identidade visual", "App Shimeji personalizado", "Presença digital completa"]],
] as const;

// mesma data de fim da oferta do site atual
const PROMO = new Date() < new Date("2027-01-03T00:00:00-03:00");

// relógio da Black Friday: mesmas datas do site atual
function Clock() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  if (now >= Date.parse("2027-01-03T00:00:00-03:00")) return null;
  const t = Math.floor((Date.parse("2027-01-01T00:00:00-03:00") - now) / 1000);
  const d2 = (n: number) => String(n).padStart(2, "0");
  return (
    <a className="clock" href="#planos" role="timer">
      {t > 0 ? <><span>Black Friday termina em</span>
        <b>{Math.floor(t / 86400)}<small>d</small> {d2(Math.floor(t / 3600) % 24)}<small>h</small> {d2(Math.floor(t / 60) % 60)}<small>m</small> {d2(t % 60)}<small>s</small></b></>
        : <span>Última chance: preços válidos até 2 de janeiro</span>}
    </a>
  );
}

const SOCIAL = [
  ["WhatsApp", wa("Olá, Zentrix! Vim pelo site e quero saber mais."), "M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3zm-3.2 4.8c.2 0 .4 0 .6.4l.8 2c.1.2 0 .4-.1.5l-.5.6c.7 1.4 1.8 2.4 3.3 3.1l.6-.7c.2-.2.4-.2.6-.1l1.9.9c.2.1.3.3.2.6-.2 1-1.2 1.7-2.1 1.7-3 0-7-3.8-7-6.700 0-1.200.9-2.300 1.700-2.300z"],
  ["Instagram", "https://www.instagram.com/tecnologiazentrix", "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm5.2-2a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2z"],
  ["TikTok", "https://www.tiktok.com/@zentrix.tec", "M14 3c.3 2.4 1.9 4.1 4.500 4.300v3c-1.700 0-3.200-.5-4.500-1.500v6.200a5.500 5.500 0 1 1-5.500-5.500h.8v3.100a2.500 2.500 0 1 0 1.700 2.400V3z"],
];

let tracked = false;

function App() {
  const video = useRef<HTMLDialogElement>(null);
  const light = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    startEngine();
    if (!tracked) { tracked = true; initTracker(); }
    startSpark(light.current!, [...document.querySelectorAll<HTMLElement>("[data-scene]")]);
  }, []);
  const manifesto = () => { video.current!.showModal(); video.current!.querySelector("video")!.play().catch(() => {}); };

  return (
    <>
      <div className="intro" aria-hidden="true">
        {Array.from({ length: 18 }, (_, k) => <i key={k} style={i(k)} />)}
        <img src="/assets/logo-transparente.webp" alt="" />
      </div>
      <canvas className="light" ref={light} aria-hidden="true" />
      <header>
        <a className="brand" href="#despertar" aria-label="Zentrix"><img src="/assets/simbolo.webp" alt="" /><img src="/assets/nome.webp" alt="Zentrix" /></a>
        <nav aria-label="Principal">
          <a href="#despertar">A Jornada</a><a href="#criacao">Soluções</a><a href="#projetos">Projetos</a><a href="#ecossistema">Ecossistema</a><a href="#planos">Planos</a></nav>
        <a className="btn ghost game" href="/site.html#pg-brinque">🎮 Jogo<span> do ZEN</span></a>
        <a className="btn ghost" href="/site.html#pg-contato">Iniciar<span> Projeto</span> ↗</a>
        <div className="bar" />
      </header>
      <Clock />
      <div className="float">
        {SOCIAL.map(([name, url, d]) => (
          <a key={name} className={name.toLowerCase()} href={url} aria-label={name} title={name} {...ext}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d={d} /></svg>
          </a>
        ))}
      </div>
      <aside className="dots" aria-label="Capítulos">
        {["despertar", "desafio", "criacao", "vida", "projetos", "ecossistema", "planos", "seu"].map((id, k) => <a key={id} href={`#${id}`}><span>{CHAPTERS[k]}</span></a>)}
      </aside>

      <main>
        <Scene n={1} id="despertar" label="O despertar" len={2.4}>
          <div className="copy">
            <Title as="h1" text="Toda grande transformação começa com" hi="uma ideia." />
            <p>É aqui que a ZENTRIX entra em cena. Transformamos ideias em experiências digitais que conectam pessoas e fazem a sua marca evoluir.</p>
            <div className="actions"><a className="btn" href="#desafio">Começar a jornada →</a><button className="btn ghost" onClick={manifesto}>▶ Assistir manifesto</button></div>
          </div>
          <div className="halo" />
          <Zen />
          <div className="cube" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map(k => <b key={k}><img src="/assets/simbolo.webp" alt="" /></b>)}</div>
        </Scene>

        <Scene n={2} id="desafio" label="O desafio" len={2.4}>
          <div className="copy">
            <Title text="Em um mundo conectado, ser invisível" hi="não é uma opção." />
            <p>Muitas empresas ainda existem apenas no mundo real, perdendo espaço, clientes e oportunidades todos os dias.</p>
          </div>
          <div className="street" aria-hidden="true">
            <div className="shop off"><em>Sem presença digital</em><u /></div>
            <div className="shop on"><em><img src="/assets/simbolo.webp" alt="" />Sua marca</em><u /></div>
            <div className="wave" />
          </div>
        </Scene>

        <Scene n={3} id="criacao" label="Da ideia à criação" len={3.2}>
          <div className="copy">
            <Title text="Você imagina. Nós tornamos" hi="realidade." />
            <p>Unimos design, tecnologia e estratégia para criar soluções digitais do jeito que o seu negócio precisa.</p>
          </div>
          <div className="forge">
            <div className="device" aria-hidden="true"><i className="nav" /><i className="banner" /><i className="l1" /><i className="l2" /><i className="c1" /><i className="c2" /><i className="c3" /><img src="/assets/simbolo.webp" alt="" /></div>
            <Zen className="hero3d" form="0.55,0.75" />
            <div className="tag" aria-hidden="true"><img src="/assets/nome.webp" alt="" /><i /><i /><i /></div>
          </div>
          <ol className="steps">{["Ideia", "Site", "App Android", "Personagem 3D", "NFC"].map((s, k) => <li key={s} style={i(k)}>{s}</li>)}</ol>
        </Scene>

        <Scene n={4} id="vida" label="Quando a tecnologia ganha vida" len={3}>
          <div className="copy">
            <Title text="Sua marca não precisa ser apenas vista. Ela pode" hi="ganhar vida." />
            <p>Criamos personagens interativos, avatares 3D e experiências que aproximam, encantam e tornam a sua marca inesquecível.</p>
          </div>
          <div className="portal" aria-hidden="true" />
          <Zen form="0,0.45" />
        </Scene>

        <Scene n={5} id="projetos" label="Mundos que construímos" len={3}>
          <div className="copy">
            <Title text="O que antes era uma ideia, hoje é" hi="realidade." />
            <p>Projetos reais, cada um com identidade própria.</p>
          </div>
          <div className="reel">
            {PROJECTS.map(([k, name, desc, url]) => (
              <a key={k} className={`world ${k}`} href={url} {...ext}>
                <img src={`/assets/projeto-${k}.webp`} alt={`Tela do site ${name}`} width={788} height={499} loading="lazy" />
                <b>{name}</b><span>{desc}</span><em>Visitar site ↗</em>
              </a>
            ))}
          </div>
        </Scene>

        <Scene n={6} id="ecossistema" label="Tudo se conecta" len={3}>
          <div className="copy">
            <Title text="Tecnologias diferentes." hi="Uma única visão." />
            <p>Um ecossistema que integra sites, aplicativos, personagens e NFC, com o ZENTRIX ONE como hub de projetos.</p>
          </div>
          <div className="orbit">
            <img className="core" src="/assets/simbolo.webp" alt="Zentrix" />
            <ul>{ECO.map((e, k) => <li key={e} style={i(k)}><span>{e}</span></li>)}</ul>
          </div>
        </Scene>

        <section className="scene s7 flow" id="planos" data-scene aria-label="A escolha">
          <span className="kicker">Capítulo 07 — A escolha</span>
          <Title text="Até onde você quer levar" hi="a sua marca?" />
          {PROMO && <p className="promo">Black Friday: 50% de desconto até 2 de janeiro.</p>}
          <div className="plans">
            {PLANS.map(([name, full, sale, month, list], k) => (
              <article key={name} style={i(k)} className={name === "Complete" ? "top" : ""}>
                <small>Zentrix</small><h3>{name}</h3>
                <p className="price">{PROMO && <s>R$ {full}</s>}<b>R$ {PROMO ? sale : full}</b></p>
                <ul>{list.map(x => <li key={x}>{x}</li>)}</ul>
                <span className="month">Manutenção: R$ {month}/mês</span>
                <a className="btn" href={wa(`Olá, Zentrix! Quero o pacote ${name}.`)} {...ext}>Escolher plano</a>
              </article>
            ))}
          </div>
        </section>

        <Scene n={8} id="seu" label="O próximo capítulo é seu" len={2.4}>
          <div className="copy">
            <Title text="Até aqui, você conheceu a nossa história. Agora, queremos" hi="construir a sua." />
            <p>Vamos transformar a sua ideia em um projeto real, com tecnologia, estratégia e uma identidade única.</p>
            <div className="actions"><a className="btn" href="/site.html#pg-contato">Iniciar meu projeto →</a><a className="btn ghost" href={wa("Olá, Zentrix! Vim pelo site e quero saber mais.")} {...ext}>Falar no WhatsApp</a></div>
          </div>
          <div className="city" aria-hidden="true">{Array.from({ length: 22 }, (_, k) => <i key={k} style={{ height: `${18 + ((k * 37) % 62)}%` }} />)}</div>
          <Zen form="0,0.4" />
          <div className="spark" aria-hidden="true" />
        </Scene>
      </main>

      <footer>
        <img src="/assets/logo-transparente.webp" alt="ZENTRIX — Inteligência e Inovação Digital" loading="lazy" />
        <nav><a href="/site.html">Site completo</a><a href="/site.html#pg-processo">Como funciona e dúvidas</a><a href="https://www.instagram.com/tecnologiazentrix" {...ext}>Instagram</a><a href="https://www.tiktok.com/@zentrix.tec" {...ext}>TikTok</a><a href={wa("Olá, Zentrix!")} {...ext}>WhatsApp (31) 98249-8648</a></nav>
        <p className="legal">© 2026 ZENTRIX. Inteligência e Inovação Digital.</p>
      </footer>

      <dialog ref={video} onClose={e => e.currentTarget.querySelector("video")!.pause()} onClick={e => e.target === e.currentTarget && e.currentTarget.close()}>
        <video controls preload="none" playsInline poster="/assets/video/capa-horizontal.jpg" src="/assets/video/promo-horizontal.mp4" />
        <button className="btn ghost" onClick={() => video.current!.close()}>Fechar</button>
      </dialog>
    </>
  );
}

createRoot(document.getElementById("root")!).render(<App />);

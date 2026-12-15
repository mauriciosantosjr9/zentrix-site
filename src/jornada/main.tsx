import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { startEngine } from "./engine";
import { startSpark } from "./spark";
import { startBust } from "./bust";
import "./jornada.css";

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

function App() {
  const video = useRef<HTMLDialogElement>(null);
  const light = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    startEngine();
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
          <a href="#despertar">A Jornada</a><a href="#criacao">Soluções</a><a href="#projetos">Projetos</a><a href="#ecossistema">Ecossistema</a><a href="#planos">Planos</a><a href="/#pg-brinque">Brinque com o ZEN</a>
        </nav>
        <a className="btn ghost" href="/#pg-contato">Iniciar Projeto ↗</a>
        <div className="bar" />
      </header>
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
            <div className="actions"><a className="btn" href="/#pg-contato">Iniciar meu projeto →</a><a className="btn ghost" href={wa("Olá, Zentrix! Vim pelo site e quero saber mais.")} {...ext}>Falar no WhatsApp</a></div>
          </div>
          <div className="city" aria-hidden="true">{Array.from({ length: 22 }, (_, k) => <i key={k} style={{ height: `${18 + ((k * 37) % 62)}%` }} />)}</div>
          <Zen form="0,0.4" />
          <div className="spark" aria-hidden="true" />
        </Scene>
      </main>

      <footer>
        <img src="/assets/logo-transparente.webp" alt="ZENTRIX — Inteligência e Inovação Digital" loading="lazy" />
        <nav><a href="/">Site atual</a><a href="/#pg-processo">Como funciona e dúvidas</a><a href="https://www.instagram.com/tecnologiazentrix" {...ext}>Instagram</a><a href={wa("Olá, Zentrix!")} {...ext}>WhatsApp (31) 98249-8648</a></nav>
        <p>© 2026 ZENTRIX. Inteligência e Inovação Digital.</p>
      </footer>

      <dialog ref={video} onClose={e => e.currentTarget.querySelector("video")!.pause()} onClick={e => e.target === e.currentTarget && e.currentTarget.close()}>
        <video controls preload="none" playsInline poster="/assets/video/capa-horizontal.jpg" src="/assets/video/promo-horizontal.mp4" />
        <button className="btn ghost" onClick={() => video.current!.close()}>Fechar</button>
      </dialog>
    </>
  );
}

createRoot(document.getElementById("root")!).render(<App />);

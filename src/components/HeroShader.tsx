import { useEffect, useRef } from "react";

/* Tela inicial: fundo em WebGL com faixas de luz líquida (código próprio, nas cores da Zentrix),
   três projetos recortados pelo traço do "Z", título e chamadas. Leve: resolução reduzida,
   pausa fora da tela e quadro único para quem prefere menos movimento. */

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
const FRAG = `precision mediump float;
uniform vec2 r;uniform float t;uniform vec2 m;
float seda(vec2 p){
  p.y+=.35*sin(p.x*1.3+t*.35)+.2*sin(p.x*2.7-t*.25);
  p.x+=.25*sin(p.y*1.7+t*.3);
  return sin(p.y*3.+sin(p.x*1.5+t*.4)*1.5);
}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*r)/r.y;
  vec2 p=uv*1.15+m*.12;
  float a=.62;p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;
  float h=seda(p),e=.012;
  float hx=seda(p+vec2(e,0.)),hy=seda(p+vec2(0.,e));
  vec3 n=normalize(vec3((h-hx)/e*.16,(h-hy)/e*.16,1.));
  vec3 L=normalize(vec3(-.45,.6,.7));
  float dif=max(dot(n,L),0.);
  float bri=pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),26.);
  float faixa=smoothstep(-.35,1.,h);
  vec3 cor=mix(vec3(.006,.01,.024),mix(vec3(.02,.16,.42),vec3(0.,.7,.95),dif),faixa*.92);
  cor+=bri*faixa*vec3(.75,.95,1.);
  float borda=smoothstep(.12,.95,abs(uv.x)/(r.x/r.y*.5));
  cor*=mix(.28,1.1,borda);
  cor*=1.-.18*length(uv*vec2(.55,1.));
  gl_FragColor=vec4(cor,1.);
}`;

const PROJETOS = [
  ["projeto-morada", "Morada Lume"],
  ["projeto-cuidado", "Cuidado Além do Tempo"],
  ["projeto-mestre", "Mestre da Manipulação"],
];

function useFundoLiquido(ref: React.RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    const tela = ref.current!;
    const gl = tela.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) { tela.classList.add("sem-webgl"); return; }
    const sh = (tipo: number, src: string) => { const s = gl.createShader(tipo)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { tela.classList.add("sem-webgl"); return; }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(prog, "r"), uT = gl.getUniformLocation(prog, "t"), uM = gl.getUniformLocation(prog, "m");

    const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const escala = innerWidth < 700 ? 0.45 : 0.7;          // resolução reduzida: o desfoque natural ainda fica bonito
    let quadro = 0, visivel = true, mx = 0, my = 0, sx = 0, sy = 0;
    const inicio = performance.now();
    const ajustar = () => {
      const w = Math.max(1, Math.round(tela.clientWidth * escala)), h = Math.max(1, Math.round(tela.clientHeight * escala));
      if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; gl.viewport(0, 0, w, h); }
    };
    const desenhar = (agora: number) => {
      ajustar();
      sx += (mx - sx) * 0.05; sy += (my - sy) * 0.05;
      gl.uniform2f(uR, tela.width, tela.height);
      gl.uniform1f(uT, calmo ? 8 : (agora - inicio) / 1000);
      gl.uniform2f(uM, sx, sy);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      quadro = !calmo && visivel && !document.hidden ? requestAnimationFrame(desenhar) : 0;
    };
    const retomar = () => { if (!quadro && visivel && !document.hidden) quadro = requestAnimationFrame(desenhar); };
    const io = new IntersectionObserver(([x]) => { visivel = x.isIntersecting; retomar(); });
    io.observe(tela);
    const ponteiro = (e: PointerEvent) => { if (e.pointerType === "mouse") { mx = e.clientX / innerWidth - 0.5; my = 0.5 - e.clientY / innerHeight; } };
    addEventListener("pointermove", ponteiro, { passive: true });
    document.addEventListener("visibilitychange", retomar);
    quadro = requestAnimationFrame(desenhar);
    return () => {
      cancelAnimationFrame(quadro); io.disconnect();
      removeEventListener("pointermove", ponteiro);
      document.removeEventListener("visibilitychange", retomar);
    };
  }, [ref]);
}

export default function HeroShader() {
  const fundo = useRef<HTMLCanvasElement>(null);
  const grupo = useRef<HTMLDivElement>(null);
  useFundoLiquido(fundo);

  // os cards inclinam em 3D seguindo o mouse e cada um acende um reflexo onde o cursor passa
  useEffect(() => {
    const g = grupo.current!, hs = g.closest(".hs") as HTMLElement;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let quadro = 0, ex = 0, ey = 0;
    const mover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      ex = e.clientX; ey = e.clientY;
      if (quadro) return;
      quadro = requestAnimationFrame(() => {
        quadro = 0;
        const r = g.getBoundingClientRect();
        const nx = Math.max(-1, Math.min(1, (ex - (r.left + r.width / 2)) / (innerWidth / 2)));
        const ny = Math.max(-1, Math.min(1, (ey - (r.top + r.height / 2)) / (innerHeight / 2)));
        g.style.setProperty("--ry", (nx * 9).toFixed(2) + "deg");
        g.style.setProperty("--rx", (-ny * 7).toFixed(2) + "deg");
        g.querySelectorAll<HTMLElement>(".hs-tela").forEach((c) => {
          const b = c.getBoundingClientRect();
          c.style.setProperty("--gx", ((ex - b.left) / b.width * 100).toFixed(1) + "%");
          c.style.setProperty("--gy", ((ey - b.top) / b.height * 100).toFixed(1) + "%");
        });
      });
    };
    const sair = () => { g.style.setProperty("--rx", "0deg"); g.style.setProperty("--ry", "0deg"); };
    hs.addEventListener("pointermove", mover, { passive: true });
    hs.addEventListener("pointerleave", sair);
    return () => { hs.removeEventListener("pointermove", mover); hs.removeEventListener("pointerleave", sair); cancelAnimationFrame(quadro); };
  }, []);

  return (
    <section className="hs" aria-labelledby="hs-titulo">
      <canvas className="hs-fundo" ref={fundo} aria-hidden="true" />
      {/* rede de linhas que segue o mouse (a mesma de antes, desenhada por cima da luz) */}
      <canvas id="net" aria-hidden="true" />
      <div className="hs-conteudo">
        <div className="hs-telas" ref={grupo} aria-hidden="true">
          {PROJETOS.map(([img, nome], i) => (
            <figure className="hs-tela" key={img} style={{ "--i": i } as React.CSSProperties}>
              <img src={`assets/${img}.webp`} alt="" title={nome} />
              <span className="hs-brilho" />
            </figure>
          ))}
          {/* o traço do "Z" atravessa as três telas */}
          <svg className="hs-z" viewBox="0 0 300 100" preserveAspectRatio="none">
            <path d="M18 14 L282 14 L18 86 L282 86" />
          </svg>
        </div>
        <span className="eyebrow hs-sobre">Inteligência e inovação digital</span>
        <h1 id="hs-titulo">Sua marca merece mais que <span className="grad">um site.</span></h1>
        <p className="lead hs-lead">Sites, personagens 3D, aplicativos e NFC para pequenas e médias empresas. Atendimento direto pelo WhatsApp, do primeiro contato à publicação.</p>
        <div className="actions hs-acoes">
          <a className="btn" href="#contato">Quero transformar minha marca →</a>
          <a className="btn ghost" href="#portfolio">Explorar projetos</a>
        </div>
      </div>
    </section>
  );
}

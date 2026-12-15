/* A ideia: uma nuvem de luz em 3D que atravessa a história mudando de forma a cada capítulo. */
type P = [number, number, number];
const TAU = Math.PI * 2;
const rnd = (k: number) => { const x = Math.sin(k * 127.1) * 43758.5453; return x - Math.floor(x); };

const SHAPES: ((i: number, n: number) => P)[] = [
  // 1 faísca: esfera compacta
  (i, n) => { const y = 1 - (i / n) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r * .55, y * .55, Math.sin(a) * r * .55]; },
  // 2 invisível: poeira dispersa e distante
  i => [(rnd(i) - .5) * 5, (rnd(i + 1) - .5) * 3, rnd(i + 2) * 3],
  // 3 criação: uma tela
  (i, n) => { const c = 30, x = (i % c) / (c - 1) - .5, y = Math.floor(i / c) / Math.ceil(n / c) - .5; return [x * 2.6, y * 1.6, 0]; },
  // 4 vida: dupla hélice
  (i, n) => { const t = i / n, a = t * TAU * 4 + (i % 2) * Math.PI; return [Math.cos(a) * .7, (t - .5) * 2.6, Math.sin(a) * .7]; },
  // 5 mundos: três planetas
  (i, n) => { const [x, y, z] = SHAPES[0](i - (i % 3), n); return [x * .7 + ((i % 3) - 1) * 1.15, y * .7, z * .7]; },
  // 6 conexão: anéis
  (i, n) => { const a = (i / n) * TAU * 3, k = i % 3, c = Math.cos(a) * 1.35, s = Math.sin(a) * 1.35; return k === 0 ? [c, s * .2, s] : k === 1 ? [c * .5, s, c * .85] : [c, s * .7, -s * .7]; },
  // 7 escolha: quatro colunas
  (i) => { const k = i % 4; return [(k - 1.5) * .8 + (rnd(i) - .5) * .25, .9 - rnd(i + 3) * (.6 + k * .4), (rnd(i + 5) - .5) * .25]; },
  // 8 o seu capítulo: o Z da Zentrix
  (i, n) => { const t = (i / n) * 3, u = t % 1, x = t < 1 ? u - .5 : t < 2 ? .5 - u : u - .5, y = t < 1 ? -.5 : t < 2 ? u - .5 : .5; return [x * 1.5 + (rnd(i) - .5) * .08, y * 1.4 + (rnd(i + 7) - .5) * .08, (rnd(i + 9) - .5) * .12]; },
];

export function startSpark(canvas: HTMLCanvasElement, scenes: HTMLElement[]) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const g = canvas.getContext("2d")!;
  const small = innerWidth < 861;
  const N = small ? 450 : 1100;
  const forms = SHAPES.map(f => Array.from({ length: N }, (_, i) => f(i, N)));
  const dot = document.createElement("canvas");
  dot.width = dot.height = 32;
  const d = dot.getContext("2d")!;
  const grad = d.createRadialGradient(16, 16, 0, 16, 16, 16);
  grad.addColorStop(0, "#fff"); grad.addColorStop(.2, "#00e5ff"); grad.addColorStop(1, "#00e5ff00");
  d.fillStyle = grad; d.fillRect(0, 0, 32, 32);

  let w = 0, h = 0, pos = 0;
  const size = () => {
    const r = Math.min(devicePixelRatio, 1.5);
    w = innerWidth; h = innerHeight;
    canvas.width = w * r; canvas.height = h * r;
    g.setTransform(r, 0, 0, r, 0, 0);
  };
  size();
  addEventListener("resize", size);

  // posição na história: capítulo atual + quanto falta para o próximo
  const story = () => {
    let at = 0;
    scenes.forEach((s, n) => {
      const top = s.getBoundingClientRect().top;
      if (top < h) at = n - 1 + Math.min(1, Math.max(0, 1 - top / h));
    });
    return Math.max(0, at);
  };

  const tick = (ms: number) => {
    requestAnimationFrame(tick);
    if (document.hidden) return;
    pos += (story() - pos) * .08;
    const a = Math.min(7, Math.floor(pos)), b = Math.min(7, a + 1), f = pos - a, e = f * f * (3 - 2 * f);
    const burst = Math.sin(f * Math.PI); // explode no meio da passagem
    const t = ms / 1000, ry = t * .25 + pos * 1.3, cy = Math.cos(ry), sy = Math.sin(ry);
    const flat = (k: number) => (k === 2 || k === 7 ? 1 : 0);
    const spin = 1 - (flat(a) * (1 - e) + flat(b) * e); // tela e Z ficam de frente
    const c = Math.cos(ry * spin + Math.sin(t * .4) * .25), s = Math.sin(ry * spin + Math.sin(t * .4) * .25);
    void cy; void sy;
    // onde a luz fica em cada capítulo (deixa o texto livre)
    const X = small ? [0, 0, 0, 0, 0, 0, 0, 0] : [.2, .2, .2, .18, 0, .18, 0, -.05];
    const Y = small ? [.24, .22, .22, .2, .1, .22, -.1, .2] : [0, 0, -.02, 0, .08, .04, -.12, -.05];
    const ox = w * (.5 + X[a] * (1 - e) + X[b] * e), oy = h * (.5 + Y[a] * (1 - e) + Y[b] * e);
    const unit = Math.min(w * .3, h * .3);
    g.clearRect(0, 0, w, h);
    g.globalCompositeOperation = "lighter";
    // as telas com muito texto ficam mais discretas
    const dim = [.35, .5, .4, .3, .35, .7, .25, .55];
    const alpha = dim[a] * (1 - e) + dim[b] * e + burst * .2;
    for (let i = 0; i < N; i++) {
      const p = forms[a][i], q = forms[b][i], k = 1 + burst * rnd(i) * 1.8;
      const x = (p[0] + (q[0] - p[0]) * e) * k, y = (p[1] + (q[1] - p[1]) * e) * k + Math.sin(t * 1.4 + i) * .012, z = (p[2] + (q[2] - p[2]) * e) * k;
      const rx = x * c + z * s, rz = z * c - x * s, depth = 3.2 + rz;
      if (depth < .4) continue;
      const v = 3.2 / depth, r = (small ? 5 : 6) * v * (.6 + rnd(i + 2) * .8);
      g.globalAlpha = Math.min(1, alpha * v * .75);
      g.drawImage(dot, ox + rx * unit * v - r / 2, oy + y * unit * v - r / 2, r, r);
    }
    g.globalAlpha = 1;
  };
  requestAnimationFrame(tick);
}

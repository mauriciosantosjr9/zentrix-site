// A história da Zentrix contada só com imagens: as mesmas partículas se transformam a cada capítulo.
import * as THREE from "three";
import "./historia.css";

// marca que a abertura já foi vista nesta visita
try { sessionStorage.setItem("zx-historia", "1"); } catch (e) {}
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
const celular = Math.min(innerWidth, innerHeight) < 700;
const N = celular ? 8000 : 15000;
const CAP = 8; // ideia, perdida, marca, site, personagem, celular+NFC, mundo, convite

const tela = document.getElementById("cena");
const render = new THREE.WebGLRenderer({ canvas: tela, antialias: !celular, powerPreference: "high-performance" });
render.setPixelRatio(Math.min(devicePixelRatio, celular ? 1.5 : 2));
render.setClearColor(0x03050b);
const cena = new THREE.Scene();
cena.fog = new THREE.Fog(0x03050b, 14, 34);
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
const mundo = new THREE.Group(); // tudo que encolhe junto em telas estreitas
cena.add(mundo);

const rnd = (() => { let s = 11; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; })();
const carregar = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });

/* ---------- formas ---------- */
const nova = () => new Float32Array(N * 3);
function encher(fn) { const a = nova(); for (let i = 0; i < N; i++) a.set(fn(i), i * 3); return a; }
// transforma os pontos acesos de uma imagem em pontos 3D
function deImagem(img, larg, { recorte, dy = 0, fundo = 0.6 } = {}) {
  if (!img) return encher(() => [(rnd() - 0.5) * larg, (rnd() - 0.5) * larg, 0]);
  const [sx, sy, sw, sh] = recorte || [0, 0, img.width, img.height], W = 220, H = Math.round((W * sh) / sw);
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d"); g.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
  const d = g.getImageData(0, 0, W, H).data, pts = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 120) pts.push([x, y]);
  return encher(() => { const [x, y] = pts[Math.floor(rnd() * pts.length)]; return [((x + rnd()) / W - 0.5) * larg, -((y + rnd()) / H - 0.5) * larg * (H / W) + dy, (rnd() - 0.5) * fundo]; });
}
const esfera = (r, casca = false) => { const u = rnd() * 2 - 1, a = rnd() * 6.283, k = r * (casca ? 1 : Math.cbrt(rnd())), s = Math.sqrt(1 - u * u); return [k * s * Math.cos(a), k * u, k * s * Math.sin(a)]; };
const linha = (x1, y1, x2, y2, z = 0, e = 0.04) => { const t = rnd(); return [x1 + (x2 - x1) * t + (rnd() - 0.5) * e, y1 + (y2 - y1) * t + (rnd() - 0.5) * e, z + (rnd() - 0.5) * e]; };
const retangulo = (cx, cy, w, h, z = 0) => { const p = rnd() * 2 * (w + h); if (p < w) return linha(cx - w / 2, cy + h / 2, cx + w / 2, cy + h / 2, z); if (p < 2 * w) return linha(cx - w / 2, cy - h / 2, cx + w / 2, cy - h / 2, z); return linha(cx + (p < 2 * w + h ? -w / 2 : w / 2), cy - h / 2, cx + (p < 2 * w + h ? -w / 2 : w / 2), cy + h / 2, z); };

// 1. a ideia: um cristal de luz pulsando
const ideia = encher((i) => (i % 3 ? esfera(0.55) : esfera(1.15 + (i % 2) * 0.5, true).map((v, k) => (k === 1 ? v * 0.12 : v))));
// 2. perdida no escuro
const perdida = encher(() => [(rnd() - 0.5) * 22, (rnd() - 0.5) * 13, (rnd() - 0.5) * 12]);
// 4. o site ganha forma: janela com blocos
const site = encher(() => {
  const q = rnd();
  if (q < 0.34) return retangulo(0, 0, 7.4, 4.6);
  if (q < 0.42) return linha(-3.7, 1.8, 3.7, 1.8);
  if (q < 0.58) return [-3.3 + rnd() * 2.9, 0.7 - Math.floor(rnd() * 3) * 0.42 + rnd() * 0.16, 0];
  if (q < 0.62) return [-3.3 + rnd() * 1.3, -0.85 + rnd() * 0.34, 0.1];
  if (q < 0.82) return retangulo(1.75, 0.15, 3.0, 2.3, 0.3);
  return retangulo(-2.4 + Math.floor(rnd() * 3) * 2.4, -1.65, 2.0, 0.75, 0.15);
});
// 6. celular e toque NFC
const celularForma = encher(() => {
  const q = rnd();
  if (q < 0.45) return retangulo(-0.9, 0, 2.5, 5, 0);
  if (q < 0.5) return linha(-1.35, 2.2, -0.45, 2.2);
  if (q < 0.62) return [-1.9 + rnd() * 2, -1.9 + Math.floor(rnd() * 8) * 0.48, 0];
  const r = 0.55 + Math.floor(rnd() * 4) * 0.55, a = (rnd() - 0.5) * 1.7;
  return [1.0 + Math.cos(a) * r, Math.sin(a) * r, (rnd() - 0.5) * 0.1];
});
// 7. o mundo conectado: globo e arcos
const nos = Array.from({ length: 14 }, () => esfera(2.7, true));
const globo = encher((i) => {
  if (i % 3 !== 0) { const k = (i + 0.5) / N, u = 1 - 2 * k, a = i * 2.39996, s = Math.sqrt(1 - u * u); return [2.6 * s * Math.cos(a), 2.6 * u, 2.6 * s * Math.sin(a)]; }
  const a = nos[Math.floor(rnd() * nos.length)], b = nos[Math.floor(rnd() * nos.length)], t = rnd();
  const v = [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * t), m = Math.hypot(...v) || 1, alto = 2.6 + Math.sin(t * Math.PI) * 1.1;
  return v.map((x) => (x / m) * alto);
});

const [simbolo, zenFolha, ...prints] = await Promise.all(["simbolo", "mascote/wave-hd", "projeto-morada", "projeto-cuidado", "projeto-mestre"].map((n) => carregar(`/assets/${n}.webp`)));
const marca = deImagem(simbolo, 7, { fundo: 0.9 });
const robo = deImagem(zenFolha, 5.2, { recorte: [0, 0, 360, 360], fundo: 0.25 });
const convite = deImagem(simbolo, 4.6, { dy: 0.9, fundo: 0.4 });
const FORMAS = [ideia, perdida, marca, site, robo, celularForma, globo, convite];

/* ---------- partículas (a transformação acontece na placa de vídeo) ---------- */
const geo = new THREE.BufferGeometry();
geo.setAttribute("position", new THREE.BufferAttribute(FORMAS[0].slice(), 3));
geo.setAttribute("alvo", new THREE.BufferAttribute(FORMAS[1].slice(), 3));
geo.setAttribute("semente", new THREE.BufferAttribute(Float32Array.from({ length: N }, rnd), 1));
const uni = { mistura: { value: 0 }, tempo: { value: 0 }, tam: { value: 1 }, forca: { value: 1 }, ponteiro: { value: new THREE.Vector3(99, 99, 0) } };
const pontos = new THREE.Points(geo, new THREE.ShaderMaterial({
  uniforms: uni, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `
    attribute vec3 alvo; attribute float semente; uniform float mistura, tempo, tam; uniform vec3 ponteiro; varying float vS; varying float vM;
    void main(){
      // atraso pela altura: a forma nova se monta como uma onda, de baixo para cima
      float atraso = clamp(alvo.y*0.08 + 0.5, 0.0, 1.0)*0.22 + semente*0.08;
      float m = clamp((mistura - atraso)/0.7, 0.0, 1.0); m = m*m*m*(m*(m*6.0-15.0)+10.0);
      vec3 p = mix(position, alvo, m);
      float voo = sin(m*3.14159);
      p += voo * 0.55 * vec3(sin(p.y*0.9+semente*2.0), cos(p.x*0.7+semente*2.0), sin(p.x*0.8+p.y*0.6));
      p += 0.012 * vec3(sin(tempo*0.6+semente*90.0), cos(tempo*0.5+semente*57.0), sin(tempo*0.4+semente*33.0));
      vec3 d = p - ponteiro; float l = length(d.xy); p.xy += normalize(d.xy+0.0001) * max(0.0, 1.0-l) * 0.2;
      vec4 mv = modelViewMatrix * vec4(p,1.0);
      gl_PointSize = tam * (2.3 + semente*3.2) * (1.0 + voo*0.3) * (10.0 / -mv.z);
      gl_Position = projectionMatrix * mv; vS = semente; vM = voo;
    }`,
  fragmentShader: `
    uniform float forca; varying float vS; varying float vM;
    void main(){
      float d = length(gl_PointCoord-0.5); float a = smoothstep(0.22,0.0,d) + smoothstep(0.5,0.0,d)*0.35; if(a<0.01) discard;
      vec3 cor = mix(vec3(0.0,0.9,1.0), vec3(0.18,0.4,1.0), vS); cor = mix(cor, vec3(1.0), step(0.93,vS)); cor += vM*0.08;
      gl_FragColor = vec4(cor, a*forca);
    }`,
}));
pontos.frustumCulled = false;
mundo.add(pontos);

/* ---------- peças sólidas de cada capítulo ---------- */
const textura = (img) => { const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = !!img; return t; };
const plano = (img, w, h, extra = {}) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: textura(img), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, ...extra }));
const telas = prints.map((img) => { const p = plano(img, 3.2, img ? (3.2 * img.height) / img.width : 2); const borda = new THREE.LineSegments(new THREE.EdgesGeometry(p.geometry), new THREE.LineBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0 })); p.add(borda); mundo.add(p); return p; });
const logo = plano(simbolo, 7, simbolo ? (7 * simbolo.height) / simbolo.width : 4); mundo.add(logo);
const zen = plano(zenFolha, 5.2, 5.2); zen.material.map.repeat.set(1 / 6, 1 / 3); mundo.add(zen);
const aneis = [1.8, 2.5, 3.2].map((r) => { const a = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 8, 6), new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0 })); a.rotation.x = Math.PI / 2; a.position.y = -2.55; mundo.add(a); return a; });
const cristal = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.OctahedronGeometry(1.25)), new THREE.LineBasicMaterial({ color: 0x8ff4ff, transparent: true })); mundo.add(cristal);
const cartao = new THREE.Group(); {
  const face = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.3, 0.08), new THREE.MeshBasicMaterial({ color: 0x0b2a48, transparent: true, opacity: 0 }));
  const bordaC = new THREE.LineSegments(new THREE.EdgesGeometry(face.geometry), new THREE.LineBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0 }));
  const selo = plano(simbolo, 1.1, simbolo ? (1.1 * simbolo.height) / simbolo.width : 0.7); selo.position.z = 0.06;
  cartao.add(face, bordaC, selo); mundo.add(cartao);
}
const ondas = [0, 1].map(() => { const o = new THREE.Mesh(new THREE.RingGeometry(0.96, 1, 64), new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); mundo.add(o); return o; });
// piso em perspectiva que corre com a rolagem
const piso = new THREE.GridHelper(80, 60, 0x1d6fd0, 0x0e2a4a); piso.position.y = -3; piso.material.transparent = true; piso.material.opacity = 0.16; cena.add(piso);
// estrelas ao fundo para dar profundidade
const estrelas = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(Float32Array.from({ length: 600 }, (_, i) => (rnd() - 0.5) * (i % 3 === 2 ? 30 : 50)), 3)), new THREE.PointsMaterial({ color: 0x7fb8ff, size: 0.045, transparent: true, opacity: 0.35 }));
cena.add(estrelas);

const opacidade = (obj, o) => { obj.visible = o > 0.005; obj.traverse((f) => f.material && (f.material.opacity = o)); };
const perto = (s, c, largura = 0.75) => Math.max(0, 1 - Math.abs(s - c) / largura); // 1 quando o capítulo está no centro
const suave = (x) => x * x * (3 - 2 * x);

/* ---------- navegação ---------- */
const nav = document.querySelector(".pontos"), fim = document.querySelector(".fim"), rolar = document.querySelector(".rolar");
const limite = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);
const botoes = Array.from({ length: CAP }, (_, i) => { const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", "Capítulo " + (i + 1)); b.onclick = () => scrollTo({ top: (limite() * i) / (CAP - 1), behavior: calmo ? "auto" : "smooth" }); nav.appendChild(b); return b; });
let mx = 0, my = 0, giroGlobo = 0;
addEventListener("pointermove", (e) => { mx = (e.clientX / innerWidth) * 2 - 1; my = -(e.clientY / innerHeight) * 2 + 1; }, { passive: true });

let escala = 1;
function medir() {
  render.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  escala = Math.min(1, camera.aspect / 1.05); mundo.scale.setScalar(Math.max(0.46, escala) * 0.78);
  uni.tam.value = render.getPixelRatio() * (innerHeight / 900) * (celular ? 1.05 : 0.85);
}
addEventListener("resize", medir); medir();

/* ---------- o filme ---------- */
let s = 0, vel = 0, par = -1, antes = performance.now(), px = 0, py = 0;
function quadro(t) {
  const dt = Math.min(64, t - antes); antes = t;
  const alvoS = (scrollY / limite()) * (CAP - 1);
  // mola sem rebote: acelera e freia com suavidade, mesmo com a roda do mouse aos saltos
  if (calmo) s = alvoS;
  else { const h = dt / 1000, k = 5.2; vel += (k * k * (alvoS - s) - 2 * k * vel) * h; s += vel * h; }
  s = Math.min(CAP - 1, Math.max(0, s));
  // cada capítulo "segura" um pouco antes de se transformar no próximo
  const i = Math.min(CAP - 2, Math.floor(s)), f = Math.min(1, Math.max(0, (s - i - 0.1) / 0.8));
  if (i !== par) { par = i; geo.attributes.position.array.set(FORMAS[i]); geo.attributes.alvo.array.set(FORMAS[i + 1]); geo.attributes.position.needsUpdate = geo.attributes.alvo.needsUpdate = true; }
  const seg = t / 1000, anima = calmo ? 0 : seg;
  uni.mistura.value = f; uni.tempo.value = anima;
  // quando a peça sólida aparece, as partículas recuam
  uni.forca.value = 1 - 0.78 * suave(perto(s, 4, 0.45));

  const atraso = 1 - Math.exp(-dt / 420); px += (mx - px) * atraso; py += (my - py) * atraso;
  const orbita = Math.sin(s * 0.55) * 0.14;
  camera.position.set(Math.sin(orbita) * 12 + px * 0.35, 0.35 + py * 0.22, Math.cos(orbita) * 12 - 2.2 * suave(perto(s, 0, 1)) + 0.6 * suave(perto(s, 1, 1)));
  camera.lookAt(0, 0, 0);
  giroGlobo += (dt / 1000) * 0.14 * (calmo ? 0 : 1);
  const noGiro = suave(Math.max(perto(s, 6, 0.9), perto(s, 0, 0.9)));
  pontos.rotation.y = noGiro * Math.atan2(Math.sin(giroGlobo), Math.cos(giroGlobo)) * (perto(s, 6, 0.9) > 0 ? 0.6 : 1);
  uni.ponteiro.value.set((px * 6) / (Math.max(0.46, escala) * 0.78), (py * 3.6) / (Math.max(0.46, escala) * 0.78), 0);

  const k0 = suave(perto(s, 0)); opacidade(cristal, k0); cristal.rotation.set(anima * 0.12, anima * 0.2, 0); cristal.scale.setScalar(1 + Math.sin(anima * 1.2) * 0.025 + (1 - k0) * 0.6);
  const k3 = suave(perto(s, 3));
  telas.forEach((p, n) => {
    const lado = n - 1, abre = 1 - k3;
    opacidade(p, k3);
    p.position.set(lado * (3.3 + abre * 1.4), (n === 1 ? 0.2 : -0.2) + Math.sin(anima * 0.5 + n) * 0.025 - abre * 0.5, n === 1 ? 0.9 : 0);
    p.rotation.y = -lado * (0.3 + abre * 0.3) + px * 0.04;
  });
  const k2 = suave(perto(s, 2, 0.55)), k7 = suave(Math.min(1, Math.max(0, (s - 6.4) / 0.6)));
  opacidade(logo, Math.max(k2, k7)); logo.position.set(0, k7 > k2 ? 0.9 : 0, 0.15); logo.scale.setScalar((k7 > k2 ? 0.66 : 1) * (0.92 + 0.08 * Math.max(k2, k7))); logo.rotation.y = Math.sin(anima * 0.35) * 0.09 + px * 0.07;
  uni.forca.value *= 1 - 0.6 * Math.max(k2, k7);
  const k4 = suave(perto(s, 4, 0.65)); opacidade(zen, k4); zen.position.set(0, (1 - k4) * -1 + 0.25, 0.2); zen.scale.setScalar(1.2);
  const q = calmo ? 0 : Math.floor(t / 118) % 16; zen.material.map.offset.set((q % 6) / 6, 1 - (Math.floor(q / 6) + 1) / 3);
  aneis.forEach((a, n) => { opacidade(a, k4 * (0.9 - n * 0.22)); a.rotation.z = anima * (n % 2 ? -0.12 : 0.09); });
  const k5 = suave(perto(s, 5)), chega = Math.min(1, Math.max(0, (s - 4.45) / 0.55));
  opacidade(cartao, k5); cartao.position.set(4.4 - suave(chega) * 1.9, -1.3 + suave(chega) * 1.2, 0.6); cartao.rotation.set(0.15, -0.5 + chega * 0.25, -0.35 + chega * 0.3 + Math.sin(anima * 0.7) * 0.01);
  ondas.forEach((o, n) => { const fase = (anima * 0.32 + n / 2) % 1; opacidade(o, k5 * chega * (1 - fase)); o.position.set(1.3, 0, 0.5); o.scale.setScalar(0.4 + (1 - (1 - fase) ** 2) * 2); });

  piso.position.z = (s * 1.4) % (80 / 60);
  estrelas.rotation.y = s * 0.04 + anima * 0.004;
  const atual = Math.round(s);
  botoes.forEach((b, n) => b.classList.toggle("on", n === atual));
  fim.classList.toggle("on", s > CAP - 1.35);
  rolar.style.opacity = s < 0.4 ? 1 : 0;
  render.render(cena, camera);
  requestAnimationFrame(quadro);
}
requestAnimationFrame(quadro);
window.__historia = { ir: (n) => { s = n; scrollTo(0, (limite() * n) / (CAP - 1)); } };

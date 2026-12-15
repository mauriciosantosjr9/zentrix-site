/* Busto do ZEN em pontos quadrados (WebGL puro). Estilo inspirado no "Point Bust" de Kedhareswer Naidu. */
import { COUNT, DATA } from "./points";
import "./busto.css";
import "../whatsapp";

const canvas = document.querySelector<HTMLCanvasElement>("#gl")!;
const gl = canvas.getContext("webgl", { antialias: false })!;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

const VS = `
attribute vec3 p, n, s; attribute vec2 m; // m = luz da textura, ciano | kind vem em s quando é letra
uniform vec2 res, mouse, off; uniform float t, turn, tilt, zoom, burst, in_, text, px;
varying vec3 col; varying float a;
float h(vec3 v){ return fract(sin(dot(v, vec3(12.9,78.2,37.7)))*43758.5); }
void main(){
  float r = h(p);
  vec3 q = p, nn = n;
  if (text < .5) {
    float c = cos(turn), sn = sin(turn), c2 = cos(tilt), s2 = sin(tilt);
    mat3 rot = mat3(c,0,-sn, 0,1,0, sn,0,c) * mat3(1,0,0, 0,c2,s2, 0,-s2,c2);
    q = rot * p; nn = rot * n;
  }
  vec3 dust = vec3(h(p+1.)-.5, h(p+2.)-.5, h(p+3.)-.5) * 2.6;
  float away = max(burst, 1. - in_);
  q += dust * away * (.4 + r) + vec3(sin(t+r*30.), cos(t*.8+r*40.), 0.) * .06 * away;
  float persp = text < .5 ? 3. / (3. - q.z) : 1.;
  vec2 pos = q.xy * persp * zoom * (text < .5 ? vec2(res.y / res.x, 1.) : vec2(1.)) + off;
  // ondulação sob o ponteiro
  vec2 d = (pos - mouse) * vec2(res.x / res.y, 1.);
  float d2 = length(d), k = smoothstep(.32, 0., d2);
  pos += normalize(d + .0001) / vec2(res.x / res.y, 1.) * k * (.035 + .025 * sin(d2*45. - t*7.));
  gl_Position = vec4(pos, -q.z*.3, 1.);
  float mixc = .5 + .5*sin(t*.5 + p.y*3. + p.x*2.);
  vec3 tint = mix(vec3(0.,.9,1.), vec3(.3,.45,1.), mixc);
  if (text < .5) {
    float lit = max(dot(normalize(nn), normalize(vec3(-.55,.45,.7))), 0.);
    float rim = pow(1. - abs(nn.z), 2.);
    float b = .1 + lit*.75 + rim*.45 + m.x*.25;
    col = mix(mix(vec3(.55,.66,.8), tint, .45 + rim*.55) * b, tint, m.y);
    a = smoothstep(-.42, -.12, p.y);
    gl_PointSize = px * persp * zoom * (.8 + m.y*.1 + k);
  } else {
    col = mix(vec3(.82,.87,.95), tint, k); a = (1. - burst*2.) * in_;
    gl_PointSize = px;
  }
}`;
const FS = `precision mediump float; varying vec3 col; varying float a; void main(){ if (a < .02) discard; gl_FragColor = vec4(col, a); }`;

const prog = gl.createProgram()!;
for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, "precision mediump float;" + FS.replace("precision mediump float;", "")]] as const) {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src); gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(sh));
  gl.attachShader(prog, sh);
}
gl.linkProgram(prog); gl.useProgram(prog);
const U = (n: string) => gl.getUniformLocation(prog, n);
const A = (n: string) => gl.getAttribLocation(prog, n);
const [uRes, uMouse, uOff, uT, uTurn, uTilt, uZoom, uBurst, uIn, uText, uPx] = ["res", "mouse", "off", "t", "turn", "tilt", "zoom", "burst", "in_", "text", "px"].map(U);
const [aP, aN, aM] = ["p", "n", "m"].map(A);

const bytes = Uint8Array.from(atob(DATA), c => c.charCodeAt(0));
const bust = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, bust);
gl.bufferData(gl.ARRAY_BUFFER, bytes, gl.STATIC_DRAW);
const word = gl.createBuffer();
let letters = 0, W = 0, H = 0, ratio = 1;

// manchete gigante em "pixels": o texto é desenhado pequeno e cada pixel vira um quadrado
function headline() {
  const tall = W < H;
  const lines = tall ? ["OI, SOU", "O ZEN"] : ["OI, SOU            O ZEN"];
  const c = document.createElement("canvas");
  const cols = tall ? 46 : 176, rows = 13 * lines.length;
  c.width = cols; c.height = rows;
  const g = c.getContext("2d")!;
  g.font = "700 12px monospace"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff";
  lines.forEach((l, i) => g.fillText(l, cols / 2, 13 * i + 7, cols));
  const data = g.getImageData(0, 0, cols, rows).data;
  const out: number[] = [];
  const cell = 1.9 / cols, cy = tall ? .52 : .1;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++)
    if (data[(y * cols + x) * 4 + 3] > 120) out.push(-.95 + x * cell, cy - (y - rows / 2) * cell * (W / H), 0);
  letters = out.length / 3;
  gl.bindBuffer(gl.ARRAY_BUFFER, word);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(out), gl.STATIC_DRAW);
  return cell * W * ratio * .5 * .72;
}
let dot = 4;
function size() {
  ratio = Math.min(devicePixelRatio, 1.75);
  W = innerWidth; H = innerHeight;
  canvas.width = W * ratio; canvas.height = H * ratio;
  gl.viewport(0, 0, canvas.width, canvas.height);
  dot = headline();
}
size();
addEventListener("resize", size);

let mx = 9, my = 9, tx = 0, ty = 0;
addEventListener("pointermove", e => { mx = e.clientX / W * 2 - 1; my = 1 - e.clientY / H * 2; }, { passive: true });
addEventListener("pointerleave", () => { mx = my = 9; });

const smooth = (a: number, b: number, v: number) => { const u = Math.min(1, Math.max(0, (v - a) / (b - a))); return u * u * (3 - 2 * u); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
let s = 0;
const start = performance.now();

gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST);
gl.clearColor(.02, .027, .05, 1);

function frame(now: number) {
  requestAnimationFrame(frame);
  if (document.hidden) return;
  const t = still ? 0 : (now - start) / 1000;
  s += (scrollY / Math.max(1, document.documentElement.scrollHeight - H) * 2 - s) * (still ? 1 : .08); // 0 capa, 1 esquerda, 2 direita
  tx += ((mx > 2 ? Math.sin(t * .4) * .5 : mx) - tx) * .06;
  ty += ((my > 2 ? 0 : my) - ty) * .06;
  const tall = W < H;
  const a = smooth(0, .8, s), b = smooth(1.15, 1.95, s);
  const burst = still ? 0 : Math.sin(smooth(1.1, 1.9, s) * Math.PI);
  // tamanho: a cabeça e os ombros ocupam a tela
  const base = tall ? Math.min(1.7, W / H * 2.9) : 2.3;
  const zoom = base * mix(mix(1, tall ? 1 : 1.55, a), tall ? .95 : 1.05, b);
  const ox = tall ? 0 : mix(mix(0, -.45, a), .45, b);
  const oy = tall ? mix(mix(-.3, .34, a), .34, b) : mix(mix(-.22, -.38, a), -.2, b);

  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.uniform2f(uRes, W, H); gl.uniform2f(uMouse, mx, my); gl.uniform1f(uT, t);
  gl.uniform1f(uBurst, burst); gl.uniform1f(uIn, still ? 1 : smooth(0, 2.2, t));

  // manchete atrás da cabeça
  if (s < .9) {
    gl.depthMask(false);
    gl.uniform1f(uText, 1); gl.uniform1f(uZoom, 1); gl.uniform2f(uOff, 0, s * .5); gl.uniform1f(uPx, dot);
    gl.uniform1f(uBurst, smooth(0, .8, s));
    gl.bindBuffer(gl.ARRAY_BUFFER, word);
    gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 0, 0);
    gl.disableVertexAttribArray(aN); gl.disableVertexAttribArray(aM);
    gl.drawArrays(gl.POINTS, 0, letters);
    gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(uBurst, burst);
  }

  gl.uniform1f(uText, 0); gl.uniform1f(uZoom, zoom); gl.uniform2f(uOff, ox, oy);
  // x precisa compensar a proporção da tela
  gl.uniform1f(uPx, Math.max(1.6, H * ratio * .0024));
  gl.uniform1f(uTurn, tx * .55 + mix(mix(0, .5, a), -.5, b));
  gl.uniform1f(uTilt, -ty * .18);
  gl.bindBuffer(gl.ARRAY_BUFFER, bust);
  gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 3, gl.SHORT, true, 12, 0);
  gl.enableVertexAttribArray(aN); gl.vertexAttribPointer(aN, 3, gl.BYTE, true, 12, 6);
  gl.enableVertexAttribArray(aM); gl.vertexAttribPointer(aM, 2, gl.UNSIGNED_BYTE, true, 12, 9);
  gl.drawArrays(gl.POINTS, 0, COUNT);
}
requestAnimationFrame(frame);

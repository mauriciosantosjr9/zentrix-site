/* O ZEN em pontos quadrados, dentro da jornada: se forma da poeira conforme a rolagem e vira para o ponteiro. */
import { COUNT, DATA } from "../busto/points";

const VS = `
attribute vec3 p, n; attribute vec2 m;
uniform vec2 mouse; uniform float t, turn, tilt, form, px, aspect;
varying vec3 col; varying float a;
float h(vec3 v){ return fract(sin(dot(v, vec3(12.9,78.2,37.7)))*43758.5); }
void main(){
  float r = h(p);
  float c = cos(turn), s = sin(turn), c2 = cos(tilt), s2 = sin(tilt);
  mat3 rot = mat3(c,0,-s, 0,1,0, s,0,c) * mat3(1,0,0, 0,c2,s2, 0,-s2,c2);
  vec3 q = rot * p, nn = rot * n;
  float away = 1. - form;
  q += (vec3(h(p+1.), h(p+2.), h(p+3.)) - .5) * 2.6 * away * (.4 + r);
  float persp = 3. / (3. - q.z);
  vec2 pos = q.xy * persp * 2.3 * vec2(aspect, 1.);
  vec2 d = pos - mouse;
  float k = smoothstep(.34, 0., length(d));
  pos += normalize(d + .0001) * k * (.035 + .025 * sin(length(d)*45. - t*7.));
  gl_Position = vec4(pos, -q.z*.3, 1.);
  vec3 tint = mix(vec3(0.,.9,1.), vec3(.3,.45,1.), .5 + .5*sin(t*.5 + p.y*3. + p.x*2.));
  float lit = max(dot(normalize(nn), normalize(vec3(-.55,.45,.7))), 0.);
  float rim = pow(1. - abs(nn.z), 2.);
  col = mix(mix(vec3(.55,.66,.8), tint, .45 + rim*.55) * (.1 + lit*.75 + rim*.45 + m.x*.25), tint, m.y) * 1.45;
  a = smoothstep(-.35, -.1, p.y) * (.25 + .75*form);
  gl_PointSize = px * persp * (.8 + m.y*.1 + k);
}`;
const FS = `precision mediump float; varying vec3 col; varying float a; void main(){ if (a < .02) discard; gl_FragColor = vec4(col, a); }`;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
let bytes: Uint8Array;

export function startBust(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false });
  if (!gl) return () => {};
  bytes ||= Uint8Array.from(atob(DATA), c => c.charCodeAt(0));
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, bytes as Uint8Array<ArrayBuffer>, gl.STATIC_DRAW);
  for (const [name, size, type, off] of [["p", 3, gl.SHORT, 0], ["n", 3, gl.BYTE, 6], ["m", 2, gl.UNSIGNED_BYTE, 9]] as const) {
    const at = gl.getAttribLocation(prog, name);
    gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, type, true, 12, off);
  }
  const [uMouse, uT, uTurn, uTilt, uForm, uPx, uAspect] = ["mouse", "t", "turn", "tilt", "form", "px", "aspect"].map(n => gl.getUniformLocation(prog, n));
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST);

  let mx = 9e4, my = 9e4, turn = 0, raf = 0;
  const move = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; };
  addEventListener("pointermove", move, { passive: true });
  const scene = canvas.closest<HTMLElement>("[data-scene]")!;
  const [from, to] = (canvas.dataset.form || "0,0").split(",").map(Number);
  const born = performance.now();

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const r = canvas.getBoundingClientRect();
    if (document.hidden || r.bottom < 0 || r.top > innerHeight) return;
    const ratio = Math.min(devicePixelRatio, 1.75);
    const w = Math.round(canvas.clientWidth * ratio), h = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    const p = Number(scene.style.getPropertyValue("--p")) || 0;
    const t = still ? 0 : (now - born) / 1000;
    // nasce da poeira: na abertura pelo tempo, nas outras cenas pela rolagem
    const form = still ? 1 : to > from ? clamp((p - from) / (to - from)) : clamp(t / 2.2);
    const seen = mx < 9e4;
    const look = seen ? (mx - (r.left + r.width / 2)) / innerWidth : Math.sin(t * .4) * .3;
    turn += (look * .9 - turn) * .06;
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(uMouse, seen ? (mx - r.left) / r.width * 2 - 1 : 9, seen ? 1 - (my - r.top) / r.height * 2 : 9);
    gl.uniform1f(uT, t);
    gl.uniform1f(uTurn, turn + (still ? 0 : (1 - form) * 2 + (p - .5) * .5));
    gl.uniform1f(uTilt, seen ? (my - innerHeight / 2) / innerHeight * .16 : 0);
    gl.uniform1f(uForm, form * form * (3 - 2 * form));
    gl.uniform1f(uPx, Math.max(1.5, h * .0052));
    gl.uniform1f(uAspect, h / w);
    gl.drawArrays(gl.POINTS, 0, COUNT);
  };
  raf = requestAnimationFrame(frame);
  return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", move); };
}

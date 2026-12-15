/* ZENTRIX Motion Engine: cada cena recebe --p (0 a 1) conforme a rolagem; voltar a rolagem desfaz. */
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const FRAMES = 100;

export function startEngine() {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;
  if (still) root.classList.add("still");

  const scenes = [...document.querySelectorAll<HTMLElement>("[data-scene]")];
  const dots = [...document.querySelectorAll<HTMLAnchorElement>(".dots a")];

  // quadros do ZEN: carregados aos poucos, só quando a cena está perto
  const imgs: HTMLImageElement[] = [];
  const load = (i: number) => {
    if (!imgs[i]) {
      imgs[i] = new Image();
      imgs[i].onload = () => schedule();
      imgs[i].src = `/assets/jornada/zen/${String(i).padStart(3, "0")}.webp`;
    }
    return imgs[i];
  };
  const zens = [...document.querySelectorAll<HTMLCanvasElement>("canvas[data-zen]")];
  const drawn = new WeakMap<HTMLCanvasElement, number>();
  const draw = (c: HTMLCanvasElement, p: number) => {
    const [a, b] = c.dataset.zen!.split(",").map(Number);
    const i = Math.round(a + (b - a) * (still ? 1 : p));
    const img = load(i);
    for (let k = Math.min(a, b); k <= Math.max(a, b); k++) load(k);
    if (!img.complete || !img.naturalWidth || drawn.get(c) === i) return;
    const g = c.getContext("2d")!;
    g.clearRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    drawn.set(c, i);
  };

  let queued = false;
  function frame() {
    queued = false;
    const vh = innerHeight;
    let current = 0;
    scenes.forEach((s, n) => {
      const r = s.getBoundingClientRect();
      if (r.top < vh * 0.5) current = n;
      if (r.bottom < -vh * 0.5 || r.top > vh * 1.5) return;
      const span = r.height - vh;
      const p = span > vh * 0.2 ? clamp(-r.top / span) : clamp((vh - r.top) / (vh + r.height) * 1.6);
      s.style.setProperty("--p", (still ? 1 : p).toFixed(4));
      s.style.setProperty("--out", (still ? 0 : clamp((vh * 1 - r.bottom) / vh)).toFixed(4));
      s.style.setProperty("--in", (still ? 1 : clamp((vh - r.top) / vh)).toFixed(4));
      s.querySelectorAll<HTMLCanvasElement>("canvas[data-zen]").forEach(c => draw(c, p));
    });
    dots.forEach((d, n) => d.classList.toggle("on", n === current));
    root.style.setProperty("--all", clamp(scrollY / (root.scrollHeight - vh)).toFixed(4));
  }
  function schedule() {
    if (!queued) { queued = true; requestAnimationFrame(frame); }
  }
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", () => { zens.forEach(c => drawn.delete(c)); schedule(); });

  // ponteiro: leve profundidade
  if (!still && matchMedia("(pointer: fine)").matches)
    addEventListener("pointermove", e => {
      root.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
      root.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
    }, { passive: true });

  schedule();
}

// Rain, petals, snow, dust, lightning, grain and haze. Light things on top of the picture; all of it
// stops when the page is hidden and almost all of it stops in reduced motion.
import { mulberry32 } from '../music/rng.js';

export function attachAtmosphere(world, scene, { o = 'l', reduced = false } = {}) {
  const host = world.querySelector('.w-atmos');
  const W = parseFloat(world.style.width); const H = parseFloat(world.style.height);
  const canvas = document.createElement('canvas');
  const k = Math.min(1.25, globalThis.devicePixelRatio || 1);
  canvas.width = Math.round(W * k); canvas.height = Math.round(H * k);
  canvas.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;`;
  host.appendChild(canvas);
  const x = canvas.getContext('2d');
  const rnd = mulberry32(99);
  const kind = scene.weather || null;
  const items = [];
  const count = kind === 'rain' ? 240 : kind === 'snow' ? 60 : kind === 'dust' ? 28 : 0;
  for (let i = 0; i < count; i++) items.push({ x: rnd() * W, y: rnd() * H, v: 0.4 + rnd() * 0.8, p: rnd() * 6.28, r: 0.6 + rnd() * 1.4 });
  const petals = scene.petals ? Array.from({ length: 26 }, () => ({ x: rnd() * W, y: rnd() * H, v: 12 + rnd() * 12, p: rnd() * 6.28, s: 3 + rnd() * 3 })) : [];
  const dust = Array.from({ length: 30 }, () => ({ x: rnd() * W, y: rnd() * H * 0.8, p: rnd() * 6.28, r: 0.6 + rnd() * 1.0, a: 0.15 + rnd() * 0.35 }));
  let raf = 0; let last = 0; let t = 0; let alive = true; let flashAt = 8 + rnd() * 6;

  function draw(dt) {
    x.setTransform(k, 0, 0, k, 0, 0);
    x.clearRect(0, 0, W, H);
    // rain on the glass: thin slanted streaks inside the windows' area
    if (kind === 'rain' || kind === 'storm') {
      x.save();
      if (scene.rain) { x.beginPath(); for (const [rx, ry, rw, rh] of scene.rain) { x.rect(rx, ry, rw, rh); } x.clip(); }
      x.strokeStyle = kind === 'storm' ? 'rgba(200,215,255,.32)' : 'rgba(190,205,240,.22)'; x.lineWidth = 1;
      for (const it of items) {
        it.y += (reduced ? 0 : dt * (kind === 'storm' ? 520 : 330) * it.v); it.x -= (reduced ? 0 : dt * 70 * it.v);
        if (it.y > H * (scene.rainBottom || 0.6)) { it.y = -20; it.x = rnd() * (W + 200); }
        x.beginPath(); x.moveTo(it.x, it.y); x.lineTo(it.x + 6, it.y - 18 * it.v); x.stroke();
      }
      x.restore();
    } else if (kind === 'snow') {
      x.fillStyle = 'rgba(231,238,245,.9)';
      for (const it of items) {
        if (!reduced) { it.y += dt * (14 + 16 * it.v); it.x += Math.sin(t * 0.8 + it.p) * dt * 14; }
        if (it.y > H * (scene.snowBottom || 0.6)) { it.y = -8; it.x = rnd() * W; }
        x.globalAlpha = 0.45 + 0.5 * it.v / 1.2; x.beginPath(); x.arc(it.x, it.y, it.r * 1.6, 0, 6.3); x.fill();
      }
      x.globalAlpha = 1;
    }
    for (const p of petals) {
      if (!reduced) { p.y += dt * p.v; p.x += Math.sin(t * 0.9 + p.p) * dt * 16 - dt * 4; p.p += dt * 0.5; }
      if (p.y > H * 0.7) { p.y = -10; p.x = rnd() * W; }
      x.save(); x.translate(p.x, p.y); x.rotate(Math.sin(t + p.p) * 0.9); x.fillStyle = 'rgba(240,184,194,.92)';
      x.beginPath(); x.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, 6.3); x.fill(); x.restore();
    }
    // dust motes: drifting up and right through the beams
    for (const d of dust) {
      if (!reduced) { d.x += dt * 3 + Math.sin(t * 0.6 + d.p) * dt * 3; d.y -= dt * 2.5; }
      if (d.y < H * 0.1 || d.x > W) { d.y = H * (0.5 + rnd() * 0.3); d.x = rnd() * W * 0.9; }
      x.fillStyle = `rgba(255,243,214,${d.a})`; x.beginPath(); x.arc(d.x, d.y, d.r, 0, 6.3); x.fill();
    }
  }
  function frame(now) {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    if (document.hidden) { last = now; return; }
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; t += dt;
    draw(dt);
    if (scene.lightning && !reduced) {
      flashAt -= dt;
      if (flashAt <= 0) { flashAt = 12 + rnd() * 8; const f = world.querySelector('.w-flash'); f.style.transition = 'opacity .15s ease-out'; f.style.opacity = '.35'; setTimeout(() => { f.style.transition = 'opacity .45s ease-in'; f.style.opacity = '0'; }, 160); host.dispatchEvent(new CustomEvent('thunder')); }
    }
  }
  if (reduced) { draw(0.016); } else raf = requestAnimationFrame(frame);
  return { destroy() { alive = false; cancelAnimationFrame(raf); } };
}

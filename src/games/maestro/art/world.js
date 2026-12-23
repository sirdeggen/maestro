// The world: one scene in design units (1024 x 768 or 768 x 1024), layered back to front, scaled
// to fill the screen (slice). Everything inside is positioned in design units, so the figures,
// the floor and the light stay together at every screen size.
import { SCENES } from './scenes/index.js';
import { bakeFloor } from './stagekit.js';
import { audreyFront, maestra, wren } from './characters.js';
import { audreyBack, chair, seated, standing, stand, PLAYER } from './players.js';
import { CAST } from '../../../cast.js';
import { uid } from './svg.js';
import { instrumentArt } from './instruments.js';
import { attachAtmosphere } from './atmosphere.js';

export const SIZES = { l: [1024, 768], p: [768, 1024] };

/** The frame of each standing figure: its viewBox, where its feet are and how tall its body is, in figure units. */
export const FRAME = {
  audrey: { vb: [-110, -24, 220, 470], feet: 412, body: 415 },
  wren: { vb: [-110, -24, 220, 470], feet: 412, body: 415 },
  maestra: { vb: [-140, -24, 280, 610], feet: 556, body: 560 },
  back: { vb: [-110, -24, 220, 470], feet: 412, body: 415 },
  seated: { vb: [-150, -34, 300, 460], feet: 392, body: 392 },
};

export function figureEl(kind, inner, { x, base, h, flip = false, cls = '' }) {
  const f = FRAME[kind] || FRAME.audrey;
  const k = h / f.body; const w = f.vb[2] * k; const hh = f.vb[3] * k;
  const el = document.createElement('div');
  el.className = `fig-box ${cls}`;
  const top = base - (f.feet - f.vb[1]) * k;
  el.style.cssText = `position:absolute;left:${x - w / 2}px;top:${top}px;width:${w}px;height:${hh}px;${flip ? 'transform:scaleX(-1);' : ''}`;
  el.innerHTML = `<svg viewBox="${f.vb.join(' ')}" width="${w}" height="${hh}" overflow="visible" aria-hidden="true">${inner}</svg>`;
  return el;
}

/**
 * The orchestra as a seating plan, three shallow tiers with a gap at the middle for the podium: strings in
 * front, the winds and brass behind them, the drums at the back, the harp and the piano at the sides.
 * x is a fraction of the stage's opening, 0 at the middle.
 */
const TIERS = {
  violin: [0, -0.34], cello: [0, -0.19], harp: [0, 0.24], piano: [0, 0.41],
  flute: [1, -0.27], clarinet: [1, -0.12], horn: [1, 0.12], trumpet: [1, 0.325],
  timpani: [2, -0.2], triangle: [2, 0.225],
};
export function seatPlan(stage, W, o, squeeze = 1) {
  const L = o === 'l';
  const openW = stage.spread / (L ? 0.38 : 0.4) * squeeze;
  const k = L ? 1 : 1.12;
  const out = {};
  for (const [id, [tier, t]] of Object.entries(TIERS)) {
    const scale = stage.s * (1.34 - tier * 0.1) * (id === 'piano' ? 1 : 1);
    out[id] = { x: stage.cx + t * openW, y: stage.y + (1 - tier) * 38 * k + 26 * k, s: scale, tier };
  }
  return out;
}

export function createWorld({ place, o = 'l', cast = [], seats = [], lamp = null, pose = {}, sceneOpts = {}, audreyBack: back = null, reduced = false, phone = false, edges = false } = {}) {
  const [W, H] = SIZES[o];
  const scene = (SCENES[place] || SCENES.hall)(W, H, o, sceneOpts);
  const el = document.createElement('div');
  el.className = `world place-${place}`;
  el.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0;`;
  const id = uid('w');
  el.innerHTML = `
    <svg class="w-back" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${scene.back}</svg>
    <canvas class="w-floor" style="position:absolute;left:0;top:${scene.floor.y0}px;width:${W}px;height:${H - scene.floor.y0}px"></canvas>
    <svg class="w-lightb" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${scene.lightBack || ''}</svg>
    <svg class="w-mid" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"></svg>
    <div class="w-figs"></div>
    <svg class="w-front" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${scene.foreground || ''}${scene.front}</svg>
    <svg class="w-light" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${scene.light}${(scene.glow || []).map((gl) => `<ellipse cx="${gl.x}" cy="${gl.y}" rx="${gl.r}" ry="${gl.r * 0.28}" fill="${gl.c}" opacity="${gl.a}" style="mix-blend-mode:screen"/>`).join('')}</svg>
    ${o === 'p' && !/hall/.test(place) ? `<div class="w-apron" style="position:absolute;left:0;right:0;top:${Math.round(scene.floorY + 34)}px;bottom:0;pointer-events:none;background:linear-gradient(180deg,rgba(7,5,10,0),rgba(7,5,10,.92) 62%,#07050A)"></div>` : ''}
    <div class="w-atmos"></div>
    <div class="w-tint" style="background:${scene.tint}"></div>
    <div class="w-flash"></div>`;
  for (const c of el.querySelectorAll('svg, canvas, .w-figs, .w-atmos, .w-tint, .w-flash')) { if (!c.style.position) c.style.cssText += 'position:absolute;left:0;top:0;'; }
  el.querySelector('.w-figs').style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;`;
  el.querySelector('.w-atmos').style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;pointer-events:none;`;
  el.querySelector('.w-tint').style.cssText += `width:${W}px;height:${H}px;mix-blend-mode:soft-light;pointer-events:none;`;
  el.querySelector('.w-flash').style.cssText += `width:${W}px;height:${H}px;background:#EAF1FF;opacity:0;pointer-events:none;`;
  const k = Math.min(1.5, (globalThis.devicePixelRatio || 1) * 1.0);
  try { bakeFloor(el.querySelector('canvas.w-floor'), { W, H, k, y1: H, ...scene.floor }); } catch (e) { /* the floor is decoration */ }
  const figs = el.querySelector('.w-figs');
  const state = { place, o, W, H, scene, el, figs, els: {}, atmos: null };

  const mid = el.querySelector('.w-mid');
  // In a story scene the players sit a little closer together so that Audrey and Maestra stand at the stage
  // edges and never hide a player; at the resting scene, the Hall and the concerts the plan is the full width.
  const L0 = o === 'l';
  const storyEdges = !scene.audrey && place !== 'dark-hall' && (edges || cast.some((c) => c.who === 'maestra'));
  state.plan = seatPlan(scene.stage, W, o, storyEdges ? (phone ? 0.44 : o === 'l' ? 0.72 : 0.6) : 1);
  state.drawSeats = (list, arriving = null, poses = {}) => {
    // players seated on the stage, in the middle ground, back row first
    const plan = state.plan;
    const order = Object.keys(plan).sort((a, b) => plan[a].y - plan[b].y);
    const empties = scene.emptyChairs ? order.filter((id) => !list.includes(id)).map((sid) => { const p = plan[sid]; return `<g transform="translate(${p.x} ${p.y}) scale(${p.s}) translate(0 -136)"><g transform="translate(0 256)">${chair()}</g></g>`; }).join('') : '';
    mid.innerHTML = empties + order.filter((id) => list.includes(id)).map((sid) => {
      const p = plan[sid]; const pose = poses[sid] || 'listen';
      const body = pose === 'glad' ? `<g transform="translate(0 -4)">${standing(sid, 'glad')}</g>` : `<g transform="translate(0 256)">${chair()}</g>${seated(sid, pose)}`;
      const core = `<g transform="translate(${p.x} ${p.y}) scale(${p.s}) translate(0 -392)">${body}</g>`;
      return arriving === sid ? `<g class="arrive">${core}</g>` : `<g data-seat="${sid}">${core}</g>`;
    }).join('');
  };
  state.drawSeats(seats);

  const place1 = (who, poseName, slot, opts = {}) => {
    const [sx0, base, h] = opts.at === 'podium' && scene.audrey ? [scene.audrey.x, scene.audrey.podiumTop ?? scene.audrey.base + 2, scene.audrey.h * 1.04] : slot;
    let sx = sx0;
    // in a chapter's own place she stands in the gap of the seating plan, on a small gold podium
    const gap = opts.at === 'gap' && !scene.audrey;
    let kind = 'audrey'; let inner = '';
    if (who === 'audrey') inner = audreyFront(poseName, { cast: CAST.audrey });
    else if (who === 'maestra') { kind = 'maestra'; inner = maestra(poseName); }
    else if (who === 'wren') { kind = 'wren'; inner = wren(poseName); }
    const edge = storyEdges && opts.at !== 'podium' ? (who === 'audrey' ? W * (L0 ? 0.14 : phone ? 0.285 : 0.19) : who === 'maestra' ? W * (L0 ? 0.86 : phone ? 0.725 : 0.81) : null) : null;
    if (edge != null) sx = edge;
    if (gap) sx = scene.stage.cx;
    const dim = opts.dim ? 'dim' : '';
    const fe = figureEl(kind, inner, { x: sx + (opts.dx || 0), base: base + (opts.dy || 0), h: h * (opts.scale || 1), cls: `who-${who} ${dim}` });
    const f = FRAME[kind]; const kk = h * (opts.scale || 1) / f.body; const F = (f.feet - f.vb[1]) * kk;
    const refl = fe.cloneNode(true); refl.classList.add('refl'); refl.style.cssText += `transform-origin:0 ${F}px;transform:scaleY(-1);opacity:.2;-webkit-mask-image:linear-gradient(to top,#000 0,transparent 42%);mask-image:linear-gradient(to top,#000 0,transparent 42%);pointer-events:none;`;
    const shadow = document.createElement('div');
    shadow.style.cssText = `position:absolute;left:${sx + (opts.dx || 0) - h * 0.2}px;top:${base + (opts.dy || 0) - h * 0.025}px;width:${h * 0.4}px;height:${h * 0.05}px;border-radius:50%;background:radial-gradient(ellipse,rgba(0,0,0,.55),transparent 70%);`;
    const wrap = document.createElement('div'); wrap.className = 'fig-wrap'; wrap.append(shadow, refl);
    if (gap) {
      const pw = h * 0.62; const ph = h * 0.07; const pod = document.createElement('div');
      pod.style.cssText = `position:absolute;left:${sx - pw / 2}px;top:${base - ph * 0.55}px;width:${pw}px;height:${ph}px;pointer-events:none;`;
      pod.innerHTML = `<svg viewBox="0 0 100 12" width="${pw}" height="${ph}" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12L6 0H94L100 12Z" fill="url(#gold)"/><path d="M6 0H94L97 4H3Z" fill="#fff" opacity=".28"/><rect x="0" y="9" width="100" height="3" fill="#000" opacity=".35"/></svg>`;
      wrap.append(pod);
    }
    wrap.append(fe);
    if (who === 'wren' && poseName === 'hiding') {
      // she stands half behind the big drum
      const drum = document.createElement('div'); const dw = h * 0.95;
      drum.style.cssText = `position:absolute;left:${sx - dw / 2 - h * 0.12}px;top:${base - dw * 0.78}px;width:${dw}px;height:${dw}px;pointer-events:none;`;
      drum.innerHTML = `<svg viewBox="-6 -8 112 116" width="${dw}" height="${dw}" overflow="visible" aria-hidden="true">${instrumentArt('timpani')}</svg>`;
      wrap.append(drum);
    }
    return wrap;
  };
  state.setCast = (list) => {
    figs.innerHTML = '';
    state.els = {};
    for (const c of list) {
      const slot = scene.slots[c.who]; if (!slot) continue;
      const fe = place1(c.who, c.pose || 'idle', slot, c);
      fe.dataset.who = c.who;
      figs.appendChild(fe);
      state.els[c.who] = fe;
    }
  };
  state.setCast(cast);
  // Audrey from behind, on the podium
  state.setBack = (poseName) => {
    state.backEl?.remove(); state.backEl = null;
    if (!poseName || !scene.audrey) return;
    const a = scene.audrey;
    const wrap = document.createElement('div'); wrap.className = 'fig-wrap back-wrap';
    const fe = figureEl('back', audreyBack(poseName, { cast: CAST.audrey }), { x: a.x, base: a.base, h: a.h, cls: 'who-audrey-back' });
    wrap.append(fe); figs.appendChild(wrap); state.backEl = wrap;
  };
  state.setBack(back);
  state.atmos = attachAtmosphere(el, scene, { o, reduced });
  state.destroy = () => state.atmos?.destroy();
  return state;
}

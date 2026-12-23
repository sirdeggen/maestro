// A listening concert. The recording plays at its own speed. The baton is silent: her hand's height sets how
// loud it is, a tap lights a ripple and pulses the sunburst, and the beam follows her finger. Nothing can fail.
// The Finale is her own orchestra, played live from the score with the ting where she put it.
import { UI, STORY } from '../story/script.js';
import { PIECES, pieceById } from '../pieces.js';
import { recordingById } from '../credits.js';
import { plate } from '../art/ui.js';
import { hallBase } from './hallbase.js';
import { createPlayer, chartOf, warm } from '../concert/player.js';
import { swellGain, markFor } from '../concert/conduct.js';
import { pulseAt } from '../concert/pulse.js';
import { FINALE } from '../puzzles/data.js';
import { finalePlan } from '../music/schedule.js';
import { mixerFor } from '../music/voices.js';

const MARKS = ['pp', 'p', 'mp', 'mf', 'f', 'ff'];

export function concertScreen(app, { piece: id, onDone }) {
  const live = id === 'aurelia';
  const pc = live ? null : pieceById(id); const rec = live ? null : recordingById(id);
  const chart = live ? null : chartOf(id);
  const screen = document.createElement('div'); screen.className = 'screen concert';
  const seats = app.seats();
  const box = hallBase(app, { sceneOpts: { mode: 'concert', gala: live }, back: 'conducting', seats });
  screen.appendChild(box.box);
  const ui = document.createElement('div'); ui.className = 'ui'; screen.appendChild(ui);
  app.addHome(ui);
  const top = document.createElement('div'); top.className = 'topbar'; top.innerHTML = `<span class="title">${live ? 'The Finale' : pc.title}</span>`;
  const right = document.createElement('div'); right.className = 'topright';
  const backBtn = plate({ label: UI.nav.back, icon: 'back', id: 'back', onPress: async () => { player?.stop?.(); app.synth.stop(); stopLoop(); app.set((s) => ({ ...s, beat: Math.max(0, s.beat - 1) })); const d = await import('../story/director.js'); d.show(app); } });
  right.appendChild(backBtn); top.appendChild(right); ui.appendChild(top);
  // dynamic lamps on the left edge
  const dyn = document.createElement('div'); dyn.className = 'dyn'; dyn.setAttribute('aria-hidden', 'true');
  dyn.innerHTML = [...MARKS].reverse().map((m, i) => `<span class="dl" data-k="${5 - i}"><i></i><b>${m}</b></span>`).join('');
  ui.appendChild(dyn);
  const dlamps = [...dyn.querySelectorAll('.dl')];
  const lightMark = (k) => dlamps.forEach((l) => l.classList.toggle('on', Number(l.dataset.k) === k));
  lightMark(3);
  // plaque and Thanks
  const plaque = document.createElement('div'); plaque.className = 'plaque';
  plaque.innerHTML = live ? `<b>${UI.concert.credit}</b><span>The Aurelia Finale</span><span>Played live, in this browser</span>` : `<b>${UI.concert.credit}</b><span>${pc.composer}</span><span>${pc.title}</span><span class="small">${rec.performer.split(';')[0]}</span>`;
  const thanks = plate({ label: 'Thanks', icon: 'star', id: 'thanks', onPress: () => openThanks() });
  const plaqueWrap = document.createElement('div'); plaqueWrap.className = 'plaque-wrap'; plaqueWrap.append(plaque);
  if (!live) right.prepend(thanks);
  const sheet = document.createElement('div'); sheet.className = 'concert-sheet'; ui.appendChild(sheet);
  sheet.appendChild(plaqueWrap);
  if (id === 'beethoven-fifth') { const l = document.createElement('div'); l.className = 'listenfor'; l.innerHTML = `<b>${UI.concert.listenCard}</b> the pause after the opening knocks.`; sheet.appendChild(l); }
  const hand = document.createElement('div'); hand.className = 'handhint'; hand.textContent = live ? UI.concert.finish : UI.concert.hand; ui.appendChild(hand);
  // on a phone the hint sits in the sheet under the picture, never over the players' heads
  const placeHand = () => { if (app.vw < 520) { if (hand.parentNode !== sheet) sheet.prepend(hand); } else if (hand.parentNode !== ui) ui.appendChild(hand); };
  placeHand();
  const status = document.createElement('div'); status.className = 'cstatus'; status.setAttribute('aria-live', 'polite'); status.hidden = true; ui.appendChild(status);
  const ribbon = document.createElement('div'); ribbon.className = 'ribbon'; ribbon.innerHTML = '<i></i>'; sheet.appendChild(ribbon);
  const beam = document.createElement('div'); beam.className = 'cbeam'; screen.appendChild(beam);
  const ripples = document.createElement('div'); ripples.className = 'ripples'; screen.appendChild(ripples);
  const plateRow = document.createElement('div'); plateRow.className = 'cplates'; sheet.appendChild(plateRow);

  let player = null; let state = 'idle'; let raf = 0; let startedAt = 0; let alive = true; let hasHeard = false;
  let gainV = 0.9; let seatPose = {}; let lastBar = 0; let finaleDur = 0;
  const beats = chart ? chart.beats : [];
  const rects = {};
  const setButtons = (list) => { plateRow.innerHTML = ''; for (const b of list) { plateRow.appendChild(b); if (b.dataset.id) rects[b.dataset.id] = b; } };
  const playBtn = () => plate({ label: UI.free.play, icon: 'play', kind: 'emerald', size: 'main', id: 'play', onPress: startPlay, cls: 'sheen' });
  const onwardBtn = () => plate({ label: UI.concertFail.on, icon: 'next', kind: 'emerald', id: 'continue', size: 'main', onPress: () => { app.hush(); onDone?.(); } });
  setButtons([playBtn()]);
  if (!live) warm(app, id);

  function openThanks() {
    const ov = document.createElement('div'); ov.className = 'overlay'; ov.dataset.id = 'thanksCard';
    const card = document.createElement('div'); card.className = 'card';
    card.innerHTML = `<h2>${pc.composer}</h2><div class="scroll"><p>${rec.title}</p><p>${rec.performer}</p><p class="hint">${rec.license}. ${rec.note}</p></div>`;
    const row = document.createElement('div'); row.className = 'row'; row.append(plate({ label: 'Close', icon: 'close', onPress: () => ov.remove() }));
    card.appendChild(row); ov.appendChild(card); screen.appendChild(ov);
  }

  // ---- starting --------------------------------------------------------------------------------------
  function startPlay() {
    app.unlock(); app.hush();
    if (state === 'playing') return;
    state = 'starting'; status.hidden = false; status.textContent = UI.concert.ready;
    setButtons([]);
    if (live) { startLive(); return; }
    player = createPlayer(app, id, { onEnd: finished, onFail: failed });
    player.start().then((ok) => { if (!alive) return; if (ok) begun(); else failed(); });
  }
  function begun() {
    state = 'playing'; status.hidden = true; startedAt = performance.now(); hand.hidden = false;
    // she can stop the music whenever she likes; Play starts it again from the beginning
    setButtons([plate({ label: 'Stop', icon: 'stop', id: 'stop', size: 'main', onPress: stopPlay })]);
    loop();
  }
  function stopPlay() {
    if (state !== 'playing') return;
    player?.stop?.(); app.synth.stop(); app.hush(); stopLoop(); lightRibbon(0); state = 'idle'; lastBar = 0;
    box.world.drawSeats(seats); hand.hidden = false;
    // Stop is never a dead end: she may go on without hearing the rest
    setButtons([playBtn(), onwardBtn()]);
  }
  function startLive() {
    // the live orchestra: schedule the whole piece at once on the shared mixer
    const ting = app.s.ting || 8;
    finaleDur = app.synth.finale(ting);
    begun();
    app.audio?.play?.((ctx, dest) => { try { const m = mixerFor(ctx, dest); m.hand.gain.value = 0.85; } catch { /* ignore */ } });
  }
  function failed() {
    if (!alive || state === 'ended') return;
    player?.stop(); stopLoop(); state = 'failed'; status.hidden = false; status.textContent = UI.concertFail.line;
    setButtons([
      plate({ label: UI.concertFail.retry, icon: 'again', id: 'retry', size: 'main', onPress: startPlay }),
      plate({ label: UI.concertFail.skip, icon: 'next', id: 'skip', size: 'main', onPress: () => { app.hush(); onDone?.(); } }),
    ]);
  }
  function finished() {
    if (!alive || state === 'ended') return;
    state = 'ended'; stopLoop(); lightRibbon(1);
    box.world.drawSeats(seats);
    const fact = live ? null : pc.fact;
    if (!hasHeard) { hasHeard = true; app.set((s) => ({ ...s, heard: s.heard.includes(id) ? s.heard : [...s.heard, id] })); }
    hand.hidden = true;
    status.hidden = false; status.textContent = fact || 'The last ting faded. The hall was very still.';
    if (fact) app.say(fact, 'narrator');
    setButtons([
      plate({ label: UI.concertFail.again, icon: 'again', id: 'again', size: 'main', onPress: () => { status.hidden = true; state = 'idle'; startPlay(); } }),
      onwardBtn(),
    ]);
  }

  // ---- the loop: progress, beat pulse, the players -------------------------------------------------------
  const fill = ribbon.querySelector('i');
  const lightRibbon = (f) => { fill.style.transform = `scaleX(${Math.max(0, Math.min(1, f))})`; };
  function sunPulse(v) {
    const w = box.world?.el; const g = w?.querySelector('.sunrays');
    if (g) { g.style.transform = `scale(${1 + 0.06 * v})`; g.style.filter = `brightness(${1 + 0.6 * v})`; }
    const b = w?.querySelector('.w-lightb'); if (b) b.style.opacity = String(0.72 + 0.28 * v);
  }
  function loop() {
    cancelAnimationFrame(raf);
    const tick = () => {
      if (!alive || state !== 'playing') return;
      raf = requestAnimationFrame(tick);
      if (document.hidden) return;
      if (live) {
        const t = (performance.now() - startedAt) / 1000; const bar = Math.min(16, Math.floor(t / (4 * 0.6)) + 1);
        lightRibbon(t / finaleDur);
        if (bar !== lastBar && bar <= 16) { lastBar = bar; const lv = FINALE.bars[bar - 1].levels; const poses = {}; for (const sid of seats) if (lv[sid] != null) poses[sid] = 'play'; box.world.drawSeats(seats, null, poses); }
        const b = (t / 0.6) % 1; sunPulse(b < 0.25 ? 1 - b * 4 : 0);
        if (t >= finaleDur) finished();
      } else {
        const t = player.time();
        lightRibbon(t / chart.duration);
        sunPulse(pulseAt(beats, t));
      }
    };
    raf = requestAnimationFrame(tick);
  }
  function stopLoop() { cancelAnimationFrame(raf); sunPulse(0); }

  // ---- the silent baton ---------------------------------------------------------------------------------------
  let dragging = false;
  const stageTop = () => 90; const stageH = () => Math.max(200, app.vh - 220);
  function hands(e) {
    const y = e.clientY; const from = Math.max(0, Math.min(1, (y - stageTop()) / stageH()));
    const g = swellGain(from); lightMark(markFor(from));
    if (live) app.audio?.play?.((ctx, dest) => { try { mixerFor(ctx, dest).hand.gain.setTargetAtTime(0.5 + 0.5 * (g - 0.35) / 0.65, ctx.currentTime, 0.12); } catch { /* ignore */ } });
    else player?.setGain?.(0.9 * g);
    beam.style.opacity = '1'; beam.style.left = `${e.clientX}px`;
    // the player under the beam lifts their head
    const hit = [...screen.querySelectorAll('g[data-seat]')].map((el) => ({ el, r: el.getBoundingClientRect() })).sort((a, b) => Math.abs((a.r.left + a.r.right) / 2 - e.clientX) - Math.abs((b.r.left + b.r.right) / 2 - e.clientX))[0];
    for (const el of screen.querySelectorAll('g[data-seat].lit')) el.classList.remove('lit');
    hit?.el.classList.add('lit');
  }
  screen.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button') || e.target.closest('.overlay')) return;
    dragging = true; hands(e);
    // a tap is a beat: a ripple of light at the fingertip and a pulse of the sunburst
    const r = document.createElement('i'); r.className = 'ripple'; r.style.left = `${e.clientX}px`; r.style.top = `${e.clientY}px`; ripples.appendChild(r); setTimeout(() => r.remove(), 900);
    if (state === 'playing') { sunPulse(1); setTimeout(() => sunPulse(0), 160); }
  });
  screen.addEventListener('pointermove', (e) => { if (dragging) hands(e); });
  const up = () => { dragging = false; beam.style.opacity = '0'; for (const el of screen.querySelectorAll('g[data-seat].lit')) el.classList.remove('lit'); };
  screen.addEventListener('pointerup', up); screen.addEventListener('pointercancel', up);
  app.ambient.set(null);
  return {
    el: screen,
    destroy() { alive = false; stopLoop(); player?.stop?.(); app.synth.stop(); box.destroy(); },
    resize(c) { box.resize(c); placeHand(); },
    info: () => ({ screen: 'concert', concert: { id, state } }),
    rect: (name) => (name === 'back' ? backBtn.getBoundingClientRect() : rects[name]?.getBoundingClientRect() || null),
    skip: () => onDone?.(),
  };
}
concertScreen.screenName = 'concert';

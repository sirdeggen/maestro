// The season programme: a Deco booklet. A page is printed after each concert and says who played, what
// she chose, and what the recording is. Her kept pieces and the thanks are the last pages.
import { PROGRAMME, UI, STORY } from '../story/script.js';
import { PIECES, pieceById } from '../pieces.js';
import { RECORDINGS, HALL_VOICES, recordingById } from '../credits.js';
import { VOICE_CREDIT } from '../../../sound.js';
import { plate, icon } from '../art/ui.js';
import { miniSun } from '../art/hud.js';
import { DESK_ROWS } from '../music/schedule.js';

const EMBLEMS = ['sun', 'fan', 'lyre', 'diamond', 'chevron', 'shell'];
const CHAPTER_PIECE = ['vivaldi-spring', 'mozart-nachtmusik', 'beethoven-fifth', 'chopin-nocturne', 'aurelia'];

export function programmeScreen(app, { back = 'title', page = 0 }) {
  const screen = document.createElement('div'); screen.className = 'screen programme';
  screen.innerHTML = '<div class="bg-wall"></div><div class="ui"><div class="topbar"><span class="title">The Programme</span><div class="topright"></div></div><div class="book"></div><div class="tabrow"></div></div>';
  const ui = screen.querySelector('.ui'); app.addHome(ui);
  const book = screen.querySelector('.book'); const tabrow = screen.querySelector('.tabrow');
  const backBtn = plate({ label: UI.nav.back, icon: 'back', id: 'back', onPress: async () => {
    if (back === 'rest') { const d = await import('../story/director.js'); d.show(app); } else if (back === 'hall') { const m = await import('./hall.js'); app.go(m.hallScreen, { back: 'title' }); } else { const m = await import('./title.js'); app.go(m.titleScreen, {}); }
  } });
  screen.querySelector('.topright').appendChild(backBtn);
  let creditIdx = 0;

  const printed = (k) => (k === 4 ? app.s.heard.includes('aurelia') : app.s.heard.includes(CHAPTER_PIECE[k]));
  const pages = [{ id: 'cover', label: 'Cover' }];
  for (let k = 0; k < 5; k++) if (printed(k)) pages.push({ id: `p${k + 1}`, label: String(k + 1), k });
  if (app.s.pieces.length) pages.push({ id: 'pieces', label: 'My pieces' });
  pages.push({ id: 'thanks', label: 'Thanks' });
  let cur = Math.max(0, Math.min(pages.length - 1, page));

  const choiceLine = (k) => {
    const c = app.s.choices; const m = app.s.mended;
    if (k === 0) return c.bow ? PROGRAMME.bow[m.bow ? 'point' : c.bow] : '';
    if (k === 1) return c.lamp ? PROGRAMME.lamp[c.lamp] : '';
    if (k === 2) return c.trumpet ? (c.trumpet === 'tell' && m.trumpet ? `${PROGRAMME.trumpet.tell} ${PROGRAMME.trumpet.mended}` : PROGRAMME.trumpet[c.trumpet]) : '';
    if (k === 3) return c.cold ? PROGRAMME.cold[c.cold] : '';
    return '';
  };
  function pageHtml(pg) {
    if (pg.id === 'cover') return `<div class="pg cover"><h1 class="display">${PROGRAMME.cover[0]}</h1><div class="sunbig">${miniSun(app.s.solved.length, { w: 300, h: 156 })}</div><p class="by">${PROGRAMME.cover[1]}</p></div>`;
    if (pg.k !== undefined) {
      const k = pg.k; const ch = STORY[k + 1];
      if (k === 4) {
        const t = app.s.ting; const tl = t === 16 ? PROGRAMME.finale.silence : PROGRAMME.finale.other(t || 8);
        return `<div class="pg"><div class="num">${k + 1}</div><h2 class="display">${ch.title}</h2><div class="comp">${ch.subtitle}</div><p>${PROGRAMME.finale.played}</p><p>${tl}</p><p class="by">${PROGRAMME.finale.closing}</p></div>`;
      }
      const pc = pieceById(CHAPTER_PIECE[k]); const rec = recordingById(CHAPTER_PIECE[k]);
      return `<div class="pg"><div class="num">${k + 1}</div><h2 class="display">${ch.title}</h2><div class="comp">${pc.composer}</div><p class="credit">${rec.title}. ${rec.performer}. ${rec.license}.</p><p>${choiceLine(k)}</p><p class="fact">${pc.fact}</p></div>`;
    }
    if (pg.id === 'pieces') {
      return `<div class="pg"><h2 class="display">My pieces</h2><div class="pieces">${app.s.pieces.map((pc, i) => `<div class="piece" data-i="${i}"><span class="emb">${icon(EMBLEMS[pc.emblem % 6])}</span><span class="pn">${UI.free.untitled.replace('{n}', pc.n)}</span><button type="button" class="pplay" data-id="play:${i}" aria-label="Play ${UI.free.untitled.replace('{n}', pc.n)}">${icon('play')}Play</button><button type="button" class="prem" data-id="remove:${i}" aria-label="Remove">${icon('remove')}${UI.free.remove}</button></div>`).join('')}</div></div>`;
    }
    const r = RECORDINGS[creditIdx];
    return `<div class="pg thanks"><h2 class="display">Thanks</h2><p><b>${r.composer}</b></p><p class="credit">${r.title}</p><p class="credit">${r.performer}</p><p class="credit">${r.license}. ${r.note}</p><div class="cnav"><button type="button" class="cprev" data-id="credit-prev" aria-label="Previous">${icon('back')}</button><button type="button" class="cnext" data-id="credit-next" aria-label="Next">${icon('next')}</button></div><p class="credit">${HALL_VOICES}</p><p class="credit">${VOICE_CREDIT}</p></div>`;
  }
  function render(turn = false) {
    const pgs = [];
    const L = app.o === 'l' && app.vw >= 900;
    if (L && cur > 0) pgs.push(pages[cur - 1]);
    pgs.push(pages[cur]);
    book.innerHTML = `<div class="spread${L ? ' two' : ''}">${pgs.map((pg, i) => `<div class="leaf${turn && i === pgs.length - 1 ? ' turn' : ''}">${pageHtml(pg)}</div>`).join('')}</div>`;
    tabrow.innerHTML = '';
    pages.forEach((pg, i) => { const t = plate({ label: pg.label, icon: null, id: `tab:${pg.id}`, onPress: () => { if (i === cur) return; cur = i; app.synth.ui('page'); render(true); } }); if (i === cur) t.classList.add('sel'); tabrow.appendChild(t); });
    book.querySelector('.cprev')?.addEventListener('pointerdown', (e) => { e.preventDefault(); creditIdx = (creditIdx + RECORDINGS.length - 1) % RECORDINGS.length; render(); });
    book.querySelector('.cnext')?.addEventListener('pointerdown', (e) => { e.preventDefault(); creditIdx = (creditIdx + 1) % RECORDINGS.length; render(); });
    book.querySelectorAll('.pplay').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); app.unlock(); app.synth.deskPiece(app.s.pieces[Number(b.dataset.id.slice(5))], { rows: DESK_ROWS }); }));
    book.querySelectorAll('.prem').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); const i = Number(b.dataset.id.slice(7)); app.set((s) => ({ ...s, pieces: s.pieces.filter((_, k) => k !== i) })); if (!app.s.pieces.length) { pages.splice(pages.findIndex((x) => x.id === 'pieces'), 1); cur = Math.min(cur, pages.length - 1); } render(); }));
  }
  render(true);
  app.ambient.set(null);
  return { el: screen, destroy() {}, resize() { render(); }, info: () => ({ screen: 'programme' }), rect: (name) => (name === 'back' ? backBtn.getBoundingClientRect() : screen.querySelector(`[data-id="${name}"]`)?.getBoundingClientRect() || null) };
}
programmeScreen.screenName = 'programme';

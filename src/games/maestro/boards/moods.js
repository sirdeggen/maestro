// P09: four scenes, each with a creature and two dials (speed and volume). A creature is content when its scene fits
// and restless when it does not. The scene's tune plays at the dials' settings whenever she touches a dial.
import { TEMPO, DYNAMICS } from '../music/theory.js';
import { LABELS } from '../story/script.js';
import { takenWords } from '../puzzles/check.js';
import { DETENT_BPM } from '../music/schedule.js';
import { dialEl } from './parts.js';

const WORDS = TEMPO.map((t) => t.word); const MARKS = DYNAMICS.map((d) => d.mark);
const VOICE = { lullaby: 'celesta', parade: 'trumpet', walk: 'clarinet', storm: 'violin' };

const SCENES = {
  lullaby: `<svg viewBox="0 0 200 130"><rect width="200" height="130" fill="#161033"/><circle cx="168" cy="26" r="14" fill="#F4E9D2"/><circle cx="174" cy="22" r="12" fill="#161033"/>${[[30, 20], [60, 36], [120, 16], [140, 40]].map(([x, y]) => `<path d="M${x} ${y}l2 5l5 2l-5 2l-2 5l-2-5l-5-2l5-2z" fill="#FFE9A8"/>`).join('')}<ellipse cx="100" cy="112" rx="64" ry="12" fill="#6E1426" stroke="#C9A24B" stroke-width="3"/><g class="cr"><g class="calm"><ellipse cx="100" cy="92" rx="42" ry="20" fill="#B8B2C4"/><circle cx="64" cy="94" r="17" fill="#B8B2C4"/><path d="M52 82L54 66L64 78M72 80L78 66L82 82" fill="#B8B2C4"/><path d="M56 96Q60 99 64 96M68 96Q72 99 76 96" stroke="#33200F" stroke-width="2" fill="none"/><path d="M136 94Q160 94 150 76" stroke="#B8B2C4" stroke-width="8" fill="none" stroke-linecap="round"/><text x="140" y="56" font-size="22" font-weight="700" fill="#E3C27A" class="zz">z z</text></g><g class="rest"><ellipse cx="100" cy="92" rx="38" ry="22" fill="#B8B2C4"/><circle cx="68" cy="78" r="17" fill="#B8B2C4"/><path d="M56 66L58 48L68 62M76 64L82 48L84 66" fill="#B8B2C4"/><circle cx="62" cy="78" r="4.4" fill="#fff"/><circle cx="74" cy="78" r="4.4" fill="#fff"/><circle cx="62" cy="79" r="2.4" fill="#33200F"/><circle cx="74" cy="79" r="2.4" fill="#33200F"/><path d="M134 90Q166 78 150 52" stroke="#B8B2C4" stroke-width="8" fill="none" stroke-linecap="round"/></g></g></svg>`,
  parade: `<svg viewBox="0 0 200 130"><rect width="200" height="130" fill="#2A1020"/><path d="M0 100H200V130H0Z" fill="#3D2619"/>${[20, 60, 100, 140, 180].map((x) => `<path d="M${x} 100V50l8-8v58" fill="#6E1426" stroke="#C9A24B" stroke-width="1.5"/>`).join('')}<g class="cr"><g class="calm"><g class="march"><path d="M82 70H118V100H82Z" fill="#6E1426" stroke="#C9A24B" stroke-width="2"/><path d="M90 100V118M108 100V118" stroke="#B8A890" stroke-width="7" stroke-linecap="round"/><circle cx="100" cy="56" r="16" fill="#C8B8A0"/><path d="M90 44L84 18M108 44L114 20" stroke="#C8B8A0" stroke-width="7" stroke-linecap="round"/><rect x="88" y="26" width="24" height="18" fill="#17121A" stroke="#C9A24B"/><circle cx="95" cy="56" r="2.4" fill="#33200F"/><circle cx="105" cy="56" r="2.4" fill="#33200F"/><path d="M96 63Q100 67 104 63" stroke="#33200F" fill="none" stroke-width="2"/><path d="M118 74L140 56" stroke="#F4E9D2" stroke-width="3" stroke-linecap="round"/></g></g><g class="rest"><g transform="rotate(-14 100 100)"><path d="M82 70H118V100H82Z" fill="#6E1426" stroke="#C9A24B" stroke-width="2"/><path d="M90 100V114M110 100L122 112" stroke="#B8A890" stroke-width="7" stroke-linecap="round"/><circle cx="100" cy="56" r="16" fill="#C8B8A0"/><path d="M90 44L76 22M108 44L122 30" stroke="#C8B8A0" stroke-width="7" stroke-linecap="round"/><rect x="82" y="34" width="24" height="18" fill="#17121A" stroke="#C9A24B" transform="rotate(-24 94 43)"/><circle cx="95" cy="56" r="3" fill="#33200F"/><circle cx="105" cy="56" r="3" fill="#33200F"/><path d="M96 66Q100 62 104 66" stroke="#33200F" fill="none" stroke-width="2"/></g></g></g></svg>`,
  walk: `<svg viewBox="0 0 200 130"><rect width="200" height="130" fill="#12364A"/><path d="M0 88H200V130H0Z" fill="#1E5A6E"/>${[20, 40, 170, 186].map((x) => `<path d="M${x} 110V60M${x + 4} 110V70" stroke="#2FA27C" stroke-width="4"/>`).join('')}<g class="cr"><g class="calm"><g class="stride"><path d="M96 100V60C96 40 110 34 122 38" stroke="#C9C6CF" stroke-width="8" fill="none" stroke-linecap="round"/><ellipse cx="94" cy="76" rx="26" ry="16" fill="#B8B6C2"/><circle cx="124" cy="38" r="7" fill="#C9C6CF"/><path d="M130 38L152 42" stroke="#E3C27A" stroke-width="4" stroke-linecap="round"/><path d="M88 90V118M100 90V118" stroke="#E3C27A" stroke-width="3"/></g></g><g class="rest"><path d="M96 100V60C96 40 110 34 122 38" stroke="#C9C6CF" stroke-width="8" fill="none" stroke-linecap="round"/><ellipse cx="94" cy="76" rx="26" ry="16" fill="#B8B6C2"/><circle cx="124" cy="38" r="7" fill="#C9C6CF"/><path d="M130 38L152 42" stroke="#E3C27A" stroke-width="4" stroke-linecap="round"/><path d="M94 90V118" stroke="#E3C27A" stroke-width="3"/><text x="150" y="30" font-size="26" font-weight="700" fill="#E3C27A">?</text></g></g></svg>`,
  storm: `<svg viewBox="0 0 200 130"><rect width="200" height="130" fill="#2B3247"/><path d="M0 40C30 20 60 50 90 30C120 14 160 44 200 24V0H0Z" fill="#46506A"/><path d="M120 30L106 62H124L112 94" stroke="#FFF0C0" stroke-width="3" fill="none"/><path d="M0 110Q50 96 100 110T200 110V130H0Z" fill="#12364A"/><g class="cr"><g class="calm"><g class="glide"><path d="M40 70Q70 50 100 66Q130 50 160 70Q130 62 100 76Q70 62 40 70Z" fill="#F4E9D2" stroke="#8A8A98" stroke-width="2"/><circle cx="100" cy="68" r="8" fill="#F4E9D2"/><path d="M106 68L116 71" stroke="#E3C27A" stroke-width="3"/></g></g><g class="rest"><g class="circ"><path d="M40 70Q70 50 100 66Q130 50 160 70Q130 62 100 76Q70 62 40 70Z" fill="#F4E9D2" stroke="#8A8A98" stroke-width="2"/><circle cx="100" cy="68" r="8" fill="#F4E9D2"/><path d="M106 68L116 71" stroke="#E3C27A" stroke-width="3"/></g></g></g></svg>`,
};
const TITLE = { lullaby: LABELS.moods.lullaby, parade: LABELS.moods.parade, walk: LABELS.moods.walk, storm: LABELS.moods.storm };

export function createBoard(ctx) {
  const { table, puzzle: p, synth } = ctx;
  const moods = p.data.moods;
  const root = document.createElement('div'); root.className = 'moods'; table.appendChild(root);
  const frames = moods.map((m) => {
    const f = document.createElement('div'); f.className = 'mood'; f.dataset.id = `mood:${m.id}`;
    f.innerHTML = `<div class="scene">${SCENES[m.id]}</div><div class="mtitle">${TITLE[m.id]}</div><div class="mdials"></div>`;
    const set = () => ctx.state.set[m.id];
    const play = () => { const [w, k] = set(); if (w && k) synth.mood(VOICE[m.id], DETENT_BPM[w], MARKS.indexOf(k) + 1); else if (w) synth.mood(VOICE[m.id], DETENT_BPM[w], 4); else if (k) synth.mood(VOICE[m.id], 92, MARKS.indexOf(k) + 1); };
    const tempo = dialEl({ label: LABELS.moods.speed, values: WORDS, index: 3, unset: true, id: `dial:${m.id}:tempo`, lanternText: LABELS.moods.taken, onChange: (i) => { ctx.commit({ mood: m.id, tempo: WORDS[i] }); play(); ctx.reaction('think'); } });
    const vol = dialEl({ label: LABELS.moods.volume, values: MARKS, index: 3, unset: true, id: `dial:${m.id}:vol`, onChange: (i) => { ctx.commit({ mood: m.id, mark: MARKS[i] }); play(); } });
    f.querySelector('.mdials').append(tempo, vol); root.appendChild(f);
    return { m, f, tempo, vol };
  });
  function layout(w, h, mode) {
    const cols = mode === 'L' ? 4 : 2; const rows = mode === 'L' ? 1 : 2;
    const small = mode === 'S';
    root.style.cssText = `position:absolute;inset:0;display:grid;grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},1fr);gap:${small ? 6 : 12}px;padding:${small ? 6 : 12}px;`;
    for (const { tempo, vol } of frames) { const ds = small ? 64 : 88; tempo.style.setProperty('--ds', `${ds}px`); vol.style.setProperty('--ds', `${ds}px`); }
  }
  function render() {
    const taken = takenWords(ctx.state.set);
    for (const { m, f, tempo, vol } of frames) {
      const [w, k] = ctx.state.set[m.id];
      tempo.set(w ? WORDS.indexOf(w) : 3, !w); vol.set(k ? MARKS.indexOf(k) : 3, !k);
      const fits = w && k && m.tempo.includes(w) && m.dyn.includes(k);
      f.classList.toggle('content', Boolean(fits)); f.classList.toggle('restless', Boolean(w && k && !fits));
      tempo.setLantern(Boolean(w && taken.has(w)));
    }
  }
  return {
    layout, render,
    hintRects(move) { const fr = frames.find((x) => x.m.id === move.mood); const tb = table.getBoundingClientRect(); const r = fr.f.getBoundingClientRect(); return { pieces: [], places: [{ x: r.left - tb.left, y: r.top - tb.top, w: r.width, h: r.height }] }; },
    hintSound(move) { const fr = frames.find((x) => x.m.id === move.mood); const w = move.tempo || ctx.state.set[move.mood][0] || fr.m.tempo[0]; const k = move.mark || ctx.state.set[move.mood][1] || fr.m.dyn[0]; synth.mood(VOICE[move.mood], DETENT_BPM[w], MARKS.indexOf(k) + 1); },
    action(move) {
      const fr = frames.find((x) => x.m.id === move.mood); const isTempo = move.tempo !== undefined;
      const dial = isTempo ? fr.tempo : fr.vol; const values = isTempo ? WORDS : MARKS; const target = values.indexOf(isTempo ? move.tempo : move.mark);
      const cur = ctx.state.set[move.mood][isTempo ? 0 : 1]; const idx = cur ? values.indexOf(cur) : 3; const unset = !cur;
      const n = values.length;
      let steps = unset ? ((target - 3 + n) % n || n) : ((target - idx + n) % n);
      const r = dial.knob.getBoundingClientRect();
      const right = steps <= values.length / 2;
      return { kind: 'tap', label: `${move.mood} ${isTempo ? 'speed' : 'volume'} to ${values[target]}`, at: { x: right ? r.right - 12 : r.left + 12, y: r.top + r.height / 2 }, repeat: right ? steps : values.length - steps };
    },
    rect(name) { return table.querySelector(`[data-id="${name}"]`)?.getBoundingClientRect() || null; },
    destroy() {},
  };
}

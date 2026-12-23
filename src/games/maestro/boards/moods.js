// P09: four scenes, each with a creature and two dials (speed and volume). A creature is content when its scene fits
// and restless when it does not. The scene's tune plays at the dials' settings whenever she touches a dial.
import { TEMPO, DYNAMICS } from '../music/theory.js';
import { LABELS } from '../story/script.js';
import { takenWords } from '../puzzles/check.js';
import { DETENT_BPM } from '../music/schedule.js';
import { dialEl } from './parts.js';

const WORDS = TEMPO.map((t) => t.word); const MARKS = DYNAMICS.map((d) => d.mark);
const VOICE = { lullaby: 'celesta', parade: 'trumpet', walk: 'clarinet', storm: 'violin' };

// Four deco posters: black, gold and one jewel colour each, with a fan of fine rays behind the creature and a
// stepped gold frame. Each has a calm picture (the scene fits) and a restless one (it does not).
const GOLD = '#C9A24B'; const GOLDHI = '#FFF0C0'; const INK = '#0B0A0C';
const rayFan = (cx, cy, n = 17) => Array.from({ length: n }, (_, i) => { const a = (Math.PI * (i + 0.5)) / n; return `<path d="M${cx} ${cy}L${(cx - Math.cos(a) * 240).toFixed(1)} ${(cy - Math.sin(a) * 240).toFixed(1)}" />`; }).join('');
const poster = (jewel, glow, inner, fx = 100, fy = 128) => `<svg viewBox="0 0 200 130" aria-hidden="true"><rect width="200" height="130" fill="${jewel}"/><radialGradient id="pg-${glow.slice(1)}" cx="0.5" cy="0.85" r="0.75"><stop offset="0" stop-color="${glow}" stop-opacity="0.55"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient><rect width="200" height="130" fill="url(#pg-${glow.slice(1)})"/><g stroke="${GOLD}" stroke-opacity="0.34" stroke-width="0.8">${rayFan(fx, fy)}</g>${inner}`
  + `<path d="M0 0H200V130H0Z M9 9V121H191V9Z" fill="${INK}" fill-rule="evenodd"/><path d="M9 9H191V121H9Z" fill="none" stroke="${GOLD}" stroke-width="1.6"/><path d="M13 13H187V117H13Z" fill="none" stroke="${GOLD}" stroke-width="0.6" stroke-opacity="0.7"/>`
  + [[9, 9, 1, 1], [191, 9, -1, 1], [9, 121, 1, -1], [191, 121, -1, -1]].map(([x, y, sx, sy]) => `<path d="M${x} ${y}h${12 * sx}v${3 * sy}h${-9 * sx}v${9 * sy}h${-3 * sx}Z" fill="${GOLD}"/>`).join('') + '</svg>';
const star = (x, y, r = 4) => `<path d="M${x} ${y - r}L${x + r * 0.28} ${y - r * 0.28}L${x + r} ${y}L${x + r * 0.28} ${y + r * 0.28}L${x} ${y + r}L${x - r * 0.28} ${y + r * 0.28}L${x - r} ${y}L${x - r * 0.28} ${y - r * 0.28}Z" fill="${GOLDHI}"/>`;
const SCENES = {
  lullaby: poster('#14215E', '#6E8CFF', `${[[34, 30], [62, 44], [128, 26], [150, 52], [46, 62]].map(([x, y], i) => star(x, y, 3 + (i % 2) * 2)).join('')}<circle cx="164" cy="34" r="15" fill="${GOLD}"/><circle cx="171" cy="30" r="13" fill="#14215E"/>`
    + `<path d="M40 112H160L152 120H48Z" fill="#7A1F36" stroke="${GOLD}" stroke-width="1.4"/>`
    + `<g class="cr"><g class="calm"><ellipse cx="102" cy="96" rx="50" ry="21" fill="${INK}" stroke="${GOLD}" stroke-width="2"/><path d="M70 90Q86 78 104 92Q122 78 140 92" fill="none" stroke="${GOLD}" stroke-width="1.6"/><path d="M74 100Q90 90 108 102Q126 90 144 102" fill="none" stroke="${GOLD}" stroke-opacity="0.6" stroke-width="1.2"/><circle cx="62" cy="96" r="17" fill="${INK}" stroke="${GOLD}" stroke-width="2"/><path d="M48 84L50 66L62 78M68 78L76 66L78 86" fill="${INK}" stroke="${GOLD}" stroke-width="1.8" stroke-linejoin="round"/><path d="M54 97Q58 101 62 97M66 97Q70 101 74 97" fill="none" stroke="${GOLDHI}" stroke-width="2" stroke-linecap="round"/><path d="M146 96Q172 96 162 76" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M146 96Q172 96 162 76" fill="none" stroke="${GOLD}" stroke-width="1.4"/><text x="134" y="62" font-size="20" font-weight="700" fill="${GOLDHI}" class="zz">z z</text></g>`
    + `<g class="rest"><ellipse cx="102" cy="98" rx="42" ry="22" fill="${INK}" stroke="${GOLD}" stroke-width="2"/><path d="M76 94Q90 84 104 96Q118 84 132 96" fill="none" stroke="${GOLD}" stroke-width="1.6"/><circle cx="70" cy="76" r="17" fill="${INK}" stroke="${GOLD}" stroke-width="2"/><path d="M56 64L56 44L68 58M76 58L86 44L84 66" fill="${INK}" stroke="${GOLD}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="63" cy="76" r="4.6" fill="${GOLDHI}"/><circle cx="77" cy="76" r="4.6" fill="${GOLDHI}"/><circle cx="63" cy="77" r="2.2" fill="${INK}"/><circle cx="77" cy="77" r="2.2" fill="${INK}"/><path d="M142 92L152 78L148 64L160 52" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M142 92L152 78L148 64L160 52" fill="none" stroke="${GOLD}" stroke-width="1.4" stroke-linejoin="round"/></g></g>`),
  parade: poster('#6E1426', '#FF7A8E', `<path d="M0 104H200V130H0Z" fill="${INK}" fill-opacity="0.7"/>${[26, 62, 138, 174].map((x) => `<path d="M${x} 104V54l9-9v59" fill="none" stroke="${GOLD}" stroke-width="1.4"/><path d="M${x} 54l9-9" stroke="${GOLDHI}" stroke-width="1.4"/>`).join('')}`
    + `<g class="cr"><g class="calm"><g class="march"><path d="M82 72H118V102H82Z" fill="${INK}" stroke="${GOLD}" stroke-width="2"/><path d="M100 72V102" stroke="${GOLD}" stroke-width="1.4"/>${[80, 88, 96].map((y) => `<circle cx="94" cy="${y}" r="1.8" fill="${GOLDHI}"/><circle cx="106" cy="${y}" r="1.8" fill="${GOLDHI}"/>`).join('')}<path d="M90 102V120M110 102V120" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M90 102V120M110 102V120" stroke="${GOLD}" stroke-width="1.2"/><ellipse cx="100" cy="58" rx="15" ry="17" fill="${INK}" stroke="${GOLD}" stroke-width="2"/><path d="M92 46L86 14M108 46L114 16" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M92 46L86 14M108 46L114 16" stroke="${GOLD}" stroke-width="1.4"/><path d="M86 38H114L110 26H90Z" fill="${INK}" stroke="${GOLD}" stroke-width="1.8"/><path d="M88 34H112" stroke="${GOLDHI}" stroke-width="2"/><circle cx="94" cy="58" r="2.4" fill="${GOLDHI}"/><circle cx="106" cy="58" r="2.4" fill="${GOLDHI}"/><path d="M96 66Q100 70 104 66" stroke="${GOLDHI}" fill="none" stroke-width="1.8"/><path d="M118 78L142 54" stroke="${GOLDHI}" stroke-width="3" stroke-linecap="round"/></g></g>`
    + `<g class="rest"><g transform="rotate(-14 100 104)"><path d="M82 72H118V102H82Z" fill="${INK}" stroke="${GOLD}" stroke-width="2"/><path d="M92 102V114M112 102L124 112" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><ellipse cx="100" cy="58" rx="15" ry="17" fill="${INK}" stroke="${GOLD}" stroke-width="2"/><path d="M92 46L74 22M108 46L124 32" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M92 46L74 22M108 46L124 32" stroke="${GOLD}" stroke-width="1.4"/><path d="M84 36L108 32L108 22L88 22Z" fill="${INK}" stroke="${GOLD}" stroke-width="1.8" transform="rotate(-24 96 30)"/><circle cx="94" cy="58" r="3.4" fill="${GOLDHI}"/><circle cx="106" cy="58" r="3.4" fill="${GOLDHI}"/><path d="M96 68Q100 63 104 68" stroke="${GOLDHI}" fill="none" stroke-width="1.8"/></g></g></g>`),
  walk: poster('#0C4A3F', '#4FD0A8', `<path d="M0 94H200V130H0Z" fill="${INK}" fill-opacity="0.55"/><path d="M0 98H200M0 106H200M0 116H200" stroke="${GOLD}" stroke-opacity="0.35" stroke-width="0.8"/>${[22, 36, 166, 180].map((x, i) => `<path d="M${x} 104V${52 + i * 3}" stroke="${GOLD}" stroke-width="2.4"/><path d="M${x} ${60 + i * 3}l6 -10" stroke="${GOLD}" stroke-width="1.4"/>`).join('')}`
    + `<g class="cr"><g class="calm"><g class="stride"><path d="M96 98V62C96 42 112 36 124 40" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M96 98V62C96 42 112 36 124 40" stroke="${GOLD}" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M70 82L98 70L120 84L96 92Z" fill="${INK}" stroke="${GOLD}" stroke-width="2" stroke-linejoin="round"/><path d="M78 82L98 76L112 84" fill="none" stroke="${GOLDHI}" stroke-width="1.2"/><circle cx="125" cy="40" r="7" fill="${INK}" stroke="${GOLD}" stroke-width="1.8"/><circle cx="127" cy="38" r="1.8" fill="${GOLDHI}"/><path d="M131 41L156 46" stroke="${GOLD}" stroke-width="3.4" stroke-linecap="round"/><path d="M88 92L84 122M102 92L112 120" stroke="${GOLD}" stroke-width="2.4" stroke-linecap="round"/></g></g>`
    + `<g class="rest"><path d="M96 98V62C96 42 112 36 124 40" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M96 98V62C96 42 112 36 124 40" stroke="${GOLD}" stroke-width="1.3" fill="none"/><path d="M70 82L98 70L120 84L96 92Z" fill="${INK}" stroke="${GOLD}" stroke-width="2" stroke-linejoin="round"/><circle cx="125" cy="40" r="7" fill="${INK}" stroke="${GOLD}" stroke-width="1.8"/><circle cx="127" cy="38" r="1.8" fill="${GOLDHI}"/><path d="M131 41L156 46" stroke="${GOLD}" stroke-width="3.4" stroke-linecap="round"/><path d="M96 92L96 122" stroke="${GOLD}" stroke-width="2.4" stroke-linecap="round"/><text x="152" y="30" font-size="26" font-weight="700" fill="${GOLDHI}">?</text></g></g>`, 100, 130),
  storm: poster('#34205E', '#A58BFF', `<path d="M0 40C30 24 60 50 90 32C120 16 160 44 200 26V0H0Z" fill="${INK}" fill-opacity="0.55" stroke="${GOLD}" stroke-opacity="0.5" stroke-width="1"/><path d="M128 26L112 64H130L116 100" fill="none" stroke="${GOLDHI}" stroke-width="3" stroke-linejoin="round"/>`
    + `<path d="M0 108H20V100H40V108H60V100H80V108H100V100H120V108H140V100H160V108H180V100H200V130H0Z" fill="${INK}" stroke="${GOLD}" stroke-width="1.2"/>`
    + `<g class="cr"><g class="calm"><g class="glide"><path d="M36 72Q68 48 100 68Q132 48 164 72Q132 64 100 80Q68 64 36 72Z" fill="${INK}" stroke="${GOLD}" stroke-width="2.2" stroke-linejoin="round"/><path d="M52 70Q76 58 98 70M148 70Q124 58 102 70" fill="none" stroke="${GOLDHI}" stroke-width="1"/><circle cx="100" cy="70" r="8.5" fill="${INK}" stroke="${GOLD}" stroke-width="2"/><path d="M107 69L119 72" stroke="${GOLD}" stroke-width="3.4" stroke-linecap="round"/><circle cx="103" cy="68" r="1.6" fill="${GOLDHI}"/></g></g>`
    + `<g class="rest"><g class="circ"><path d="M36 72Q68 48 100 68Q132 48 164 72Q132 64 100 80Q68 64 36 72Z" fill="${INK}" stroke="${GOLD}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="100" cy="70" r="8.5" fill="${INK}" stroke="${GOLD}" stroke-width="2"/><path d="M107 69L119 72" stroke="${GOLD}" stroke-width="3.4" stroke-linecap="round"/><circle cx="103" cy="68" r="1.6" fill="${GOLDHI}"/></g></g></g>`, 100, 130),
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

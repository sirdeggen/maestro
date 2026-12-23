// node docs/design/render.mjs  -> rewrites the generated blocks of docs/DESIGN.md from the data files.
import { readFileSync, writeFileSync } from 'node:fs';
import { INSTRUMENTS, TEMPO, DYNAMICS, tempoWord, COMPOSERS } from './music.mjs';
import { PUZZLES, FINALE } from './puzzles.mjs';
import { STORY, ARRIVE, PUZZLE_TEXT, HINTS, HINT_LABELS, UI, PAUSE, HALL, PROGRAMME, LABELS, CUE_WHY } from './story.mjs';
import { VIEWPORTS, boardArea, report, plateChecks } from './geometry.mjs';
import { solveSeating, solvePhrases, barLoud, cueIssues } from './solvers.mjs';

const WHO = { narrator: 'Narrator', maestra: 'Maestra', audrey: 'Audrey', wren: 'Wren' };
const line = (s) => (s.who === 'narrator' ? `- *${s.text}*` : `- **${WHO[s.who]}** (${s.pose || 'idle'}): ${s.text}`);
const stepMd = (s) => (s.arrive ? `- ARRIVE ${s.arrive}: *${ARRIVE[s.arrive]}*` : line(s));

function story() {
  const out = [];
  for (const ch of STORY) {
    const n = STORY.indexOf(ch);
    out.push(`#### ${n === 0 ? 'Prologue' : `Chapter ${n}`}: ${ch.title}${ch.subtitle ? ` (${ch.subtitle})` : ''}`);
    out.push(`Place: \`${ch.place}\`. Time: ${ch.time}. Weather: ${ch.weather}.${ch.piece ? ` Concert: \`${ch.piece}\`.` : ''}\n`);
    for (const b of ch.beats) {
      if (b.puzzle) { const p = PUZZLES.find((x) => x.id === b.puzzle); out.push(`**Puzzle ${p.id}** (${p.board}, difficulty ${p.diff}). Prompt: "${PUZZLE_TEXT[p.id].prompt}"\n`); continue; }
      if (b.concert) { out.push(`**Concert** \`${b.concert}\`\n`); continue; }
      if (b.rest) { out.push(`**Resting scene.** Caption: *${UI.rest.lines[b.rest]}*\n`); continue; }
      if (b.choice) {
        const c = b.choice;
        out.push(`**Choice \`${c.id}\`** (two equal buttons)`);
        c.before.forEach((s) => out.push(stepMd(s)));
        for (const o of c.options) { out.push(`- Button "${o.label}" (icon \`${o.icon}\`):`); o.after.forEach((s) => out.push('  ' + stepMd(s))); }
        if (c.mend) { out.push(`- Mend, any time later (button "${c.mend.label}" in the Hall):`); c.mend.after.forEach((s) => out.push('  ' + stepMd(s))); }
        out.push('');
        continue;
      }
      out.push(`**Scene \`${b.id}\`** (cast: ${b.cast.join(', ')}${b.when ? `; plays only if the ting went ${b.when.is ? 'in bar 16' : 'in any other bar'}` : ''})`);
      b.steps.forEach((s) => out.push(stepMd(s)));
      out.push('');
    }
  }
  return out.join('\n');
}

const grid = (p, placed) => {
  const rows = Math.max(...p.data.chairs.map((c) => c[0])); const cols = Math.max(...p.data.chairs.map((c) => c[1]));
  const at = {}; if (placed) for (const [id, [r, c]] of Object.entries(placed)) at[`${r},${c}`] = id;
  const lines = [];
  for (let r = rows; r >= 1; r--) lines.push(`row ${r}  ` + Array.from({ length: cols }, (_, i) => (at[`${r},${i + 1}`] || (placed ? '.' : '[ ]')).padEnd(9)).join(''));
  lines.push(`front  (columns 1..${cols} left to right, seen from the podium)`);
  return lines.join('\n');
};
const ruleText = (r) => ({
  fixed: `${r.id} has a marked chair at row ${r.at?.[0]}, column ${r.at?.[1]}`,
  row: `${r.id} sits in row ${r.row}`,
  familyRow: `${r.families?.join(' and ')} sit in row ${r.row}`,
  leftOf: `${r.a} sits somewhere left of ${r.b}, in the same row`,
  nextTo: `${r.a} sits right next to ${r.b}, on its left`,
  behind: `${r.a} sits directly behind ${r.b}`,
  adjacent: `${r.a} and ${r.b} sit side by side or front to back`,
  shadow: 'shadow: a loud player (horn, trumpet, timpani) shadows every chair behind it, and the chairs behind it to its left and right; nobody who is not loud may sit in a shadow',
  together: 'every family with two or more players is one connected group of chairs',
}[r.t]);

function puzzles() {
  const out = [];
  for (const p of PUZZLES) {
    const T = PUZZLE_TEXT[p.id];
    out.push(`#### ${p.id} · Chapter ${p.chapter} · ${p.board} · difficulty ${p.diff}/10`);
    out.push(`- **New idea:** ${p.idea}`);
    out.push(`- **Prompt (shown and spoken):** "${T.prompt}"`);
    out.push(`- **Fact line (said once on solving):** "${T.fact}"`);
    if (p.arrives) out.push(`- **Seat that arrives:** ${p.arrives} (${INSTRUMENTS[p.arrives].player}).`);
    const d = p.data;
    if (p.board === 'booths') {
      out.push(`- **Booths, left to right:** ${d.booths.join(', ')}. **Card tray, left to right:** ${d.cards.join(', ')}.`);
      out.push(`- **Stored solution:** booth ${d.booths.map((b, i) => `${i + 1}=${p.solution[i]}`).join(', ')}. Unique.`);
    }
    if (p.board === 'sort') {
      out.push(`- **Hoops:** ${d.hoops.join(', ')}. **Card tray:** ${d.cards.join(', ')}.`);
      out.push(`- **Stored solution:** ${Object.entries(p.solution).map(([h, ids]) => `${h}: ${ids.join(', ')}`).join('; ')}. Unique.`);
    }
    if (p.board === 'seating') {
      const sols = solveSeating(d);
      out.push(`- **Chairs:** ${d.chairs.length}; **tray:** ${d.players.join(', ')}.`);
      out.push('- **Rules:**'); d.rules.forEach((r) => out.push(`  - ${ruleText(r)}`));
      out.push(`- **Valid arrangements:** ${sols.length} (the checker accepts any of them). **Stored "show me" arrangement:**`);
      out.push('```\n' + grid(p, p.solution) + '\n```');
    }
    if (p.board === 'faders') {
      out.push(`- **Rules:** a soloist is heard when its effective level (level + carry) is at least ${d.margin} above the loudest other player; every accompanist plays at ${d.floor} (p) or louder${d.budget ? `; the sum of levels in a phrase stays within the budget ${d.budget.join(', ')} (the chandelier rattles above it)` : ''}${d.smooth != null ? `; a player never changes by more than ${d.smooth} steps between phrases` : ''}${d.rise ? `; phrase ${d.rise.to + 1} totals at least ${d.rise.by} more than phrase ${d.rise.from + 1} (a crescendo into the finish)` : ''}.`);
      out.push('- **Phrases:** ' + d.phrases.map((ph, i) => `${i + 1}. solo ${ph.solo} over ${ph.others.join(', ')}`).join('; ') + '.');
      const sols = solvePhrases(d);
      out.push(`- **Valid settings:** ${sols.length}. **Stored "show me" settings (levels, 1 = pp … 6 = ff):**`);
      out.push('```\n' + p.solution.map((s, i) => `phrase ${i + 1}: ` + Object.entries(s).map(([k, v]) => `${k} ${DYNAMICS[v - 1].mark}`).join(', ')).join('\n') + '\n```');
    }
    if (p.board === 'shelf') out.push(`- **Music boxes as first laid out (bpm):** ${d.boxes.join(', ')}. **Solution (slowest to fastest):** ${p.solution.map((b) => `${b} ${tempoWord(b)}`).join(' < ')}. Unique. The tune is phrase A of the Aurelia tune (section 7).`);
    if (p.board === 'moods') {
      out.push('- **Moods and what fits them:**'); d.moods.forEach((m) => out.push(`  - ${m.id}: tempo ${m.tempo.join(' / ')}; volume ${m.dyn.join(' / ')}`));
      out.push(`- **Rule:** no two moods use the same tempo word. **Valid settings:** 192. **Stored:** ${Object.entries(p.solution).map(([k, [t, dy]]) => `${k} ${t} ${dy}`).join('; ')}.`);
    }
    if (p.board === 'bars') {
      d.rounds.forEach((r, i) => out.push(`- **Round ${i + 1} (${r.name}):** beat strengths ${r.strength.join(' ')} (3 strong, 2 medium, 1 weak). Bar lines go before beats ${p.solution[i].join(', ')} (counting from 0). Unique.`));
    }
    if (p.board === 'form') {
      d.rounds.forEach((r, i) => out.push(`- **Round ${i + 1}:** ${r.slots} slots, cards ${r.cards.join(' ')}; rule: ${r.rule === 'home' ? 'first and last card are the home phrase' : 'the home phrase is the refrain in slots 1, 3 and 5'}. Valid: ${i === 0 ? 'A B A' : 'A B A C A and A C A B A'}.`));
      out.push('- **Cards:** A ends on C (home). B ends on G (away). C ends on E (nearly home). Notes in section 7.');
    }
    if (p.board === 'timeline') {
      out.push(`- **Portraits in the tray:** ${d.composers.join(', ')}. **Clue cards (each says who was born first):** ${d.clues.map((c) => `"${c.text}" (${c.before[0]} before ${c.before[1]})`).join(' ')}`);
      out.push(`- **Solution (oldest first):** ${p.solution.map((c) => `${COMPOSERS[c].name} (${COMPOSERS[c].born}–${COMPOSERS[c].died})`).join(' < ')}. Unique, derived from the clues by the verifier (it also checks every clue against the real years).`);
    }
    if (p.board === 'peel') {
      out.push(`- **Strips:** ${d.layers.join(', ')}. **Card tray (ten, all instruments):** ${d.cards.join(', ')}. A strip may be played alone. A card dropped on a strip is a guess: it stays only if it is that layer's instrument; otherwise it goes home after 0.9 s and the strip's lamp glows half if the card is at least from the same family.`);
      out.push(`- **Solution:** ${Object.entries(p.solution).map(([k, v]) => `${k}=${v}`).join(', ')}. Unique. Note tables in section 7 ("The chord").`);
    }
    if (p.board === 'cue') {
      const { loud, entries } = barLoud(FINALE);
      out.push('- **The finale, bar by bar** (level per player; "loud" = highest effective level; "enters" = players who begin in that bar):');
      out.push('```\nbar  loud  enters               verdict for Wren\'s ting at the start of this bar');
      for (let b = 1; b <= 16; b++) out.push(`${String(b).padStart(2)}   ${String(loud[b]).padStart(2)}    ${(entries[b].join('+') || '-').padEnd(19)}  ${cueIssues(FINALE, b).join('; ') || 'HEARD'}`);
      out.push('```');
      out.push('- **Rule:** the ting (triangle at level 5, +1 carry = 6) must beat the loudest other player by 2 in its bar, must not be below the loudest player in the next bar (its ring has faded to 4), may not land in or just before a bar where someone enters, and must be the last bar of a four-bar phrase (bars 4, 8, 12, 16). The ruler draws the four phrases as arches, so the ends can be seen.');
      out.push('- **Valid bars:** 8 and 16. Bar 16 is the silence after the last chord; the story marks it with its own scene.');
    }
    out.push('');
  }
  return out.join('\n');
}

function hints() {
  const out = ['| Board | ' + HINT_LABELS.join(' | ') + ' |', '|---|---|---|---|'];
  for (const [b, r] of Object.entries(HINTS)) out.push(`| ${b} | ${r.map((x) => x.replace(/\|/g, '/')).join(' | ')} |`);
  return out.join('\n');
}

function instruments() {
  const out = ['| Chair | Name | Family | Begins by | Carry | Loud | Player | Home note |', '|---|---|---|---|---|---|---|---|'];
  for (const [id, i] of Object.entries(INSTRUMENTS)) out.push(`| ${i.order} | ${i.name} | ${i.family} | ${i.how} | ${i.carry >= 0 ? '+' : ''}${i.carry} | ${i.loud ? 'loud' : '-'} | ${i.player} | MIDI ${i.home} |`);
  return out.join('\n');
}
function tempo() {
  return ['| Word | Beats per minute | Means |', '|---|---|---|', ...TEMPO.map((t) => `| ${t.word} | ${t.lo}–${t.hi} | ${t.means} |`)].join('\n') + '\n\n| Mark | Word | Means | Level |\n|---|---|---|---|\n' + DYNAMICS.map((d) => `| ${d.mark} | ${d.word} | ${d.means} | ${d.level} |`).join('\n');
}
function uiText() {
  const rows = [];
  rows.push(`Title: ${Object.entries(UI.title).map(([k, v]) => `${k} "${v}"`).join(', ')}.`);
  rows.push(`New game asks once: "${UI.newGameAsk.line}" Buttons "${UI.newGameAsk.keep}" and "${UI.newGameAsk.again}".`);
  rows.push(`Navigation labels: ${Object.values(UI.nav).join(', ')}. Toggles: ${UI.voice.on} / ${UI.voice.off}, ${UI.sound.on} / ${UI.sound.off}.`);
  rows.push(`Resting scene buttons: "${UI.rest.stay}", "${UI.rest.next}", "${UI.rest.play}"; after the finale "${UI.rest.again}" replaces "${UI.rest.next}".`);
  rows.push(`Concert: "${UI.concert.credit}", "${UI.concert.ready}", "${UI.concert.retry}", "${UI.concert.listenCard}", "${UI.concert.hand}", "${UI.concert.finish}".`);
  rows.push(`Hall: "${UI.hall.hint}", "${UI.hall.lamp}".`);
  rows.push(`Free play: ${Object.values(UI.free).join(' | ')}.`);
  rows.push(`Pause (once, after about three chapters in one sitting): "${PAUSE.lines.map((l) => l.text).join(' ')}" Buttons "${PAUSE.options.map((o) => o.label).join('" and "')}".`);
  rows.push(`Grown-ups: ${Object.values(UI.grownUps).join(' ')}`);
  return rows.map((r) => `- ${r}`).join('\n');
}

function geometry() {
  const out = ['| Viewport (worst-case insets) | top bar | stage strip | control strip | board area (w x h) |', '|---|---|---|---|---|'];
  for (const [id, v] of Object.entries(VIEWPORTS)) { const a = boardArea(v); out.push(`| ${id} | ${v.A} | ${v.B} | ${v.C ? v.C : 'in the top bar'} | ${a.w} x ${a.h} |`); }
  out.push('', '| Board | ' + Object.keys(VIEWPORTS).join(' | ') + ' |', '|---|' + Object.keys(VIEWPORTS).map(() => '---').join('|') + '|');
  const { rows } = report();
  for (const b of [...new Set(rows.map((x) => x.board))]) out.push(`| ${b} | ` + Object.keys(VIEWPORTS).map((vp) => { const x = rows.find((y) => y.board === b && y.vp === vp); return `${x.need} (${x.ok ? 'fits' : 'NO'})`; }).join(' | ') + ' |');
  out.push('', 'Plates and text, from the same script:', '');
  for (const c of plateChecks()) out.push(`- ${c.ok ? 'fits' : 'NO'}: ${c.what} (need ${Math.round(c.need)}, have ${Math.round(c.have)})`);
  return out.join('\n');
}
function hall() {
  const out = Object.entries(HALL.players).map(([id, t]) => `  - ${INSTRUMENTS[id].player === 'maestra' ? 'Maestra' : INSTRUMENTS[id].player === 'brandt' ? 'Mr. Brandt' : INSTRUMENTS[id].player[0].toUpperCase() + INSTRUMENTS[id].player.slice(1)} (${id}): "${t}"`);
  out.push('- Family arcs: ' + Object.entries(HALL.families).map(([f, t]) => `${f}: "${t}"`).join(' '));
  out.push(`- Sunburst: "${HALL.sunburst(0)}", "${HALL.sunburst(1)}", "${HALL.sunburst(9)}".`);
  return out.join('\n');
}
function programme() {
  const P = PROGRAMME;
  return [`- Cover: "${P.cover[0]}" and "${P.cover[1]}"`, `- Choice, chapter 1: bow "${P.bow.bow}"; point "${P.bow.point}"`, `- Lamp: Wren "${P.lamp.wren}"; clarinet "${P.lamp.clarinet}"`, `- Trumpet: ask "${P.trumpet.ask}"; tell "${P.trumpet.tell}"; after the mend "${P.trumpet.mended}"`, `- Cold: scarf "${P.cold.scarf}"; heat "${P.cold.heat}"`, `- Finale: "${P.finale.played}" "${P.finale.silence}" or "${P.finale.other(8)}" "${P.finale.closing}"`].join('\n');
}
function labels() {
  const L = LABELS;
  return [`- Tray: "${L.wings}". Hoops: ${Object.values(L.hoops).join(', ')}. Card back: "${L.cardBack}".`, `- Seating: "${L.seating.hear}", "${L.seating.rules}", edge labels "${L.seating.front}", "${L.seating.back}", "${L.seating.podium}".`, `- Faders: "${L.faders.hear}", "${L.faders.phrase(1)}" to "${L.faders.phrase(4)}", "${L.faders.tune}", "${L.faders.chandelier}".`, `- Shelf: ${L.shelf.ribbon.map((x) => `"${x}"`).join(', ')}, "${L.shelf.row}".`, `- Moods: ${['lullaby', 'parade', 'walk', 'storm'].map((m) => `"${L.moods[m]}"`).join(', ')}, dials "${L.moods.speed}" and "${L.moods.volume}", lantern "${L.moods.taken}".`, `- Bars: "${L.bars.play}", "${L.bars.one}", "${L.bars.strong}", "${L.bars.weak}". Form: "${L.form.play}", "${L.form.home}", "${L.form.slot(1)}".`, `- Timeline: "${L.timeline.left}" and "${L.timeline.right}". Peel: "${L.peel.strip('A')}", "${L.peel.all}", "${L.peel.cards}".`, `- Cue: "${L.cue.hear}", "${L.cue.flag}", "${L.cue.bar(8)}", arch label "${L.cue.arch}".`, '- Why the ting is lost, shown under the ruler:', ...Object.entries(CUE_WHY).map(([k, t]) => `  - ${k}: "${t}"`)].join('\n');
}
const blocks = { story, puzzles, hints, instruments, tempo, uiText, geometry, hall, programme, labels };
let doc = readFileSync(new URL('../DESIGN.md', import.meta.url), 'utf8');
for (const [name, fn] of Object.entries(blocks)) {
  const re = new RegExp(`(<!-- GEN:${name} -->)[\\s\\S]*?(<!-- /GEN:${name} -->)`);
  if (re.test(doc)) doc = doc.replace(re, `$1\n${fn().replace(/\$/g, '$$$$')}\n$2`);
}
writeFileSync(new URL('../DESIGN.md', import.meta.url), doc);
console.log('rendered', Object.keys(blocks).join(', '));

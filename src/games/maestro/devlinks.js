// Dev only: ?maestro=<screen> opens a screen directly, for the layout check and the look rounds.
// Query: maestro=title|story|board|concert|choice|rest|hall|programme|desk|grownups
//        &c=<chapter> &b=<beat> &p=<puzzle id> &seed=<all|none> to give her a fully built save.
import { freshSave } from './save.js';
import { PUZZLES } from './puzzles/data.js';
import { STORY } from './story/script.js';

export async function openDevLink(app) {
  const q = new URLSearchParams(location.search);
  const what = q.get('maestro'); if (!what) return;
  const chapter = Number(q.get('c') || 0); const beat = Number(q.get('b') || 0);
  if (q.get('seed') === 'all') app.set({ ...freshSave(), chapter: 5, beat: 11, reach: [5, 11], solved: PUZZLES.map((p) => p.id), heard: ['vivaldi-spring', 'beethoven-fifth', 'mozart-nachtmusik', 'chopin-nocturne', 'aurelia'], choices: { bow: 'point', lamp: 'wren', trumpet: 'ask', cold: 'scarf', 'bow-finale': 'share' }, ting: 16 });
  else if (q.get('seed') === 'mid') app.set({ ...freshSave(), chapter, beat, reach: [chapter, beat], solved: PUZZLES.filter((p) => p.chapter < chapter || (p.chapter === chapter && false)).map((p) => p.id) });
  else app.set({ chapter, beat, reach: [chapter, beat] });
  const open = async (path, name, params) => { const m = await import(path); app.go(m[name], params, { curtain: false }); };
  if (what === 'story') { const m = await import('./story/director.js'); app.set({ chapter, beat }); m.show(app, { curtain: false }); }
  else if (what === 'board') { const p = PUZZLES.find((x) => x.id === q.get('p')); const ch = STORY.findIndex((c) => c.beats.some((b) => b.puzzle === p.id)); const bi = STORY[ch].beats.findIndex((b) => b.puzzle === p.id); app.set({ chapter: ch, beat: bi, reach: [ch, bi] }); const m = await import('./story/director.js'); m.show(app, { curtain: false }); }
  else if (what === 'concert') { const id = q.get('piece') || 'vivaldi-spring'; open('./screens/concert.js', 'concertScreen', { piece: id, onDone: () => {} }); }
  else if (what === 'rest') { const ci = chapter; const rb = STORY[ci].beats.findIndex((b) => b.rest); app.set({ chapter: ci, beat: rb }); const m = await import('./story/director.js'); m.show(app, { curtain: false }); }
  else if (what === 'choice') { const ci = chapter; const cb = STORY[ci].beats.findIndex((b) => b.choice); app.set({ chapter: ci, beat: cb }); const m = await import('./story/director.js'); m.show(app, { curtain: false }); }
  else if (what === 'title') open('./screens/title.js', 'titleScreen', {});
  else if (what === 'hall') open('./screens/hall.js', 'hallScreen', { back: 'title' });
  else if (what === 'programme') open('./screens/programme.js', 'programmeScreen', { back: 'title', page: Number(q.get('page') || 0) });
  else if (what === 'desk') open('./screens/desk.js', 'deskScreen', { back: 'title' });
}

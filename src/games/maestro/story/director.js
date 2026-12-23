// Runs the story: decides which screen shows the current beat, and moves on from it. The save says
// where she is (chapter, beat); a beat is one scene, puzzle, concert, choice or resting scene.
import { STORY } from './script.js';
import { showsBeat } from '../save.js';
import { puzzleById } from '../puzzles/logic.js';
import { PUZZLE_TEXT } from './script.js';

export const beatOf = (s) => STORY[s.chapter].beats[s.beat];

/** Show the beat the save points at. */
export async function show(app, opts = {}) {
  const s = app.s;
  let b = beatOf(s);
  // skip beats that do not apply (the finale's two Wren scenes depend on the bar she chose)
  while (b && !showsBeat(b, s)) { app.set({ beat: s.beat + 1 }); b = beatOf(app.s); }
  const { chapter, beat } = app.s;
  const done = () => advance(app);
  if (b.puzzle) {
    const { boardScreen } = await import('../screens/board.js');
    return app.go(boardScreen, { puzzle: puzzleById(b.puzzle), onNext: () => show(app) }, opts);
  }
  if (b.concert) {
    const { concertScreen } = await import('../screens/concert.js');
    return app.go(concertScreen, { piece: b.concert, onDone: done }, opts);
  }
  if (b.choice) {
    const { choiceScreen } = await import('../screens/choice.js');
    return app.go(choiceScreen, { choice: b.choice, chapter, onDone: done }, opts);
  }
  if (b.rest) {
    const { restScreen } = await import('../screens/rest.js');
    return app.go(restScreen, { chapter, id: b.rest }, opts);
  }
  const { storyScreen } = await import('../screens/story.js');
  return app.go(storyScreen, { chapter, beat, onDone: done }, opts);
}

/** Move to the next beat (the story's own order) and show it. */
export function advance(app) {
  const { chapter, beat } = app.s;
  const last = STORY[chapter].beats.length - 1;
  if (beat < last) app.set({ beat: beat + 1, puzzle: null });
  else if (chapter === 0) app.set({ chapter: 1, beat: 0, puzzle: null });
  return show(app);
}

export function startChapter(app, chapter) {
  app.set({ chapter, beat: 0, puzzle: null });
  return show(app);
}

/** A puzzle was solved: it is saved at once, and the beat moves to the scene that follows. */
export function solved(app, puzzleId, extra = {}) {
  app.set((s) => {
    const list = s.solved.includes(puzzleId) ? s.solved : [...s.solved, puzzleId];
    const last = STORY[s.chapter].beats.length - 1;
    return { ...s, ...extra, solved: list, puzzle: null, beat: Math.min(last, s.beat + 1) };
  });
}
export const puzzleFact = (id) => PUZZLE_TEXT[id].fact;

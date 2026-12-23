// window.__sparkleTest (DESIGN.md 9.3): a small read-only hook so a play script can find what to do
// next. It copies; it never mutates, never navigates, never moves a piece.
export function installTestHook(app) {
  const hook = {
    version: 1,
    state() {
      const info = app.screen?.info?.() || {};
      const s = app.s;
      return {
        screen: app.confirming ? 'confirm' : (info.screen || app.screenName), busy: app.busy, chapter: s.chapter, beat: s.beat,
        canContinue: !(s.chapter === 0 && s.beat === 0 && !s.solved.length && !s.pieces.length && !s.heard.length),
        solvedCount: s.solved.length, rays: s.solved.length, seats: app.seats(),
        line: info.line || null, puzzle: info.puzzle || null, choice: info.choice || null, concert: info.concert || null,
      };
    },
    next() { return app.screen?.next?.() || null; },
    plan() { return app.screen?.plan?.() || []; },
    rect(name) {
      // a screen names its own controls; anything else with a data-id (a mend plate, the sunburst, the voice and sound plates) is found by it
      const r = app.screen?.rect?.(name) || (name === 'home' ? document.querySelector('.home')?.getBoundingClientRect() : null)
        || document.querySelector(`[data-id="${name}"]`)?.getBoundingClientRect();
      if (!r || !r.width) return null;
      return { x: r.x, y: r.y, w: r.width, h: r.height, cx: r.x + r.width / 2, cy: r.y + r.height / 2 };
    },
    solution() { return app.screen?.solution?.() || null; },
  };
  window.__sparkleTest = hook;
}

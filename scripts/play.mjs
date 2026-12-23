// The acceptance gate's play script (DESIGN.md 9.4). Real pointer input only, positions only from
// window.__sparkleTest, and it never taps Home (that leaves the origin and the gate counts it as an
// external request). The gate runs four cells of this in parallel, so nothing waits on a fixed sleep:
// every step polls the game's own state.
export async function play({ page, shot, reload, assert, tap, drag, viewport }) {
  const state = () => page.evaluate(() => window.__sparkleTest.state());
  const rect = (name) => page.evaluate((n) => window.__sparkleTest.rect(n), name);
  const sleep = (ms) => page.waitForTimeout(ms);
  const fail = async (msg) => { throw new Error(`${msg}: ${JSON.stringify(await state().catch(() => null)).slice(0, 400)}`); };
  async function until(test, what, ms = 9000) {
    const end = Date.now() + ms;
    for (;;) {
      const s = await state();
      const v = await test(s);
      if (v) return v === true ? s : v;
      if (Date.now() > end) await fail(`timed out waiting for ${what}`);
      await sleep(120);
    }
  }
  const settled = (s) => !s.busy;
  /** Tap the caption plate until the story hands over to something else. */
  async function readStory() {
    await until((s) => s.screen === 'story', 'a story scene', 12000);
    let last = ''; let stuck = 0;
    for (let i = 0; i < 80; i++) {
      const s = await until(settled, 'the curtain');
      if (s.screen !== 'story') return s;
      const key = s.line?.text || '';
      stuck = key === last ? stuck + 1 : 0; last = key;
      const p = await rect('plate');
      if (process.env.MX_DEBUG) console.log('tap', i, p && [p.cx | 0, p.cy | 0], key.slice(0, 30));
      if (p) await tap(p.cx, p.cy);
      await sleep(stuck > 3 ? 500 : 330);
    }
    return fail('the story did not end');
  }
  async function solveCurrent(label) {
    for (let i = 0; i < 24; i++) {
      const s = await until(settled, 'a settled board');
      if (s.puzzle?.done) break;
      const n = await page.evaluate(() => window.__sparkleTest.next());
      if (!n) { await sleep(200); continue; }
      if (n.kind === 'drag') await drag(n.from.x, n.from.y, n.to.x, n.to.y);
      else if (n.kind === 'tap') { for (let k = 0; k < (n.repeat || 1); k++) { await tap(n.at.x, n.at.y); await sleep(160); } }
      else await sleep(n.dueMs || 200);
      await sleep(450);
    }
    const end = await state();
    assert(end.puzzle?.done, `${label} did not finish`);
    await shot(label);
  }

  // 1. the title with no save
  await until((s) => s.screen === 'title', 'the title');
  await shot('title');
  assert(await rect('begin'), 'Begin is missing');
  assert(!(await rect('continue')), 'Continue must not show without a save');

  // 2. Begin, and the prologue
  const begin = await rect('begin');
  await tap(begin.cx, begin.cy);
  await readStory();

  // 3. two puzzles with their stories between
  await until((s) => s.screen === 'board' && s.puzzle?.id === 'P01', 'P01');
  await solveCurrent('p01');
  let nx = await rect('next'); assert(nx, 'Next is missing after P01'); await tap(nx.cx, nx.cy);
  await readStory();
  await until((s) => s.screen === 'board' && s.puzzle?.id === 'P02', 'P02');
  await solveCurrent('p02');
  const solved = (await state()).solvedCount;
  nx = await rect('next'); await tap(nx.cx, nx.cy);
  await readStory();

  // 4. one card placed in P03, then a reload in the middle of the puzzle
  await until((s) => s.screen === 'board' && s.puzzle?.id === 'P03', 'P03');
  const n = await page.evaluate(() => window.__sparkleTest.next());
  assert(n && n.kind === 'drag', 'P03 offers no drag');
  await drag(n.from.x, n.from.y, n.to.x, n.to.y);
  await until((s) => Object.values(s.puzzle?.placed?.hoops || {}).flat().length === 1, 'one card in a hoop', 6000);
  await shot('p03');
  await reload();
  await until((s) => s.screen === 'title', 'the title after reload');
  assert(await rect('continue'), 'Continue is missing after a reload');
  assert(!(await rect('begin')), 'Begin must not show with a save');
  const cont = await rect('continue'); await tap(cont.cx, cont.cy);
  const back = await until((s) => s.screen === 'board' && s.puzzle?.id === 'P03', 'P03 restored');
  assert(Object.values(back.puzzle.placed.hoops).flat().length === 1, 'the placed card was not restored');

  // 5. New game asks once, then starts over
  await reload();
  await until((s) => s.screen === 'title', 'the title for New game');
  const ng = await rect('newgame'); assert(ng, 'New game is missing'); await tap(ng.cx, ng.cy);
  await until((s) => s.screen === 'confirm', 'the New game question');
  await shot('confirm');
  const again = await rect('newgame-again'); await tap(again.cx, again.cy);
  const fresh = await until((s) => s.screen === 'story' && s.solvedCount === 0, 'a new story');
  assert(fresh.chapter === 0, 'New game did not return to the prologue');
  return { solved, continued: true, reset: true };
}

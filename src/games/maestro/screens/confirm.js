import { UI } from '../story/script.js';
import { plate } from '../art/ui.js';
import { miniSun } from '../art/hud.js';

/** "Begin again?" asked once, with a picture (the sunburst going dark) and the voice. */
export function openConfirm(app, screen, { onAgain }) {
  const ov = document.createElement('div'); ov.className = 'overlay'; ov.dataset.id = 'confirm';
  const card = document.createElement('div'); card.className = 'card confirm';
  card.innerHTML = `<div class="confirm-pic">${miniSun(Math.max(2, app.s.solved.length), { w: 240, h: 126, glow: false })}</div><p class="confirm-line">${UI.newGameAsk.line}</p>`;
  const row = document.createElement('div'); row.className = 'row';
  const close = () => { app.hush(); ov.remove(); app.confirming = false; };
  row.appendChild(plate({ label: UI.newGameAsk.keep, icon: 'keep', id: 'newgame-keep', size: 'main', onPress: close }));
  row.appendChild(plate({ label: UI.newGameAsk.again, icon: 'again', id: 'newgame-again', size: 'main', onPress: () => { close(); onAgain?.(); } }));
  card.appendChild(row); ov.appendChild(card); screen.appendChild(ov);
  app.confirming = true;
  app.say(UI.newGameAsk.line, 'narrator');
  // the sunburst goes dark, ray by ray
  const rays = [...card.querySelectorAll('.ray.on')]; rays.reverse().forEach((r, i) => { r.style.transition = 'fill 400ms'; setTimeout(() => { r.setAttribute('fill', '#2A2327'); }, 300 + i * 160); });
  return { close };
}

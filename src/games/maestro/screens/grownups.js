import { UI } from '../story/script.js';
import { plate } from '../art/ui.js';
import { RECORDINGS, HALL_VOICES } from '../credits.js';
import { VOICE_CREDIT } from '../../../sound.js';

/** The grown-ups note and the Thanks pages: what it teaches, one question, one thing to do away from the screen. */
export function openGrownups(app, screen) {
  const ov = document.createElement('div'); ov.className = 'overlay'; ov.dataset.id = 'grownups';
  const card = document.createElement('div'); card.className = 'card grown';
  const g = UI.grownUps;
  let tab = 'notes'; let credit = 0;
  const body = document.createElement('div'); body.className = 'scroll';
  const tabs = document.createElement('div'); tabs.className = 'tabs';
  const tNotes = plate({ label: 'Notes', icon: 'grown', onPress: () => { tab = 'notes'; render(); } });
  const tThanks = plate({ label: 'Thanks', icon: 'star', onPress: () => { tab = 'thanks'; render(); } });
  tabs.append(tNotes, tThanks);
  const foot = document.createElement('div'); foot.className = 'row';
  function render() {
    tNotes.classList.toggle('sel', tab === 'notes'); tThanks.classList.toggle('sel', tab === 'thanks');
    foot.innerHTML = '';
    if (tab === 'notes') {
      body.innerHTML = `<h2>Maestro</h2><p>${g.teaches}</p><p><b>${g.question}</b></p><p>${g.away}</p><p class="hint">${g.voice} ${VOICE_CREDIT}</p><p class="hint">${g.recordings} ${HALL_VOICES}</p>`;
    } else {
      const r = RECORDINGS[credit];
      body.innerHTML = `<h2>Thanks</h2><p><b>${r.composer}</b></p><p>${r.title}</p><p>${r.performer}</p><p class="hint">${r.license}. ${r.note}</p><p class="hint">${r.sourceUrl}</p>`;
      foot.append(plate({ label: 'Previous', icon: 'back', onPress: () => { credit = (credit + RECORDINGS.length - 1) % RECORDINGS.length; render(); } }), plate({ label: 'Next', icon: 'next', onPress: () => { credit = (credit + 1) % RECORDINGS.length; render(); } }));
    }
    foot.append(plate({ label: 'Close', icon: 'close', id: 'close', onPress: () => ov.remove() }));
  }
  card.append(tabs, body, foot); ov.appendChild(card); screen.appendChild(ov);
  render();
  return ov;
}

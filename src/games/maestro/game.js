// Maestro. mount(root, { audio, onHome }) builds the app and shows the title.
import './game.css';
import { createApp } from './app.js';
import { titleScreen } from './screens/title.js';
import { installTestHook } from './testhook.js';

export function mount(root, { audio, onHome } = {}) {
  const app = createApp(root, { audio, onHome });
  installTestHook(app);
  // dev only: ?maestro=<screen> opens a screen directly, for the layout check
  app.go(titleScreen, {}, { curtain: false });
  if (import.meta.env?.DEV) window.__mx = app;
  if (import.meta.env?.DEV) import('./devlinks.js').then((m) => m.openDevLink(app)).catch(() => {});
  return { destroy: () => app.destroy() };
}

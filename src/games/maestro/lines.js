// What the concert host says on each screen, and which lines to make ahead so the next tap
// speaks at once. No side effects.
import { INSTRUMENTS } from './instruments.js';
import { PIECES } from './pieces.js';

export const LINES = {
  lobby: 'Maestro. We listen, then we play along.',
  hall: 'Tap an instrument. Drag a finger to look around the stage.',
  conduct: 'Tap a steady beat. Lift your hand and the music swells.',
  book: 'Your program booklet.',
  bookEmpty: 'When a piece plays to the end, the composer sits in your program.',
};

/** What the speaker button reads on the Thanks card. */
export function creditLine(item) {
  return item ? `${item.composer}. ${item.license}. ${item.performer}.` : '';
}

/** The line said when a piece plays to the end. */
export function endLine(piece, mode) {
  if (!piece) return '';
  return mode === 'conduct' ? piece.led : piece.along;
}

/** A line's first sentence. The voice makes a line's first sentence on its own, first. */
export function leadSentence(text) {
  return String(text || '').split(/(?<=[.!?])\s+/u)[0];
}

// With several long lines on a screen, their first sentences are made before the rest of any
// of them, so whichever one is tapped starts soon; the rest is made while it plays.
function leadsFirst(lines) {
  return [...lines.map(leadSentence), ...lines];
}

/**
 * The lines the next taps on this screen will most likely say, most likely first. `line` is
 * what the speaker button reads now. Listing a line again costs nothing: the voice skips any
 * line it has already made, and makes a sentence shared by two lines once.
 */
export function linesAhead({ view = 'lobby', mode = 'play', piece = null, ended = false, finished = [], line = '', credits = [], creditIndex = 0 } = {}) {
  const hint = mode === 'conduct' ? LINES.conduct : '';
  let out = [line];
  if (view === 'lobby') out.push(LINES.conduct);
  else if (view === 'pick') out.push(hint);
  else if (view === 'hall') {
    // Fingers go to the instruments more than to the speaker: its hint for the stage comes last.
    out = [line === LINES.hall ? '' : line, ...leadsFirst(INSTRUMENTS.map((item) => item.line)), LINES.hall];
  }
  else if ((view === 'play' || view === 'conduct') && piece) {
    // Playing: the line at the end comes for sure, with no tap to wait for; the speaker line
    // only if it is tapped. Finished: the Program, where this composer's card waits, or Again.
    out = ended ? [line, piece.fact, hint] : [endLine(piece, mode), line, hint, piece.fact];
  } else if (view === 'book') {
    const done = PIECES.filter((item) => finished.includes(item.id));
    const last = done.find((item) => item.id === piece?.id);
    out.push(...leadsFirst((last ? [last, ...done.filter((item) => item !== last)] : done).map((item) => item.fact)));
  } else if (view === 'credits') {
    out.push(creditLine(credits[creditIndex + 1]));
  }
  return [...new Set(out.filter((text) => typeof text === 'string' && text.trim()))];
}

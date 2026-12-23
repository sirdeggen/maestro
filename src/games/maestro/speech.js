import { createVoice } from '../../sound.js';

/**
 * Words the voice says better spelled for the ear. Only the voice sees these; the cards never
 * change. Each was checked by rendering Maestro's lines in the concert host's voice (F3 at 0.85)
 * and transcribing the clips. As written, "Beethoven" on its own was heard as "Beat Oven",
 * "Chopin" as "Chope in" (and "Frederick Chulpin" in a sentence), "Maestro" as "Mastro", and
 * "CC BY-SA" as the letters "CCBYSA". "Sho-pan" beat "Show-pan", and "Share Alike" as two words
 * beat "ShareAlike", which was heard as "Sharia-like". Vivaldi, Mozart, Timpani and nocturnes
 * were heard right as written. "Frédéric" is already "Frederick" for every game.
 */
export const RESPELL = {
  Beethoven: 'Bay-toe-ven',
  Chopin: 'Sho-pan',
  Maestro: 'Mice-tro',
  'CC BY-SA': 'Creative Commons Attribution Share Alike',
  // Added for the story and the puzzles. Chosen for how the voice reads Italian and French words;
  // each should be confirmed by synthesising the line and transcribing it, as the four above were.
  Maestra: 'Mice-tra',
  Aurelia: 'Aw-ree-lee-ah',
  Vale: 'Vail',
  Nocturne: 'Nok-turn',
  Largo: 'Lar-go',
  Larghetto: 'Lar-get-oh',
  Adagio: 'Ah-dah-jo',
  Andante: 'On-dahn-tay',
  Moderato: 'Mod-er-ah-toe',
  Allegro: 'Ah-leg-roh',
  Vivace: 'Vee-vah-chay',
  Presto: 'Press-toe',
  pianissimo: 'pee-ah-nee-see-mo',
  fortissimo: 'for-tee-see-mo',
  crescendo: 'kreh-shen-doh',
  diminuendo: 'dim-in-yoo-en-doh',
  timpani: 'tim-puh-nee',
  'Mr.': 'Mister',
  Brandt: 'Brant',
};

/**
 * Maestro's voice: the shared neural voice with the concert host as narrator. Call speak()
 * inside the tap that asked for the line; a newer line or cancel() cuts off the one before.
 * speak() resolves { how, done } when the line ends or is cut off, and never rejects.
 */
export function createSpeech(audio = null) {
  const voice = createVoice({ audio, game: 'maestro' });
  return {
    speak: (text, { who = 'narrator' } = {}) => voice.speak(text, { who, respell: RESPELL }),
    /** Make these lines ahead, quietly; each call replaces the list before it. */
    prepare: (texts) => voice.prepare(texts || [], { respell: RESPELL }),
    cancel: () => voice.cancel(),
    destroy: () => voice.destroy(),
    status: () => voice.status(),
  };
}

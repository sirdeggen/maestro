/** The four excerpts. Facts are short and public. `home` is the key's home note (Hz) for the solo bell. */

export const PIECES = [
  {
    id: 'vivaldi-spring',
    composer: 'Antonio Vivaldi',
    familiar: 'Vivaldi',
    title: 'Spring',
    home: 659.25,
    detail: 'The Four Seasons · Allegro',
    lanes: ['Bass', 'Strings', 'Violins'],
    fact: 'Antonio Vivaldi lived in Venice. He wrote Spring so the violins could sound like birds waking up on a sunny morning.',
    along: 'You played along with Vivaldi.',
    led: 'You conducted Vivaldi.',
  },
  {
    id: 'beethoven-fifth',
    composer: 'Ludwig van Beethoven',
    familiar: 'Beethoven',
    title: 'Fifth Symphony',
    home: 523.25,
    detail: 'Symphony No. 5 · opening',
    lanes: ['Strings', 'Winds', 'Brass'],
    fact: 'Ludwig van Beethoven began this symphony with a knock: short, short, short, long. He kept writing music even when his hearing faded.',
    along: 'You played along with Beethoven.',
    led: 'You conducted Beethoven.',
  },
  {
    id: 'mozart-nachtmusik',
    composer: 'Wolfgang Amadeus Mozart',
    familiar: 'Mozart',
    title: 'Night Music',
    home: 783.99,
    detail: 'Eine kleine Nachtmusik · Allegro',
    lanes: ['Bass', 'Ensemble', 'Violins'],
    fact: 'Wolfgang Amadeus Mozart wrote this little night music for a small group of strings. The tune is bright enough to hum.',
    along: 'You played along with Mozart.',
    led: 'You conducted Mozart.',
  },
  {
    id: 'chopin-nocturne',
    composer: 'Frédéric Chopin',
    familiar: 'Chopin',
    title: 'Nocturne',
    home: 622.25,
    detail: 'Nocturne in E-flat · Op. 9 No. 2',
    lanes: ['Low keys', 'Middle', 'High keys'],
    fact: 'Frédéric Chopin wrote piano songs for the night, called nocturnes. This one rocks softly, like a boat on calm water.',
    along: 'You played along with Chopin.',
    led: 'You conducted Chopin.',
  },
];

export const PIECE_IDS = PIECES.map((piece) => piece.id);

export function pieceById(id) {
  return PIECES.find((piece) => piece.id === id) || null;
}

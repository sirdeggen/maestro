/** The four excerpts. Facts are short and public. */

export const PIECES = [
  {
    id: 'vivaldi-spring',
    composer: 'Antonio Vivaldi',
    familiar: 'Vivaldi',
    title: 'Spring',
    detail: 'The Four Seasons · Allegro',
    fact: 'Antonio Vivaldi lived in Venice. He wrote Spring so the violins could sound like birds waking up on a sunny morning.',
  },
  {
    id: 'beethoven-fifth',
    composer: 'Ludwig van Beethoven',
    familiar: 'Beethoven',
    title: 'Fifth Symphony',
    detail: 'Symphony No. 5 · opening',
    fact: 'Ludwig van Beethoven began this symphony with a knock: short, short, short, long. He kept writing music even when his hearing faded.',
  },
  {
    id: 'mozart-nachtmusik',
    composer: 'Wolfgang Amadeus Mozart',
    familiar: 'Mozart',
    title: 'Night Music',
    detail: 'Eine kleine Nachtmusik · Allegro',
    fact: 'Wolfgang Amadeus Mozart wrote this little night music for a small group of strings. The tune is bright enough to hum.',
  },
  {
    id: 'chopin-nocturne',
    composer: 'Frédéric Chopin',
    familiar: 'Chopin',
    title: 'Nocturne',
    detail: 'Nocturne in E-flat · Op. 9 No. 2',
    fact: 'Frédéric Chopin wrote piano songs for the night, called nocturnes. This one rocks softly, like a boat on calm water.',
  },
];

export const PIECE_IDS = PIECES.map((piece) => piece.id);

export function pieceById(id) {
  return PIECES.find((piece) => piece.id === id) || null;
}

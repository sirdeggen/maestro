/** Orchestra seats the hall can tap. Explanations are spoken and shown. */

export const INSTRUMENTS = [
  {
    id: 'violin',
    name: 'Violin',
    family: 'Strings',
    line: 'The violin is in the string family. A bow rubs the strings and they sing a high, bright song from the front of the orchestra.',
    place: { x: -1.55, z: 0.35 },
  },
  {
    id: 'cello',
    name: 'Cello',
    family: 'Strings',
    line: 'The cello is in the string family. You hold it between your knees, and its warm low voice sits in the front row.',
    place: { x: -0.35, z: 0.85 },
  },
  {
    id: 'flute',
    name: 'Flute',
    family: 'Woodwinds',
    line: 'The flute is a woodwind. You blow across a hole, the way you blow across a bottle, from the middle of the orchestra.',
    place: { x: 0.45, z: -0.45 },
  },
  {
    id: 'clarinet',
    name: 'Clarinet',
    family: 'Woodwinds',
    line: 'The clarinet is a woodwind with a small reed that buzzes when you blow. It sits beside the flutes and can whisper or sound bright.',
    place: { x: 1.4, z: -0.25 },
  },
  {
    id: 'horn',
    name: 'French horn',
    family: 'Brass',
    line: 'The French horn is brass. The player buzzes into a coiled tube, with one hand in the bell, from farther back at the side.',
    place: { x: 2.2, z: -1.25 },
  },
  {
    id: 'timpani',
    name: 'Timpani',
    family: 'Percussion',
    line: 'Timpani are big drums in the percussion family. A mallet taps the skin, the note can be tuned, and they sit at the back.',
    place: { x: -0.15, z: -1.85 },
  },
  {
    id: 'piano',
    name: 'Piano',
    family: 'Keyboard',
    line: 'The piano is a keyboard. A tiny hammer taps a string when you press a key. It often sits at the side of the stage.',
    place: { x: -2.75, z: -0.2 },
  },
  {
    id: 'harp',
    name: 'Harp',
    family: 'Strings',
    line: 'The harp is in the string family. You pluck the strings with your fingers and they shimmer, from the side near the other strings.',
    place: { x: 2.65, z: 0.55 },
  },
];

export function instrumentById(id) {
  return INSTRUMENTS.find((item) => item.id === id) || null;
}

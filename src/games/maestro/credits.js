/**
 * Performance licenses, checked one recording at a time.
 * The composition being old is not the license. Each note below is about
 * the recording we ship.
 */

export const RECORDINGS = [
  {
    id: 'vivaldi-spring',
    file: 'vivaldi-spring.mp3',
    title: 'The Four Seasons, Concerto No. 1 in E major, RV 269 “Spring” — I. Allegro (opening excerpt)',
    composer: 'Antonio Vivaldi',
    performer: 'John Harrison, violin; Robert Turizziani, conductor; Wichita State University Chamber Players',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Vivaldi_-_Four_Seasons_1_Spring_mvt_1_Allegro_-_John_Harrison_violin.oga',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    note: 'Live performance on 6 February 2000 at Wiedemann Recital Hall, Wichita State University. John Harrison released the recording under Creative Commons Attribution-ShareAlike. This game uses the opening excerpt.',
  },
  {
    id: 'beethoven-fifth',
    file: 'beethoven-fifth.mp3',
    title: 'Symphony No. 5 in C minor, Op. 67 — I. Allegro con brio (opening excerpt)',
    composer: 'Ludwig van Beethoven',
    performer: 'Skidmore College Orchestra',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Ludwig_van_Beethoven_-_symphony_no._5_in_c_minor,_op._67_-_i._allegro_con_brio.ogg',
    license: 'Public domain',
    licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
    note: 'The orchestra released this performance into the public domain, via Musopen. The excerpt keeps both opening knocks, then joins the music that follows so the long rests between them are shorter.',
  },
  {
    id: 'mozart-nachtmusik',
    file: 'mozart-nachtmusik.mp3',
    title: 'Serenade No. 13 in G major, K. 525 “Eine kleine Nachtmusik” — I. Allegro (opening excerpt)',
    composer: 'Wolfgang Amadeus Mozart',
    performer: 'Advent Chamber Orchestra; Roxanna Pavel Goldstein, musical director',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Mozart_-_Eine_kleine_Nachtmusik_-_1._Allegro.ogg',
    license: 'CC BY-SA 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/',
    note: 'From the 2005–06 season, shared by the Al Goldstein collection (ibiblio) under the EFF Open Audio License, which Commons records as CC BY-SA 2.0. This game uses the opening excerpt.',
  },
  {
    id: 'chopin-nocturne',
    file: 'chopin-nocturne.mp3',
    title: 'Nocturne No. 2 in E-flat major, Op. 9 No. 2 (opening excerpt)',
    composer: 'Frédéric Chopin',
    performer: 'Frank Levy, piano',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Nocturneop9no2-.ogg',
    license: 'Public domain',
    licenseUrl: 'https://creativecommons.org/licenses/publicdomain/',
    note: 'Recorded for Musopen’s Set Chopin Free project and released into the public domain. The file on Wikimedia Commons carries the Creative Commons Public Domain Dedication. This game uses the opening of the nocturne.',
  },
];

export const HALL_VOICES = 'The little instrument sounds in the hall are made in this browser. They are not recordings.';

export function recordingById(id) {
  return RECORDINGS.find((item) => item.id === id) || null;
}

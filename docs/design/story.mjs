// Every word the game says or shows, in final wording. who: narrator | maestra | audrey | wren.
// Voices: narrator and maestra use the narrator voice (maestro: F3, speed 0.78); audrey uses 'audrey';
// wren uses 'bella' (the F5 child voice). Narration shows as a caption, speech with a portrait and name.
// {tokens} are filled from data by the game (names, marks, words). Pose names are in DESIGN.md section 6.

const N = (text, extra = {}) => ({ who: 'narrator', text, ...extra });
const M = (text, pose = 'speaking') => ({ who: 'maestra', text, pose });
const A = (text, pose = 'idle') => ({ who: 'audrey', text, pose });
const W = (text, pose = 'idle') => ({ who: 'wren', text, pose });

export const ARRIVE = {
  violin:   'Mia came out of the wings with her violin. She took the first chair.',
  cello:    'Luke carried in his cello and sat down beside Mia.',
  harp:     'Bella slid her harp into its corner, and it hummed hello.',
  flute:    'Olivia took the flute chair. Her stand wobbled, then held.',
  clarinet: 'Hugh sat down with his clarinet, right behind the flute.',
  horn:     'Tristan carried in the horn, round and shining, and found his place.',
  trumpet:  'Mr. Brandt took the trumpet chair. He kept it at a whisper, for now.',
  timpani:  'Daddy rolled in the timpani, very slowly, at a proper largo.',
  piano:    'Maestra Vale sat at the piano. "Tonight I am only a player," she said.',
  triangle: 'Wren stepped out from behind the drum and held up her triangle.',
};

export const STORY = [
  {
    id: 'prologue', title: 'The Dark Hall', place: 'dark-hall', time: 'evening', weather: 'dry',
    beats: [
      { id: 'open', cast: ['audrey', 'maestra'], steps: [
        N('Aurelia Hall stood dark and still.'),
        N('Tomorrow the season would open. Tonight, every chair was empty.'),
        M('Welcome, Audrey. Mind the third step.'),
        A('It is very big in here.'),
        M('It is. It needs a conductor, and my arms are tired.', 'speaking'),
        A('But I cannot play anything.', 'thinking'),
        M('Splendid. A conductor makes no sound at all.', 'laughing'),
        M('She keeps the time, and she makes room.'),
        M('Everything the hall hears comes from someone else.'),
        N('Maestra Vale put the baton in Audrey\'s hand. It weighed almost nothing.'),
        M('Your first job is the hardest one. Listen.'),
      ] },
    ],
  },
  {
    id: 'spring', title: 'Spring', subtitle: 'Antonio Vivaldi', piece: 'vivaldi-spring',
    place: 'dusk-stage', time: 'blue dusk', weather: 'spring rain, blossom petals at the stage door',
    beats: [
      { id: 'open', cast: ['audrey', 'maestra'], steps: [
        N('Spring rain tapped on the high windows.'),
        M('Close your eyes, Audrey. What do you hear?'),
        A('Rain. And the old hall, creaking.', 'listening'),
        M('Good ears. Now listen for someone hiding in the velvet.'),
      ] },
      { puzzle: 'P01' },
      { id: 'p01', cast: ['audrey', 'maestra'], steps: [
        M('Violin and drum. You found them without looking.'),
        { arrive: 'violin' },
      ] },
      { puzzle: 'P02' },
      { id: 'p02', cast: ['audrey', 'maestra', 'wren'], steps: [
        M('Plucked, blown or bowed. Each one begins in its own way.'),
        { arrive: 'cello' },
        N('Far at the back, something went ting. Very softly.', { hears: 'triangle' }),
        A('Who is there?', 'listening'),
        N('Nobody answered. A flash of copper hair slipped behind the big drum.'),
        M('That is Wren. She is shy, and she plays the triangle.'),
        M('Some people need a little room before they come forward. We can wait.'),
      ] },
      { puzzle: 'P03' },
      { id: 'p03', cast: ['audrey', 'maestra'], steps: [
        M('Bow, pluck, breath, strike. Four ways to begin a sound.'),
        { arrive: 'harp' },
        N('The orchestra was growing, one chair at a time.'),
      ] },
      { id: 'tonight', cast: ['audrey', 'maestra'], steps: [
        N('Tonight the hall listens to Spring. Real musicians played it, far away.'),
        M('First we listen. Then we play.'),
      ] },
      { concert: 'vivaldi-spring' },
      { choice: {
        id: 'bow',
        before: [N('The last note faded. The hall clapped, and a spotlight found Audrey.')],
        options: [
          { id: 'bow', label: 'Bow', icon: 'bow', after: [
            N('Audrey bowed. Behind her, the players smiled politely.'),
            M('Lovely. Next time, try pointing to the players. They did the playing.'),
            N('The programme says: Conducted by Audrey.'),
          ] },
          { id: 'point', label: 'Point to the players', icon: 'point', after: [
            N('Audrey pointed to the players. They stood, and the light followed.'),
            M('Look how the light found them.'),
            N('The programme says: Played by Mia, Luke and Bella.'),
          ] },
        ],
        mend: { label: 'Thank the players', after: [
          N('Audrey turned and pointed to the players. They stood, and the light followed.'),
          N('The programme was printed again, with their names on it.'),
        ] },
      } },
      { rest: 'spring' },
    ],
  },
  {
    id: 'night-music', title: 'Night Music', subtitle: 'Wolfgang Amadeus Mozart', piece: 'mozart-nachtmusik',
    place: 'lamplit-stage', time: 'midnight', weather: 'clear, stars in the skylight',
    beats: [
      { id: 'open', cast: ['audrey', 'maestra'], steps: [
        N('Lamps were lit along the stage. It was night, and very still.'),
        M('Tonight, chairs. Where a player sits matters.'),
        A('Why? A chair is a chair.', 'thinking'),
        M('In an orchestra, nobody sits by chance.'),
        M('A loud player in front can hide a quiet one.'),
      ] },
      { puzzle: 'P04' },
      { id: 'p04', cast: ['audrey', 'maestra'], steps: [
        M('Strings in front, winds behind, and the big drum at the back.'),
        { arrive: 'flute' },
      ] },
      { puzzle: 'P05' },
      { id: 'p05', cast: ['audrey', 'maestra', 'wren'], steps: [
        M('You found the old secret. Loud players stand back.'),
        { arrive: 'clarinet' },
        N('Wren had come out as far as the back row. Her stand had no lamp.'),
        N('There was one lamp left. The clarinet\'s page was dark too.'),
      ] },
      { choice: {
        id: 'lamp',
        before: [A('Who gets the last lamp?', 'thinking')],
        options: [
          { id: 'wren', label: 'Give it to Wren', icon: 'lamp-wren', after: [
            N('Wren\'s page glowed. She looked up and nearly smiled.'),
            N('Hugh knew his part by heart.'),
          ] },
          { id: 'clarinet', label: 'Give it to the clarinet', icon: 'lamp-clarinet', after: [
            N('The clarinet\'s page glowed. Wren turned her pages by feel.'),
            M('A lamp is easy to move, later, if you like.'),
          ] },
        ],
        mend: { label: 'Move the lamp', after: [
          N('Audrey carried the lamp across the stage, gently, with both hands.'),
        ] },
      } },
      { puzzle: 'P06' },
      { id: 'p06', cast: ['audrey', 'maestra'], steps: [
        M('Ten chairs, and nobody hidden. That is a kindness.'),
        { arrive: 'horn' },
      ] },
      { id: 'tonight', cast: ['audrey', 'maestra'], steps: [
        N('Tonight the hall listens to a serenade. A small group of strings plays it.'),
        M('Listen to how close they sit. Nobody is hiding.'),
      ] },
      { concert: 'mozart-nachtmusik' },
      { id: 'after', cast: ['audrey', 'maestra'], steps: [
        N('The lamps trembled with the last chord.'),
        A('It sounded like everyone was one person.', 'glad'),
        M('That is what listening does.'),
      ] },
      { rest: 'night-music' },
    ],
  },
  {
    id: 'fifth', title: 'The Fifth', subtitle: 'Ludwig van Beethoven', piece: 'beethoven-fifth',
    place: 'storm-dome', time: 'a dark afternoon', weather: 'thunderstorm over the glass dome',
    beats: [
      { id: 'open', cast: ['audrey', 'maestra'], steps: [
        N('Thunder rolled over the glass dome of the hall.'),
        M('Tonight, soft and loud. Slow and fast.'),
        M('Beethoven loved to surprise people with all four.'),
        A('Is loud better than soft?', 'thinking'),
        M('Neither. Each one is a choice.'),
      ] },
      { puzzle: 'P07' },
      { id: 'p07', cast: ['audrey', 'maestra'], steps: [
        M('The loud ones hushed, so the quiet one could shine.'),
        { arrive: 'trumpet' },
        N('In rehearsal, the trumpet had covered the flute. Mr. Brandt looked at his shoes.'),
      ] },
      { choice: {
        id: 'trumpet',
        before: [A('What shall I say to Mr. Brandt?', 'thinking')],
        options: [
          { id: 'ask', label: 'Ask for help', icon: 'ask', after: [
            A('Mr. Brandt, will you help the flute shine?', 'idle'),
            N('Mr. Brandt grinned and played a whisper. The flute sang.'),
          ] },
          { id: 'tell', label: 'Say it is too loud', icon: 'tell', after: [
            A('You are too loud.', 'idle'),
            N('Mr. Brandt went quiet and stared at his shoes.'),
            M('Words can land hard. Asking lands softer.'),
          ] },
        ],
        mend: { label: 'Ask again', after: [
          A('I am sorry. Will you help the flute shine?', 'idle'),
          N('Mr. Brandt looked up. "Gladly," he said, with one very small toot.'),
        ] },
      } },
      { puzzle: 'P08' },
      { id: 'p08', cast: ['audrey', 'maestra'], steps: [
        M('Largo, adagio, andante, allegro, presto. Slow to fast.'),
        { arrive: 'timpani' },
      ] },
      { puzzle: 'P09' },
      { id: 'p09', cast: ['audrey', 'maestra'], steps: [
        M('A storm is fast and loud. A lullaby is slow and soft.'),
        M('Music has feelings, and you chose them.'),
      ] },
      { id: 'tonight', cast: ['audrey', 'maestra'], steps: [
        N('Tonight the hall listens to the Fifth Symphony. A college orchestra plays it.'),
        M('Listen for the pause after the two knocks. Silence is part of the music.'),
      ] },
      { concert: 'beethoven-fifth' },
      { id: 'after', cast: ['audrey', 'maestra'], steps: [
        N('The storm outside had passed. Only drips were left.'),
        A('The quiet parts were my favourite.', 'glad'),
      ] },
      { rest: 'fifth' },
    ],
  },
  {
    id: 'nocturne', title: 'Nocturne', subtitle: 'Frédéric Chopin', piece: 'chopin-nocturne',
    place: 'moon-foyer', time: 'after midnight', weather: 'snow falling past tall windows',
    beats: [
      { id: 'open', cast: ['audrey', 'maestra'], steps: [
        N('Snow fell past the tall windows of the foyer.'),
        M('A nocturne is a night song. This one is for the piano.'),
        M('I will play. You will count.'),
      ] },
      { puzzle: 'P10' },
      { id: 'p10', cast: ['audrey', 'maestra'], steps: [
        M('A bar is a little room of beats. The strong beat opens the door.'),
        { arrive: 'piano' },
      ] },
      { puzzle: 'P11' },
      { id: 'p11', cast: ['audrey', 'maestra', 'wren'], steps: [
        M('Home, away, home. We call that A, B, A.'),
        N('Wren\'s beater rattled against the triangle. She was shivering.'),
        A('You are cold!', 'thinking'),
      ] },
      { choice: {
        id: 'cold',
        before: [N('Nobody else had noticed. Audrey had been listening.')],
        options: [
          { id: 'scarf', label: 'Give her my scarf', icon: 'scarf', after: [
            N('Audrey wrapped her scarf around Wren. It was burgundy, and far too long.'),
            W('Thank you. It is the warmest thing in the hall.', 'glad'),
          ] },
          { id: 'heat', label: 'Ask Maestra for the heat', icon: 'heat', after: [
            M('Of course. The old radiators just need a knock.'),
            N('Maestra knocked three times. The pipes clanked, and warmth rose.'),
            W('Oh. That is much better.', 'glad'),
          ] },
        ],
        mend: null,
      } },
      { puzzle: 'P12' },
      { id: 'p12', cast: ['audrey', 'maestra'], steps: [
        M('Vivaldi, Mozart, Beethoven, Chopin. Each was born a little later than the one before.'),
        N('Four portraits glowed on the stair, oldest at the bottom.'),
      ] },
      { id: 'tonight', cast: ['audrey', 'maestra'], steps: [
        N('Tonight the hall listens to a nocturne for piano. Frank Levy plays it.'),
        M('Listen for the tune coming home, a little fancier each time.'),
      ] },
      { concert: 'chopin-nocturne' },
      { id: 'after', cast: ['audrey', 'maestra'], steps: [
        N('The snow kept falling. The hall kept the last note a little longer.'),
        M('You listened all evening, Audrey. That is most of the job.'),
      ] },
      { rest: 'nocturne' },
    ],
  },
  {
    id: 'finale', title: 'The Finale', subtitle: 'The Aurelia Finale', piece: null,
    place: 'gala-hall', time: 'gala evening', weather: 'clear, every lamp lit',
    beats: [
      { id: 'open', cast: ['audrey', 'maestra', 'wren'], steps: [
        N('Tonight the hall was full. Every lamp was lit.'),
        M('Tonight your orchestra plays for itself.'),
        A('All of it? I only have a baton.', 'thinking'),
        M('Yes. And Wren has one note that nobody has placed.'),
        W('I only have one note.', 'hiding'),
        W('I do not know when to play it.', 'hiding'),
        A('I will listen for where it goes.', 'listening'),
      ] },
      { puzzle: 'P13' },
      { id: 'p13', cast: ['audrey', 'maestra'], steps: [
        N('The hall went still. Maestra Vale took off her spectacles.'),
        M('Listening takes practice, and you practised.'),
      ] },
      { puzzle: 'P14' },
      { id: 'p14', cast: ['audrey', 'maestra'], steps: [
        M('You hushed some so others could shine. That is conducting.'),
      ] },
      { puzzle: 'P15' },
      { id: 'p15-late', cast: ['audrey', 'maestra', 'wren'], when: { not: 16 }, steps: [
        N('The ting rang out, clear and bright, and Wren glowed.'),
        W('Thank you for finding a place for it.', 'glad'),
        M('Some day, try the silence after the last chord.'),
        { arrive: 'triangle' },
      ] },
      { id: 'p15-silence', cast: ['audrey', 'maestra', 'wren'], when: { is: 16 }, steps: [
        N('The whole hall held its breath. Then, one bright ting.'),
        W('That is where it belonged.', 'glad'),
        A('You waited so well.', 'glad'),
        { arrive: 'triangle' },
      ] },
      { id: 'tonight', cast: ['audrey', 'maestra'], steps: [
        N('The orchestra lifted its instruments. Nobody in the hall made a sound.'),
        M('This one is yours. Keep your hands quiet and your eyes open.'),
      ] },
      { concert: 'aurelia' },
      { choice: {
        id: 'bow-finale',
        before: [N('The last ting faded. The hall rose, and a spotlight found Audrey.')],
        options: [
          { id: 'share', label: 'Point to the players', icon: 'point', after: [
            N('Audrey turned and pointed to the orchestra. They stood, one by one.'),
            N('The spotlight slid away from her, and found Wren.'),
            M('Not one sound came from you. The whole hall is full of you.'),
            A('It was theirs. I only made room.', 'glad'),
          ] },
          { id: 'bow', label: 'Bow', icon: 'bow', after: [
            N('Audrey bowed. Behind her, the orchestra waited, smiling.'),
            M('Turn around, when you are ready. They would like to be thanked.'),
          ] },
        ],
        mend: { label: 'Thank the players', after: [
          N('Audrey turned and pointed to the orchestra. They stood, and the light followed.'),
          A('It was theirs. I only made room.', 'glad'),
        ] },
      } },
      { rest: 'finale' },
    ],
  },
];

/** Offered once, softly, after about three chapters in one sitting. */
export const PAUSE = {
  lines: [M('Three evenings in one sitting. The hall can rest now.'), M('It will be here when you come back.')],
  options: [{ id: 'rest', label: 'Rest', icon: 'moon' }, { id: 'go', label: 'Keep going', icon: 'baton' }],
};

// ---------------------------------------------------------------- puzzle text
export const PUZZLE_TEXT = {
  P01: { prompt: 'Two booths, two voices. Tap a booth, then match its card.', fact: 'Every instrument has a voice of its own, like a person.' },
  P02: { prompt: 'Four booths now. Listen, then give each voice its card.', fact: 'The harp is plucked, the trumpet buzzed, the cello bowed, the flute breathed across.' },
  P03: { prompt: 'Sound begins in four ways. Sort each card by how it starts.', fact: 'A bow, a finger, a breath, a mallet: four ways to start a sound.' },
  P04: { prompt: 'Players from one family sit together. Seat each family in its row.', fact: 'An orchestra has families: strings, woodwinds, brass and percussion.' },
  P05: { prompt: 'A loud player casts a shadow on the chairs behind it. Keep everyone out of the shadows.', fact: 'Real orchestras put the loud brass and drums at the back.' },
  P06: { prompt: 'Ten chairs, ten players. Keep families together, and keep everyone out of the shadows.', fact: 'The piano has strings, but hammers strike them. It sits apart, as the keyboard.' },
  P07: { prompt: 'The flute has the tune. Set every volume so it can be heard.', fact: 'Soft is piano, and loud is forte. They are Italian words.' },
  P08: { prompt: 'Five music boxes play one tune. Line them up, slowest to fastest.', fact: 'The speed of the beat is called the tempo.' },
  P09: { prompt: 'Every mood has a speed and a volume. Choose them to fit.', fact: 'Andante means walking. Presto means very quick.' },
  P10: { prompt: 'Strong beats open a bar. Put a bar line before each one.', fact: 'A bar line marks the start of each bar. The first beat is usually the strongest.' },
  P11: { prompt: 'A tune goes away and comes home. Order the cards so it ends at home.', fact: 'A tune that leaves and returns is in A, B, A form.' },
  P12: { prompt: 'Four composers, four times. Use the clues to line them up, oldest first.', fact: 'Vivaldi was born in 1678 and Chopin in 1810: over a hundred years apart.' },
  P13: { prompt: 'Five players play at once. Listen to one strip at a time, and name each.', fact: 'Musicians listen for one voice inside many. You just did too.' },
  P14: { prompt: 'Four tunes, four soloists. Each must be heard, and the chandelier must not rattle.', fact: 'Getting louder is a crescendo. Getting softer is a diminuendo.' },
  P15: { prompt: 'Wren has one ting. Choose the bar where it will be heard.', fact: 'A rest is silence that is written down. It counts as music.' },
};

/** Spoken when a puzzle is solved with Maestra\'s help; the board resets so she can try again. */
export const AFTER_SHOW = [M('Now it is your turn, if you like.')];

// ---------------------------------------------------------------- hint ladder (three rungs per board)
export const HINTS = {
  booths:   ['Tap a booth. Listen to how its sound begins.', 'This booth is the {name}. Find its card.', 'Watch. The {name} goes here.'],
  sort:     ['Tap a card. Listen to the very start of the sound.', 'The {name} is {how}. Try that hoop.', 'Watch. The {name} goes here.'],
  seating:  ['Look for the shadows. A loud player darkens the chairs behind.', 'Try the {name} in this chair.', 'Watch. The {name} sits here.'],
  faders:   ['Look at the lit lamp. That player has the tune.', 'Try the {name} at {mark}.', 'Watch. The {name} goes to {mark}.'],
  shelf:    ['Tap two boxes. Which one has the faster beat?', 'This box is the slowest of all.', 'Watch. This box goes next.'],
  moods:    ['Look at the picture. Is it sleepy, or busy?', 'A {mood} suits {word}. Try it.', 'Watch. The {mood} gets {word} and {mark}.'],
  bars:     ['Listen for the strongest beat. A bar starts there.', 'A bar line goes here.', 'Watch. The line goes here.'],
  form:     ['Tap each card. Which one sounds finished?', 'The {name} card sounds like home. Try it first.', 'Watch. This card goes here.'],
  timeline: ['Read a clue. Find the composer it is about.', '{name} comes {place}.', 'Watch. {name} goes here.'],
  peel:     ['Tap one strip at a time. Listen to only that sound.', 'Strip {strip} is the {name}.', 'Watch. The {name} goes on strip {strip}.'],
  cue:      ['Watch the lamps. Where is the hall quiet, and where does a line end?', 'Look at bar {bar}.', 'Watch. Wren\'s ting goes in bar {bar}.'],
};
export const HINT_LABELS = ['Look here', 'A little help', 'Show me'];

// ---------------------------------------------------------------- the rest of the words
export const UI = {
  title: { begin: 'Begin', continue: 'Continue', newGame: 'New game', hall: 'The Hall', freePlay: 'Free play', programme: 'Programme', grownUps: 'Grown-ups' },
  newGameAsk: { line: 'Begin again? Your orchestra and programme will be put away. Your own tunes stay.', keep: 'Keep playing', again: 'Begin again' },
  continueSub: (chapter, title) => `Chapter ${chapter}, ${title}`,
  nav: { home: 'Home', back: 'Back', hear: 'Hear again', help: 'Help', undo: 'Undo', next: 'Next', again: 'Again' },
  voice: { on: 'Voice on', off: 'Voice off' }, sound: { on: 'Sound on', off: 'Sound off' },
  rest: {
    stay: 'Stay and look', next: 'Next chapter', play: 'Free play', again: 'Play a chapter again',
    lines: {
      spring: 'The programme printed its first page.',
      'night-music': 'The second page went into the programme.',
      fifth: 'The programme grew thicker, and a little louder.',
      nocturne: 'The fourth page was printed in silver, for the snow.',
      finale: 'The season was complete. The programme was Audrey\'s to keep.',
    },
  },
  concert: {
    credit: 'Recording', ready: 'Getting the music ready.', retry: 'Try again', listenCard: 'Listen for',
    hand: 'Lift your hand for louder. Lower it for softer.',
    finish: 'The silent baton: nothing you do here makes a sound.',
  },
  hall: { hint: 'Tap a player to hear them.', lamp: 'Tap the lamp to move it.' },
  concertFail: { line: 'The music would not start.', retry: 'Try again', skip: 'Skip the music', again: 'Play again', on: 'Continue' },
  free: {
    title: 'The Music Desk', hint: 'Tap the squares to write a tune. Every note fits.', play: 'Play', save: 'Keep it', saved: 'Kept in your programme.',
    full: 'The programme has eight pieces. Open My pieces to remove one.', already: 'That tune is kept already.', mypieces: 'My pieces', remove: 'Remove', removed: 'Removed.', putBack: 'Put it back', untitled: 'My piece {n}',
  },
  grownUps: {
    teaches: 'Maestro teaches listening: telling instruments apart by ear, the four families, why an orchestra sits as it does, soft and loud, slow and fast, bars and beats, and the A, B, A shape of a tune.',
    question: 'Ask: "Who was the quietest player in the hall, and how did you make room for them?"',
    away: 'Away from the screen: clap a steady beat to a song you know, then clap only the strong beats.',
    recordings: 'The four recordings are real performances, credited on the Thanks pages. The little instrument sounds are made in your browser.',
  },
  pause: PAUSE.lines.map((s) => s.text),
};

// ---------------------------------------------------------------- the Hall (visit mode)
export const HALL = {
  players: {
    violin: 'Mia plays the violin. Four strings and a bow make its bright, singing voice.',
    cello: 'Luke plays the cello. You sit to play it, with the cello between your knees.',
    harp: 'Bella plays the harp. It has forty-seven strings, and fingers pluck them.',
    flute: 'Olivia plays the flute. It is metal now. Long ago, orchestra flutes were wooden.',
    clarinet: 'Hugh plays the clarinet. A thin reed buzzes when he blows into the mouthpiece.',
    horn: 'Tristan plays the French horn. Uncoiled, it is as long as two grown-ups lying down.',
    trumpet: 'Mr. Brandt plays the trumpet. His lips buzz in the mouthpiece, and the tube does the rest.',
    timpani: 'Daddy plays the timpani. These big drums can be tuned to different notes.',
    piano: 'Maestra plays the piano. Tiny hammers strike its strings when a key is pressed.',
    triangle: 'Wren plays the triangle. A steel bar, bent in three, rings when it is struck.',
  },
  families: {
    Strings: 'The strings sit at the front. Some are bowed, and some are plucked.',
    Woodwinds: 'The woodwinds sit in the middle. They are blown, across a hole or through a reed.',
    Brass: 'The brass sit behind them. Players buzz their lips into a long metal tube.',
    Percussion: 'The percussion sit at the back. They are struck, and they ring.',
    Keyboard: 'The piano has strings, but hammers strike them. It sits apart, as the keyboard.',
  },
  sunburst: (n) => (n === 0 ? 'No rays are lit yet.' : n === 1 ? 'One ray is lit.' : `${n} rays are lit.`),
};

// ---------------------------------------------------------------- the Programme (booklet text)
export const PROGRAMME = {
  cover: ['Aurelia Hall: The Season', 'Conducted by Audrey.'],
  bow: { bow: 'Conducted by Audrey.', point: 'Played by Mia, Luke and Bella.' },
  lamp: { wren: 'The last lamp lit Wren\'s page.', clarinet: 'The last lamp lit the clarinet\'s page.' },
  trumpet: { ask: 'Mr. Brandt was asked to help the flute shine.', tell: 'Mr. Brandt was told he was too loud.', mended: 'Mr. Brandt was asked again, kindly.' },
  cold: { scarf: 'Wren was kept warm by Audrey\'s scarf.', heat: 'Wren was kept warm by the old radiators.' },
  finale: {
    played: 'Played by Mia, Luke, Bella, Olivia, Hugh, Tristan, Mr. Brandt, Daddy, Maestra Vale and Wren.',
    silence: 'Wren\'s ting rang in the silence, in bar 16.',
    other: (n) => `Wren\'s ting rang out in bar ${n}.`,
    closing: 'Conducted in silence, by Audrey.',
  },
};

// ---------------------------------------------------------------- board labels (final wording, 15 to 18 px on plates)
export const LABELS = {
  wings: 'The wings',
  hoops: { bowed: 'Bowed', plucked: 'Plucked', blown: 'Blown', struck: 'Struck' },
  cardBack: 'Listen first',
  seating: { hear: 'Hear the orchestra', rules: 'Rules', front: 'Front', back: 'Back', podium: 'Podium' },
  faders: { hear: 'Hear it', phrase: (n) => `Phrase ${n}`, tune: 'The tune', chandelier: 'The chandelier' },
  shelf: { ribbon: ['Slowest', 'Faster', 'Fastest'], row: 'Hear the row' },
  moods: { lullaby: 'A lullaby', parade: 'A parade', walk: 'A walk', storm: 'A storm', speed: 'Speed', volume: 'Volume', taken: 'Used already' },
  bars: { play: 'Play', one: 'ONE', strong: 'Strong', weak: 'Weak' },
  form: { play: 'Play all', home: 'Home', slot: (n) => `Place ${n}` },
  timeline: { left: 'Long ago', right: 'Nearer now' },
  peel: { strip: (l) => `Strip ${l}`, all: 'All together', cards: 'Players', listenFirst: 'Tap the strip and listen first.' },
  cue: { hear: 'Hear the whole piece', flag: 'Wren\'s ting', bar: (n) => `Bar ${n}`, arch: 'A line ends here' },
};

/** Why Wren\'s ting is lost, in plain kind words. Keys are the reasons `cueIssues` returns. */
export const CUE_WHY = {
  'not where the music arrives': 'A ting sounds best where a line ends. Look for the arches.',
  'buried at the start': 'The hall is too loud here. The ting would be lost.',
  'ring buried': 'The ting starts clearly, then is covered. Try a quieter place.',
  'steps on an entrance': 'Someone begins to play here. Let them have this bar.',
  'an entrance steps on the ring': 'Someone begins right after. They would cover the ring.',
  heard: 'Wren\'s ting is clear here.',
  silence: 'Nothing else is playing. The ting has the whole hall.',
};

/** The words on a seating rule card. Each is fifteen to twenty-nine characters. */
const NAME = { violin: 'Violin', cello: 'Cello', harp: 'Harp', flute: 'Flute', clarinet: 'Clarinet', horn: 'Horn', trumpet: 'Trumpet', timpani: 'Timpani', piano: 'Piano', triangle: 'Triangle' };
const FAM = { Strings: 'Strings', Woodwinds: 'Winds', Brass: 'Brass', Percussion: 'Drums', Keyboard: 'Piano' };
export function ruleLabel(r, grid) {
  const rows = grid.rows; const cols = grid.cols;
  const rowWord = (n) => (n === 1 ? 'front row' : n === rows ? 'back row' : 'middle row');
  switch (r.t) {
    case 'fixed': return `${NAME[r.id]}: ${r.at[0] === 1 ? 'front' : r.at[0] === rows ? 'back' : 'middle'} ${r.at[1] === 1 ? 'left' : r.at[1] === cols ? 'right' : 'centre'}`;
    case 'row': return `${NAME[r.id]}: ${rowWord(r.row)}`;
    case 'familyRow': return `${r.families.map((f) => FAM[f]).join(' + ')}: ${rowWord(r.row)}`;
    case 'leftOf': return `${NAME[r.a]} left of ${NAME[r.b].toLowerCase()}`;
    case 'nextTo': return `${NAME[r.a]} just left of ${NAME[r.b].toLowerCase()}`;
    case 'behind': return `${NAME[r.a]} right behind ${NAME[r.b].toLowerCase()}`;
    case 'adjacent': return `${NAME[r.a]} next to ${NAME[r.b].toLowerCase()}`;
    case 'shadow': return 'Nobody in a shadow';
    case 'loudBehind': return 'Loud sit behind the quiet';
    case 'familyOrder': return 'Rows: strings, winds, brass';
    case 'together': return 'Families stay together';
    default: return '';
  }
}

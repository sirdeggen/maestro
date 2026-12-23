# Maestro: design for the rebuild

Lead designer and art director's brief to the engineer. Binding sources: `sparkle-studio/docs/BIBLE.md` and the `## maestro` brief in `BRIEFS.md`. Everything below is a decision, not an option. Nothing here is to be re-asked.

**Machine-checked parts.** The puzzle data, the finale piece, the solvers and every line of text live in `docs/design/`: `music.mjs`, `puzzles.mjs`, `story.mjs`, `solvers.mjs`, `verify.mjs` (run `node docs/design/verify.mjs`; it replays all fifteen stored solutions, counts the other valid answers, checks the finale and checks every sentence for length and tone). The tables and the script in sections 2 and 4 are generated from those files by `node docs/design/render.mjs`; do not edit between the `GEN` markers by hand. The game ships a trimmed copy of the data as `src/games/maestro/puzzles/data.js` and `story/script.js`, and the same checker functions (`seatingIssues`, `phrasesIssues`, `cueIssues`) so that any valid answer is accepted, not only the stored one.

## 0. The game in one page

**Maestro** is a calm puzzle story set in Aurelia Hall, an Art Deco concert hall. Audrey, five, is handed the baton by old Maestra Vale, who teaches her the one rule of conducting: *the conductor makes no sound; she keeps time and makes room, and everything the hall hears comes from someone else.*

- **Five chapters** (plus a short prologue), one for each concert of the season, each in its own place, hour and weather: Spring (dusk, rain), Night Music (lamplit midnight), The Fifth (a thunderstorm under the glass dome), Nocturne (a snowy moonlit foyer), The Finale (a gala evening).
- **Fifteen puzzles**, three per chapter, difficulty 1 to 10, on eleven boards that all use the same hands: cards you lift and place, things you tap to hear. They teach listening to instruments, the four families and why they sit where they do, soft and loud, slow and fast, bars and beats, the A, B, A shape of a tune, and when composers lived. One idea per puzzle. Many have more than one right answer.
- **Each chapter ends in a listening concert**: the real recording (the four mp3s and credits are kept exactly), with the baton that makes no sound. The Finale ends with her own orchestra playing, live, a piece made in the browser.
- **She builds three things**: a **sunburst** over the stage that gains one ray per puzzle, an **orchestra** that gains one player per seat (ten chairs), and a **season programme** booklet that prints a page after each concert and remembers the kind things she chose to do.
- **Free play** is the Music Desk, open from the first screen: write an eight-note tune on a pentatonic grid (every note fits), choose any of the ten voices, a speed word and a volume mark, and keep up to eight pieces in the programme.
- **Calm by construction**: no clock can run out, nothing is scored, nothing is lost. A wrong placement shows itself in the material (a voice that does not fuse, a shadow on a chair, a dim spotlight, a chandelier that sways) and the piece slides home. Help is a three-rung ladder, free and unlimited.

Screens: Title, Story scene, Board (11 kinds), Choice, Concert, Resting scene, Hall (visit), Programme, Music Desk, Grown-ups and Thanks. Flow: Title, then Prologue, then for each chapter: opening scene, puzzle, scene, puzzle, scene, puzzle, scene, **Concert**, a **Choice** about being kind, then a **Resting scene** which waits for her with three equal buttons (Stay and look, Next chapter, Free play). The next chapter never starts by itself.

## 1. What stays, what goes, and why

The current build is a rhythm game in a beige wooden toy box. I played it (title, hall, pick, play, conduct in landscape, portrait play) and read all of `src/games/maestro/`. The sound engineering underneath is good and tested. The game on top of it breaks the rules this studio sets: it grades her taps, it has a clock she must keep up with, it hides ratings behind a happy face, and it looks like the other nineteen games. The lobby is four buttons in a field of beige, with a full-width "Thanks" bar at the bottom and nothing else.

| Part of the current build | Verdict | Why (rule) |
|---|---|---|
| Falling-note lanes, `judgeTap`, `HIT_WINDOW`, `notesFor`, `noteFrame`, `noteTravel`, lane DOM | **Goes** | A rhythm test with a pace she must keep. Calm rule: no pressure, no grading. Montessori: isolate one difficulty, and here three are mixed. |
| Easy / Medium switch and the `medium` chart lists | **Goes** | Self-chosen difficulty is the right idea; a hit-window switch is the wrong place for it. Difficulty is now the order of the puzzles. Delete the medium arrays from `charts.js` and keep `duration` and the `easy` times as `beats` (a pulse for the sunburst, not a claim about the score). |
| `ovation()`, `clapCount()`, `warmth()`, `standing()`, `withSolos()`, the standing crowd, "bigger share, bigger ovation" | **Goes** | These are ratings in disguise: the hall cheers more if she tapped better. Every ending is now the same full ovation. |
| Star badge on finished pieces (`STAR`), "played to the end" ticks | **Goes** | A star rating. Replaced by a programme page that prints itself and says who played. |
| `tempoRate()` conducting speed (0.88 to 1.12 on a buffer source) | **Goes** | It changes pitch as well as speed and it makes "tempo" a skill of the hand. Tempo is taught on synthesized music where it is exact (puzzles P08 and P09). |
| `swellGain()` (hand height sets volume), baton ripple, `nearestBeat()`, `pulseAt()` | **Stays, reshaped** | The silent baton is the heart of the brief. In the concerts her hand height sets the loudness of the recording and the beat pulse lights the sunburst. Nothing she does can fail. Move to `concert/conduct.js` and `concert/pulse.js`. |
| `concert.js` (`createLibrary`, `armConcert`, `READY_MS`) | **Stays, untouched** | Tested, correct about iPad gesture rules. |
| `play.js` clock helpers: `songTimeAt`, `smoothSongTime`, `outputLatency`, `endedTooSoon`, `bufferCovers`, `concertStillGoing`, `mp3Duration` | **Stays** | Keeps the concert clock honest. Delete the lane code from the same file. Move to `concert/clock.js`. |
| `credits.js`, `CREDITS.md`, `audio-files.js`, the four mp3s | **Stays, byte for byte** | Brief: keep recordings and credits exactly. Do not touch them. |
| `pieces.js` facts (`fact`, `composer`, `title`, `detail`) | **Stays**; drop `home`, `lanes`, `along`, `led` | The facts are true and short. `home` fed a solo bell that is gone. |
| `speech.js` and `RESPELL` | **Stays, extended** | See section 7 for the new respellings; each must be checked by transcription like the old ones. |
| `samples.js` (eight oscillator voices) | **Goes, rebuilt** | Eight thin tones with no pitch or dynamics. Replaced by ten voices with real recipes (section 7), because the ear puzzles depend on them. Keep its idea of one shared noise bed and a `stopAll()`. |
| `instruments.js` (eight chairs) | **Rewritten** | Ten chairs, corrected wording (the old piano line called it a family without saying which). |
| `hall.js`, `pictures.js`, `art.js`, `game.css`, wooden `style.css` tokens, `kit/wood.js` and `test/kit-wood.test.js` | **Goes** | Peg people and a beige toy shelf. Replaced by the art in section 6. Remove the Fredoka font and its `REQUIRED` entry in `public/sw.js`. |
| `stage.js` (`SEATS`, `playerFor`, `nearestBeat`, `pulseAt`) | **Goes, except** `nearestBeat` and `pulseAt` which move to `concert/pulse.js` | The rest is crowd and grading. |
| `save.js` | **Rewritten** as v2 (section 8), same key | Migrates v1. |
| `kit/touch.js`, `kit/motion.js`, `press.js` | **Stay** | `FINGER`, `hits`, `trackDrag`, `tween`, `loop` and `bindPress` are what the board code is built on. |
| Home button | **Stays** at the same corner, now brass, 72 px | Brief. It is never tapped by `scripts/play.mjs` (it leaves the origin; the gate counts that as an external request). |
| Lobby labels "Hall, Play, Conduct, Program" | **Goes** | A menu of modes is not a story. |
| "Thanks" full-width bar | **Goes** | Credits move to the Grown-ups note and the programme's last page (the text is unchanged). |
| Voice engine, `public/voice/**`, `src/voice/**`, `audio.js`, `guards.js`, `gesture.js`, `pwa.js`, `sound.js`, `vercel.json` | **Untouched** | Binding. Only the narrator entry for `maestro` may change; it stays `F3`, speed 0.78. |

**Audit against the rules, for the new design** (what each rule forced):

- *Control of error in the material.* No check button anywhere. Each board has its own self-showing error (section 3).
- *No pressure.* No puzzle contains a clock. The only moving things are previews she starts herself, and each of those stops by itself and can be started again. Boards must never depend on an audio event to progress: when the mixer is not running (WebKit before the first lift, a muted cell) every sound is skipped and every animation falls back to `performance.now()`.
- *Praise the effect.* Lines say what happened to someone else ("The flute can be heard now"), never "clever girl".
- *No ratings.* No counts of attempts, hints or time are stored, shown or sent anywhere. The save file has no field for them.
- *One difficulty at a time.* Chapter 1 is only ears. Chapter 2 is only places. Chapter 3 only loudness and speed. Chapter 4 only time and shape. Chapter 5 mixes them, and says so.
- *Concrete before abstract.* Every abstract word is heard, then seen, then named: she hears four boxes at four speeds before she is told Largo.
- *Real facts only.* Every fact line was checked (tempo ranges, composers' years, how each instrument begins its sound, who sits where). The recordings are described only by what is certain about the works: none is claimed to contain a triangle, a Largo or a Presto, and nothing about the recordings uses a timestamp. The one thing the game says about what is inside a recording, "Listen for the pause after the two knocks" (Beethoven), was measured: `ffmpeg silencedetect` (-35 dB, 0.2 s) finds a 0.93 s silence at 6.46 s, then music at 7.38 s, in the shipped excerpt.

## 2. Story bible

**Virtue: humility and attention.** It shows through what Audrey *does*, never through a lecture:

1. **The silent baton.** Nothing the baton does ever makes a sound. Lifting it, beating with it, pointing: silence. When she is doing it right, someone else lights up.
2. **Making room is the verb.** Every hard puzzle is solved by making one player easier to hear: hushing the loud (P07, P14), seating the loud at the back (P05, P06), and finding the quiet place for a single ting (P15). The sunburst fills with *their* light. In the moments when a board is solved, the rays, the spotlights and the glow go to the players and Audrey stands at the edge of the light.
3. **Attention is how she notices.** The shy player, the cold player, the dark music stand: she finds each by listening (a distant ting, a rattling beater), and nobody tells her to.
4. **Five small choices**, one a chapter, all kind, all different, none graded, every one mendable:
   - Chapter 1: take the bow, or point to the players. (Bow: the programme says "Conducted by Audrey". Point: it names the players. A "Thank the players" button in the Hall mends it.)
   - Chapter 2: the last lamp goes to Wren or to the clarinet. (A "Move the lamp" button in the Hall moves it to the other stand.)
   - Chapter 3: ask Mr. Brandt, the trumpeter, to help the flute shine, or tell him he is too loud. ("Ask again" repairs the second: she apologises and asks.)
   - Chapter 4: give Wren her scarf, or ask Maestra for the heat. (Both warm her; no mend needed.)
   - Chapter 5: point to the orchestra, or bow. (Same mend: "Thank the players".)
5. **The ending.** The hall rises for Audrey. She turns and points to the orchestra, the spotlight leaves her and finds Wren, and Maestra says the line the game was written to say.

**Cast.** *Audrey* (the player; golden-blonde ponytail, about five). *Maestra Vale*, the old conductor who now sits at the piano. *Wren*, a shy girl of about seven with a triangle, and *Mr. Brandt*, a big, friendly trumpeter: both are invented, so that no real child or grown-up is given a trait, and so that the one story moment where somebody is told they are too loud does not land on a person from `cast.js`. *Tick*, the brass metronome at the podium who is Audrey's helper and says nothing. Seven of the ten players are Audrey's family and friends from `src/cast.js`, given chairs only: Mia (violin), Luke (cello), Bella (harp), Olivia (flute), Hugh (clarinet), Tristan (horn), Daddy (timpani). Maestra plays the piano, Mr. Brandt the trumpet and Wren the triangle. Mommy sits in the front row of the audience, with the rest of the hall. None of the cast has a personality; they have an instrument and a chair, and each says one line about it when tapped in the Hall (section 5).

**Voices.** Mr. Brandt does not speak aloud (his lines are narration). Narration and Maestra use the narrator voice (`maestro: F3, 0.78`); Audrey speaks as `audrey`; Wren speaks as `bella` (the F5 child voice; the harp player never speaks). Narration is a caption on a black enamel plate; speech has a portrait and a name on the plate.

**Chapter plan**

| # | Title | Concert (real recording) | Ear / idea of the chapter | Place and hour | Puzzles |
|---|---|---|---|---|---|
| 0 | The Dark Hall | none | she is given the baton | stage door, evening | none |
| 1 | Spring | Vivaldi, Spring | **Listening**: voices by ear, four ways to begin a sound | blue dusk, spring rain, blossom petals | P01 P02 P03 |
| 2 | Night Music | Mozart, Night Music | **Places**: families, shadows, ten chairs | lamplit stage at midnight, stars in the skylight | P04 P05 P06 |
| 3 | The Fifth | Beethoven, Fifth Symphony | **Soft and loud, slow and fast** | storm under the glass dome | P07 P08 P09 |
| 4 | Nocturne | Chopin, Nocturne | **Time and shape**: bars, A B A, who lived when | snowy foyer, moonlit stair | P10 P11 P12 |
| 5 | The Finale | her own orchestra, live | **Everything**, and one ting | gala evening, every lamp lit | P13 P14 P15 |

**Seats.** A seat arrives only on the puzzles listed here, in this order: P01 violin, P02 cello, P03 harp, P04 flute, P05 clarinet, P06 horn, P07 trumpet (Mr. Brandt), P08 timpani, P10 piano, P15 triangle. The drum itself is on the stage from the start, so Wren can hide behind it in chapter 1; its player comes in chapter 3. The other five puzzles light a sunburst ray only. (Every puzzle lights a ray: fifteen rays.)

**The script (final wording).** Format: *italic* is narration; bold name is speech with the pose to draw. `ARRIVE` is a short walk-on animation. The `Concert` and `Resting scene` entries are specified in sections 3 and 5.

<!-- GEN:story -->
#### Prologue: The Dark Hall
Place: `dark-hall`. Time: evening. Weather: dry.

**Scene `open`** (cast: audrey, maestra)
- *Aurelia Hall stood dark and still.*
- *Tomorrow the season would open. Tonight, every chair was empty.*
- **Maestra** (speaking): Welcome, Audrey. Mind the third step.
- **Audrey** (idle): It is very big in here.
- **Maestra** (speaking): It is. It needs a conductor, and my arms are tired.
- **Audrey** (thinking): But I cannot play anything.
- **Maestra** (laughing): Splendid. A conductor makes no sound at all.
- **Maestra** (speaking): She keeps the time, and she makes room.
- **Maestra** (speaking): Everything the hall hears comes from someone else.
- *Maestra Vale put the baton in Audrey's hand. It weighed almost nothing.*
- **Maestra** (speaking): Your first job is the hardest one. Listen.

#### Chapter 1: Spring (Antonio Vivaldi)
Place: `dusk-stage`. Time: blue dusk. Weather: spring rain, blossom petals at the stage door. Concert: `vivaldi-spring`.

**Scene `open`** (cast: audrey, maestra)
- *Spring rain tapped on the high windows.*
- **Maestra** (speaking): Close your eyes, Audrey. What do you hear?
- **Audrey** (listening): Rain. And the old hall, creaking.
- **Maestra** (speaking): Good ears. Now listen for someone hiding in the velvet.

**Puzzle P01** (booths, difficulty 1). Prompt: "Two booths, two voices. Tap a booth, then match its card."

**Scene `p01`** (cast: audrey, maestra)
- **Maestra** (speaking): Violin and drum. You found them without looking.
- ARRIVE violin: *Mia came out of the wings with her violin. She took the first chair.*

**Puzzle P02** (booths, difficulty 2). Prompt: "Four booths now. Listen, then give each voice its card."

**Scene `p02`** (cast: audrey, maestra, wren)
- **Maestra** (speaking): Plucked, blown or bowed. Each one begins in its own way.
- ARRIVE cello: *Luke carried in his cello and sat down beside Mia.*
- *Far at the back, something went ting. Very softly.*
- **Audrey** (listening): Who is there?
- *Nobody answered. A flash of copper hair slipped behind the big drum.*
- **Maestra** (speaking): That is Wren. She is shy, and she plays the triangle.
- **Maestra** (speaking): Some people need a little room before they come forward. We can wait.

**Puzzle P03** (sort, difficulty 3). Prompt: "Sound begins in four ways. Sort each card by how it starts."

**Scene `p03`** (cast: audrey, maestra)
- **Maestra** (speaking): Bow, pluck, breath, strike. Four ways to begin a sound.
- ARRIVE harp: *Bella slid her harp into its corner, and it hummed hello.*
- *The orchestra was growing, one chair at a time.*

**Scene `tonight`** (cast: audrey, maestra)
- *Tonight the hall listens to Spring. Real musicians played it, far away.*
- **Maestra** (speaking): First we listen. Then we play.

**Concert** `vivaldi-spring`

**Choice `bow`** (two equal buttons)
- *The last note faded. The hall clapped, and a spotlight found Audrey.*
- Button "Bow" (icon `bow`):
  - *Audrey bowed. Behind her, the players smiled politely.*
  - **Maestra** (speaking): Lovely. Next time, try pointing to the players. They did the playing.
  - *The programme says: Conducted by Audrey.*
- Button "Point to the players" (icon `point`):
  - *Audrey pointed to the players. They stood, and the light followed.*
  - **Maestra** (speaking): Look how the light found them.
  - *The programme says: Played by Mia, Luke and Bella.*
- Mend, any time later (button "Thank the players" in the Hall):
  - *Audrey turned and pointed to the players. They stood, and the light followed.*
  - *The programme was printed again, with their names on it.*

**Resting scene.** Caption: *The programme printed its first page.*

#### Chapter 2: Night Music (Wolfgang Amadeus Mozart)
Place: `lamplit-stage`. Time: midnight. Weather: clear, stars in the skylight. Concert: `mozart-nachtmusik`.

**Scene `open`** (cast: audrey, maestra)
- *Lamps were lit along the stage. It was night, and very still.*
- **Maestra** (speaking): Tonight, chairs. Where a player sits matters.
- **Audrey** (thinking): Why? A chair is a chair.
- **Maestra** (speaking): In an orchestra, nobody sits by chance.
- **Maestra** (speaking): A loud player in front can hide a quiet one.

**Puzzle P04** (seating, difficulty 3). Prompt: "Players from one family sit together. Seat each family in its row."

**Scene `p04`** (cast: audrey, maestra)
- **Maestra** (speaking): Strings in front, winds behind, and the big drum at the back.
- ARRIVE flute: *Olivia took the flute chair. Her stand wobbled, then held.*

**Puzzle P05** (seating, difficulty 5). Prompt: "A loud player casts a shadow on the chairs behind it. Keep everyone out of the shadows."

**Scene `p05`** (cast: audrey, maestra, wren)
- **Maestra** (speaking): You found the old secret. Loud players stand back.
- ARRIVE clarinet: *Hugh sat down with his clarinet, right behind the flute.*
- *Wren had come out as far as the back row. Her stand had no lamp.*
- *There was one lamp left. The clarinet's page was dark too.*

**Choice `lamp`** (two equal buttons)
- **Audrey** (thinking): Who gets the last lamp?
- Button "Give it to Wren" (icon `lamp-wren`):
  - *Wren's page glowed. She looked up and nearly smiled.*
  - *Hugh knew his part by heart.*
- Button "Give it to the clarinet" (icon `lamp-clarinet`):
  - *The clarinet's page glowed. Wren turned her pages by feel.*
  - **Maestra** (speaking): A lamp is easy to move, later, if you like.
- Mend, any time later (button "Move the lamp" in the Hall):
  - *Audrey carried the lamp across the stage, gently, with both hands.*

**Puzzle P06** (seating, difficulty 7). Prompt: "Ten chairs, ten players. Keep families together, and keep everyone out of the shadows."

**Scene `p06`** (cast: audrey, maestra)
- **Maestra** (speaking): Ten chairs, and nobody hidden. That is a kindness.
- ARRIVE horn: *Tristan carried in the horn, round and shining, and found his place.*

**Scene `tonight`** (cast: audrey, maestra)
- *Tonight the hall listens to a serenade. A small group of strings plays it.*
- **Maestra** (speaking): Listen to how close they sit. Nobody is hiding.

**Concert** `mozart-nachtmusik`

**Scene `after`** (cast: audrey, maestra)
- *The lamps trembled with the last chord.*
- **Audrey** (glad): It sounded like everyone was one person.
- **Maestra** (speaking): That is what listening does.

**Resting scene.** Caption: *The second page went into the programme.*

#### Chapter 3: The Fifth (Ludwig van Beethoven)
Place: `storm-dome`. Time: a dark afternoon. Weather: thunderstorm over the glass dome. Concert: `beethoven-fifth`.

**Scene `open`** (cast: audrey, maestra)
- *Thunder rolled over the glass dome of the hall.*
- **Maestra** (speaking): Tonight, soft and loud. Slow and fast.
- **Maestra** (speaking): Beethoven loved to surprise people with all four.
- **Audrey** (thinking): Is loud better than soft?
- **Maestra** (speaking): Neither. Each one is a choice.

**Puzzle P07** (faders, difficulty 4). Prompt: "The flute has the tune. Set every volume so it can be heard."

**Scene `p07`** (cast: audrey, maestra)
- **Maestra** (speaking): The loud ones hushed, so the quiet one could shine.
- ARRIVE trumpet: *Mr. Brandt took the trumpet chair. He kept it at a whisper, for now.*
- *In rehearsal, the trumpet had covered the flute. Mr. Brandt looked at his shoes.*

**Choice `trumpet`** (two equal buttons)
- **Audrey** (thinking): What shall I say to Mr. Brandt?
- Button "Ask for help" (icon `ask`):
  - **Audrey** (idle): Mr. Brandt, will you help the flute shine?
  - *Mr. Brandt grinned and played a whisper. The flute sang.*
- Button "Say it is too loud" (icon `tell`):
  - **Audrey** (idle): You are too loud.
  - *Mr. Brandt went quiet and stared at his shoes.*
  - **Maestra** (speaking): Words can land hard. Asking lands softer.
- Mend, any time later (button "Ask again" in the Hall):
  - **Audrey** (idle): I am sorry. Will you help the flute shine?
  - *Mr. Brandt looked up. "Gladly," he said, with one very small toot.*

**Puzzle P08** (shelf, difficulty 4). Prompt: "Five music boxes play one tune. Line them up, slowest to fastest."

**Scene `p08`** (cast: audrey, maestra)
- **Maestra** (speaking): Largo, adagio, andante, allegro, presto. Slow to fast.
- ARRIVE timpani: *Daddy rolled in the timpani, very slowly, at a proper largo.*

**Puzzle P09** (moods, difficulty 6). Prompt: "Every mood has a speed and a volume. Choose them to fit."

**Scene `p09`** (cast: audrey, maestra)
- **Maestra** (speaking): A storm is fast and loud. A lullaby is slow and soft.
- **Maestra** (speaking): Music has feelings, and you chose them.

**Scene `tonight`** (cast: audrey, maestra)
- *Tonight the hall listens to the Fifth Symphony. A college orchestra plays it.*
- **Maestra** (speaking): Listen for the pause after the two knocks. Silence is part of the music.

**Concert** `beethoven-fifth`

**Scene `after`** (cast: audrey, maestra)
- *The storm outside had passed. Only drips were left.*
- **Audrey** (glad): The quiet parts were my favourite.

**Resting scene.** Caption: *The programme grew thicker, and a little louder.*

#### Chapter 4: Nocturne (Frédéric Chopin)
Place: `moon-foyer`. Time: after midnight. Weather: snow falling past tall windows. Concert: `chopin-nocturne`.

**Scene `open`** (cast: audrey, maestra)
- *Snow fell past the tall windows of the foyer.*
- **Maestra** (speaking): A nocturne is a night song. This one is for the piano.
- **Maestra** (speaking): I will play. You will count.

**Puzzle P10** (bars, difficulty 5). Prompt: "Strong beats open a bar. Put a bar line before each one."

**Scene `p10`** (cast: audrey, maestra)
- **Maestra** (speaking): A bar is a little room of beats. The strong beat opens the door.
- ARRIVE piano: *Maestra Vale sat at the piano. "Tonight I am only a player," she said.*

**Puzzle P11** (form, difficulty 6). Prompt: "A tune goes away and comes home. Order the cards so it ends at home."

**Scene `p11`** (cast: audrey, maestra, wren)
- **Maestra** (speaking): Home, away, home. We call that A, B, A.
- *Wren's beater rattled against the triangle. She was shivering.*
- **Audrey** (thinking): You are cold!

**Choice `cold`** (two equal buttons)
- *Nobody else had noticed. Audrey had been listening.*
- Button "Give her my scarf" (icon `scarf`):
  - *Audrey wrapped her scarf around Wren. It was burgundy, and far too long.*
  - **Wren** (glad): Thank you. It is the warmest thing in the hall.
- Button "Ask Maestra for the heat" (icon `heat`):
  - **Maestra** (speaking): Of course. The old radiators just need a knock.
  - *Maestra knocked three times. The pipes clanked, and warmth rose.*
  - **Wren** (glad): Oh. That is much better.

**Puzzle P12** (timeline, difficulty 6). Prompt: "Four composers, four times. Use the clues to line them up, oldest first."

**Scene `p12`** (cast: audrey, maestra)
- **Maestra** (speaking): Vivaldi, Mozart, Beethoven, Chopin. Each was born a little later than the one before.
- *Four portraits glowed on the stair, oldest at the bottom.*

**Scene `tonight`** (cast: audrey, maestra)
- *Tonight the hall listens to a nocturne for piano. Frank Levy plays it.*
- **Maestra** (speaking): Listen for the tune coming home, a little fancier each time.

**Concert** `chopin-nocturne`

**Scene `after`** (cast: audrey, maestra)
- *The snow kept falling. The hall kept the last note a little longer.*
- **Maestra** (speaking): You listened all evening, Audrey. That is most of the job.

**Resting scene.** Caption: *The fourth page was printed in silver, for the snow.*

#### Chapter 5: The Finale (The Aurelia Finale)
Place: `gala-hall`. Time: gala evening. Weather: clear, every lamp lit.

**Scene `open`** (cast: audrey, maestra, wren)
- *Tonight the hall was full. Every lamp was lit.*
- **Maestra** (speaking): Tonight your orchestra plays for itself.
- **Audrey** (thinking): All of it? I only have a baton.
- **Maestra** (speaking): Yes. And Wren has one note that nobody has placed.
- **Wren** (hiding): I only have one note.
- **Wren** (hiding): I do not know when to play it.
- **Audrey** (listening): I will listen for where it goes.

**Puzzle P13** (peel, difficulty 7). Prompt: "Five players play at once. Listen to one strip at a time, and name each."

**Scene `p13`** (cast: audrey, maestra)
- *The hall went still. Maestra Vale took off her spectacles.*
- **Maestra** (speaking): Listening takes practice, and you practised.

**Puzzle P14** (faders, difficulty 8). Prompt: "Four tunes, four soloists. Each must be heard, and the chandelier must not rattle."

**Scene `p14`** (cast: audrey, maestra)
- **Maestra** (speaking): You hushed some so others could shine. That is conducting.

**Puzzle P15** (cue, difficulty 10). Prompt: "Wren has one ting. Choose the bar where it will be heard."

**Scene `p15-late`** (cast: audrey, maestra, wren; plays only if the ting went in any other bar)
- *The ting rang out, clear and bright, and Wren glowed.*
- **Wren** (glad): Thank you for finding a place for it.
- **Maestra** (speaking): Some day, try the silence after the last chord.
- ARRIVE triangle: *Wren stepped out from behind the drum and held up her triangle.*

**Scene `p15-silence`** (cast: audrey, maestra, wren; plays only if the ting went in bar 16)
- *The whole hall held its breath. Then, one bright ting.*
- **Wren** (glad): That is where it belonged.
- **Audrey** (glad): You waited so well.
- ARRIVE triangle: *Wren stepped out from behind the drum and held up her triangle.*

**Scene `tonight`** (cast: audrey, maestra)
- *The orchestra lifted its instruments. Nobody in the hall made a sound.*
- **Maestra** (speaking): This one is yours. Keep your hands quiet and your eyes open.

**Concert** `aurelia`

**Choice `bow-finale`** (two equal buttons)
- *The last ting faded. The hall rose, and a spotlight found Audrey.*
- Button "Point to the players" (icon `point`):
  - *Audrey turned and pointed to the orchestra. They stood, one by one.*
  - *The spotlight slid away from her, and found Wren.*
  - **Maestra** (speaking): Not one sound came from you. The whole hall is full of you.
  - **Audrey** (glad): It was theirs. I only made room.
- Button "Bow" (icon `bow`):
  - *Audrey bowed. Behind her, the orchestra waited, smiling.*
  - **Maestra** (speaking): Turn around, when you are ready. They would like to be thanked.
- Mend, any time later (button "Thank the players" in the Hall):
  - *Audrey turned and pointed to the orchestra. They stood, and the light followed.*
  - **Audrey** (glad): It was theirs. I only made room.

**Resting scene.** Caption: *The season was complete. The programme was Audrey's to keep.*

<!-- /GEN:story -->

**Interface words** (all spoken when a line is read, all shown):

<!-- GEN:uiText -->
- Title: begin "Begin", continue "Continue", newGame "New game", hall "The Hall", freePlay "Free play", programme "Programme", grownUps "Grown-ups".
- New game asks once: "Begin again? Your orchestra and programme will be put away. Your own tunes stay." Buttons "Keep playing" and "Begin again".
- Navigation labels: Home, Back, Hear again, Help, Undo, Next, Again. Toggles: Voice on / Voice off, Sound on / Sound off.
- Resting scene buttons: "Stay and look", "Next chapter", "Free play"; after the finale "Play a chapter again" replaces "Next chapter".
- Concert: "Recording", "Getting the music ready.", "Try again", "Listen for", "Lift your hand for louder. Lower it for softer.", "The silent baton: nothing you do here makes a sound.".
- Hall: "Tap a player to hear them.", "Tap the lamp to move it.".
- Free play: The Music Desk | Tap the squares to write a tune. Every note fits. | Play | Keep it | Kept in your programme. | The programme has eight pieces. Open My pieces to remove one. | That tune is kept already. | My pieces | Remove | Removed. | Put it back | My piece {n}.
- Pause (once, after about three chapters in one sitting): "Three evenings in one sitting. The hall can rest now. It will be here when you come back." Buttons "Rest" and "Keep going".
- Grown-ups: Maestro teaches listening: telling instruments apart by ear, the four families, why an orchestra sits as it does, soft and loud, slow and fast, bars and beats, and the A, B, A shape of a tune. Ask: "Who was the quietest player in the hall, and how did you make room for them?" Away from the screen: clap a steady beat to a song you know, then clap only the strong beats. The four recordings are real performances, credited on the Thanks pages.
<!-- /GEN:uiText -->

## 3. Core interaction: hands-on, tactile, forgiving

### 3.1 The hands

Everything is done with two gestures, and every board uses them the same way.

- **Hear it.** Tap anything that makes a sound (a booth, a music box, a strip, a card, a player). It plays once, lights its lamp for as long as it sounds, and stops by itself. One sound at a time: a new tap cuts the old one with a 30 ms fade. The sound starts inside the tap (`audio.unlockFromGesture()` on `pointerdown`, then `withMix`), so the iPad lets it through.
- **Move it.** A piece (card, portrait, player, music box, bar line, flag) is moved either by **dragging** or by **tap, then tap** (select the piece, then tap its place). Both are always on. Pointer events only, with pointer capture; `touch-action: none` on every board; no page scroll anywhere.
  - A drag starts after 8 px of movement (`trackDrag`). The piece lifts (scale 1.08, tilt up to 2 degrees with the sideways speed, shadow grows from 6 to 18 px and blurs). With a finger the piece rides 24 px above the fingertip so the hand never hides it; with a mouse it does not.
  - A tap with no movement **selects**: the piece lifts 8 px and breathes a brass halo (1.6 s cycle) and every place it may go shows a faint brass ring. Tap a ring to place it. Tap the piece again, or empty table, to put it down.
  - **Generous snapping.** Every target has a hit area at least 88 by 88 px (scaled by `--u`, never under 72) plus 28 px of slop. While dragging, the nearest target within 120 px glows; letting go inside it snaps with a 160 ms settle (ease out, 3 percent overshoot). Dropping on a full place swaps the two pieces. Dropping anywhere else sends the piece home in 280 ms. Nothing is ever dropped and lost.
  - **Undo** on every board that she builds on: a brass button, 96 by 72 px, with an arrow and the word "Undo", bottom left of the table. It keeps the last 60 moves and plays each one backwards. Double-tapping a placed piece, or selecting it and tapping the tray, sends it back to the tray.
- Controls that are not pieces (Help, Undo, Hear again, Next, Home, Back) are brass plates, minimum 72 px (primary 84 px), with an icon and a word.

### 3.2 Feedback grammar

Every outcome is shown in three channels (sound, light, motion), and never by colour alone (each state also has a shape: a ring, a notch, a lit lamp, a tick-lantern).

| Moment | Sound | Light | Motion |
|---|---|---|---|
| Piece picked up | velvet tick, -32 dB | piece rim catches light | lifts |
| Piece fits | brass click (2.1 kHz and 3.4 kHz partials, 60 ms) | its lamp turns gold; one ring pulse | settles with a small overshoot |
| Piece does not fit yet | none of its own; **the material speaks** (section 3.3) | the relevant lamp stays warm white; a shadow, a rule lamp or a dim spotlight shows why | after 0.9 s it glides home. No shake, no buzzer, no red, no cross. |
| Puzzle solved | a gold ray's chime (celesta, one note, -26 dB) and Tick's one tock | a ray flies up to the sunburst (900 ms) and stays lit | the board's pieces breathe once; the caption plate lowers with the "done" lines |
| Hint | none | brass ring pulses twice, rest of the table dims to 60 percent | Tick leans toward it |

Solving never moves her on. The caption plate shows the done lines (section 2), then an 84 px brass **Next** appears bottom right and waits for her.

### 3.3 Control of error, board by board

The material shows the mistake, as a Montessori control of error does. The checker functions below take a whole arrangement and return a list of broken rules (empty means solved). They are pure and are the single source for both the lamps and the test.

| Board | What shows that something does not yet fit |
|---|---|
| **booths** (P01, P02) | A card dropped on a booth plays *its own voice and the booth's voice at the same moment*, both playing the same call. If they are the same instrument they fuse into one sound and the booth lamp goes gold. If not, she hears two different voices, side by side, and the card goes home. |
| **sort** (P03) | A card dropped into a hoop flips over and shows its own pictogram (bow, finger, breath, mallet) and its name. If the pictogram matches the hoop's it stays and glows. If not, it slides out and the hoop's pictogram glows once, so she sees which way the sound begins. |
| **seating** (P04, P05, P06) | A **rule card** for every rule sits on the right of the board with a lamp (a ring when unmet, a lit lamp and a tick when met). A loud player (horn, trumpet, timpani) draws a **sound shadow**: a dark wedge over every chair behind it, widening by one chair to each side. Anyone who is not loud and stands in a shadow wears a small dim lamp and plays 12 dB quieter when she presses "Hear the orchestra". Solved when every rule lamp is lit and every player is seated. The rule cards are labelled by `ruleLabel()` (final wording in section 4.3). |
| **faders** (P07, P14) | Each player has a brass fader with six notches (pp to ff). Over the soloist hangs a **spotlight**, its brightness set by how far its level beats the loudest other (`(effSolo - maxOther) / (margin + 1)`, clamped 0 to 1). Overhead hangs a **chandelier** which sways and tinkles when the phrase's total passes its budget. P14 adds a small arrow between phrases that glows when a player jumps more than two steps. "Hear it" plays the phrase with the true gains. |
| **shelf** (P08) | Each music box has a tiny pendulum swinging at its tempo. A ribbon above the shelf reads "slowest, then faster, then fastest". "Hear the row" plays two beats of each in order. When the row is in order the pendulums fall into a wave from left to right and the tempo words appear under the boxes. |
| **moods** (P09) | Each mood is a little scene with a creature (a sleepy cat, a drum-major hare, a walking heron, a sea-gull in a storm). Two dials per scene (tempo: eight detents with their words; volume: six marks). When a scene fits, its creature is content (cat curled, hare marching, heron walking, gull gliding). When it does not, the creature is restless: the cat wakes, the hare stumbles, the heron stands still, the gull circles. The scene's tune plays at the dial settings whenever she touches a dial. The rule "no two scenes use the same word" glows on the tempo word that is already taken by another scene, as a small lantern. |
| **bars** (P10) | Beats are lamps whose heights show strength. Tapping the gap before a beat sets or removes a bar line. "Play" runs the lamps with sound, strong beats louder and higher, and flares a "ONE" lamp at every bar start. A bar with a strong beat inside it (not at its start) wears a small bump bracket, "two strong beats in one room"; a bar line before a weak beat leaves a lonely tick-lantern. Solved when bars are equal and start on every strong beat only. |
| **form** (P11) | The phrase cards sit in slots on a staff of four lines. A **home lamp**, a little arch, sits at the right end: it lights only when the last card ends on the home note (C). Cards are marked by shape as well as colour (A circle, B square, C diamond). "Play all" plays the slots in order. |
| **timeline** (P12) | A rail of years with four empty niches. Each clue card has a lamp that lights while the clue is true of the current order (the clue's own checker). Solved when all four are lit and the order is by birth year. (The clues alone fix the order; verified.) |
| **peel** (P13) | Five strips of light, A to E. Tap a strip: only that layer plays (the others fade). "All together" plays all five. Tap a card to hear its call alone. She must tap a strip and listen to it before a card can be tried there (the strip asks to be tapped; nothing is lost). A card dropped on a strip is a *guess*: it stays only if it is that layer's instrument; otherwise it goes home after 0.9 s, and the strip's lamp glows half if the card is at least from the right family (so a wrong guess still tells her something, and the rest is the ear: violin or cello, flute or clarinet, horn or trumpet). |
| **cue** (P15) | A ruler of sixteen bars with the four phrases drawn above it as arches (so the ends of the lines can be seen). Tapping a bar sets Wren's flag there and plays a two-bar preview *with* the ting. Under the ruler **breath towers** (loudness per bar) grow as the piece is played, and stay. Wren's spotlight is bright when the ting is heard and dim when it is buried; the line under the ruler says why in plain words, kindly (the lines are `CUE_WHY` in section 4.3). Nothing is lost by trying: she may move the flag as often as she likes. "Hear the whole piece" plays all sixteen bars with the ting where it is. |

### 3.4 The hint ladder

One **Help** button (Tick's picture, brass plate, 84 by 84 px with the word) on every board. Three lamps beside it show the rung, and they reset the moment she places a piece correctly herself. There is no limit and no record.

1. **Look here** (rung 1): rings pulse twice on the right region; the rest of the table dims to 60 percent for 3 s; the line from the table below is spoken and shown.
2. **A little help** (rung 2): one correct next step is shown without being done: the piece and its place both glow, the relevant sound plays alone, the line is spoken. Which step: the first unmet item of the stored solution that is consistent with what she has already placed (for open puzzles it is the first move of a valid arrangement that keeps her pieces). The piece does not move.
3. **Show me** (rung 3): the baton-tip, drawn as Maestra's baton coming in from the top, moves the remaining pieces one at a time (700 ms each) into a valid arrangement, with each step's spoken line. The puzzle counts as solved. Then the board resets to the start and Maestra says: "Now it is your turn, if you like." Next is already available.

<!-- GEN:hints -->
| Board | Look here | A little help | Show me |
|---|---|---|---|
| booths | Tap a booth. Listen to how its sound begins. | This booth is the {name}. Find its card. | Watch. The {name} goes here. |
| sort | Tap a card. Listen to the very start of the sound. | The {name} is {how}. Try that hoop. | Watch. The {name} goes here. |
| seating | Look for the shadows. A loud player darkens the chairs behind. | Try the {name} in this chair. | Watch. The {name} sits here. |
| faders | Look at the lit lamp. That player has the tune. | Try the {name} at {mark}. | Watch. The {name} goes to {mark}. |
| shelf | Tap two boxes. Which one has the faster beat? | This box is the slowest of all. | Watch. This box goes next. |
| moods | Look at the picture. Is it sleepy, or busy? | A {mood} suits {word}. Try it. | Watch. The {mood} gets {word} and {mark}. |
| bars | Listen for the strongest beat. A bar starts there. | A bar line goes here. | Watch. The line goes here. |
| form | Tap each card. Which one sounds finished? | The {name} card sounds like home. Try it first. | Watch. This card goes here. |
| timeline | Read a clue. Find the composer it is about. | {name} comes {place}. | Watch. {name} goes here. |
| peel | Tap one strip at a time. Listen to only that sound. | Strip {strip} is the {name}. | Watch. The {name} goes on strip {strip}. |
| cue | Watch the lamps. Where is the hall quiet, and where does a line end? | Look at bar {bar}. | Watch. Wren's ting goes in bar {bar}. |
<!-- /GEN:hints -->

Placeholders: `{name}` the instrument, `{how}` its way of beginning (bowed, plucked, blown, struck), `{mark}` a dynamic mark, `{word}` a tempo word, `{mood}`, `{place}` ("first", "second", "third", "last"), `{strip}`, `{bar}`.

**Idle helper.** After 25 s with no pointer on a board, Tick's pendulum sways for 3 s and his lamp pulses. At most once a minute; never speaks; never repeats on a board that is solved; off in reduced motion (the lamp just brightens once).

### 3.5 The silent baton, and the concert

The baton never makes a sound. That is shown, not told: whenever she moves it, a small brass "silence" ring (a circle with a short rest-mark) marks its tip, and the sound track ducks by nothing at all.

In a **listening concert** (chapters 1 to 4) the recording plays at its own speed. She may do three things, none of which can fail:

- **Hand height** (drag the baton up and down anywhere on the stage): the loudness of the recording, from 0.35 to 1.0 of its level (`swellGain`), eased in 150 ms. Dynamic lamps pp to ff on the left edge follow her hand.
- **Beat** (tap anywhere): a ripple of light at her fingertip, and the sunburst's rays pulse. Nothing else changes.
- **Spotlight** (drag the beam across the stage): the player under it lifts their head. Pure attention; it changes nothing she hears.

When a piece ends, its `fact` line (from `pieces.js`, unchanged) is spoken and shown, then the choice follows. A brass plaque at the bottom left names the recording, the composer and the performer, and a "Thanks" tap opens its full credit (`credits.js` text, unchanged). The Finale's concert is her own orchestra playing live from the score in section 7 with the ting where she put it; the same three hands apply, with hand height setting the whole orchestra's level from 0.5 to 1.0.

Concerts vamp: they start when she taps **Play** (84 px), never by themselves; if the music is slow to arrive the plate says "Getting the music ready." and after `READY_MS` offers "Try again"; they have no time limit and nothing counts.

### 3.6 Starting positions and what happens at the end

- **Faders** all start at mezzo forte (level 4) in every phrase. **Dials** (P09) start unset: no word, no mark, the creature waits, and a scene counts only after both of its dials have been touched. **Pieces** start in the tray, shelf slots empty, bar lines absent, the flag not yet placed. **Boards that were reset** by rung 3 return to exactly this state.
- **A concert ends** when the recording's source ends (or the ribbon is full): the ribbon completes, the fact line is spoken and shown, and two equal plates appear, **Play again** and **Continue**. Nothing happens by itself. The recording counts as *heard* only if it played to its end; leaving early (Home or Back) does not.
- **If the music cannot start** (a failed download or decode, or the mixer will not run within `READY_MS`) the plate says "The music would not start." with two plates, **Try again** and **Skip the music**; Skip goes on to the choice and the story, and does not mark the piece heard. She is never trapped, and the game never waits on a sound.

### 3.7 The pause

After about three chapters in one sitting (counted in memory only, never saved) the story offers one soft pause at the next resting scene: Maestra's two lines, then "Rest" (back to the title) or "Keep going". Once per sitting.

## 4. The puzzles

Fifteen puzzles in five chapters, difficulty 1 to 10, ordered so that every chapter begins easier than the last one ended (a new board is always met at its gentlest) and the last two make an adult pause. All data is in `docs/design/puzzles.mjs`; the tables below are generated from it and replayed by `docs/design/verify.mjs`. The verifier output at the time of writing:

```
P04 seating   4 valid arrangements      P09 moods    192 valid settings
P05 seating   1272 valid arrangements   P11 form     1 and 2 valid orders
P06 seating   212 valid arrangements    P14 faders   80 valid settings
P07 faders    3 valid settings          P15 cue      bars 8 and 16
(the shadow rule alone removes 83 percent of P05's and 79 percent of P06's arrangements: without it, 7350 and 1000)
```

| Puzzle | Board | Diff | Chapter | The one new idea | Valid answers |
|---|---|---|---|---|---|
| P01 | booths | 1 | Spring | Every instrument has a voice of its own | 1 |
| P02 | booths | 2 | Spring | Voices differ by how they begin | 1 |
| P03 | sort | 3 | Spring | Four ways to begin a sound | 1 |
| P04 | seating | 3 | Night Music | A family sits together | 4 |
| P05 | seating | 5 | Night Music | A loud player casts a shadow on the chairs behind it | 1272 |
| P06 | seating | 7 | Night Music | Everything at once: families, shadows, fixed chairs | 212 |
| P07 | faders | 4 | The Fifth | To let the quiet shine, hush the loud | 3 |
| P08 | shelf | 4 | The Fifth | Tempo is the speed of the beat, and has names | 1 |
| P09 | moods | 6 | The Fifth | Speed and volume together make a feeling | 192 |
| P10 | bars | 5 | Nocturne | Strong beats open bars (waltz, march, pickup) | 1 per round |
| P11 | form | 6 | Nocturne | A tune goes away and comes home (A B A) | 1, then 2 |
| P12 | timeline | 6 | Nocturne | Composers lived in different times | 1 |
| P13 | peel | 7 | The Finale | Hear one voice inside many | 1 |
| P14 | faders | 8 | The Finale | Make room in turn, inside a budget | 80 |
| P15 | cue | 10 | The Finale | The quiet place for one note | 2 (8 and 16) |

**Why this is not under-challenging.** P05 hides a principle (the loud ones stand back, because the wedge of a loud player darkens everyone behind it) that she can find by playing; the verifier shows it does real work, since the rule removes more than four fifths of the arrangements. P06 asks for ten players, nine rules and a fixed harp and piano and has 212 answers in a space of billions; P09 has 192 answers and asks for feeling; P13 asks for five voices out of ten by ear, two of which (violin and flute) hold the same high register and three of which (cello, clarinet, trumpet) are look-alike partners in the tray; P14 has sixteen faders, a budget, a smoothness rule and a crescendo, and 80 answers among 6^16; and P15 hides a silence as the best answer among sixteen bars with decoys (a quiet bar just before an entrance, a loud one, bars in the middle of a line). An adult will stop and think at P13, P14 and P15.

**How the board's answer is checked.** Each board has one pure checker in `src/games/maestro/puzzles/check.js`:

| Board | Function | Receives | Returns |
|---|---|---|---|
| booths, peel | `matchIssues(puzzle, placed)` | `placed[slot] = cardId` | the slots whose card is not that voice |
| sort | `sortIssues(puzzle, hoops)` | `hoops[hoop] = [cardId]` | cards in a hoop that is not their way of beginning |
| seating | `seatingIssues(data, placed)` | `placed[id] = [row, col]` | broken rules (ported from `solvers.mjs`) |
| faders | `phrasesIssues(data, levels)` | `levels[phrase][id]` | per-phrase problems (ported) |
| shelf | `shelfIssues(boxes, order)` | bpm per slot | slots out of order |
| moods | `moodIssues(data, set)` | `set[mood] = [word, mark]` | scenes that do not fit, taken words |
| bars | `barIssues(round, starts)` | bar starts | missing, extra and uneven bars |
| form | `formIssues(round, slots)` | cards in order | rule broken |
| timeline | `timelineIssues(data, order)` | composers in order | clue ids that are not true |
| cue | `cueIssues(finale, bar)` | bar 1 to 16 | reasons the ting is lost |

All ten are copied from `docs/design/solvers.mjs` and the checks in `verify.mjs`. The searchers (`solveSeating`, `solvePhrases`) stay in `test/support/` only.

### 4.0 The shared facts

The ten chairs (carry is how well a voice cuts through at the same dynamic mark; "loud" is the flag the shadow rule reads; `how` is how its sound begins, for P03):

<!-- GEN:instruments -->
| Chair | Name | Family | Begins by | Carry | Loud | Player | Home note |
|---|---|---|---|---|---|---|---|
| 1 | Violin | Strings | bowed | +0 | - | mia | MIDI 69 |
| 2 | Cello | Strings | bowed | +0 | - | luke | MIDI 57 |
| 3 | Harp | Strings | plucked | -1 | - | bella | MIDI 72 |
| 4 | Flute | Woodwinds | blown | -1 | - | olivia | MIDI 72 |
| 5 | Clarinet | Woodwinds | blown | +0 | - | hugh | MIDI 67 |
| 6 | French horn | Brass | blown | +1 | loud | tristan | MIDI 60 |
| 7 | Trumpet | Brass | blown | +2 | loud | brandt | MIDI 72 |
| 8 | Timpani | Percussion | struck | +1 | loud | daddy | MIDI 48 |
| 9 | Piano | Keyboard | struck | +0 | - | maestra | MIDI 64 |
| 10 | Triangle | Percussion | struck | +1 | - | wren | MIDI 96 |
<!-- /GEN:instruments -->

Tempo words (they tile 40 to 208 beats per minute, so every speed has exactly one word) and dynamic marks (one step is 4 dB at the mixer; "effective level" is level plus carry):

<!-- GEN:tempo -->
| Word | Beats per minute | Means |
|---|---|---|
| Largo | 40–59 | broad and slow |
| Larghetto | 60–65 | a little broad |
| Adagio | 66–75 | at ease |
| Andante | 76–107 | walking |
| Moderato | 108–119 | moderate |
| Allegro | 120–155 | cheerful and quick |
| Vivace | 156–167 | lively |
| Presto | 168–208 | very fast |

| Mark | Word | Means | Level |
|---|---|---|---|
| pp | pianissimo | very soft | 1 |
| p | piano | soft | 2 |
| mp | mezzo piano | a little soft | 3 |
| mf | mezzo forte | a little loud | 4 |
| f | forte | loud | 5 |
| ff | fortissimo | very loud | 6 |
<!-- /GEN:tempo -->

### 4.1 Board frame, sizes and layouts

**The frame** is the same on every board and stands in a **stage set**: behind everything is `art/backdrop.js`, a sunburst in the chapter's colour of light (dusk blue, lamp amber, storm violet, snow silver, gala gold) whose rays are gold for every puzzle she has solved, with fluted pilasters, footlights and a spotlight on the table. The **header** (the old top bar and strip, the same 72 + 8 + 130 px at 1024 wide) holds Home at the left, Audrey as a head-and-shoulders bust 200 px tall that points, listens, thinks and cheers (`art/bust.js`), the prompt plate, Maestra as a smaller bust leaning in at the right (from Wren in P15 the right figure is Wren under her spotlight; portrait shows Audrey only) and Hear again at the top right. The **board** is a lacquered inlay table (ebony, a pool of the chapter's light, a fan of fine rays, stepped gold corners), and under it is the **control strip** (Undo, Help with its three lamps, the board's own extra control such as Play or the ting's flag, and Next). On the phone the control strip joins the top bar and Next floats over the bottom of the board. The sums below (script `docs/design/geometry.mjs`, run by the verifier and ported to a unit test) were done with the worst-case iPad safe-area insets and a floor of 64 px on every piece; the design aims for 72 and more where the room allows.

<!-- GEN:geometry -->
| Viewport (worst-case insets) | top bar | stage strip | control strip | board area (w x h) |
|---|---|---|---|---|
| L1024x768 | 72 | 130 | 84 | 1000 x 389 |
| L1366x1024 | 72 | 150 | 84 | 1342 x 626 |
| P768x1024 | 72 | 200 | 84 | 744 x 539 |
| P744x1133 | 72 | 200 | 84 | 720 x 685 |
| S390x844 | 64 | 154 | in the top bar | 370 x 501 |

| Board | L1024x768 | L1366x1024 | P768x1024 | P744x1133 | S390x844 |
|---|---|---|---|---|---|
| booths | 648x328 (fits) | 648x328 (fits) | 648x328 (fits) | 648x328 (fits) | 344x212 (fits) |
| sort | 894x282 (fits) | 894x282 (fits) | 716x368 (fits) | 716x368 (fits) | 336x420 (fits) |
| seating | 940x384 (fits) | 940x384 (fits) | 708x492 (fits) | 708x492 (fits) | 336x500 (fits) |
| faders | 632x382 (fits) | 632x382 (fits) | 632x382 (fits) | 632x382 (fits) | 356x320 (fits) |
| shelf | 782x352 (fits) | 782x352 (fits) | 712x352 (fits) | 712x352 (fits) | 356x282 (fits) |
| moods | 956x246 (fits) | 956x246 (fits) | 712x444 (fits) | 712x444 (fits) | 366x348 (fits) |
| bars | 896x308 (fits) | 896x308 (fits) | 720x308 (fits) | 720x308 (fits) | 340x440 (fits) |
| form | 592x288 (fits) | 592x288 (fits) | 672x288 (fits) | 672x288 (fits) | 356x218 (fits) |
| timeline | 940x354 (fits) | 940x354 (fits) | 536x522 (fits) | 536x522 (fits) | 354x464 (fits) |
| peel | 864x344 (fits) | 864x344 (fits) | 720x534 (fits) | 720x534 (fits) | 336x498 (fits) |
| cue | 874x384 (fits) | 874x384 (fits) | 700x336 (fits) | 700x336 (fits) | 344x500 (fits) |

Plates and text, from the same script:

- fits: title strip, four plates in a row, P768 (need 716, have 744)
- fits: title strip, P744 (need 716, have 720)
- fits: title strip, two plates, S390 (need 364, have 366)
- fits: primary plate "Continue" + picture (260 minimum) (need 260, have 996)
- fits: resting plates in a row, L1024 (need 752, have 996)
- fits: resting plate widest ("Play a chapter again"), stacked, S390 (need 300, have 366)
- fits: choice plates side by side, P744 (need 700, have 720)
- fits: choice plate stacked, S390 (need 344, have 366)
- fits: "Hear the whole piece" plate in the P15 control strip (L1024) (need 600, have 996)
- fits: control strip L: Undo 96 + Help 84 + Play 84 + flag 88 + Next 260 (need 660, have 996)
- fits: control strip P744 (need 584, have 720)
- fits: prompt (87 chars) lines in the header, L1024 (needs 3) (need 159, have 210)
- fits: prompt, P768 (Audrey only; needs 4 lines) (need 192, have 280)
- fits: prompt, S390 at 24 px (needs 4 lines) (need 148, have 150)
- fits: longest kept fact (132 chars), story plate, L1024 (needs 3 lines) (need 169, have 307)
- fits: same, S390 at 24 px (need 256, have 380)
<!-- /GEN:geometry -->

Piece sizes used in those sums (landscape / portrait / phone): booth 150 by 190 / 150 by 190 / 80 by 104; instrument card 104 by 130 / 104 by 130 / 80 by 100 (in P03 84 by 104 / 84 by 92 / 64 by 80); hoop 170 / 170 / 120; seating chair 68 inside a cell of 76 high (84 portrait, 72 phone); player token 72; rule card 160 by 56 (on the phone one "Rules" plate opens the list); fader unit 120 wide (68 on the phone) with a 64 px handle; shelf slot 150 / 136 / 68 and music box 120; mood frame 230 wide (350 in a 2 by 2, 177 on the phone) with 88 px dials (64 on the phone); bar-lamp unit 112 / 90 / 68 wide with up to eight beats a row (five on the phone, ribbons wrap); phrase card 112 / 128 / 68; timeline niche 140 / 128 / 84 and clue card 340 by 84 / full width by 64 / full width by 64; peel strip 64 high and 520 wide (landscape); cue niche 104 / 84 / 80 wide with a breath tower beneath and an arch band above each row of eight (four on the phone). Pieces in a tray follow the order of the data (a fixed, deliberately mixed order, so the first thing on the left is never the answer). Text on pieces is Andika Bold 15 px or more (18 where there is room) beside a picture.

- **The tray is "the wings".** In the seating puzzles the tray holds every player who is not on a chair yet, including players who have not yet arrived in the Hall (Wren's and Maestra's tokens appear from P06): the board is a plan, the Hall is the room.
- **booths** (P01, P02): velvet booths in a row under a proscenium arch, each with a numbered lamp. Tap a booth to hear the instrument play the *hall call* (section 7). Cards in a tray below.
- **sort** (P03): four hoops drawn as brass rings with a pictogram each (a bow across a string, a finger plucking, a puffed cheek blowing, a mallet striking). Ten cards in a tray; the cards start face-down (the name and the picture appear when placed; she can tap a card to hear it first, and the back says "Listen first").
- **seating** (P04 to P06): the stage plan seen from the podium (front row at the bottom, the podium drawn at the bottom edge and "Front" and "Back" marked). Chairs are gold-edged discs on a black-and-champagne marble floor; the family zones are painted as arcs. Player tokens are portraits with the instrument. Rule cards at the right (portrait: right of the plan too).
- **faders** (P07, P14): one brass fader per player, with the instrument's picture and name above and its mark readout below, under a spotlight rig and a chandelier. P14 has four phrase tabs.
- **shelf** (P08): a shelf of five slots and five music boxes (brass cylinders with a crank). A ribbon of three arrowheads above the shelf with "Slowest", "Faster", "Fastest".
- **moods** (P09): four scene frames (the cat on a cushion, the hare in a parade, the heron in a pond, the gull in a storm), each with two dials.
- **bars** (P10): ribbons of beat lamps with a bar-line gap between each pair; the lamps scale 24 to 72 px high from weak to strong; Play is in the control strip.
- **form** (P11): three or five slots on a staff; cards A (circle), B (square), C (diamond) as playing-card plates with a small melody contour; the home lamp at the right end.
- **timeline** (P12): the rail with four portrait niches, the clue cards, the portraits in a tray; "Long ago" at the left end of the rail and "Nearer now" at the right.
- **peel** (P13): five horizontal glass strips of light; ten instrument cards.
- **cue** (P15): sixteen bar niches in two rows of eight (four rows of four on the phone) with the phrase arches above each row, a breath tower under each niche, Wren's flag (a triangle on a cord, 88 px) in the control strip until it is placed.

### 4.2 Rule of mixed answers

Where there is more than one valid answer, the **stored solution** exists only for the hint ladder (rung 2 and 3) and for the test; the game never prefers it. The verifier prints the count; the unit tests assert both "stored passes" and "a different valid one passes" (for each seating, fader and cue puzzle) and "obvious wrong things fail" (all-mezzo-forte for the faders, a flag in bar 12 for the cue, the flute placed directly behind the trumpet for P05).

### 4.3 Every label and reason (final wording)

<!-- GEN:labels -->
- Tray: "The wings". Hoops: Bowed, Plucked, Blown, Struck. Card back: "Listen first".
- Seating: "Hear the orchestra", "Rules", edge labels "Front", "Back", "Podium".
- Faders: "Hear it", "Phrase 1" to "Phrase 4", "The tune", "The chandelier".
- Shelf: "Slowest", "Faster", "Fastest", "Hear the row".
- Moods: "A lullaby", "A parade", "A walk", "A storm", dials "Speed" and "Volume", lantern "Used already".
- Bars: "Play", "ONE", "Strong", "Weak". Form: "Play all", "Home", "Place 1".
- Timeline: "Long ago" and "Nearer now". Peel: "Strip A", "All together", "Players".
- Cue: "Hear the whole piece", "Wren's ting", "Bar 8", arch label "A line ends here".
- Why the ting is lost, shown under the ruler:
  - not where the music arrives: "A ting sounds best where a line ends. Look for the arches."
  - buried at the start: "The hall is too loud here. The ting would be lost."
  - ring buried: "The ting starts clearly, then is covered. Try a quieter place."
  - steps on an entrance: "Someone begins to play here. Let them have this bar."
  - an entrance steps on the ring: "Someone begins right after. They would cover the ring."
  - heard: "Wren's ting is clear here."
  - silence: "Nothing else is playing. The ting has the whole hall."
<!-- /GEN:labels -->

Seating rule cards are made by `ruleLabel(rule, grid)` in `story.mjs`; the verifier prints the cards of P04, P05 and P06 (for example "Harp: front left", "Nobody in a shadow", "Clarinet right behind flute", "Brass + Drums: back row") and checks each fits a 160 px card in two lines.

### 4.4 The puzzle sheets (generated)

<!-- GEN:puzzles -->
#### P01 · Chapter 1 · booths · difficulty 1/10
- **New idea:** Every instrument has a voice of its own.
- **Prompt (shown and spoken):** "Two booths, two voices. Tap a booth, then match its card."
- **Fact line (said once on solving):** "Every instrument has a voice of its own, like a person."
- **Seat that arrives:** violin (mia).
- **Booths, left to right:** timpani, violin. **Card tray, left to right:** violin, timpani.
- **Stored solution:** booth 1=timpani, 2=violin. Unique.

#### P02 · Chapter 1 · booths · difficulty 2/10
- **New idea:** Voices can be matched by how they begin: pluck, breath, bow.
- **Prompt (shown and spoken):** "Four booths now. Listen, then give each voice its card."
- **Fact line (said once on solving):** "The harp is plucked, the trumpet buzzed, the cello bowed, the flute breathed across."
- **Seat that arrives:** cello (luke).
- **Booths, left to right:** flute, harp, cello, trumpet. **Card tray, left to right:** trumpet, flute, cello, harp.
- **Stored solution:** booth 1=flute, 2=harp, 3=cello, 4=trumpet. Unique.

#### P03 · Chapter 1 · sort · difficulty 3/10
- **New idea:** A sound begins in four ways: bow, pluck, breath, strike.
- **Prompt (shown and spoken):** "Sound begins in four ways. Sort each card by how it starts."
- **Fact line (said once on solving):** "A bow, a finger, a breath, a mallet: four ways to start a sound."
- **Seat that arrives:** harp (bella).
- **Hoops:** bowed, plucked, blown, struck. **Card tray:** trumpet, piano, violin, flute, timpani, harp, clarinet, triangle, cello, horn.
- **Stored solution:** bowed: violin, cello; plucked: harp; blown: flute, clarinet, horn, trumpet; struck: piano, timpani, triangle. Unique.

#### P04 · Chapter 2 · seating · difficulty 3/10
- **New idea:** Players of one family sit together.
- **Prompt (shown and spoken):** "Players from one family sit together. Seat each family in its row."
- **Fact line (said once on solving):** "An orchestra has families: strings, woodwinds, brass and percussion."
- **Seat that arrives:** flute (olivia).
- **Chairs:** 6; **tray:** horn, violin, timpani, flute, cello, clarinet.
- **Rules:**
  - Strings sit in row 1
  - Woodwinds sit in row 2
  - Brass and Percussion sit in row 3
  - violin sits somewhere left of cello, in the same row
- **Valid arrangements:** 4 (the checker accepts any of them). **Stored "show me" arrangement:**
```
row 3  horn     timpani  
row 2  flute    clarinet 
row 1  violin   cello    
front  (columns 1..2 left to right, seen from the podium)
```

#### P05 · Chapter 2 · seating · difficulty 5/10
- **New idea:** A loud player casts a sound shadow on the chairs behind it.
- **Prompt (shown and spoken):** "A loud player casts a shadow on the chairs behind it. Keep everyone out of the shadows."
- **Fact line (said once on solving):** "Real orchestras put the loud brass and drums at the back."
- **Seat that arrives:** clarinet (hugh).
- **Chairs:** 12; **tray:** trumpet, harp, clarinet, timpani, violin, flute, horn, cello.
- **Rules:**
  - harp has a marked chair at row 1, column 1
  - shadow: a loud player (horn, trumpet, timpani) shadows every chair behind it, and the chairs behind it to its left and right; nobody who is not loud may sit in a shadow
  - undefined
  - violin sits right next to cello, on its left
  - clarinet sits directly behind flute
- **Valid arrangements:** 1098 (the checker accepts any of them). **Stored "show me" arrangement:**
```
row 3  trumpet  horn     timpani  .        
row 2  .        .        .        clarinet 
row 1  harp     violin   cello    flute    
front  (columns 1..4 left to right, seen from the podium)
```

#### P06 · Chapter 2 · seating · difficulty 7/10
- **New idea:** Ten chairs: families stay together and nobody stands in a shadow.
- **Prompt (shown and spoken):** "Ten chairs, ten players. Keep families together, and keep everyone out of the shadows."
- **Fact line (said once on solving):** "The piano has strings, but hammers strike them. It sits apart, as the keyboard."
- **Seat that arrives:** horn (tristan).
- **Chairs:** 16; **tray:** triangle, horn, piano, cello, harp, timpani, flute, violin, trumpet, clarinet.
- **Rules:**
  - every family with two or more players is one connected group of chairs
  - shadow: a loud player (horn, trumpet, timpani) shadows every chair behind it, and the chairs behind it to its left and right; nobody who is not loud may sit in a shadow
  - undefined
  - harp has a marked chair at row 1, column 1
  - piano has a marked chair at row 1, column 4
  - triangle sits in row 4
  - timpani sits in row 4
  - violin sits somewhere left of cello, in the same row
  - clarinet sits directly behind flute
  - horn and trumpet sit side by side or front to back
- **Valid arrangements:** 132 (the checker accepts any of them). **Stored "show me" arrangement:**
```
row 4  triangle timpani  horn     trumpet  
row 3  clarinet .        .        .        
row 2  flute    .        .        .        
row 1  harp     violin   cello    piano    
front  (columns 1..4 left to right, seen from the podium)
```

#### P07 · Chapter 3 · faders · difficulty 4/10
- **New idea:** To let a quiet voice shine, make the loud ones softer.
- **Prompt (shown and spoken):** "The flute has the tune. Set every volume so it can be heard."
- **Fact line (said once on solving):** "Soft is piano, and loud is forte. They are Italian words."
- **Seat that arrives:** trumpet (brandt).
- **Rules:** a soloist is heard when its effective level (level + carry) is at least 1 above the loudest other player; every accompanist plays at 2 (p) or louder.
- **Phrases:** 1. solo flute over trumpet, cello.
- **Valid settings:** 3. **Stored "show me" settings (levels, 1 = pp … 6 = ff):**
```
phrase 1: flute ff, trumpet p, cello mp
```

#### P08 · Chapter 3 · shelf · difficulty 4/10
- **New idea:** Tempo is how fast the beat goes, and it has names.
- **Prompt (shown and spoken):** "Five music boxes play one tune. Line them up, slowest to fastest."
- **Fact line (said once on solving):** "The speed of the beat is called the tempo."
- **Seat that arrives:** timpani (daddy).
- **Music boxes as first laid out (bpm):** 184, 70, 132, 44, 92. **Solution (slowest to fastest):** 44 Largo < 70 Adagio < 92 Andante < 132 Allegro < 184 Presto. Unique. The tune is phrase A of the Aurelia tune (section 7).

#### P09 · Chapter 3 · moods · difficulty 6/10
- **New idea:** Speed and volume together make a feeling.
- **Prompt (shown and spoken):** "Every mood has a speed and a volume. Choose them to fit."
- **Fact line (said once on solving):** "Andante means walking. Presto means very quick."
- **Moods and what fits them:**
  - lullaby: tempo Largo / Larghetto / Adagio; volume pp / p
  - parade: tempo Andante / Moderato; volume mf / f
  - walk: tempo Andante / Moderato; volume mp / mf
  - storm: tempo Vivace / Presto; volume f / ff
- **Rule:** no two moods use the same tempo word. **Valid settings:** 192. **Stored:** lullaby Adagio p; parade Moderato f; walk Andante mp; storm Presto ff.

#### P10 · Chapter 4 · bars · difficulty 5/10
- **New idea:** Strong beats open a bar. Count them to find where each bar begins.
- **Prompt (shown and spoken):** "Strong beats open a bar. Put a bar line before each one."
- **Fact line (said once on solving):** "A bar line marks the start of each bar. The first beat is usually the strongest."
- **Seat that arrives:** piano (maestra).
- **Round 1 (waltz):** beat strengths 3 1 1 3 1 1 3 1 1 3 1 1 (3 strong, 2 medium, 1 weak). Bar lines go before beats 0, 3, 6, 9 (counting from 0). Unique.
- **Round 2 (march):** beat strengths 3 1 2 1 3 1 2 1 3 1 2 1 3 1 2 1 (3 strong, 2 medium, 1 weak). Bar lines go before beats 0, 4, 8, 12 (counting from 0). Unique.
- **Round 3 (pickup):** beat strengths 1 3 1 2 1 3 1 2 1 3 1 2 1 (3 strong, 2 medium, 1 weak). Bar lines go before beats 1, 5, 9 (counting from 0). Unique.

#### P11 · Chapter 4 · form · difficulty 6/10
- **New idea:** A tune goes away and comes home: A, B, A.
- **Prompt (shown and spoken):** "A tune goes away and comes home. Order the cards so it ends at home."
- **Fact line (said once on solving):** "A tune that leaves and returns is in A, B, A form."
- **Round 1:** 3 slots, cards B A A; rule: first and last card are the home phrase. Valid: A B A.
- **Round 2:** 5 slots, cards C A B A A; rule: the home phrase is the refrain in slots 1, 3 and 5. Valid: A B A C A and A C A B A.
- **Cards:** A ends on C (home). B ends on G (away). C ends on E (nearly home). Notes in section 7.

#### P12 · Chapter 4 · timeline · difficulty 6/10
- **New idea:** Composers lived in different times, and some never met.
- **Prompt (shown and spoken):** "Four composers, four times. Use the clues to line them up, oldest first."
- **Fact line (said once on solving):** "Vivaldi was born in 1678 and Chopin in 1810: over a hundred years apart."
- **Portraits in the tray:** mozart, chopin, vivaldi, beethoven. **Clue cards (each says who was born first):** "Vivaldi was gone before Mozart was born." (vivaldi before mozart) "Mozart was already a famous young player when Beethoven was born." (mozart before beethoven) "When Beethoven died, Chopin was already a teenager." (beethoven before chopin) "Mozart had been gone almost twenty years when Chopin was born." (mozart before chopin)
- **Solution (oldest first):** Antonio Vivaldi (1678–1741) < Wolfgang Amadeus Mozart (1756–1791) < Ludwig van Beethoven (1770–1827) < Frédéric Chopin (1810–1849). Unique, derived from the clues by the verifier (it also checks every clue against the real years).

#### P13 · Chapter 5 · peel · difficulty 7/10
- **New idea:** Many sounds at once can be pulled apart by listening to one at a time.
- **Prompt (shown and spoken):** "Five players play at once. Listen to one strip at a time, and name each."
- **Fact line (said once on solving):** "Musicians listen for one voice inside many. You just did too."
- **Strips:** A, B, C, D, E. **Card tray (ten, all instruments):** harp, trumpet, flute, cello, horn, clarinet, violin, piano, timpani, triangle. A strip may be played alone. A card dropped on a strip is a guess: it stays only if it is that layer's instrument; otherwise it goes home after 0.9 s and the strip's lamp glows half if the card is at least from the same family.
- **Solution:** A=violin, B=flute, C=clarinet, D=horn, E=harp. Unique. Note tables in section 7 ("The chord").

#### P14 · Chapter 5 · faders · difficulty 8/10
- **New idea:** Four phrases, four soloists: make room in turn, inside one hall.
- **Prompt (shown and spoken):** "Four tunes, four soloists. Each must be heard, and the chandelier must not rattle."
- **Fact line (said once on solving):** "Getting louder is a crescendo. Getting softer is a diminuendo."
- **Rules:** a soloist is heard when its effective level (level + carry) is at least 1 above the loudest other player; every accompanist plays at 2 (p) or louder; the sum of levels in a phrase stays within the budget 10, 11, 10, 14 (the chandelier rattles above it); a player never changes by more than 2 steps between phrases; phrase 4 totals at least 1 more than phrase 3 (a crescendo into the finish).
- **Phrases:** 1. solo flute over violin, horn; 2. solo horn over flute, violin, timpani; 3. solo violin over flute, trumpet; 4. solo trumpet over flute, violin, horn, timpani.
- **Valid settings:** 80. **Stored "show me" settings (levels, 1 = pp … 6 = ff):**
```
phrase 1: flute f, violin p, horn p
phrase 2: horn mp, flute mp, violin mp, timpani p
phrase 3: violin f, flute mp, trumpet p
phrase 4: trumpet mp, flute p, violin mp, horn mp, timpani mp
```

#### P15 · Chapter 5 · cue · difficulty 10/10
- **New idea:** The quietest player shines when the room makes space: listen for it.
- **Prompt (shown and spoken):** "Wren has one ting. Choose the bar where it will be heard."
- **Fact line (said once on solving):** "A rest is silence that is written down. It counts as music."
- **Seat that arrives:** triangle (wren).
- **The finale, bar by bar** (level per player; "loud" = highest effective level; "enters" = players who begin in that bar):
```
bar  loud  enters               verdict for Wren's ting at the start of this bar
 1    2    violin+cello+harp    not where the music arrives; steps on an entrance
 2    2    -                    not where the music arrives
 3    2    -                    not where the music arrives
 4    2    -                    an entrance steps on the ring
 5    3    flute+clarinet       not where the music arrives; steps on an entrance
 6    3    -                    not where the music arrives
 7    4    -                    not where the music arrives
 8    3    -                    HEARD
 9    4    -                    not where the music arrives; ring buried; an entrance steps on the ring
10    5    horn                 not where the music arrives; buried at the start; ring buried; steps on an entrance; an entrance steps on the ring
11    6    trumpet              not where the music arrives; buried at the start; ring buried; steps on an entrance; an entrance steps on the ring
12    7    timpani              buried at the start; ring buried; steps on an entrance
13    8    -                    not where the music arrives; buried at the start; ring buried
14    6    -                    not where the music arrives; buried at the start
15    2    -                    not where the music arrives
16    0    -                    HEARD
```
- **Rule:** the ting (triangle at level 5, +1 carry = 6) must beat the loudest other player by 2 in its bar, must not be below the loudest player in the next bar (its ring has faded to 4), may not land in or just before a bar where someone enters, and must be the last bar of a four-bar phrase (bars 4, 8, 12, 16). The ruler draws the four phrases as arches, so the ends can be seen.
- **Valid bars:** 8 and 16. Bar 16 is the silence after the last chord; the story marks it with its own scene.

<!-- /GEN:puzzles -->

## 5. What she builds, how it is kept, how it is visited, and free play

### 5.1 Three things grow

| What | Grows when | Where it shows |
|---|---|---|
| **The sunburst**: fifteen brass-and-gold rays fanned over the proscenium arch | one ray lights for every puzzle she solves (with or without help) | on every board (small, top centre), on the title, and large in the Hall |
| **The orchestra**: ten chairs on the stage | a player arrives for the ten arrival puzzles (section 2); the chair, the person and a brass nameplate stay | the Hall, the title scene (seated players are in the picture), the resting scenes |
| **The season programme**: a booklet | a page prints after each concert; it records who played, her choices, and each of her kept pieces | the Programme (tap the stand in the Hall, or "Programme" on the title) |

Nothing shrinks, fades or is taken away, and nothing teases what is still to come: unsolved rays are dark brass, not "locked" (a ray is simply not lit yet), future seats are plain empty chairs (the room is empty at the start), and the programme shows only the pages already printed plus one blank cover page.

### 5.2 The Hall (visit mode)

The Hall is the stage seen from the podium, available from the title (**The Hall**) and from every resting scene (**Stay and look**). Audrey stands at the podium with her back to us, the baton down; the ten players sit in three tiers (strings in front, winds and brass behind, drums at the back) and the audience fills the pit. The ten chairs are filled as far as she has got.

- **Tap a player**: they play their hall call (their real voice from section 7) and the narrator says their line. A brass nameplate lights below them: name, instrument and family. Lines:
<!-- GEN:hall -->
  - Mia (violin): "Mia plays the violin. Four strings and a bow make its bright, singing voice."
  - Luke (cello): "Luke plays the cello. You sit to play it, with the cello between your knees."
  - Bella (harp): "Bella plays the harp. It has forty-seven strings, and fingers pluck them."
  - Olivia (flute): "Olivia plays the flute. It is metal now. Long ago, orchestra flutes were wooden."
  - Hugh (clarinet): "Hugh plays the clarinet. A thin reed buzzes when he blows into the mouthpiece."
  - Tristan (horn): "Tristan plays the French horn. Uncoiled, it is as long as two grown-ups lying down."
  - Mr. Brandt (trumpet): "Mr. Brandt plays the trumpet. His lips buzz in the mouthpiece, and the tube does the rest."
  - Daddy (timpani): "Daddy plays the timpani. These big drums can be tuned to different notes."
  - Maestra (piano): "Maestra plays the piano. Tiny hammers strike its strings when a key is pressed."
  - Wren (triangle): "Wren plays the triangle. A steel bar, bent in three, rings when it is struck."
- Family arcs: Strings: "The strings sit at the front. Some are bowed, and some are plucked." Woodwinds: "The woodwinds sit in the middle. They are blown, across a hole or through a reed." Brass: "The brass sit behind them. Players buzz their lips into a long metal tube." Percussion: "The percussion sit at the back. They are struck, and they ring." Keyboard: "The piano has strings, but hammers strike them. It sits apart, as the keyboard."
- Sunburst: "No rays are lit yet.", "One ray is lit.", "9 rays are lit.".
<!-- /GEN:hall -->
- **Tap the family arc** painted on the floor (Strings, Woodwinds, Brass, Percussion, Keyboard): the whole family plays its call together and the narrator says the family line (above).
- **Tap the sunburst**: the rays shimmer in turn, and the number of lit rays is spoken.
- **Tap the programme stand** (a lectern with a booklet): opens the Programme.
- **Tap the lamp** on Wren's stand (only after the lamp choice): the "Move the lamp" mend (section 2).
- **Tap "Thank the players"** (a plate that appears only after she chose to bow): the mend for chapters 1 and 5. After a mend, the plate disappears.
- The exact words are `HALL` in `docs/design/story.mjs` (checked by the verifier). Mr. Brandt's and the other players' names are drawn from the chair table.

The Hall has a **Play my piece** plate if she has kept pieces: choose one in the programme and the chair she gave it plays it.

### 5.3 The Programme (kept booklet)

A Deco programme booklet, five printed pages and one cover, 3D page turn (600 ms), swipe or tap the corner. Pages are laid out from `saved.heard`, `saved.choices`, `saved.seats` and `saved.pieces`.

| Page | Printed after | Contents |
|---|---|---|
| Cover | always | "Aurelia Hall: The Season", the sunburst with the lit rays, "Conducted by Audrey". |
| 1 Spring | the Spring concert | Title and composer in Poiret One; the recording credit in Andika (verbatim from `credits.js`); the line from the choice ("Conducted by Audrey" or "Played by Mia, Luke and Bella"); the fact line (`pieces.js`). |
| 2 Night Music | that concert | as above; plus the lamp sentence below. |
| 3 The Fifth | that concert | as above; plus the Mr. Brandt line (the `trumpet` sentences below; once mended, the "asked again" sentence follows the "told" one). |
| 4 Nocturne | that concert | as above; plus the warmth sentence below. |
| 5 The Finale | the finale | the finale's title, the "Played by" line, Wren's bar (the silence sentence, or the other-bar sentence with the number) and the closing line. |
| My pieces | any piece kept | one card per kept piece (section 5.4) with a Play button. |
| Thanks | always | the existing credits for the four recordings, one card each, previous and next; the HALL_VOICES line; the voice credit line; the licences exactly as `credits.js` has them. |

The booklet's own sentences are these (`PROGRAMME` in `docs/design/story.mjs`, verified like every other line); the names are drawn from `cast.js` and the chair table.

<!-- GEN:programme -->
- Cover: "Aurelia Hall: The Season" and "Conducted by Audrey."
- Choice, chapter 1: bow "Conducted by Audrey."; point "Played by Mia, Luke and Bella."
- Lamp: Wren "The last lamp lit Wren's page."; clarinet "The last lamp lit the clarinet's page."
- Trumpet: ask "Mr. Brandt was asked to help the flute shine."; tell "Mr. Brandt was told he was too loud."; after the mend "Mr. Brandt was asked again, kindly."
- Cold: scarf "Wren was kept warm by Audrey's scarf."; heat "Wren was kept warm by the old radiators."
- Finale: "Played by Mia, Luke, Bella, Olivia, Hugh, Tristan, Mr. Brandt, Daddy, Maestra Vale and Wren." "Wren's ting rang in the silence, in bar 16." or "Wren's ting rang out in bar 8." "Conducted in silence, by Audrey."
<!-- /GEN:programme -->

 The lamp mend flips `choices.lamp` to the other holder; the other mends set `mended`. Printing a page is an animation (ink appears from the top, 1.2 s) and nothing else; there are no stamps, seals or stars.

### 5.4 Free play: the Music Desk

Available from the first title screen, with all ten voices and the music box (the celesta of section 7, an eleventh voice that belongs to the Desk and the music boxes only). The Music Desk is a writing desk with an open music box and a roll of paper.

- **Grid**: eight columns (the eight quarter-note beats of two bars) by five rows (C, D, E, G, A: a pentatonic scale, so any notes sound well together). Tap a square to put a note in that column (one note per column; tapping another row of the same column moves it; tapping it again makes a rest). Squares are 72 px; rows are labelled with the note names C D E G A and a picture of a ladder.
- **Voice**: the ten instrument pictures and the music box in a row (tap one; the music box is the default). The tune is played in that instrument's own register (its home note is the grid's C).
- **Accompaniment**: a single switch, "With strings" (a soft held C, G pad) or none.
- **Speed**: a dial of the eight tempo words (default Andante). **Volume**: a dial of the six marks (default mf).
- **Play** (84 px) plays the eight columns once, with the column lamps following. It stops by itself.
- **Keep it** stores the piece (an emblem is picked automatically from six Deco emblems in order: sun, fan, lyre, star-less diamond, chevron, shell) and puts it in the Programme. Up to eight pieces; when full, "The programme has eight pieces. Remove one to make room." with a small "Remove" on each card. No typing, no names.
- Undo and "Clear" (a brass broom) are on the desk.
- The Desk never saves a half-written tune as a piece, but it does keep the unfinished grid (`saved.desk`) so a reload shows it again.

## 6. Art spec

**Style (assigned):** Art Deco concert hall. Black, champagne gold, burgundy velvet, emerald; sunburst geometry; spotlights with visible beams; elegant elongated figures (the adults; Audrey and Wren are natural children). It must look like a framed poster of a 1930s opera house, and nothing like the beige toy shelf. All art is code: SVG for shapes and figures, canvas 2D for baked textures and dust. No images, no emoji, no external requests.

### 6.1 Palette

| Role | Name | Hex |
|---|---|---|
| Theatre black | `--black` | `#0B0A0C` |
| Lacquer (panels, plates) | `--ink` | `#1A1418` |
| Smoke (marble, unlit brass) | `--smoke` | `#2A2327` |
| Burgundy velvet | `--burgundy` / `--burgundy-deep` / `--burgundy-hi` | `#6E1426` / `#3C0A14` / `#A63248` |
| Emerald | `--emerald` / `--emerald-deep` / `--emerald-hi` | `#0F6B54` / `#07382C` / `#2FA27C` |
| Gold | `--gold` / `--champagne` / `--gold-hi` / `--gold-deep` / `--bronze` | `#C9A24B` / `#E3C27A` / `#FFF0C0` / `#8A6A24` / `#5E4514` |
| Ivory (text, paper) | `--ivory` / `--ivory-dim` | `#F4E9D2` / `#CDBF9F` |
| Spot | `--spot` | `#FFF3D6` |
| Skin (from `cast.js`) / shade / blush | `SKIN` / `--skin-shade` / `--blush` | `#F2D0B1` / `#D9A88A` / `#E9A58F` |
| Steel (triangle, flute) | `--steel` | `#BFC6CF` |
| Copper (Wren's hair, timpani bowls) | `--copper` | `#B5532E` |

Chapter skies: Spring dusk `#1B2144` to `#3A3F6B`, petals `#F0B8C2`; Night Music `#0B0F24`, stars `#FFE9A8`; The Fifth `#2B3247` to `#46506A`, lightning `#EAF1FF`; Nocturne `#8FA6C4` to `#3B4B66`, snow `#E7EEF5`, moon `#BFD4E6`; Finale: gold flood `#FFD98A` over `#3C0A14`. Text on black or burgundy is ivory or champagne (contrast over 8:1). Text on ivory cards is `--ink`.

### 6.2 Fonts (exact packages)

Two families only. Installed from `npm pack` in a temp folder, files copied to `public/fonts/`, Latin subset only.

| Use | Package | File copied from the package | Saved as |
|---|---|---|---|
| Display: title, chapter names, programme headings, large labels (at least 36 px) | `@fontsource/poiret-one@5.3.1` (OFL) | `files/poiret-one-latin-400-normal.woff2` (7.8 kB) | `public/fonts/poiret-one-400.woff2` |
| Body: story, instructions, labels, plaques | `@fontsource/andika@5.3.1` (OFL) | `files/andika-latin-400-normal.woff2` (19.2 kB), `files/andika-latin-700-normal.woff2` (19.5 kB) | `public/fonts/andika-400.woff2`, `andika-700.woff2` |

Licences: copy each package's `LICENSE` to `public/fonts/OFL-poiret-one.txt` and `OFL-andika.txt`; delete `fredoka-700.woff2`, `OFL.txt` and every `Fredoka` reference. In `public/sw.js` replace `'/fonts/fredoka-700.woff2'` in `REQUIRED` with the three new paths, and confirm each is in `dist/` (the gate fails the service worker if one is missing).

Rules: Poiret One is a hairline face. Use it only at 36 px or more, set with `letter-spacing: 0.04em` and `-webkit-text-stroke: 0.035em currentColor` so it does not disappear on a bright iPad. "Limelight" is not used anywhere. Story and instruction text: Andika 400 at **26 px** (never under 24), line height 1.35. Control labels: Andika 700, **18 px** (never under 15; credits only). Numbers on faders and marks: Andika 700, 20 px. The longest line the game shows is the kept `pieces.js` fact for Beethoven (132 characters); the longest instruction is P05's prompt (87). Both must be tested in every text holder at every viewport: the caption plate grows (to four lines for a fact, six on the phone) before anything clips, and there is never an ellipsis. The sums are in section 4.1.

### 6.3 Layout system

A scene is **full-bleed**: the backdrop SVG uses `preserveAspectRatio="xMidYMid slice"` on a 1024 by 768 (landscape) or 768 by 1024 (portrait) viewBox, with every story-bearing element inside a central "safe" box so cropping at 1366 by 1024, 744 by 1133 or 390 by 844 loses only decoration. One unit `--u = min(100vw / 1024, 100vh / 768)` in landscape and `min(100vw / 768, 100vh / 1024)` in portrait; every size below is "in u at 1024 by 768 or 768 by 1024", with a floor (controls never under 64 px, main actions never under 84, text never under its stated px). Safe-area insets (`env(safe-area-inset-*)`) pad the UI layer only, never the art. The board frame's numbers are in section 4.1. Orientation is read from `matchMedia('(orientation: portrait)')`; each scene has two compositions (below), selected, not scaled.

### 6.4 Rendering techniques (recipes)

All heavy effects are **baked once** per scene into canvas layers (device pixel ratio capped at 1.5) and then only moved or faded. No SVG filter, blur or `backdrop-filter` is ever applied to anything that moves. Animated properties are `transform` and `opacity` only. At most 12 elements carry `will-change`.

1. **Layer stack** (back to front, identical for every scene): sky or far wall (SVG) → far architecture → mid architecture (columns, balcony) → floor (baked canvas) → figures and furniture (SVG) → foreground frame (proscenium, tab curtains) → light (beams, pools, glows: screen blend) → atmosphere (dust canvas, haze bands) → grain and vignette (overlay) → UI.
2. **Gold leaf.** Fill `linearGradient` at 135 degrees with stops `0 #7A5A1C, .18 #C9A24B, .38 #FFF0C0, .52 #E3C27A, .72 #A8812F, .88 #E3C27A, 1 #6A4D16`. Edges: draw each gold shape three times: dark `#5E4514` offset (+0.8, +0.8), light `#FFF0C0` offset (-0.8, -0.8) at 80 percent, then the fill (a bevel). Foil: a baked 256 by 256 tile of 40 Voronoi cells each shifted plus or minus 6 percent in lightness, laid on gold with `background-blend-mode: overlay` at 35 percent. Shine: one skewed band (`linear-gradient(105deg, transparent 40%, rgba(255,240,192,.55) 50%, transparent 60%)`) slides across the newest or hovered plaque in 2.4 s, once every 11 s, on one element at a time.
3. **Velvet.** Burgundy gradient from `--burgundy-deep` at the edges to `--burgundy` mid; a 256 tile of value noise at three scales at 12 percent alpha for the pile; a vertical **sheen** band (`--burgundy-hi`, 35 percent, screen blend) on each fold crest. Curtains are 9 to 12 vertical folds drawn as sine-edged paths, alternately plus and minus 12 percent lightness, a 1 px darker crease between folds, a scalloped hem, and gold braid and tassels at the swag.
4. **Black lacquer** (plates, piano, doors): `--ink` with a diagonal gloss gradient (`rgba(255,255,255,.10)` to 0 at 40 percent), a 1 px inner gold line inset 6 px, and a second keyline 3 px outside it.
5. **Floors.** Stage: **chevron parquet** (dark walnut `#2A1A12` and `#3D2619`, champagne inlay lines every 4th row), baked to a 1024 by 512 canvas; reflections: each standing figure is drawn again, flipped, at 18 percent with a gradient mask. Foyer: **black marble** (`--ink` base, 14 random-walk veins per tile 1 to 3 px wide in `--gold` at 25 percent, and a thin ivory vein at 6 percent), baked once.
6. **Sunburst.** `rays(cx, cy, r0, r1, n = 15, arc = 180deg)` builds one polygon per ray with a 1.2 degree gap, alternating gold-gradient and `--ink`. Fifteen rays are the progress marker: lit rays have the gold fill and a pre-baked glow copy (blur 6 px, 50 percent); unlit rays are `--smoke` with a `--gold-deep` keyline. A lit ray shimmers: its opacity moves 0.85 to 1 on a 6 s sine, phases staggered by 0.4 s. On a recording's beats (concerts only) rays pulse 1.0 to 1.08 scale from the centre for 160 ms.
7. **Spotlights.** A beam is two stacked polygons from the lamp to the floor (wide: champagne, 12 percent; narrow: `--spot`, 22 percent; both with a vertical gradient from full at the lamp to 5 percent at the floor), screen-blended, with a floor pool (radial gradient `--spot` 50 percent to 0, screen). **Dust**: a canvas of at most 40 motes (radius 0.6 to 1.6 px, alpha 0.15 to 0.5) drifting at about (+3, -2.5) px/s with a sine wobble, clipped to the beam polygons. Paused when the page is hidden. In reduced motion: static dots, no drift.
8. **Deco motif library** (`art/motifs.js`, each returns an SVG string given the palette): `sunburst`, `fan` (nine concentric scallops), `chevron(n)`, `ziggurat(w, steps)` (stepped crown), `zigzag`, `fluting(w, h, n)` (column), `lozenge`, `shell`, `lyre`, `sheaf` (a bundle of leaves), `stepFrame(w, h, steps)`, `cornerFan(size)`. Every frame, button and wall panel is built from these; no rounded cream rectangles anywhere.
9. **Grain and vignette.** A 128 tile of monochrome noise (alpha 0.07, overlay) shifted 1.7 px every 160 ms in three steps (a living print); off in reduced motion. Vignette: radial gradient from transparent at 55 percent to `--black` at 55 percent opacity in the corners.
10. **Haze.** Two or three horizontal gradient bands (screen, alpha 0.08) drifting plus and minus 14 px over 40 s; floor fog is a baked gradient. Off in reduced motion.
11. **Light direction.** The key light is the sunburst lamp, top-left (about -35 degrees). Every figure and object gets: a rim light (a 1.5 px `--gold-hi` stroke at 70 percent on top-left edges), a shadow on bottom-right edges (`--black` at 35 percent), and a cast shadow on the floor (an ellipse skewed 12 degrees to the right, `--black` at 40 percent, 8 px blur baked).
12. **Chapter light** (a `--tint` multiply/soft-light overlay per scene, plus the beams): Spring `#CFE0FF` dim cool with warm spill at the doors; Night Music `#FFC76B` lamp-warm; The Fifth `#9DB4FF` cold with a soft flash (below); Nocturne `#BFD4E6` moon with one warm piano lamp; Finale `#FFD98A` flood.
13. **Texture budget.** The scene that is on screen and the next one are baked; others are dropped. At most six canvases at 1024 by 768 times 1.5. Art modules weigh 120 kB raw at most; the whole game stays under 900 kB of JS.

### 6.5 Characters

Drawn by one **figure kit** (`art/figure.js`): a figure is an SVG group of named parts (head, hair-back, torso, arms with hands, legs, shoes, props) with joints at fixed points so poses are transforms of the parts, not redrawn art. Shading is three flat tones plus rim light (recipe 11). Blink every 4 to 7 s (random), breathing as a 1.5 percent vertical scale of the torso on a 4 s sine, ponytail, braid and hair ends on a spring (1.2 s period, damped). Faces (children and all adults): round dark eyes with one white highlight, small brows, a dot of a nose, a curved smile, round blush cheeks; **no eyelash wings, no lipstick, no make-up look**, a short neck. All clothes fully cover: sleeves, long trousers, or knee-length skirts over leggings, proper shoes.

**Two drawings of Audrey.** She is a *front* figure (three-quarter view toward us) in the story scenes, on the boards and in the choice scenes, and a *back* figure (three-quarter view from behind, the burgundy jacket with a gold seam, the ponytail and ribbon seen full, a cheek and one ear visible as her head turns 20 degrees) on the Title, in the Hall and in the concerts, where she faces the orchestra. The back figure has its own parts (not a mirrored front) with the poses `idle`, `conducting` (two keyframes), `listening` (head tilted) and `point`. In the choice scenes she stands on the podium facing the audience (front, `glad`); **Bow** plays `bow`, and **Point to the players** plays `turn` (a 400 ms half-turn toward the orchestra behind her, arm sweeping back to point) so that no back figure is needed there.

**Proportions.** Audrey and Wren are natural children: **4.3 heads tall**, big round heads. Adults are elongated in the Deco manner: **6.2 heads** (Maestra **7**). Audrey stands at least a quarter of the screen's height wherever the board allows (title: 34 percent; story scenes: 36 percent; boards: 20 to 24 percent in the stage window, never under 140 px tall).

| Figure | Look | Poses (states) |
|---|---|---|
| **Audrey** | golden-blonde hair `#E2BD5F` in a high ponytail with a burgundy ribbon bow; burgundy velvet jacket with four brass buttons and an ivory collar; charcoal trousers; black patent shoes; baton ivory with a gold tip | `idle` (baton down, weight on one foot), `glad` (wide smile, baton lifted), `thinking` (baton tip to the chin, head tilted 8 degrees, eyes up-left), `listening` (hand cupped at the ear, eyes closed, head tilted 10 degrees), `conducting` (baton raised, open palm; two keyframes, 600 ms apart), `bow` (torso forward 40 degrees, ponytail swings forward), `point` (arm out, baton pointing), `turn` (the half-turn of the choice scene) |
| **Maestra Vale** | silver sleek bob `#C9C6CF` with a champagne comb, round gold spectacles on a chain, black velvet coat to the knee with champagne lapels and five gold buttons, trousers, polished shoes; tall and calm | `idle` (hands clasped), `speaking` (one hand open), `glad`, `laughing` (eyes crescent), `thinking` (hand on chin), `listening` (head tilted, eyes closed), `piano` (seated at the grand, hands on keys) |
| **Wren** | copper hair `#B5532E` in one long braid with an emerald ribbon, small round tortoise spectacles, emerald velvet pinafore over a cream polo-neck, dark leggings, black shoes; a steel triangle on a cord and a short beater | `hiding` (half behind the timpani or her stand: eyes, braid and the triangle show), `idle` (looks down, triangle at her chest), `glad` (looks up, small smile, triangle lifted), `thinking` (beater taps her chin), `ting` (arm out, beater on the triangle, three ring arcs fade out) |
| **Orchestra players** (Mia, Luke, Bella, Olivia, Hugh, Tristan, Daddy from `cast.js`; Mr. Brandt, invented, a tall, broad trumpeter with a grey moustache and a burgundy bow tie; Maestra and Wren as above) | concert dress: black velvet jackets with gold piping, dark trousers or long skirts over leggings, polished shoes; Daddy a bow tie in burgundy; **hair colour and style from `CAST[id].hair` and `.style`**; seated at 150 px tall in the Hall (landscape) | `rest` (instrument in the lap or on the stand), `play` (two alternating keyframes while its voice sounds), `listen` (head up, eyes on the podium), `glad` (stands, instrument raised) |
| **Audience** | 40 silhouettes in `--ink` with a gold rim light on the top-left edge and a patch of hair colour from `CAST` on the front rows (Mommy is in the front row, with her light-brown hair) | `still` with a 4 s sway of 1 px; in the finale they stand (a 600 ms rise, staggered 40 ms apart from the centre) |
| **Tick** | brass metronome, trapezoid body with the gold-leaf recipe, ivory face plate with two round eyes and a small smile, a steel rod with a brass weight | `still`, `tick` (one swing, plus or minus 22 degrees, 1.5 s), `wiggle` (three swings and a lamp pulse), `glad` (eyes become arcs, the weight hops) |

**Instruments** (`art/instruments.js`), each at most twenty paths, drawn in gold and ebony: the violin and cello in amber-red varnish (`#8A4A1E` to `#C98A3A`) with ebony fingerboards, ivory strings and a bow; the harp a gold column and curved neck with fourteen visible strings; the flute a steel bar with brass keys; the clarinet ebony with silver keys and a flared bell; the horn a gold coil with a wide bell; the trumpet gold with three valves; the timpani copper bowls (`--copper`) with ivory heads and two mallets; the piano a black-lacquer Deco grand with gold inlay and a curved lid; the triangle a steel bar bent in three. Each has a 96 px **card icon** (front view, flat) and a 150 px **stage drawing** (three-quarter).

### 6.6 Buttons, plates and frames

- **Plate button** (the one button shape): a chamfered rectangle (corners cut 14 px), `--burgundy` velvet fill, **double gold keyline** (2 px outer, then 4 px gap, then 1 px inner), a small corner fan in each top corner (a `cornerFan(14)`), label in Andika 700 at 18 to 22 px in `--champagne`, icon at the left (28 px). Pressed: sinks 2 px, keyline brightens to `--gold-hi`, 120 ms. Disabled does not exist (a thing she cannot press is not drawn).
- **Primary plate** (Begin, Continue, Play, Next): 84 px high, at least 260 px wide, `--emerald` fill with the same keylines and a sunburst in the left cap.
- **Home**: a round brass ring 72 px, black inner disc, a champagne house outline, always in the top-left corner (14 px plus safe inset).
- **Lamps**: a brass bezel (4 px) round a glass dome; on: radial gradient `#FFF0C0` to `#C9A24B` with a 6 px bloom (pre-baked); off: `#2A1A12` with one highlight.
- **Caption plate**: black enamel (`--ink`) with a stepped (ziggurat) top edge, gold keyline, a 96 px portrait medallion (gold ring) on the left for speech (none for narration), the name in Poiret One 28 px `--champagne`, the text in Andika 26 px `--ivory`. Height grows with the text up to three lines.
- **Cards** (instrument cards, phrase cards, clue cards): ivory plates with a chamfered corner, 1 px engraved hatching in `--ivory-dim`, a double gold border, a soft drop shadow (`--black` 45 percent, offset 0 6 px, 14 px blur, baked as a PNG-free box-shadow).
- **Frames**: every picture window (stage window, board table, programme page) uses `stepFrame` (three nested chamfered borders, gold) with `cornerFan` ornaments; the board table is lacquer black with a gold inlay.

### 6.7 Motion list (all slow and physical; all stop in reduced motion unless marked "kept")

| Motion | Spec |
|---|---|
| Curtain sway | the tab curtains lean 0.4 degrees on a 9 s sine |
| Spotlight dust | 40 motes drift (above) |
| Sunburst shimmer | lit rays 0.85 to 1 opacity, 6 s, staggered |
| Breathing | 1.5 percent torso scale, 4 s |
| Blink | 140 ms every 4 to 7 s (kept, it is tiny) |
| Hair spring | ponytail, braid: damped spring, 1.2 s period |
| Baton wobble | tip trembles plus or minus 1.5 degrees at rest, 3 s |
| Card pick-up | scale 1.08, shadow 6 to 18 px, 120 ms (kept) |
| Snap settle | 160 ms ease-out, 3 percent overshoot (kept) |
| Return home | 280 ms ease-in-out (kept) |
| Lamp pulse | when a sound plays: glow 1.0 to 1.25 to 1.0 over the sound (kept, linked to audio) |
| Pendulum (shelf, Tick) | sine, period = the box's own tempo (kept, since it is the control of error) |
| Chandelier sway | plus or minus 4 degrees, 1.4 s, only when over budget |
| Ray flight | a ray's spark flies to the sunburst, 900 ms ease-in-out, then locks |
| Page turn | programme page, 3D rotate 600 ms |
| Curtain | scene wipe, 1.2 s (below) |
| Lightning (The Fifth only) | one soft flash (opacity 0 to .35 to 0 over 600 ms) at most every 12 s, never under reduced motion; no strobing, ever |
| Snow, petals | 28 particles falling 12 to 24 px/s with sine drift; Nocturne and Spring only |
| Grain shift | 3 steps per 160 ms |
| Audience rise | finale only, 600 ms, staggered |

Everything that loops pauses when `document.hidden` (a single `visibilitychange` listener stops the shared `loop()` from `kit/motion.js`).

### 6.8 Transitions

- **Scene to scene** (story, board, concert): velvet curtains draw closed from both sides over 600 ms (ease-in-out), the new scene is swapped behind them, they draw open over 600 ms. Total 1.2 s. Under reduced motion: a 250 ms cross-fade.
- **Within a story scene**: the new caption plate slides up 16 px and fades in over 220 ms; characters change pose with a 200 ms cross-fade.
- **Board to story**: the curtains, as above. **Concert to choice**: no curtain; a 400 ms spotlight iris onto Audrey.
- **Resting scene**: the lights come up slowly (800 ms) on the stage as it is now; nothing is added by surprise.

### 6.9 Compositions

Each scene has two compositions. "Safe" is the box that must hold everything meaningful. `[Home]` is always top-left. Dimensions are in u (1024 by 768 landscape, 768 by 1024 portrait). Sketches are not to scale; they fix the order, the sizes in words, and the centres of attention.

**Title.** The title is lettered into the picture: the word MAESTRO is a gold sign mounted on the proscenium arch (Poiret One at 120 px in gold leaf with a bevel, between two fans), with the sunburst rising behind it. Audrey stands on the podium in the middle, small but the largest figure (34 percent of the height), back three-quarters to us, baton raised. Nothing covers her face or the sunburst's centre.

```
LANDSCAPE 1024x768                                      PORTRAIT 768x1024
+------------------------------------------------+      +---------------------------+
|[Home]      \ | | | |  sunburst  | | | | /       |      |[Home]   sunburst         |
|        .---------------------------------.      |      |    \ | | | | | | | /     |
|        |     M A E S T R O  (gold sign)  |      |      |  .-------------------.   |
|   tab  '---------------------------------'  tab |      |  |  M A E S T R O    |   |
|  curtain  beam\      [Audrey 34%]     /beam  cur.|      |  '-------------------'   |
|  (velvet) .    \   on podium, baton up    / .    |      | curtain     beam  beam   |
|           ten chairs, players as built; Wren     |      |  tab   chairs (2 rows) tab|
|           at the back by the timpani              |      |        [Audrey 30%]      |
|  [Voice][Sound]  [ CONTINUE  Chapter 3 ] [Grown-ups]|    |  seated players, dust    |
|            [New game] [The Hall] [Free play]       |      |                          |
+------------------------------------------------+      |  [CONTINUE  Chapter 3]   |
                                                        |  [New game][The Hall]    |
                                                        |  [Free play][Programme]  |
                                                        |  [Voice][Sound] [Grown]  |
                                                        +---------------------------+
```

Buttons are over the lower 22 percent (landscape) or 28 percent (portrait), on a black enamel strip with a gold keyline, never over Audrey. With no save the primary says **Begin** and the strip has fewer plates (the Hall and Programme appear only once there is something in them; Free play and Grown-ups always).

**Story scene.** The backdrop of the chapter fills the screen. Characters stand in the lower middle; the caption plate sits across the bottom.

```
LANDSCAPE                                              PORTRAIT
+------------------------------------------------+     +---------------------------+
|[Home]    chapter backdrop (place, hour, weather)|    |[Home]  mini sunburst [Hear]|
|   mini sunburst                         [Hear]  |    |  chapter backdrop          |
|                                                 |    |  (window / dome / stair)   |
|    window/dome/stair                            |    |                            |
|   [Audrey 36%]        [Maestra 44% of H]  [Wren]|    | [Audrey 30%] [Maestra 36%] |
|  ___floor, reflections, dust__________________  |    |        [Wren by the drum]  |
| .--------------------------------------------. |    | .-----------------------. |
| |(o) Maestra   text text text text text      | |    | |(o) Maestra  text text | |
| '--------------------------------------------' |    | |  text text text       | |
+------------------------------------------------+     | '-----------------------' |
                                                        +---------------------------+
```

The speaker's figure steps 12 px forward and takes its speaking pose; others dim to 70 percent. A soft ping (a brass chevron) pulses at the plate's lower right when the line can be advanced; a tap on the plate or the stage advances (no sooner than 250 ms after the line appeared, so a double tap does not skip a line). The **Hear again** plate (speaker icon and the words "Hear again") repeats the line. No skip button is needed: lines are short.

**Board frame** (for every puzzle; the numbers are in section 4.1). A top bar; a stage strip with Audrey at the left, Maestra at the right and the prompt plate between them; the board across the full width; a control strip below.

```
LANDSCAPE 1024x768 (board 1000 x 389)                  PORTRAIT 768x1024 (board 744 x 539)
+------------------------------------------------+     +---------------------------+
|[Home] Puzzle title (Poiret)  sunburst   [Hear] |    |[Home] title  sunburst [Hear]|
| [Audrey]  .---------------------------. [Maes.]|    | [Audrey] .-------------. [Maes.]|
|  130 px   | prompt plate (2 lines)    |  130 px|    |  200 px  | prompt plate  | 200 px |
|           '---------------------------'        |    |          | (3 lines)     |        |
| .--------------------------------------------.|    |          '---------------'        |
| |                                            ||    | .-----------------------. |
| |   THE TABLE: lacquer, gold inlay           ||    | |                       | |
| |   (board area, full width)                 ||    | |   THE TABLE           | |
| |                                            ||    | |                       | |
| '--------------------------------------------'|    | '-----------------------' |
| [Undo] [Help o o o] [extra]        [ NEXT -> ] |    | [Undo][Help ooo][extra][NEXT]|
+------------------------------------------------+     +---------------------------+
PHONE 390x844: top bar = [Home][Undo][Help][Hear]; plate only (no figures) 150 px; board 370 x 505;
               Next floats over the bottom of the board when solved.
```

The figures in the strip are only 130 px tall in landscape (17 percent of the height): the board does not allow more, and the story scenes and the title give her the quarter of the screen. The strip's figures react: Audrey `glad` when a piece fits, `thinking` after the idle wiggle, `listening` while a sound plays; Maestra `speaking` while a hint line is said.

**The eleven tables** (inside the lacquer board; L landscape, P portrait):

```
booths   L  [booth1][booth2][booth3][booth4]            P  the same row, same size
            (cards in a tray under them, one row)           cards under them, one row
sort     L  (bowed)(plucked)(blown)(struck)  one row    P  the same row of four hoops
            ten cards in ONE row under them                ten cards in TWO rows of five
seating  L  [ plan 4x4 chairs 600 wide ] [rule cards 2 x 5]   P  [ plan 368 ][rule cards 328]
            [ tray: ten tokens in one row ]                    [ tray: two rows of five    ]
faders   L  [Phrase 1][2][3][4]  tabs        P  the same, units 120 wide, five in a row
            [spotlight rig band above the faders][chandelier at the right of the tabs]
            [fader][fader][fader][fader][fader]
shelf    L  ribbon  Slowest > Faster > Fastest       P  the same, slots 136 wide
            [slot][slot][slot][slot][slot]
            [box][box][box][box][box] in a loose row
moods    L  [scene+2 dials] x 4 in a row             P  2 x 2
bars     L  two rows of eight lamps (the ribbon wraps)   P  the same; phone: rows of five
form     L  [slot][slot][slot][slot][slot]  (home lamp at the right end of the staff)
            [card][card][card][card][card]           P  the same, larger cards
timeline L  [niche x4] over [portraits x4]   | [clue cards x4 stacked, 340 wide]
         P  [clue cards x4 stacked, full width] / [niche x4] / [portraits x4]
peel     L  [strips A..E stacked, 520 wide] | [ten cards in 3 columns x 4 rows]
         P  [strips A..E stacked, full width] / [ten cards in two rows of five]
cue      L  arch arch   [bar 1..8]   (breath towers under each)
            arch arch   [bar 9..16]  (same)          P  the same, niches 84 wide
```

**The six places** (backdrops used by the story scenes, the boards' stage strips and the resting scenes). Heights are percent of the screen height, x is the figure's centre in percent of the width, the baseline is where its feet are. The caption plate takes the bottom 22 percent (landscape) or 28 percent (portrait), so the floor line is at 76 and 72 percent.

| Place | Background | Middle ground | Foreground | Light source | Figures (landscape x, baseline, height / portrait) |
|---|---|---|---|---|---|
| **dark-hall** (prologue) | the empty auditorium in perspective: rows of burgundy seats fading into black, three tiers of balcony, the sunburst arch with every ray unlit | the stage with ten empty gold chairs in two arcs; at the left the stage door, a tall arched doorway with fluted pilasters | the podium in lacquer and brass at the lower right, a brass rail, a ghost light on its stand | warm gold from the stage door across the parquet; a single bulb on the ghost light; the rest blue-black | Maestra (24, 76, 52) in the door light, Audrey (60, 76, 36) by the podium / Maestra (68, 72, 44), Audrey (34, 72, 30) |
| **dusk-stage** (chapter 1) | three tall arched windows with spring rain on the glass, a blue dusk `#1B2144` to `#3A3F6B`, pink petals drifting | the stage; the listening booths in a row along the back wall, each with its lamp; chairs for the players who have arrived | the stage lip with brass footlights; a vase of blossom branches at the left | cool dusk from the windows (key); warm footlights; rain streaks (low contrast) | Audrey (30, 76, 36), Maestra (66, 76, 52), Wren (92, 76, 22) half hidden behind music stands once she is met / Audrey (30, 72, 30), Maestra (68, 72, 44), Wren (90, 72, 18) |
| **lamplit-stage** (chapter 2) | a black skylight with stars `#FFE9A8` and fan-shaped ceiling ribs | chairs in family arcs painted on the floor; a music stand at each chair with a small brass lamp | a stack of stands at the right; one lit lamp at the lower left | warm lamp pools `#FFC76B` round each stand, starlight above | Audrey (22, 76, 36), Maestra (50, 76, 52), Wren (86, 76, 24) beside her stand / Audrey (28, 72, 30), Maestra (60, 72, 44), Wren (88, 72, 22) |
| **storm-dome** (chapter 3) | the great glass dome seen through the stage opening, storm clouds `#2B3247` to `#46506A`, rain streaks, the dome's iron ribs radiating like a sunburst | the stage with the seated players as built; the chandelier hanging at the top centre | wet parquet with reflections, a brass rail | cold blue-white from the dome, the soft flash (section 6.7), the chandelier's warm glow against it | Audrey (26, 76, 36), Maestra (60, 76, 52) / Audrey (30, 72, 30), Maestra (66, 72, 44) |
| **moon-foyer** (chapter 4) | a grand double staircase curving up to a landing with tall windows; snow falling past; the moon in the middle window `#BFD4E6` | black marble floor with a gold inlaid compass star; the black-lacquer grand piano at the left | the stair's curved brass balustrade, a potted palm | moonlight (cold) from the windows; one warm lamp on the piano | Maestra at the piano (22, 76, 46 seated), Audrey (56, 76, 36), Wren (84, 76, 24) by the balustrade / Maestra (30, 72, 38), Audrey (56, 72, 30), Wren (84, 72, 20) |
| **gala-hall** (chapter 5) | the full auditorium: three tiers of audience silhouettes with rim-lit hair, Mommy and the families in the front row; the sunburst arch blazing with every ray lit | the full orchestra of ten, seated in arcs and spotlit | the podium; the stage lip with brass footlights | gold flood `#FFD98A` from the sunburst; a beam to each section | Audrey (30, 76, 36), Maestra (62, 76, 52), Wren (88, 76, 24) / Audrey (34, 72, 30), Maestra (64, 72, 44), Wren (86, 72, 20) |

**Concert.**

```
LANDSCAPE                                              PORTRAIT
+------------------------------------------------+     +---------------------------+
|[Home]            sunburst (pulsing)   [Hear]    |    |[Home]  sunburst      [Hear]|
|   proscenium, tab curtains, hall interior       |    |  proscenium (cropped)      |
|                                                 |    |                            |
|  pp                [orchestra, as built]        |    |  pp                        |
|  p      beam sweep \  / aimed spotlight         |    |  p   [orchestra, two rows] |
|  mf   [Audrey, back view, baton, 30%]           |    |  mf                        |
|  f                                              |    |  f   [Audrey 28%]          |
|  ff  <- dynamic lamps follow her hand           |    |  ff                        |
|                                                 |    |                            |
|[credit plaque]            [ PLAY ] (84 px)      |    |[credit plaque]  [ PLAY ]   |
+------------------------------------------------+     +---------------------------+
```

A progress ribbon inlaid in the stage lip fills as the piece plays (no number). In the Finale the orchestra's players move (bows, blown cheeks) with their own voices; in the recorded concerts the players sit with their instruments down and their heads up, *listening* with her.

**Choice.** A spotlight iris on Audrey centre-stage, the caption plate at the top, two equal plates (260 by 84 px) side by side beneath her, each with a picture and a word. No primary colour: both plates are burgundy.

```
L: [caption plate, top]                P: [caption plate, top]
   (hall dark, spot on Audrey 36%)        (hall dark, spot on Audrey 32%)
   [ picture  Bow ]  [ picture Point ]    [ picture  Bow ]
                                          [ picture Point to the players ]
```

**Resting scene.** The stage as it is now, lit. The caption is the programme line (section 2). Three equal plates, all burgundy with the same size: **Stay and look**, **Next chapter**, **Free play** (after the Finale: **Play a chapter again**). A small "Programme" lectern is part of the picture and is tappable. The pause (3.7) appears as a plate above these.

```
L: stage lit, full orchestra as built; caption plate bottom; three plates in a row above it
P: stage lit; caption plate; three plates stacked
```

**The Hall.**

```
LANDSCAPE                                              PORTRAIT
+------------------------------------------------+     +---------------------------+
|[Home][Back]        sunburst (large)   [Hear]   |     |[Home][Back] sunburst [Hear]|
|  curtain   strings arc (front row)    curtain  |     |  curtain  curtain          |
|    woodwinds arc        brass arc               |     |   strings arc (front)      |
|        percussion arc (back)   keyboard (R)     |     |   woodwinds, brass,         |
|  [programme lectern]   [Audrey, back, 22%]      |     |   percussion arcs, piano    |
|  nameplates under each chair when tapped        |     |  lectern     [Audrey 22%]  |
+------------------------------------------------+     +---------------------------+
```

**The Programme.**

```
L: an open booklet, two pages side by side, framed on lacquer; corner tabs: Cover, 1..5, My pieces, Thanks; page turn by tap on the corner or swipe
P: one page at a time, same tabs along the bottom
```

**The Music Desk.**

```
LANDSCAPE                                              PORTRAIT
+------------------------------------------------+     +---------------------------+
|[Home][Back]      The Music Desk (Poiret) [Hear]|    |[Home][Back] Desk title     |
| .------------------------------. [ten voices]  |    | ten voices (two rows)      |
| | 5 rows x 8 columns grid        |  picture row |    | .----------------------. |
| | (C D E G A ladder labels)      |  [With strings]  |  | grid (72 px squares)  | |
| '------------------------------'  [Speed dial]  |    | '----------------------' |
| [Undo] [Clear]  [ PLAY ]  [Keep it]  [Volume dial] |  | [Speed][Volume][With strings]|
+------------------------------------------------+    | [Undo][Clear][PLAY][Keep it] |
                                                        +---------------------------+
```

**Grown-ups and Thanks.** A long press (1.2 s) on the title's Grown-ups plate, or a tap on the small round plate, opens a black enamel card (the same card in both orientations, 640 px wide, scrolling inside if needed, with large text) with: what it teaches, one question, one thing to do away from the screen, the voice credit line, and a **Thanks** tab with the four recording credits one at a time (previous and next plates 72 px, text unchanged from `credits.js`), and the line "The little instrument sounds in the hall are made in this browser. They are not recordings."

```
GROWN-UPS / THANKS                                     NEW GAME CONFIRM
L: dimmed title behind; a black enamel card 640 wide,  L: dimmed stage; centred card 560 wide: picture of the
   centred, tabs (Notes | Thanks) along its top edge,     sunburst going dark (left), the line (right),
   text 26 px, prev/next plates at the card's foot,       two equal plates under it: Keep playing | Begin again
   a Close plate (72 px) bottom right
P: the card 92 percent wide, 80 percent high, tabs on   P: card 90 percent wide, picture above the line,
   top, the same content scrolling inside only the        plates stacked, equal size
   card (the page never scrolls)
```

**New game confirm.** The title's New game plate opens a card over the stage with a picture of the sunburst going dark and the words "Begin again? Your orchestra and programme will be put away." (spoken), and two equal plates **Keep playing** and **Begin again**.

### 6.10 Icon and meta

- **App icon (512, 192, maskable 512, apple-touch 180)**: `--black` square; a half-disc of burgundy velvet at the bottom centre (radius 150); eleven champagne rays from its horizon fanning to the top corners; a diagonal ivory baton from the lower left to the upper right with a gold tip; from the baton's tip hangs a small steel **triangle** on a thread. No text. The maskable version keeps all elements inside the central 80 percent.
- **`public/favicon.svg`**: the same, simplified to the rays, the half-disc and the triangle, on a black rounded square.
- **Hub tile** (`meta.js`, 160 by 150): the same picture with the sun rays and a gold baton, viewBox `0 0 160 150`, inline SVG; `tone` stays `ochre`.
- **`scripts/make-icons.mjs`** draws this with its own rasteriser (it does not need a new dependency; keep the existing helpers `create`, `blend`, `fillSolid`); remove the old wooden style (its `PAPER`, `BIRCH`, `OAK`, `WALNUT`, `SAGE`, `OCHRE` colours).
- **Manifest and head**: `theme_color` and `background_color` `#0B0A0C`; `<meta name="theme-color" content="#0B0A0C">`; `html, body` background `#0B0A0C`; description: "Maestro: a calm music game. Audrey learns to conduct a concert hall, one listening puzzle at a time." `README.md` updated to say what the game is.

## 7. Sound spec

Quiet, warm, a character of its own: the sound of a hall before the concert. Everything goes through `withMix(audio, (ctx, dest, t) => ...)`. The recordings are played exactly as today (`concert/library.js`, `armConcert`, `songTimeAt`). Everything else is synthesized in the browser. Nothing here may use `Math.random()` for anything a test depends on (use the seeded `mulberry32` in `music/rng.js`; only the dust, snow and grain may be unseeded).

### 7.1 Mixer chain

`withMix` gives `dest`. The game builds once per context: `bus` (gain 0.9) into a `DynamicsCompressor` (threshold -18 dB, knee 12, ratio 3, attack 0.01 s, release 0.25 s) into `dest`. Voices connect to `bus`; the recording's own gain node connects to `bus` too. While the narrator speaks, `bus` ducks to 0.5 over 150 ms and returns over 400 ms when the line ends or is cut off (the old `DUCK`). A Sound switch (Sound on or off) controls the ambient bed and the little UI sounds; instrument voices and the recordings still play when it is off (they are the game). Voice (narration) has its own switch. The game is fully playable with both off.

**Level to gain** (the puzzles' "heard" rule is literally this): `dB = -32 + 4 * (level - 1) + 4 * carry` relative to each voice's own normalised peak (-6 dBFS at 0 dB). So one dynamic step is 4 dB, and one unit of carry equals one step. Examples: flute at ff = -16 dB, trumpet at p = -20 dB. Master trim -3 dB.

### 7.2 The ten voices

One module, `music/voices.js`, exports `play(id, ctx, dest, t, { midi, dur, level, vel = 1 })` and `stopAll()`. Each voice returns its nodes to a pool so `stopAll()` can fade them in 30 ms. A shared 1.2 s noise bed (the idea of the old `noiseBed`) feeds every breath and click.

| Voice | Recipe |
|---|---|
| **violin** | two sawtooth oscillators detuned -5 and +5 cents into two peaking filters (650 Hz +6 dB Q 2; 1800 Hz +4 dB Q 2), then a low-pass at `1800 + 500 * level` Hz. Envelope: 80 ms linear attack, sustain, 180 ms release. Vibrato: 5.5 Hz, 7 cents, starting after 160 ms and fading in over 300 ms. A 60 ms burst of band-passed noise at 4 kHz (gain 0.02) for the bow. |
| **cello** | two sawtooth at -6 and +6 cents, low-pass `900 + 350 * level` Hz, a peaking filter at 220 Hz +5 dB. Attack 110 ms, release 220 ms. Vibrato 4.8 Hz, 8 cents, after 220 ms. |
| **harp** | five sine partials at ratios 1, 2, 3, 4, 5.02 with amplitudes 1, .5, .3, .18, .1 and exponential decays of 1.8, 1.1, .7, .45, .3 s (all scaled by `1 - (midi - 60) / 80`); a 12 ms high-passed noise pluck at 2 kHz (gain 0.08). No sustain: it decays however long the note is; a note shorter than 0.4 s is damped over 150 ms. |
| **flute** | sine at the fundamental, 2nd partial at .12, 3rd at .05; breath: band-passed noise at 2.2 kHz Q .8, gain 0.05 rising over the attack; attack 90 ms; vibrato 5 Hz, 6 cents, after 250 ms; low-pass 3.2 kHz. |
| **clarinet** | a `PeriodicWave` with the odd harmonics 1, 3, 5, 7, 9, 11 at amplitudes 1/n; low-pass `1300 + 250 * level` Hz; attack 45 ms; breath noise gain .01. |
| **horn** | sawtooth through a low-pass sweeping from 400 Hz to `700 + 300 * level` Hz over the 150 ms attack, plus a sine at the fundamental (.3); attack 140 ms, release 250 ms; no vibrato. |
| **trumpet** | sawtooth plus a square at .3; low-pass sweeping from 900 Hz to `3200 + 400 * level` over 60 ms (the brassy blat); a peaking filter at 1.2 kHz +5 dB; pitch scoop of -30 cents to 0 over 50 ms; attack 40 ms. |
| **timpani** | a sine whose pitch starts at 1.35 times the note and falls to it in 90 ms, with an exponential amplitude decay of time constant 1.1 s; a second partial at 1.5 times (.25, 0.5 s decay); a 20 ms band-passed noise thump at 180 Hz Q 1.2. A roll is the same hit repeated every 80 ms. |
| **piano** | partials 1 to 8 at amplitudes 1, .62, .4, .28, .18, .12, .08, .05, partial n at `n * f * sqrt(1 + B * n^2)` with `B = 0.0004 * (midi - 21) / 87`; decay of partial n = `(1.6 - 0.6 * (midi - 21) / 87) / (1 + 0.45 * n)` s; a 4 ms noise click at 3 kHz (.06) for the hammer; release 250 ms when the note ends. |
| **triangle** | five sine partials at 1250 Hz times 1, 2.76, 5.4, 8.93, 13.34 with amplitudes 1, .7, .5, .35, .2 and decays of 3.6, 2.6, 1.8, 1.2, .8 s; a 5 ms high-passed noise click (6 kHz, .1). The triangle has one pitch: its `midi` is ignored. |
| **celesta** (not a chair: used for the music boxes in P08, the cards of P11, solved-chimes and the Music Desk's tick) | sine partials 1, 2.01, 3.99 at 1, .25, .12 and decays 1.1, .5, .25 s. |

**UI sounds** (all at or below -24 dBFS): *pick* a 180 ms band-passed noise at 1.2 kHz, gain .02; *place (brass click)* sines at 2100 and 3400 Hz, 60 ms; *solved chime* celesta C6 then E6, 90 ms apart; *tock* (Tick) sine falling 220 to 140 Hz in 70 ms; *beat tick* 25 ms of noise high-passed at 2.5 kHz; *accent tick* a sine at 880 Hz, 40 ms; *page turn* a 300 ms soft noise sweep from 800 to 2500 Hz, gain .02.

### 7.3 The ear puzzles are fair only if the voices are

The ear is the test in chapters 1 and 5, and nobody can listen to a unit test, so `scripts/voice-check.mjs` (Playwright, headless, one browser) renders each voice in an `OfflineAudioContext` (44.1 kHz, 2 s, level 4, at its home note) and measures: **attack time** (10 to 90 percent of the RMS envelope in 10 ms windows), **spectral centroid** (mean over 0.3 to 1.2 s), **sustain ratio** (RMS at 1.0 to 1.2 s over peak RMS), **noisiness** (spectral flatness), and the **even-to-odd harmonic energy ratio**. Targets (tune the recipe, never the target):

| Voice | Attack | Centroid | Sustain ratio | Other |
|---|---|---|---|---|
| violin | 60 to 120 ms | 1.6 to 2.8 kHz | at least 0.8 | |
| cello | 80 to 150 ms | 0.5 to 1.1 kHz | at least 0.8 | |
| harp | 15 ms or less | 0.8 to 1.8 kHz | 0.35 or less | |
| flute | 70 to 130 ms | 1.2 to 2.2 kHz | at least 0.8 | flatness at least 0.02 |
| clarinet | 30 to 80 ms | 0.9 to 1.8 kHz | at least 0.8 | even/odd 0.25 or less |
| horn | 110 to 180 ms | 0.5 to 1.2 kHz | at least 0.8 | |
| trumpet | 25 to 60 ms | 1.8 to 3.4 kHz | at least 0.8 | |
| timpani | 8 ms or less | 0.15 to 0.6 kHz | 0.25 or less | |
| piano | 8 ms or less | 0.5 to 1.8 kHz | 0.25 to 0.7 | |
| triangle | 5 ms or less | 3.5 kHz or more | at least 0.4 | |

Then a nearest-neighbour classifier on the z-scored features must name every voice correctly at three pitches (-5, 0, +3 semitones from home) and two levels (3 and 5), and no two voices may be closer than 0.6 in z-score distance. The script prints the table; the test fails otherwise. The ten peaks must all be within 4 dB of each other at level 4 so that loudness is never the clue.

### 7.4 What each puzzle plays

| Use | What plays |
|---|---|
| **Hall call** (booths, peel cards, Hall taps) | a short call in the instrument's home register: notes at 0, 4, 7 and 12 semitones above its home note, 1, 1, 1 and 2 beats at 100 bpm (the timpani: the tonic for 1.5 beats then the fifth for 2; the triangle: ting, ting, ting; the harp: a rippled chord, 0, 4, 7, 12, 7). Data in `music.mjs` as `CALL`. Level 4. |
| **P03 cards** | the hall call |
| **P04 to P06** ("Hear the orchestra") | one sustained C major chord (C, E, G) from every seated player in its own octave, level 4; a player in a shadow is attenuated by 12 dB and its lamp dims |
| **P07, P14 phrases** | the phrase plays the first four bars of the Aurelia tune (phrase A then B), the soloist carrying the melody (the soloist plays the tune; the others play held chord tones C, E, G, C), at the faders' levels |
| **P08 boxes** | phrase A of the Aurelia tune in celesta at the box's tempo (44, 70, 92, 132 and 184 bpm) |
| **P09 scenes** | phrase A looped in a voice per scene (cat: celesta; hare: trumpet; heron: clarinet; gull: violin) at the dials' tempo and mark. Detent tempos: Largo 50, Larghetto 62, Adagio 70, Andante 92, Moderato 114, Allegro 138, Vivace 162, Presto 184 |
| **P10 ribbon** | a woodblock tick on every beat: strong beats an accent tick at 880 Hz and level 5, medium level 4, weak level 3 (beat tick); at 100 bpm; plus a celesta note on strong beats |
| **P11 cards** | the phrase in celesta at 100 bpm |
| **P12 portraits** | tap a portrait: the first six seconds of that composer's recording through `createLibrary`, faded in 300 ms, out 400 ms (optional; a silent portrait is fine) |
| **P13 strips** | `LAYERS` in `music.mjs` (eight beats at 100 bpm, C major) at level 4; a strip alone, or all five |
| **P15 preview and piece** | the Aurelia finale (below) |

### 7.5 The Aurelia tune and the finale

**The tune** is three two-bar phrases, eight quarter notes each, MIDI numbers (C4 = 60):

```
A = 60 64 67 64 | 62 65 64 60      ends on C  (home)
B = 67 71 74 71 | 69 72 71 67      ends on G  (away)
C = 69 72 76 72 | 65 69 67 64      ends on E  (nearly home)
```

**The finale** (`FINALE` in `puzzles.mjs`): sixteen bars of 4/4 at 100 bpm, 38.4 s. Chords by half bar (two beats), from `PHRASE_CHORDS` in `music.mjs` (C = C E G, G = G B D, Am = A C E, F = F A C): phrase A is C C, G C; phrase B is G G, Am G; phrase C is Am Am, F C; the verifier checks that every strong-beat melody note is a chord tone of its half bar. Bar 15 is C held; bar 16 has no chord. The tune sections: bars 1 to 2 A, 3 to 4 B (violin); bars 5 to 6 C, 7 to 8 A (flute, an octave up); bars 9 to 10 B, 11 to 12 C (trumpet); bars 13 to 14 A (trumpet, an octave up); bar 15 a held C chord; bar 16 silence, in which Wren's ting rings. Roles: the **violin** plays the tune in bars 1 to 4 and chord tones held per half bar afterward; the **cello** bass roots, one per half bar; the **harp** eighth-note arpeggios of the bar's chord; the **flute** the tune in bars 5 to 8 and a doubling an octave above the trumpet in bars 9 to 14; the **clarinet** the chord's third, held for its half bar; the **horn** half notes on chord fifths from bar 10; the **trumpet** (Mr. Brandt) the tune from bar 9; the **timpani** the root on beats 1 and 3 from bar 12 (beat 1 only in bar 14); the **triangle** one ting at level 5 at the start of Wren's bar. Per-bar, per-player dynamic levels are `FINALE.bars[n].levels`; players absent from a bar's object are resting. Bar 15's chord lasts exactly the bar and releases in 300 ms; bar 16 is real silence (nothing sounding but the ting's ring).

### 7.6 Ambient bed (Sound switch)

- **Hall tone** (title, Hall, resting scenes): pink noise low-passed at 400 Hz at -44 dB with a 0.07 Hz tremolo of plus or minus 2 dB; every 25 to 40 s one soft "oboe A": two sines at 440 and 440.8 Hz, 600 ms attack, 2.5 s long, -42 dB, as an orchestra tuning in another room.
- **Weather** (story scenes only): Spring rain (noise band-passed 3 to 7 kHz, slow random amplitude, -46 dB); The Fifth thunder (a 2.5 s low-passed noise swell at 120 Hz, -34 dB, with the soft flash), never more than once in 12 s; Nocturne and Night Music: nothing but the hall tone.
- No ambient bed in boards, so that listening is not competing, and none in concerts.

### 7.7 Voice (narration)

Through `createSpeech(audio)`: `speak(text, { who })` with `who` as `narrator` (Maestra and narration), `audrey`, or `bella` for Wren. A line is spoken the moment it appears; a tap that advances cuts it off. `linesAhead()` returns the next three lines of the current beat (or the current puzzle's prompt and the first hint line) so they are made before they are needed, with each line's first sentence first (the existing `leadSentence` trick). A line never advances the story by itself. **RESPELL additions** (each to be checked by synthesising the line and transcribing it, as the existing list was; keep only the ones the check shows are needed): Maestra "Mice-tra", Aurelia "Aw-ree-lee-ah", Vale "Vail", Nocturne "Nok-turn", Largo "Lar-go", Larghetto "Lar-get-oh", Adagio "Ah-dah-jo", Andante "On-dahn-tay", Moderato "Mod-er-ah-toe", Allegro "Ah-leg-roh", Vivace "Vee-vah-chay", Presto "Press-toe", pianissimo "pee-ah-nee-see-mo", fortissimo "for-tee-see-mo", crescendo "kreh-shen-doh", diminuendo "dim-in-yoo-en-doh", timpani "tim-puh-nee", Brandt "Brant", Mommy, Daddy and the cast names as they are today. Keep the existing four (Beethoven, Chopin, Maestro, CC BY-SA).

## 8. Save schema and migration

**Key:** `sparkle-games:maestro` (unchanged). **Version:** 2. The payload is JSON. Every field is validated by type and range on load; unknown fields are dropped; an invalid field becomes its default (it never throws and never discards the rest).

```js
{
  v: 2,
  chapter: 0,            // integer 0..5, an index into STORY (0 = prologue)
  beat: 0,               // integer 0..beats.length-1 of that chapter: the next thing to show
  solved: ['P01'],       // known puzzle ids, unique, in puzzle order
  choices: { bow: 'point', lamp: 'wren', trumpet: 'ask', cold: 'scarf', 'bow-finale': 'share' },
                         // allowed values: bow 'bow'|'point'; lamp 'wren'|'clarinet'; trumpet 'ask'|'tell'; cold 'scarf'|'heat'; bow-finale 'share'|'bow'
  mended: { bow: true, lamp: true, trumpet: true, 'bow-finale': true },
  heard: ['vivaldi-spring'],   // the four recording ids and 'aurelia', unique
  ting: 0,               // 0, or 1..16: the bar of Wren's ting once P15 is solved
  puzzle: null,          // or { id: 'P05', state: { ... } } the board she is in the middle of
  desk: { notes: [-1,-1,-1,-1,-1,-1,-1,-1], inst: 'celesta' | <one of the ten chair ids>, pad: false, tempo: 3, dyn: 4 },
  pieces: [],            // up to 8 of { n, notes: [8 ints -1..4], inst, pad, tempo: 0..7, dyn: 1..6, emblem: 0..5 }
  settings: { voice: true, sound: true },
  t: 0                   // last save, ms since epoch
}
```

Derived, never stored (so they cannot disagree): the **rays** are `solved.length`; the **seats** are the arrivals told in every beat before `(chapter, beat)` (so a seat appears when its arrival scene has played, even if the puzzle was solved a moment before the game closed); the **programme pages** come from `heard`, `choices`, `mended`, `ting`, `pieces`; the **pause** counter is in memory only.

**Mid-puzzle restore.** `puzzle.state` is one small object per board, containing only ids, small integers and coordinates from the puzzle's own data. It is written after every placement, every dial change and every Undo, and it is restored when `beat` points at that puzzle and `puzzle.id` matches. It is sanitised against the puzzle data (an id must be one of its cards, a placement must be on one of its chairs, a level must be 1 to 6, a bar must be 1 to 16, and no id may be placed twice); anything invalid is simply dropped, and what remains is kept.

| Board | `state` |
|---|---|
| booths (P01, P02), peel (P13) | `{ placed: [cardId | null, ...] }` in booth (strip) order |
| sort | `{ hoops: { bowed: [ids], plucked: [ids], blown: [ids], struck: [ids] } }` (cards not listed are in the tray) |
| seating | `{ placed: { id: [row, col] } }` |
| faders (P07, P14) | `{ phrase: 0, levels: [ { id: 1..6 } ] }` (every phrase starts at 4) |
| shelf | `{ order: [bpm | null, ...] }` |
| moods | `{ set: { mood: [tempoWord, mark] } }` |
| bars | `{ round: 0, lines: [ [beat indices], ... ] }` |
| form | `{ round: 0, slots: [ ['A', null, ...] ] }` |
| timeline | `{ order: [composerId | null, ...] }` |
| cue | `{ bar: 0 }` |

A solved puzzle clears `puzzle`, appends to `solved`, and moves `beat` to the scene that follows, so a reload after solving shows the done scene. A concert is not restored mid-piece: reload returns to its introduction (`beat` stays on the concert beat). A choice is saved the moment she makes it. The resting scene saves `beat` at itself, so Continue returns to the same three plates.

**Continue and New game.** A save with `chapter` 0, `beat` 0, no `solved` and no `pieces` is "no save": the title shows **Begin**. Otherwise **Continue** (primary, with "Chapter N, Title", or "The Dark Hall" for the prologue) and **New game**, which asks once (section 6.9) and then writes a fresh save (it keeps `settings` and drops everything else, including `desk` and `pieces`, as the plate said it would).

**Migration from v1.** v1 is `{ v: 1, difficulty: 'easy'|'medium', played: [pieceIds], finished: [pieceIds] }`. Load it with the old sanitiser rules (only the four known piece ids), then produce `freshSave()` with `heard = finished` (so the programme already knows which recordings she has heard) and nothing else: `difficulty` and `played` are dropped (the lanes are gone) and the story starts at the prologue. Do not write the migrated form back until something changes (so a reload before any action leaves her old data untouched). `finished` ids that are not one of the four are dropped.

**Robustness (the gate attacks these).** `parseSave` returns `freshSave()` for: not a string, empty, a JSON error (`{"v":99,"x":[1,`), a non-object, an array, `v` neither 1 nor 2, or `v` above 2. A `v: 2` object with junk fields (`{"v":2,"chapter":"zz","done":7,"progress":null}`) loads as a fresh v2 save with its valid fields kept (none, here). `loadProgress` and `saveProgress` wrap `localStorage` in `try`: when storage throws (blocked, full), progress is held in memory for the session, nothing is shown to her, and the game plays on. Writes are debounced 250 ms, and flushed on `pagehide` and `visibilitychange` to hidden. Choosing New game while storage throws still works (memory only).

## 9. Module plan and test plan

### 9.1 What the repo looks like

```
src/main.js                      unchanged
src/games/maestro/
  game.js        mount(root, {audio, onHome}): builds the root, the router, lifecycle, shutdown
  router.js      screen state machine; curtain transitions; reduced-motion fallbacks
  state.js       the one store: load, derive (rays, seats, pages), autosave, subscribe
  save.js        v2 schema, sanitize, migrate, storage wrappers (section 8)
  meta.js        hub tile (new art)
  pieces.js      composer facts only          speech.js   narrator + RESPELL additions
  credits.js  audio-files.js  CREDITS.md  audio/*.mp3     UNTOUCHED (byte-identical)
  story/
    script.js    trimmed copy of docs/design/story.mjs (STORY, ARRIVE, PUZZLE_TEXT, HINTS, HALL, UI)
    director.js  runs beats: scene, arrive, puzzle, concert, choice, rest, pause; writes state
    scene.js     the caption plate, portraits, advancing taps, Hear again
    hall.js      visit mode      programme.js  the booklet      pause.js
  puzzles/
    data.js      trimmed copy of docs/design/puzzles.mjs (PUZZLES, FINALE, music facts)
    check.js     the ten pure checkers (section 4)
    hints.js     rung 2 target finders and rung 3 "show me" plans (pure, tested)
    boards/      booths sort seating faders shelf moods bars form timeline peel cue
                 + shared: pieces.js (drag and tap-tap), table.js (frame, tray), lamps.js, undo.js
  concert/
    library.js   (was concert.js, unchanged)   clock.js  (songTimeAt etc. from play.js)
    conduct.js   swellGain only                pulse.js  nearestBeat, pulseAt
    listening.js the concert screen             finale.js the live finale
  music/
    theory.js    trimmed docs/design/music.mjs  voices.js  ten voices + celesta + UI sounds
    schedule.js  schedule(notes, {bpm, levels, at})  ambient.js  rng.js  clock.js (performance.now fallback)
  art/
    palette.js defs.js motifs.js figure.js characters.js instruments.js floors.js light.js
    atmosphere.js ui.js icons.js  scenes/{title,dark-hall,dusk-stage,lamplit-stage,storm-dome,moon-foyer,gala-hall}.js
  desk/desk.js   the Music Desk       grownups.js   testhook.js  (window.__sparkleTest)
  game.css       new, tokens from section 6
scripts/play.mjs  scripts/voice-check.mjs  scripts/layout-check.mjs  scripts/make-icons.mjs (redrawn)
test/support/solvers.js   (searchers from docs/design/solvers.mjs, tests only)
docs/DESIGN.md  docs/design/*   (kept in the repo, they are the source of the data)
```

**Delete:** `art.js`, `pictures.js`, `hall.js`, `stage.js`, old `conduct.js`, `samples.js`, old `instruments.js`, old `lines.js`, old `save.js`, old `game.css`, `src/kit/wood.js`, `test/kit-wood.test.js`, `test/maestro-stage.test.js`, the Fredoka font and `public/fonts/OFL.txt`; the lane code in `play.js`; `medium` and `easyPeriod` from `charts.js`. Update `test/maestro*.test.js` to the new modules (keep the voice, library, clock and credit tests as they are).

**Bundle.** Total JS under 900 kB (today 96 kB plus the voice engine); art and data add under 250 kB. No new runtime dependency.

### 9.2 Order of work (a suggested sixty to ninety commits, one finished thing each)

1. Fonts, tokens, `game.css` shell, Home button, empty title. 2. `save.js` v2 with tests. 3. `music/theory.js`, `schedule.js`, one voice at a time (each voice is its own commit, with its row in `voice-check`). 4. `puzzles/data.js`, `check.js`, each checker with its test. 5. Art kit: defs, motifs, gold, velvet, floors, light, atmosphere (one commit each, with a screenshot looked at). 6. Characters: Audrey (each pose a commit), Maestra, Wren, orchestra, Tick, audience. 7. Scenes: title, then one per chapter. 8. Story scene and director; prologue playable. 9. Boards in puzzle order, each with its hints. 10. Concerts and the finale. 11. Resting scene, choices, Hall, Programme. 12. Music Desk. 13. Grown-ups, Thanks, icons, `meta.js`, manifest, README. 14. `__sparkleTest`, `scripts/play.mjs`, the gate. 15. Four look-and-improve rounds on every scene in both orientations. 16. Defect sweep (section 9.5).

### 9.3 `window.__sparkleTest` (in every build)

A small read-only hook. It copies; it never mutates, never navigates, never moves a piece, and it does not exist as a shortcut for a player.

```js
window.__sparkleTest = {
  version: 1,
  state(),     // { screen, chapter, beat, canContinue, solvedCount, rays, seats: [ids],
               //   line: { who, text } | null,
               //   puzzle: null | { id, board, diff, placed: <the board's save state>, solved, done, hintRung } }
               // screen: 'title' | 'story' | 'board' | 'choice' | 'concert' | 'rest' | 'hall'
               //       | 'programme' | 'desk' | 'grownups' | 'confirm'
  next(),      // null or { kind: 'tap' | 'drag' | 'wait', label, at: {x,y} | from: {x,y}, to: {x,y}, dueMs? }
               // the one real pointer action that moves the game on from here. In a puzzle it follows
               // the stored solution with the same rule as hint rung 2 (so it never disagrees with Help),
               // choosing placements that keep what she has already placed.
               // 'wait' means animation is settling: do nothing for dueMs.
  plan(),      // the remaining actions of the current puzzle, positions as of now
  rect(name),  // { x, y, w, h, cx, cy } in viewport pixels, or null. Names: 'home', 'begin', 'continue',
               // 'newgame', 'newgame-keep', 'newgame-again', 'plate', 'hear', 'help', 'undo', 'next',
               // 'hall', 'freeplay', 'programme', 'grownups', 'play', 'rest-stay', 'rest-next', 'rest-free',
               // 'choice:<id>', 'card:<id>', 'booth:<n>', 'strip:<A..E>', 'hoop:<name>', 'chair:<r>,<c>',
               // 'fader:<id>', 'notch:<id>:<level>', 'box:<bpm>', 'slot:<n>', 'gap:<n>', 'dial:<mood>:<tempo|vol>',
               // 'niche:<n>', 'bar:<n>', 'flag'
  solution(),  // a deep copy of the current puzzle's stored solution, for the test only
};
```

All positions are fresh on each call (layouts animate and rotate). Timed things never block the hook: no puzzle has a clock; concerts and previews are started by `play` and are never needed to progress.

### 9.4 `scripts/play.mjs` (the gate's contract)

`export async function play({ page, shot, reload, assert, tap, drag, viewport, browser })` returns `{ solved: number >= 2, continued: true, reset: true }`. It uses **real pointer input** (`tap` and `drag` from the gate: mouse move, down, wait 40 ms, up), only the positions from `__sparkleTest`, and **never taps Home** (that navigates to another origin, and the gate fails on external requests). Four cells run it in parallel (Chrome and WebKit, landscape and portrait); the whole gate must finish in six minutes, so the script uses no concert (60 to 80 s) and no waiting longer than 400 ms between actions. Muted and suspended audio must not matter (nothing in a board waits on a sound).

```
1  shot('title'); assert there is a 'begin' and no 'continue'.
2  tap begin. while state().screen is 'story': tap plate (wait 300 ms between taps; at most 60 taps).
3  P01: while !state().puzzle.done: s = next(); if drag: drag(s.from, s.to); wait 450 ms. shot('p01').
   tap next; story taps again to P02. P02 the same way. solved = state().solvedCount (2).
4  Story to P03 (taps). Place one card by next(). Check state().puzzle.placed has exactly one entry. shot('p03').
5  reload(). assert rect('continue') and no rect('begin'). tap continue.
   assert state().puzzle.id === 'P03' and one card is still placed (restore), and the screen is 'board'.
6  reload(). tap newgame; assert state().screen === 'confirm'; tap newgame-again;
   assert state().solvedCount === 0 and the screen is 'story' (prologue).
7  return { solved, continued: true, reset: true }.
```

If the first run shows a state the script does not expect, it throws with the state in the message (the gate prints it).

### 9.5 Tests (`npm test`) and checks

| File | What it proves |
|---|---|
| `test/puzzles.test.js` | each stored solution passes its checker; for seating, faders, moods, form and cue a second valid answer passes (take the middle one of the solver's list); named wrong answers fail with the expected rule (all mezzo-forte; trumpet in front of the flute in P05; a flag in bar 12; the cards of P11 in the order B A A); the solver counts equal the numbers in section 4 (using `test/support/solvers.js`); every puzzle has text; the ten arrivals are unique. |
| `test/story.test.js` | a port of the verifier's text checks: every sentence at most twelve words (facts 17), no banned words, no ellipsis; every beat names a real puzzle, concert, arrival or choice; the story's puzzle order is the puzzle order. |
| `test/save.test.js` | v2 round trip; v1 migration (`finished` becomes `heard`; `difficulty` gone; no write-back); the gate's junk strings; non-object, array, `v` 3; storage that throws on get and on set; every board's state sanitiser (an unknown card id dropped, a double placement dropped, an off-grid chair dropped, a level of 9 clamped away); eight pieces at most; derived seats for each `(chapter, beat)`. |
| `test/layout-math.test.js` | `docs/design/geometry.mjs` ported: every board fits every viewport and every plate fits its label (the same numbers as section 4.1). |
| `test/music.test.js` | tempo words tile 40 to 208; dynamic gain table (4 dB a step); Aurelia phrases end on C, G, E; `schedule()` start times at each tempo word; the finale's per-bar `loud` and `entries` give exactly bars 8 and 16; the hall-call lengths. |
| `test/voices.test.js` | with a fake `AudioContext` that records nodes: each of the eleven voices creates nodes, connects to the bus, schedules a stop, and `stopAll()` fades them; the level-to-gain mapping; the triangle ignores pitch. |
| `test/concert.test.js` | the existing library, `armConcert`, clock and credit tests (moved, not rewritten); `swellGain` range; `pulseAt` on a known beat list. |
| `test/hints.test.js` | for each board and each starting state in a small table, rung 2 returns a move that keeps her placements and appears in a valid solution; rung 3's plan, applied in order, solves the puzzle. |
| `test/voice-*.test.js`, `test/audio-session.test.js`, `test/press.test.js`, `test/kit-*.test.js` (except wood) | unchanged. |
| `scripts/voice-check.mjs` | section 7.3 (a browser, run by hand and before release; not in `npm test`). |
| `scripts/layout-check.mjs` | a browser against `vite dev`, using the dev-only deep links (`?maestro=<screen>`) to open every screen at 1024 by 768, 768 by 1024, 1366 by 1024, 744 by 1133 and 390 by 844: no horizontal or vertical page scroll, every control at least 64 px (84 for main actions), no label touching or crossing its plate (measure text ranges against the plate box), the longest line in every text holder not clipped, no element past a screen edge. |
| the gate | `npm run build && node ../sparkle-studio/qa/gate.mjs maestro`. |

### 9.6 Acceptance checklist (the repeated defects, checked last)

1. Every label at least 15 px (controls 18), text 24 or more, and no label crossing or touching its plate at any of the five viewports.
2. Audrey is a quarter of the screen's height or more wherever the board allows it, and is the same girl everywhere: golden-blonde ponytail, burgundy jacket, about five.
3. The longest lines are shown without an ellipsis in every holder: the kept Beethoven fact (132 characters) and P05's prompt (87), and the Hall's trumpet line.
4. All clothes fully cover; no eyelash wings, no lipstick; check Audrey, Wren and the eight players in every pose at full size.
5. The title has the name lettered into the picture, nothing covers a face or the sunburst's centre, and the buttons are on their own strip.
6. Each chapter looks like its own place, hour and weather (dusk rain, lamp midnight, storm dome, snowy moonlit foyer, gala).
7. Reload in the middle of every one of the eleven boards restores it. Storage that throws: the game plays. Broken or old saves: no crash.
8. Both orientations at 1024 by 768, 768 by 1024, 1366 by 1024, 744 by 1133, and usable at 390 by 844; no page scroll; safe-area insets respected.
9. Reduced motion: no dust drift, no lightning, no grain shift, curtains become fades; the game still plays. Hidden page: loops stop.
10. `npm test` and `npm run build` pass; `node docs/design/verify.mjs` prints ALL GOOD; every path in `REQUIRED` of `public/sw.js` exists in `dist/`; the gate prints GATE PASS; `credits.js`, `CREDITS.md`, `audio-files.js` and the four mp3s are byte-identical to the first commit (`git diff bff0673 -- src/games/maestro/credits.js src/games/maestro/CREDITS.md src/games/maestro/audio-files.js src/games/maestro/audio` is empty).
11. Four full look-and-improve rounds on the art, each with a screenshot you actually looked at.
12. Commits: one finished thing each, a message that says what changed for the player or the code, no squash, no amend, no push.


## 10. As built: changes to this design, and the build status

The spec was followed section by section; where building it showed a flaw, the design was changed and the change is written here (the rule: fix the design, note it).

**Design changes**

1. **No `DynamicsCompressor` on the bus** (section 7.1). At -18 dB, ratio 3, it softened every onset by about 80 ms, so the harp, the timpani, the piano and the triangle all began like bowed strings, and the ear puzzles of chapters 1 and 5 depend on exactly that attack. The bus is now voices, bus gain, the conductor's hand gain, and a transparent soft limiter (`tanh`, `WaveShaper`). `scripts/voice-check.mjs` measures attack, centroid, sustain, flatness and even/odd ratio of all ten voices against the table in 7.3 and prints `ALL WITHIN TARGETS`, with the eleven peaks within 0.1 dB at level 4 (the `TRIM` table in `music/voices.js`). Recipe changes made to hit the targets: the second string of the violin and cello is quieter (two equal detuned strings beat at 2 to 4 Hz and sink the sustain ratio), the cello has a darker low-pass, the harp has more upper partials, the timpani decays with a 0.8 s constant and has two more partials, the piano and triangle ring longer. The nearest-neighbour classifier of 7.3 was not built: the measured features are far apart for every pair of voices.
2. **`reach` in the save** (section 8). Seats are derived from the furthest `[chapter, beat]` she has reached, not from the current beat, otherwise "Play a chapter again" after the Finale would take players off their chairs. `reach` is validated like the rest and never lowers.
3. **Resting scene after the Finale**: "Play a chapter again" opens a card with the five chapter plates; the choice starts that chapter at its first beat. Solved puzzles stay solved (no second ray).
4. **Cards** (Grown-ups, Thanks, New game) are drawn with CSS box-shadow frames and a chamfered clip, not the nine-slice plate image: the image path drew its corners at several times the border width on a tall, flex-laid-out box.
5. **The phone** (390 wide): plates stack their icon over their word, the board's Undo, Help and Hear sit in the top bar beside Home (Help is 72 high there, not 84), and the Next plate floats above the controls. The family arcs of the Hall are a column of plates on the left, so they never overlap.
6. **Boards** all share one frame (`screens/board.js`); each board is `boards/<kind>.js` with the same small contract (`layout`, `render`, `hintRects`, `hintSound`, `action`, `rect`). The pure logic of every board (state, moves, issues, plan) is `puzzles/logic.js`, used by the screens, the hint ladder, `__sparkleTest.next()/plan()` and the tests, so the three cannot disagree.
7. **Shipped searchers**: Help needs "a valid answer that keeps what she has placed", so `puzzles/solve.js` ships `solveSeating` and `solvePhrases` (125 ms for the 1272 answers of P05, cached). `test/support/solvers.js` still counts with the design's own copy.
8. **Respellings added** to `speech.js` (Maestra, Aurelia, Vale, Nocturne, the eight tempo words, pianissimo, fortissimo, crescendo, diminuendo, timpani, Brandt, "Mr." as "Mister") follow the design's list. They were not confirmed by synthesising and transcribing each line in this run (the voice model is 150 MB and was blocked in the test browser); "Mr." matters because the sentence splitter otherwise breaks "Mr. Brandt" after the title.
9. Dev-only deep links (`?maestro=<screen>`, `devlinks.js`) and `window.__mx` exist only when `import.meta.env.DEV` is true.
10. `scripts/layout-check.mjs` and `scripts/voice-check.mjs` export functions that run inside a page; the runners that open the dev server and call them live outside the repo (Playwright is not a dependency of the game).

**Build status** (all done unless listed)

- Fonts, manifest, theme colours, icons (redrawn), favicon, hub tile, README: done.
- Save v2 and v1 migration, board state sanitisers: done, tested.
- Fifteen puzzles on eleven boards, hint ladder, Undo, tap-tap and drag, restore after reload: done. `node scripts/sync-design.mjs` regenerates the shipped data; `test/design-sync.test.js` fails if it is stale.
- Six places in both compositions (dark hall, dusk stage, lamplit stage, storm dome, moon foyer, gala hall), the title, the Hall, concerts, choices, resting scenes, programme, Music Desk, Grown-ups and Thanks, New game question and the pause: done.
- Ten voices and the celesta, the live finale, the ambient bed: done; the voices are measured.
- `npm test`: passes. `node docs/design/verify.mjs`: ALL GOOD. The gate: see the last commit message of the build.
- Not done: nothing is a placeholder. Known limits: the respellings above are unconfirmed; the audience, the foyer staircase and the dome are simpler drawings than the title; the composers' portraits are small cameos.

### 10.1 Round two (after the first review): what changed and why

**Logic and flow**

1. "Show me" no longer leaves a dead board. After the board resets, `practice` mode lets her place things freely: nothing is saved, no ray is added, Next stays up, and finishing it only gives the glad figures and the fact again.
2. P05 and P06 teach what they say. P05 has a rule card "Loud players: not in front" (`notFront`, so the shadows still decide where the quiet players may stand) and P06 "Rows: strings, winds, brass" (`familyOrder`); the checkers, the design's solver, the verifier and the counts changed (P05 1098 answers, P06 132). Help prefers the stored answer when several are equally close to what she has placed.
3. The Programme's Back returns the way she came (rest, then Hall, then Programme, Back, Back lands on the resting scene). The Desk's "full" message opens My pieces.
4. New game keeps her own tunes (`pieces` and `desk`); Keep it refuses a copy of a tune already kept; Remove can be undone with "Put it back" until she leaves the page.
5. Facts made exact: P12 ("Vivaldi was born in 1678 and Chopin in 1810: over a hundred years apart"; "Each was born a little later than the one before") and the piano line in P06 and the Hall.
6. P13 asks her to listen to a strip before a guess on it (a tap, never an audio event); P15 keeps the reason a bar fails until she asks for Help. P07's floor stays at 2: the flute at fortissimo is the answer, because the soloist is the one made *easy to hear*; the others are hushed.
7. The test hook reports the concert in `state()` and finds any control by `data-id`. The `fixed[id] && false` line is gone. The listeners that pile up across Hall visits (about 4 a visit in the first review's count, one `AudioContext` "statechange" listener added per spoken line in the run here) are added by `src/voice/engine.js` for every utterance and never removed; the game adds none that outlive its screen (checked against `window`, `document` and the root). That file is shared and off limits, so it is reported, not fixed.

**Art**

8. Every board has the stage set and the busts (see 4.1); a solved board plays a 1.4 s moment (a spotlight drops on the table, the booths open, the chairs light one by one, sparks fly to a new gold ray in the backdrop).
9. The orchestra is a three-tier seating plan with a gap at the podium. Audrey faces us on the podium at the title and in the resting scenes. Maestra's hair and coat looked see-through at the chapter openings (old and new crops side by side at 3x: the lattice and the windows showed through her coat). Three things lay over the figures and washed them out: the foot bloom was cut off with a hard edge instead of fading (it now fades out at its lower edge), the Hall's beams were drawn in front of the players (they now fall behind), and a dimmed figure was made translucent with `opacity` (now `filter` only). The old pale veil is gone at every chapter, and the feet of the standing figures land above the footlights. The audience has four tones, raised hands and lit programmes.
10. Players are different shapes (leaning cellist, broad drummer, long adults with smaller heads); hands have fingers; eyes have a dark warm iris and catch-lights (no eye colour is claimed for a real child). Children keep the Bible's round faces and short necks: the elongation is for the adults, in the coat and in the legs.
11. Phone (390 wide): the stage runs across the width from the top and the controls sit on a sheet under it (title, resting scene, Hall, choice, concert); the title sign is 90 percent of the width and sits below Home; the Desk has a strip of voices (it slides sideways, its edge fades, and a voice is chosen on a click so a slide never picks one) and one transport row; boards fit the 154 px header; seating tokens are 60 px and sized to the chairs.
12. Dialogs are stepped-corner enamel plates, centred, with the text fading into the Close row. The P09 moods are deco posters; the P12 composers have recognisable cameos; programme pages have corner brackets and a sunburst; the Desk grid is a piano roll.

**Not done, on purpose**: the sixteen chairs of P06 stay (the empty chairs are part of the shadow puzzle); the board header's Maestra bust is small at 1024 wide because the table needs the height; the phone board has no figures (the header is 154 px and the prompt plate needs all of it).

### 10.2 Round three (after the second review): what changed and why

**Start and flow**

1. `src/ready.js` and `test/ready.test.js` are copied from the studio; `src/main.js` starts through `whenStyled(...)`. The stage already relaid from a `ResizeObserver` (`app.js`).
2. Stop in a concert is never a dead end: Play and Continue sit together as soon as she has stopped. The finale caption says the orchestra listens to her hand.
3. Free play can have a second bar: the Bar 1 and Bar 2 tabs, sixteen notes. A kept piece is eight or sixteen notes (the save sanitiser accepts exactly those two); the programme and the Hall play pieces by their own length. A save with only kept tunes is still "no story": `isEmptySave` ignores pieces, the title keeps Begin, and a Programme plate appears on it when she has pieces.
4. Facts and hints match what she did: P02 says the flute and the trumpet are blown (as P03 files them), P05's first hint no longer points at shadows that are not there yet, P13's "You just did too" is only said when she solved it herself (`praise` in `PUZZLE_TEXT`), P14's fact is about balance, the Beethoven card says "the opening knocks".
5. P10: the pillars are one height until a beat sounds. Each beat shows its own strength while it is heard; any help lifts the veil. The Strong and Weak words appear only then.
6. A card that does not fit shakes, an amber lamp pulses above it and the booth dims (the cue no longer depends on sound). A card that fits sends gold arcs of sound out of the booth and a spotlight cone falls on it.
7. Seating rule cards carry a picture (the players named, an arrow, a shadow wedge); a tap says the rule and lights its players. P12 clues carry a portrait of each composer they name and are spoken on a tap.

**Art**

8. Maestra is 1.35 times Audrey, not twice: shorter body, bigger head, long coat tails. Her bust in the board header is as large as Audrey's.
9. In story and choice scenes the players sit closer (`squeeze` in `seatPlan`), Audrey stands at the left edge and Maestra at the right edge, so nobody is covered. On a phone both are inside the cropped picture and Audrey is about 22 percent of the height. The prologue's Maestra is clear of the stage door.
10. A resting scene is the chapter's own place with the players who have arrived (the gala hall only for the Finale). Audrey stands on a gold podium in the gap of the seating plan. The picture's floor line lands just above the plates (`floorLine` in `stagebox.js`), and on a phone the picture grows to fill the height the sheet leaves.
11. Boards sit in a dressed set (`art/tabledress.js`): a stage floor in perspective with a brass rail, music stands at the ends of a wide table, velvet corners and spotlight cones, over a fan marquetry on the lacquer. Booths, sort cards and form cards grow with the table.
12. Paper: rule and clue plates are black enamel with gold text; programme pages are champagne gold metal with a black border and corner sunbursts. Cream remains only on instrument cards (gold-bordered).
13. Players wear a gold chevron on the lapels, a bow tie and a pocket square in their own jewel colour.
14. The Music Desk is in the gala hall: sunburst and spotlight behind a lacquered piano roll, jewel notes (a colour for each note), larger voices, the chosen instrument in a gold medallion.
15. Chapter names (rest, Hall, concert) and the Hall hint are enamel plates with stepped corners, centred and clear of Home.
16. Smaller: P07 and P14's lamp hangs from a stem; the scale is 16 px; the P03 cards lie in an arc under the hoop's picture; P13 has four columns of cards; P15 bars are 64 px high on a phone; Hear again is the speaker alone in a phone's board header; Beethoven's cameo has level brows.

**Not done, on purpose**: P04 to P06 keep the round chair plan (the board is a plan, not a drawing of the stage); the title keeps its proscenium picture between curtains; hair is not redrawn as angular blocks (the touches are in the clothes); the prologue has no chandelier.

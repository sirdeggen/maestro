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
- *Real facts only.* Every fact line was checked (tempo ranges, composers' years, how each instrument begins its sound, who sits where). The recordings are described only by what is certain about the works: none is claimed to contain a triangle, a Largo or a Presto, and nothing about the recordings uses a timestamp.

## 2. Story bible

**Virtue: humility and attention.** It shows through what Audrey *does*, never through a lecture:

1. **The silent baton.** Nothing the baton does ever makes a sound. Lifting it, beating with it, pointing: silence. When she is doing it right, someone else lights up.
2. **Making room is the verb.** Every hard puzzle is solved by making one player easier to hear: hushing the loud (P07, P13), seating the loud at the back (P05, P06), and finding the quiet place for a single ting (P15). The sunburst fills with *their* light, and Audrey's figure on stage is always small and lit from behind.
3. **Attention is how she notices.** The shy player, the cold player, the dark music stand: she finds each by listening (a distant ting, a rattling beater), and nobody tells her to.
4. **Five small choices**, one a chapter, all kind, all different, none graded, every one mendable:
   - Chapter 1: take the bow, or point to the players. (Bow: the programme says "Conducted by Audrey". Point: it names the players. A "Thank the players" button in the Hall mends it.)
   - Chapter 2: the last lamp goes to Wren or to the trumpet. (A "Move the lamp" button in the Hall moves it.)
   - Chapter 3: ask the trumpet for help, or tell it that it is too loud. ("Ask again" repairs the second: she apologises and asks.)
   - Chapter 4: give Wren her scarf, or ask Maestra for the heat. (Both warm her; no mend needed.)
   - Chapter 5: point to the orchestra, or bow. (Same mend: "Thank the players".)
5. **The ending.** The hall rises for Audrey. She turns and points to the orchestra, the spotlight leaves her and finds Wren, and Maestra says the line the game was written to say.

**Cast.** *Audrey* (the player; golden-blonde ponytail, about five). *Maestra Vale*, the old conductor who now sits at the piano. *Wren*, a shy girl of about seven with a triangle; she is invented, so that no real child is given a trait. *Tick*, the brass metronome at the podium who is Audrey's helper and says nothing. The ten players of the orchestra are Audrey's family and friends from `src/cast.js`, given chairs only: Mia (violin), Luke (cello), Bella (harp), Olivia (flute), Hugh (clarinet), Tristan (horn), Mommy (trumpet), Daddy (timpani). Maestra plays the piano and Wren the triangle. None of them has a personality; they have an instrument and a chair, and each says one line about it when tapped in the Hall (section 5).

**Voices.** Narration and Maestra use the narrator voice (`maestro: F3, 0.78`); Audrey speaks as `audrey`; Wren speaks as `bella` (the F5 child voice; the harp player never speaks). Narration is a caption on a black enamel plate; speech has a portrait and a name on the plate.

**Chapter plan**

| # | Title | Concert (real recording) | Ear / idea of the chapter | Place and hour | Puzzles |
|---|---|---|---|---|---|
| 0 | The Dark Hall | none | she is given the baton | stage door, evening | none |
| 1 | Spring | Vivaldi, Spring | **Listening**: voices by ear, four ways to begin a sound | blue dusk, spring rain, blossom petals | P01 P02 P03 |
| 2 | Night Music | Mozart, Night Music | **Places**: families, shadows, ten chairs | lamplit stage at midnight, stars in the skylight | P04 P05 P06 |
| 3 | The Fifth | Beethoven, Fifth Symphony | **Soft and loud, slow and fast** | storm under the glass dome | P07 P08 P09 |
| 4 | Nocturne | Chopin, Nocturne | **Time and shape**: bars, A B A, who lived when | snowy foyer, moonlit stair | P10 P11 P12 |
| 5 | The Finale | her own orchestra, live | **Everything**, and one ting | gala evening, every lamp lit | P13 P14 P15 |

**Seats.** A seat arrives only on the puzzles listed here, in this order: P01 violin, P02 cello, P03 harp, P04 flute, P05 clarinet, P06 horn, P07 trumpet, P08 timpani, P10 piano, P15 triangle. The other five puzzles light a sunburst ray only. (Every puzzle lights a ray: fifteen rays.)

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

**Puzzle P05** (seating, difficulty 5). Prompt: "A loud player casts a shadow on a gentle one behind. Seat everyone so all are heard."

**Scene `p05`** (cast: audrey, maestra, wren)
- **Maestra** (speaking): You found the old secret. Loud players stand back.
- ARRIVE clarinet: *Hugh sat down with his clarinet, right behind the flute.*
- *Wren had come out as far as the timpani. Her stand had no lamp.*
- *There was one lamp left. The trumpet's page was dark too.*

**Choice `lamp`** (two equal buttons)
- **Audrey** (thinking): Who gets the last lamp?
- Button "Give it to Wren" (icon `lamp-wren`):
  - *Wren's page glowed. She looked up and nearly smiled.*
  - *The trumpet knew its part by heart.*
- Button "Give it to the trumpet" (icon `lamp-trumpet`):
  - *The trumpet's page glowed. Wren turned her pages by feel.*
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
- ARRIVE trumpet: *Mommy took the trumpet chair. She kept it at a whisper, for now.*
- *The trumpet had covered the flute all week. It looked at its shoes.*

**Choice `trumpet`** (two equal buttons)
- **Audrey** (thinking): What shall I say to the trumpet?
- Button "Ask for help" (icon `ask`):
  - **Audrey** (idle): Will you help the flute shine?
  - *The trumpet grinned and played a whisper. The flute sang.*
- Button "Say it is too loud" (icon `tell`):
  - **Audrey** (idle): You are too loud.
  - *The trumpet went quiet and stared at its shoes.*
  - **Maestra** (speaking): Words can land hard. Asking lands softer.
- Mend, any time later (button "Ask again" in the Hall):
  - **Audrey** (idle): I am sorry. Will you help the flute shine?
  - *The trumpet looked up. "Gladly," it seemed to say, with a very small toot.*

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
- **Maestra** (speaking): Listen for the silence after the knock. Silence is part of the music.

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
- **Maestra** (speaking): Vivaldi, Mozart, Beethoven, Chopin. Each one listened to those before.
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

**Puzzle P13** (faders, difficulty 8). Prompt: "Four tunes, four soloists. Each must be heard, and the chandelier must not rattle."

**Scene `p13`** (cast: audrey, maestra)
- **Maestra** (speaking): You hushed some so others could shine. That is conducting.

**Puzzle P14** (peel, difficulty 9). Prompt: "Five players play at once. Listen to one strip at a time, and name each."

**Scene `p14`** (cast: audrey, maestra)
- *The hall went still. Maestra Vale took off her spectacles.*
- **Maestra** (speaking): Listening takes practice, and you practised.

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
- New game asks once: "Begin again? Your orchestra and programme will be put away." Buttons "Keep playing" and "Begin again".
- Navigation labels: Home, Back, Hear again, Help, Undo, Next, Again. Toggles: Voice on / Voice off, Sound on / Sound off.
- Resting scene buttons: "Stay and look", "Next chapter", "Free play"; after the finale "Play a chapter again" replaces "Next chapter".
- Concert: "Recording", "Getting the music ready.", "Try again", "Listen for", "Lift your hand for louder. Lower it for softer.", "The silent baton: nothing you do here makes a sound.".
- Hall: "Tap a player to hear them.", "Tap the lamp to move it.".
- Free play: The Music Desk | Tap the squares to write a tune. Every note fits. | Play | Keep it | Kept in your programme. | The programme has eight pieces. Remove one to make room. | Remove | My piece {n}.
- Pause (once, after about three chapters in one sitting): "Three evenings in one sitting. The hall can rest now. It will be here when you come back." Buttons "Rest" and "Keep going".
- Grown-ups: Maestro teaches listening: telling instruments apart by ear, the four families, why an orchestra sits as it does, soft and loud, slow and fast, bars and beats, and the A, B, A shape of a tune. Ask: "Who was the quietest player in the hall, and how did you make room for them?" Away from the screen: clap a steady beat to a song you know, then clap only the strong beats. The spoken lines are made in the browser by a computer voice, Supertonic 3. The four recordings are real performances, credited on the Thanks pages. The little instrument sounds are made in your browser.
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
| **seating** (P04, P05, P06) | A **rule card** for every rule sits on the right of the board with a lamp (a ring when unmet, a lit lamp and a tick when met). A loud player draws a **sound shadow**, a dark wedge over every chair behind it in its column; a gentle player standing in a shadow wears a small dim lamp and plays quieter when she presses "Hear the orchestra". Solved when every rule lamp is lit and every player is seated. |
| **faders** (P07, P13) | Each player has a brass fader with six notches (pp to ff). Over the soloist hangs a **spotlight**, its brightness set by how far its level beats the loudest other (`(effSolo - maxOther) / (margin + 1)`, clamped 0 to 1). Overhead hangs a **chandelier** which sways and tinkles when the phrase's total passes its budget. P13 adds a small arrow between phrases that glows when a player jumps more than two steps. "Hear it" plays the phrase with the true gains. |
| **shelf** (P08) | Each music box has a tiny pendulum swinging at its tempo. A ribbon above the shelf reads "slowest, then faster, then fastest". "Hear the row" plays two beats of each in order. When the row is in order the pendulums fall into a wave from left to right and the tempo words appear under the boxes. |
| **moods** (P09) | Each mood is a little scene with a creature (a sleepy cat, a drum-major hare, a walking heron, a sea-gull in a storm). Two dials per scene (tempo: eight detents with their words; volume: six marks). When a scene fits, its creature is content (cat curled, hare marching, heron walking, gull gliding). When it does not, the creature is restless: the cat wakes, the hare stumbles, the heron stands still, the gull circles. The scene's tune plays at the dial settings whenever she touches a dial. The rule "no two scenes use the same word" glows on the tempo word that is already taken by another scene, as a small lantern. |
| **bars** (P10) | Beats are lamps whose heights show strength. Tapping the gap before a beat sets or removes a bar line. "Play" runs the lamps with sound, strong beats louder and higher, and flares a "ONE" lamp at every bar start. A bar with a strong beat inside it (not at its start) wears a small bump bracket, "two strong beats in one room"; a bar line before a weak beat leaves a lonely tick-lantern. Solved when bars are equal and start on every strong beat only. |
| **form** (P11) | The phrase cards sit in slots on a staff of four lines. A **home lamp**, a little arch, sits at the right end: it lights only when the last card ends on the home note (C). Cards are marked by shape as well as colour (A circle, B square, C diamond). "Play all" plays the slots in order. |
| **timeline** (P12) | A rail of years with four empty niches. Each clue card has a lamp that lights while the clue is true of the current order (the clue's own checker). Solved when all four are lit and the order is by birth year. (The clues alone fix the order; verified.) |
| **peel** (P14) | Five strips of light, A to E. Tap a strip: only that layer plays (others fade to silence). Tap it again, or "All together", to hear all five. A card dropped on a strip plays the card's own voice with the strip's layer: they fuse if the same instrument, and the card goes home if not. |
| **cue** (P15) | A ruler of sixteen bars. Tapping a bar sets Wren's flag there and plays a two-bar preview *with* the ting. Under the ruler **breath towers** (loudness per bar) grow as the piece is played, and stay. Wren's spotlight is bright when the ting is heard and dim when it is buried; the line under the ruler says why in plain words, kindly. Nothing is lost by trying: she may move the flag as often as she likes. "Hear the whole piece" plays all sixteen bars with the ting where it is. |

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

A brass plaque at the bottom left names the recording, the composer and the performer, and a "Thanks" tap opens its full credit (`credits.js` text, unchanged). The Finale's concert is her own orchestra playing live from the score in section 7 with the ting where she put it; the same three hands apply, with hand height setting the whole orchestra's level from 0.5 to 1.0.

Concerts vamp: they start when she taps **Play** (84 px), never by themselves; if the music is slow to arrive the plate says "Getting the music ready." and after `READY_MS` offers "Try again"; they have no time limit and nothing counts.

### 3.6 The pause

After about three chapters in one sitting (counted in memory only, never saved) the story offers one soft pause at the next resting scene: Maestra's two lines, then "Rest" (back to the title) or "Keep going". Once per sitting.


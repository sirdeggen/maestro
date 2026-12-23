# Maestro

A calm music game for a five-year-old, set in Aurelia Hall, an Art Deco concert hall. Audrey is handed the baton by old Maestra Vale and learns the one rule of conducting: the conductor makes no sound; she keeps time and makes room, and everything the hall hears comes from someone else.

It is a standalone iPad web game (PWA) split out from the [Sparkle Games launcher](https://sparkle-games.vercel.app).

## What it is

- **Five chapters**, one for each concert of the season, each in its own place and hour: Spring (dusk, rain), Night Music (midnight), The Fifth (a thunderstorm under the dome), Nocturne (a snowy moonlit foyer), The Finale (a gala evening). A short prologue comes first.
- **Fifteen puzzles** on eleven boards, from "a four-year-old can" to "an adult must pause": voices by ear, instrument families and why an orchestra sits as it does, soft and loud, slow and fast, bars and beats, the A, B, A shape of a tune, who lived when, and one quiet ting.
- **Four real recordings** (Vivaldi, Mozart, Beethoven, Chopin), played with a silent baton: her hand sets the loudness, nothing she does can go wrong. The Finale is her own orchestra, played live in the browser.
- **She builds three things**: a sunburst of fifteen rays over the stage, an orchestra of ten players, and a season programme booklet.
- **Free play**: the Music Desk, a pentatonic grid where every note fits, with ten voices and a music box. Eight pieces can be kept in the programme.
- **Calm by construction**: no clocks, no scores, nothing lost. A wrong placement shows itself in the material and the piece glides home. Help is three free rungs: look here, a little help, show me.
- Every instruction is spoken (a computer voice made in the browser) and shown. The game is fully playable silent.

The design, every line of text, the puzzle data and the machine-checked answers are in `docs/DESIGN.md` and `docs/design/`.

## Develop

```bash
npm install
npm run dev          # http://localhost:5173
```

In development, `?maestro=<screen>` opens a screen directly (title, story, board, concert, choice, rest, hall, programme, desk) with `&c=<chapter>`, `&p=<puzzle>` and `&seed=all` for a finished save.

## Test and build

```bash
node docs/design/verify.mjs   # replays all fifteen stored solutions and checks every sentence
node scripts/sync-design.mjs  # regenerates the shipped data from docs/design
npm test
npm run build
```

`scripts/play.mjs` is the acceptance play script (real pointer input through `window.__sparkleTest`).
`npm run icons` redraws the app icons.

## Credits

The four recordings and their licences are in `src/games/maestro/CREDITS.md` and on the Thanks pages in the game. The spoken lines are made by a computer voice (Supertonic 3). Fonts: Poiret One and Andika (SIL Open Font Licence, in `public/fonts`).

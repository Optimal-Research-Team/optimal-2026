# Your year with Optimal, 2026

An interactive year in review for the members of Optimal, a clinic in Barrie, Ontario. Twenty-four full-screen places, one for each thing the clinic built, opened or learned in 2026, and what comes next.

**Live:** https://optimal-research-team.github.io/optimal-2026/

## How it works

- **Tap to go on.** Every tap drops a stone. The next place opens inside the ring, from exactly where you touched, and its words surface as the ring reaches them. The left third of the screen goes back.
- **Drag to play.** Every place answers a finger: wipe fog off a lake, pull a door open, turn the moon, fill seven glasses, open a laptop, walk a year of results across a tree. Left alone, each one plays itself.
- Arrow keys, the wheel and the two on-screen arrows work too. Sound is off until asked for.
- The page has no analytics or cookies. Nothing is sent, except by the one question below once it is switched on.

## Architecture

| File | What it does |
| --- | --- |
| `src/stage.ts` | One WebGL2 canvas and one shader. It draws two places at once and the ring between them, with the ripples, the water lens and the drops worked out from the clock, so any moment can be drawn on its own. |
| `src/places.ts` | The 24 places: words, picture, and what each one does by itself and under a finger. |
| `src/wish.ts` | The one question, "What do you want most in 2027?": the words you type float in the water, and the stone sends them. |
| `src/main.ts` | Moving between places, gestures, keyboard, the progress marks. |
| `src/kit.ts`, `src/dots.ts`, `src/flock.ts`, `src/sound.ts` | Helpers, the 700 dots, the geese, the music and drips. |
| `src/laptop.ts` | The laptop that opens. Its screen is live text, laid on the rendered picture corner by corner. |
| `src/dash.ts`, `src/tree.ts` | The longevity dashboard's opening screen: 39 sample results as pins on a tree, over three years. |
| `src/mens.ts`, `src/tube.ts` | What the testosterone program gets in 2027, right after its own page: the men's health dashboard's opening screen with 54 sample results, the glass tube, and the running track behind fluted glass. |
| `src/style.css` | Phone first, with a wide layout above an aspect ratio of 82:100. |
| `public/m/` | Pictures, short films and film frames, each in a tall and a wide cut. |
| `tools/` | The scripts that cut those pictures from the clinic's own artwork. |
| `src/beads.ts` | The ending: nineteen drops of water that fall, pile up and can be thrown. Each one holds a place and opens it. |
| `src/inside.ts` | "Step inside": opens the live 3-D clinic (`optimal-clinic-iso-site`) over the December page, only when asked. |
| `tools/mini.cjs`, `tools/mini.py` | Film a day in the clinic model with a camera that never moves, and cut it into a loop. |
| `tools/dash.cjs`, `tools/dash_frames.py` | Take the tree, its pins and its sample results out of the longevity dashboard's own code. |
| `tools/mens.cjs` | Read the sample results off the men's health demo. |
| `tools/laptop.py`, `tools/laptop_frames.py` | Render the laptop in Blender, from shut to open, and note where its screen is in each picture. |
| `tools/wish.py` | The lake at dusk and the stone. |
| `tools/leaves.py` | Draw the leaf shadows that move over the plaster walls. |
| `tools/door.py`, `tools/door_frames.py` | Render the front door in Blender, a degree and a half at a time. |
| `tools/runner.py`, `tools/polish.py` | The treadmill film, the scanner, the blood-draw picture and the still figure in the water. |
| `tools/drops.cjs`, `tools/drops.py` | Photograph the places for the drops. |
| `film/` | A 21-second trailer, made in HyperFrames. Not used: the story is the thing we send. |
| `email/` | The member e-mail. |

Built with Vite and TypeScript, no framework. Type is Castoro and Public Sans, bundled. Colours and marks follow the Optimal design system.

**When things are missing:** without WebGL each place becomes one still picture. With reduced motion on, places change without the ring and nothing moves by itself. Films wait for their frames on a slow connection.

## Run it

```bash
npm install
npm run dev      # http://localhost:5287
npm run build    # type-checks, then writes dist/
```

Add `#name` to open a place directly, for example `#menopause` or `#iv`.

## The question

`src/wish.ts` adds a twenty-fifth place just before the drops. Members don't see it yet: a static site can't save answers, so it waits for `https://www.beoptimal.ca/api/year-wish`. Until then:

- `?ask` in the address shows it as a preview that sends nothing, for example `/?ask#wish`.
- Set `LIVE = true` in `src/wish.ts` and publish to switch it on for everyone.
- `VITE_WISH_URL=<address> npm run dev` points it at a test server.

It sends the answer with a random key made in the browser, and an email only if the person adds one. It says "Got it." only once the server confirms. The draft is kept in `sessionStorage` until the tab closes.

## Publish it

The site is the `gh-pages` branch, which holds the contents of `dist/`. `bash tools/publish.sh` builds and pushes it.

## Notes

- People shown are models or generated, not patients. The conversation and all the results shown are samples.
- Music: "safikanov", under the Pixabay content licence.

## Review page

`public/review/` (live at `/review/`) puts the story and the email on one page for the team. Rebuild it with `python3 tools/review.py <folder with phone-<id>.jpg pictures of the pages that changed>` after the pages or the email change.

# Your year with Optimal, 2026

An interactive year in review for the members of Optimal, a clinic in Barrie, Ontario. Twenty-three full-screen places, one for each thing the clinic built, opened or learned in 2026, and what comes next.

**Live:** https://optimal-research-team.github.io/optimal-2026/

## How it works

- **Tap to go on.** Every tap drops a stone. The next place opens inside the ring, from exactly where you touched, and its words surface as the ring reaches them. The left third of the screen goes back.
- **Drag to play.** Every place answers a finger: wipe fog off a lake, pull a door open, turn the moon, fill seven glasses, open a birch into its rings. Left alone, each one plays itself.
- Arrow keys, the wheel and the two on-screen arrows work too. Sound is off until asked for.
- The card on the second-last page is drawn on the visitor's own device. Nothing is sent or stored, and the page has no analytics, cookies or forms.

## Architecture

| File | What it does |
| --- | --- |
| `src/stage.ts` | One WebGL2 canvas and one shader. It draws two places at once and the ring between them, with the ripples, the water lens and the drops worked out from the clock, so any moment can be drawn on its own. |
| `src/places.ts` | The 24 places: words, picture, and what each one does by itself and under a finger. |
| `src/main.ts` | Moving between places, gestures, keyboard, the progress marks. |
| `src/kit.ts`, `src/dots.ts`, `src/card.ts`, `src/sound.ts` | Helpers, the 700 dots, the share card, the music and drips. |
| `src/style.css` | Phone first, with a wide layout above an aspect ratio of 82:100. |
| `public/m/` | Pictures, short films and film frames, each in a tall and a wide cut. |
| `tools/` | The scripts that cut those pictures from the clinic's own artwork. |
| `src/beads.ts` | The ending: eighteen drops of water that fall, pile up and can be thrown. Each one holds a place and opens it. |
| `src/inside.ts` | "Step inside": opens the live 3-D clinic (`optimal-clinic-iso-site`) over the December page, only when asked. |
| `tools/mini.cjs`, `tools/mini.py` | Film a day in the clinic model with a camera that never moves, and cut it into a loop. |
| `tools/rings.cjs`, `tools/ringfilm.py` | Draw the dashboard's tree rings on their own. |
| `tools/door.py`, `tools/door_frames.py` | Render the front door in Blender, a degree and a half at a time. |
| `tools/runner.py`, `tools/polish.py` | The treadmill film, the scanner, the blood-draw picture and the still figure in the water. |
| `tools/drops.cjs`, `tools/drops.py` | Photograph the places for the drops. |
| `film/` | The trailer, made in HyperFrames. |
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

## Publish it

The site is the `gh-pages` branch, which holds the contents of `dist/`. `bash tools/publish.sh` builds and pushes it.

## Notes

- People shown are models or generated, not patients. The conversation shown is a sample.
- Music: "safikanov", under the Pixabay content licence.

## Review page

`public/review/` (live at `/review/`) puts the story, the email and the trailer on one page for the team. Rebuild it with `python3 tools/review.py <folder with phone-<id>.jpg pictures>` after the pages or the email change.

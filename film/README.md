# The trailer

20.8 seconds, no words but 2026 and the logo, in 9:16 and 16:9. It runs on the story's own water, places and drops (`src/stage.ts`, `src/beads.ts`), driven by the film's clock, so every frame is worked out from the time alone.

- `src/film.ts`: the cut. Places open on the beat of the music.
- `build.py <folder with the clips>`: puts together `tall/` and `wide/`, two HyperFrames projects (not in git).
  With `CLINIC=<folder of frames from tools/mini.cjs>` it also puts in the day in the clinic; without it, the frames already there are kept.
- `plink.py`: the water note under the first drop.
- Render: `cd film/tall && npx hyperframes render --output ../renders/optimal-2026-9x16.mp4 --fps 30`

Music: "Documentary", AtlasAudio, Pixabay Content License (free for commercial use, no credit needed), from 72.96 s. It is registered with YouTube Content ID: if YouTube claims it, clear the claim with the licence certificate from the track page.
Not published anywhere since December 23, 2026: the email opens the story itself.

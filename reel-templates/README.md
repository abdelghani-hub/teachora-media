# Reel templates (animation-studio plugin)

Folders = finished Teachora Reels (score.js timeline, song.js music, film.js picture,
index.html, assets/cover.png = listing image 1). `Baloo2.ttf` = brand font.
- `ten-frames-reel`, `tally-marks-reel`, `dice-dots-reel`: concept A "single clip card" (marimba, 120 BPM).
- `dice-flash-challenge`: concept B "flash challenge game show" (chiptune, 140 BPM, Shots.film transitions).
- `ts0005-base-ten-spot-the-mistake`: concept C "spot the mistake" detective (boom-bap, 92 BPM, magnifier, graph paper).
- `ts0006-beginning-sounds-mystery-zoom`: concept D "mystery zoom reveal" (afrobeats, 108 BPM, camera inside the picture, sliding doors; card pictures = Fluent Emoji flat SVGs, MIT, from npm `@iconify-json/fluent-emoji-flat`).
- `ts0007-winter-addition-this-or-that`: concept E "this or that" (snowy lo-fi, 90 BPM, card on strings over a clothesline, two answer mittens, snowball knock-off, clothespin bite, frost freeze-frame, lens splat; real cards A8/B2/B4 drawn in canvas with Fluent Emoji).
- `ts0008-syllable-snow-globe-sort`: concept "clap it & sort it" (stomp-clap folk, 104 BPM, card flips, syllable handclaps, toss into snow globes).
- `ts0009-cvc-vowel-slot-machine`: concept "vowel slot machine" speed read vs a bell (disco-funk, 118 BPM, reels with motion blur, lever, fuse timer, clothespin + coin shower, iris + whip transitions). Note: engine `strings`/`brassNote` return {L,R} → use `bus.addStereo(x.L, x.R, t, g)`; `verify` only reads out/<folder>.mp4, so copy the re-encoded file there to verify it.

- `ts0012-sentence-scramble-cocoa-race`: concept "cozy cocoa unscramble" (bossa nova, 104 BPM, word tiles arc into dashed slots, capital/period rings, cocoa-mug marshmallow timer + spoon clink; transitions fog, cocoa pour, row slide, polka dots, icing drip). Note: verify needs a visible hit (flash/punch) on every 'av' marker; a squash alone was not detected.
- `ts0010-teen-numbers-penguin-count-along`: concept "story mini-scene + count-along" (ice-rink swing jazz, 112 BPM, Pip the penguin kicks snowballs into ten frames, vibes note per landing, puzzle snap, skating timer track + ice crack; transitions skate-wipe, diamond, tilt-up, cell zoom, blinds). Note: there is no `I.metal` export, use `I.hat(true)` + a high `I.bell` for a ride.
- `ts0013-valentine-mailbox-mystery`: concept "valentine mailbox mystery" (sweetheart synth-pop, 124 BPM, mailbox slam + flag, envelopes open to real cards, count-on hop arcs, clothespin from below, candy-heart timer + wax seal; transitions heart iris, mail-slot squash, heart confetti, stamp tear, card flip). Note: a flip/squash transition that changes the picture before a sync beat makes verify see the cut early: close onto a solid colour before the beat and open the new scene ON the beat.
## THE VARIETY RULE (seller's request 2026-12-10)
Same brand, never the same Reel. Keep only the identity: Cubes & Soleil colours
(navy #1B2F43, cream #FFF6E7, yellow #FFC93C, coral #EF5B5B, teal #1A9A8C, blue #306DB6,
green #3D9E50, purple #6A4C94), Baloo 2 + Caveat, the TEACHORA STUDIO sun signature at the end.
Everything else must CHANGE from the last 3 posted Reels (read `style` in queue.json `posted`):
- **Concept** (pick one not used in the last 3): flash challenge / game show · "spot the mistake"
  (a wrong answer is clipped, buzzer, kids fix it) · speed round against a timer · "this or that"
  (two cards, which is right?) · mystery reveal (zoom in on part of a card, guess, zoom out) ·
  teacher-tip countdown ("3 ways to use clip cards") · before/after (messy center → organised) ·
  "can you beat the kids?" quiz · beat-synced card montage with counting chant · story mini-scene
  (a character solves cards) · sort it (items fly into the right group) · ASMR-style clip & pin.
- **Music**: change genre and tempo (Genre packs: lofi, chiptune, orchestral, edm, afrobeats,
  boombap; or own instruments) and change the SFX palette.
- **Motion**: change transitions (Shots.film: cut, flash, whip, push, zoom, iris, irisIn, paper,
  wipe), camera (push, pan, shake, handheld), the way items appear (pop, tumble, slide, draw-on,
  stamp, flip, typewriter), the background treatment and the colour of each section.
- **Interaction** (always at least one): pause-and-answer moment, countdown/timer, "comment your
  answer/score", "save this for Monday", "tag a teacher friend", a question on screen before the reveal.
- First 1–2 s must hook with movement + a question; ≤ 22 s; text inside the 9:16 safe area
  (y 221–1498, x 60–940); every hit `sync: 'av'` and `verify` must say "in sync".
Record the new Reel's `style` (concept, genre, motion, colors) in queue.json.

## Recipe
1. Load `animation-studio:animation-studio`; scaffold `node <skill-dir>/scripts/new-project.js /home/claude/<name> --format 9:16`.
2. Write NEW score.js / song.js / film.js for the chosen concept (use these folders only as code
   examples: helpers like box/circle/txt/sun/dotPaper, the end-card signature). `mkdir assets`,
   copy Baloo2.ttf; add listing image 1 as assets/cover.png if available (else skip the cover shot).
3. Facts (cards, levels, pages, answers) only from the product's launch sheet. FREE stamp only for
   free products; paid → "NEW ON TPT".
4. `LUFS=-13 node song.js` → `render.js sheet` (look at it, fix overlaps) → `video` (background) →
   `mux` → `verify` ("in sync").
5. Re-encode: `ffmpeg -i out/<name>.mp4 -c:v libx264 -preset veryfast -crf 22 -pix_fmt yuv420p -profile:v high -c:a aac -b:a 160k -ar 48000 -movflags +faststart reels/<id>.mp4`
6. Copy the 4 source files + cover into `reel-templates/<id>/` so future runs can see it.

# Reel templates (animation-studio plugin)

Each folder holds the 4 source files of a finished 19 s, 9:16 Teachora Reel
(score.js = timeline, song.js = music, film.js = picture, index.html) plus
`assets/cover.png` (listing image 1 of the product, 1092 px).

## Make a new Reel for another product
1. Load the `animation-studio:animation-studio` skill, then scaffold:
   `node <skill-dir>/scripts/new-project.js /home/claude/<name>-reel --format 9:16`
2. Copy the closest template's score.js, song.js, film.js, index.html into it,
   `mkdir assets`, copy `reel-templates/Baloo2.ttf` to `assets/Baloo2.ttf`.
3. Cover: put listing image 1 at `assets/cover.png` if you can get it
   (Drive folder of the product). If you can't, set `COVER = null` handling:
   the product scene then shows only the pills, which is fine.
4. Change the data: hook words ("IS IT x OR y?"), the card drawing (what
   appears one item per note), choices (right answer + 2 real mistakes, as on
   the product's close-up image), the caption under the card, the pills
   (cards / levels / pages), the end-card title, and the end colour
   (one brand colour per Reel: teal, purple, blue, green or coral).
   For a PAID product replace the FREE stamp with "NEW" and "on TPT" stays.
5. `LUFS=-13 node song.js`, `node engine/render.js sheet 0 19 20 5` (look),
   `node engine/render.js video` (background, ~1 min), `mux`, `verify`
   (must say "in sync").
6. Re-encode for upload:
   `ffmpeg -i out/<name>-reel.mp4 -c:v libx264 -preset veryfast -crf 22 -pix_fmt yuv420p -profile:v high -c:a aac -b:a 160k -ar 48000 -movflags +faststart reels/<id>.mp4`

Card facts (numbers, levels, page counts) must come from the product's
launch sheet in the TPT project, never invented.

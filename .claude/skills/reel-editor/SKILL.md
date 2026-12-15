---
name: reel-editor
description: Edit vertical talking-head short videos (Instagram Reels, TikTok, YouTube Shorts) in the "infographic reel" style - word-by-word pop captions with yellow keywords/numbers, animated overlays top-left (step badges, titles, cut-out product/food images with glow, counting kcal/price numbers, arrows, red X, pill labels, checklists, before/after), jump cuts, punch-in zooms and B-roll. Use when the user uploads raw footage and wants a reel edited, captioned, or styled like a reference video.
---

# Reel editor (Remotion + ffmpeg + faster-whisper + rembg)

Project: `/home/user/video-studio`. Canvas 1080x1920, 30 fps. Everything is data-driven:
one JSON per video in `projects/`, rendered by `scripts/render.sh`.

## Workflow
1. **Inspect footage**: `ffprobe`; contact sheet: `ffmpeg -i in.mp4 -vf "fps=1/3,scale=270:-1,tile=6x4" -frames:v 1 sheet.jpg`, then look at it.
2. **Normalize**: `scripts/prep_video.sh raw.mov public/<name>_prep.mp4` (crop 9:16, 30 fps, loudnorm -14 LUFS).
3. **Jump cuts** (optional, usually yes for talking head): `scripts/cut_silence.sh public/<name>_prep.mp4 public/<name>.mp4` (args: noise dB, min pause).
4. **Transcribe** the CUT video: `python3 scripts/transcribe.py public/<name>.mp4 projects/<name>_words.json --lang de`.
   Whisper splits German numbers ("1 .100" -> merge to "1.100"); fix misheard words by hand; set `"highlight": true` on keywords (numbers are auto-yellow).
5. **Assets**: product/food photos -> `python3 scripts/cutout.py img1.jpg img2.jpg --out public/assets` (transparent PNG).
   B-roll clips go in `public/` as well.
6. **Write `projects/<name>.json`**: `{video, durationInSeconds, words, overlays, zoomPunches, captionY}`.
   Time overlays to the word timestamps: an overlay appears on the word that names it.
7. **Render**: `scripts/render.sh projects/<name>.json out/<name>.mp4`. Check 3-4 frames as a tile before handing over.

## Overlay types (`src/types.ts`; x/y in px on 1080x1920; times in seconds)
- `badge` {text, color yellow|red|green} - e.g. "SCHRITT 1 / 5", "VORHER", "NACHHER", "DAS ZIEL"
- `title` {text, size} - white bold headline under the badge, e.g. "Ölspray statt Öl"
- `image` {src, w, glow?: css color, dim?: bool} - cut-out PNG, springs in; dim = greyed "before" state
- `number` {from?, to, suffix, color, size, strike?} - counts from->to, neon glow ("-200 kcal", "622 kcal")
- `label` {text, size, color, pill?: bg color, serif?: italic} - small facts ("+8 g Ballaststoffe" with pill "#2BC44E")
- `arrow` {length, color} - draws downward (before -> after)
- `cross` {size} - red X over the "bad" item
- `checklist` {items} - yellow "?" boxes for "Schritt 1..5" teasers in the hook
- `broll` {src, trimBefore?} - full-screen cutaway (speaker audio keeps running)

## Style rules (from the reference)
- Hook in first 2 s: final result + big number (e.g. dish image + "620 kcal" green) and a checklist teaser.
- Info lives in the LEFT ~40% (x 30-420, y 280-1150); captions centered-right at `captionY` ~0.47 so the face stays free.
- Captions: 1-2 words per chunk, Montserrat 800, white, numbers/keywords yellow, pop-in.
- Colours: green = good/target, red = bad/old, yellow = steps & highlights. Strike/dim the old value.
- Each step: badge + title stay, images/numbers pile up below as he speaks; clear everything at the next step.
- End with a before/after recap (VORHER dim + red number -> arrow -> NACHHER glow + green number + pills).
- `zoomPunches` (1.12x) on emphasis moments every 5-10 s; B-roll for the CTA/joke at the end.
- Keep overlays big enough for a phone: titles >= 48 px, labels >= 26 px.

## Extending
Components: `src/components/Overlays.tsx`, `Captions.tsx`, `src/Reel.tsx`, colours in `src/theme.ts`.
Fonts are local in `public/fonts` (the render browser has no internet). Live preview: `npx remotion studio`.
Never reuse other creators' footage, faces or branded images in published output; use the user's own material.

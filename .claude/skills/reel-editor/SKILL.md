---
name: reel-editor
description: Edit vertical talking-head short videos (Instagram Reels, TikTok, YouTube Shorts). Two looks - "classic" infographic (word-pop captions with yellow keywords, step badges, cut-out food images, counting kcal numbers, arrows, red X, checklists) and "premium" testimonial (gold hook headline, gold serif-italic caption words and quotes, gold-framed client clips and before/after photos that dim the speaker, avatar name tag, big weight numbers, animated follow button). Jump cuts, punch-in zooms, B-roll. Use when the user uploads raw footage and wants a reel edited, captioned, or styled like a reference video.
---

# Reel editor (Remotion + ffmpeg + faster-whisper + rembg)

Project: `/home/user/video-studio`. Canvas 1080x1920, 30 fps. Everything is data-driven:
one JSON per video in `projects/`, rendered by `scripts/render.sh`.

Two looks are built in - pick one per reel (or ask the user):
- **classic / infographic** (yellow-green-red, steps, kcal numbers): food/fitness tips. Rules in "Style rules" below.
- **premium / testimonial** (gold, serif-italic quotes, framed client clips): client stories, coaching, before/after. Rules in "Premium style" below.

## Workflow
0. **Reference reel given?** `scripts/analyze_reference.sh ref.mp4 /tmp/ref` -> look at the sheets, note fonts, colours, positions, timing.
   Use it only to learn the style; never put the reference's footage, people or branding into the output.
1. **Inspect footage**: `ffprobe`; contact sheet: `ffmpeg -i in.mp4 -vf "fps=1/3,scale=270:-1,tile=6x4" -frames:v 1 sheet.jpg`, then look at it.
2. **Normalize**: `scripts/prep_video.sh raw.mov public/<name>_prep.mp4` (crop 9:16, 30 fps, loudnorm -14 LUFS).
3. **Jump cuts** (optional, usually yes for talking head): `scripts/cut_silence.sh public/<name>_prep.mp4 public/<name>.mp4` (args: noise dB, min pause).
4. **Transcribe** the CUT video: `python3 scripts/transcribe.py public/<name>.mp4 projects/<name>_words.json --lang de`.
   Whisper splits German numbers ("1 .100" -> merge to "1.100"); fix misheard words by hand; set `"highlight": true` on keywords (numbers are auto-yellow).
5. **Assets**: product/food photos -> `python3 scripts/cutout.py img1.jpg img2.jpg --out public/assets` (transparent PNG).
   B-roll clips go in `public/` as well.
6. **Write `projects/<name>.json`**: `{video, durationInSeconds, words, overlays, zoomPunches, captionY}`.
   Time overlays to the word timestamps: an overlay appears on the word that names it.
7. **Render**: `scripts/render.sh projects/<name>.json out/<name>.mp4 [Reel|Transformation]`. Check 3-4 frames as a tile before handing over.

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

## Premium overlay types (`src/components/Premium.tsx`)
Rich text: `*word*` = gold, `\n` = line break. Put `\u00a0` before a trailing "…" so it doesn't wrap alone.
- `headline` {text, y?=130, size?=92} - centered hook at the top, Inter 900 caps: `"Das wird dich\njetzt *triggern.*"`. Use with `topShade` ~0.55.
- `card` {src (mp4 or image), header?, tag?, w?=620, h?, x?, y?=230, audio?, trimBefore?, dim?=0.55, hideCaptions?=true}
  gold-framed clip, slides in from the right, dims the speaker. `header` = small spaced gold line above ("Aus unserem Gespräch"),
  `tag` = pill at the bottom ("Vorher" / "Nachher"). `audio: true` plays the clip's sound and mutes the speaker meanwhile. Captions hide while a card is up.
- `quote` {text, y?=1290, size?=74} - serif italic „…" (marks added automatically) under the card, key words `*gold*`. One quote per sentence the client says.
- `number` with `color: "white", suffixColor: "gold", center: true, noGlow: true, size: 150` - big weight on the card ("117 kg").
- `person` {src, name, info?, sub?, x, y, size?=190} - round avatar with gold ring, "ANDRE **48**", spaced "UNTERNEHMER". Show on the word that names the person.
- `points` {items: [{text, at}], header?, x?=90, y?=260, size?=54} - result list with gold check circles; each line pops in at `at` (project seconds) as it is said. Prefer this over a photo card for spoken results.
- `follow` {handle, sub?, avatar?, y?=1440, clickAt?=0.9} - profile pill, a cursor clicks "Folgen" -> "Gefolgt ✓" (CTA mid-reel or at the end).
- `broll` now also takes `audio: true` (mutes the speaker meanwhile).

## Premium style (testimonial look)
- Project: `"captionStyle": "premium", "captionY": 0.6, "topShade": 0.55`. Gold `#D8B46A`, white, dark; no yellow/green/red.
- Captions: 1-2 words, Inter 800 60 px white, calm fade. Set `"highlight": true` on emotional/key words - they turn into big gold serif italic
  ("*selbstständig*", "*Disziplin*"). Numbers are NOT auto-coloured here; mark them by hand. About 1 gold word per sentence, not more.
- Structure (≈60-80 s): hook headline 0-3 s -> introduce client (`person` tag on his name) -> problem in his words (cards with his clip +
  quotes, "Vorher" photo card) -> big number on the card -> turning point -> result / "Nachher" card -> CTA (`follow`, gold word "mehr *Disziplin*").
- Client clips: prep them with `scripts/prep_video.sh` too; trim with `trimBefore`; transcribe them separately for the quote text.
- Zoom punches every 5-10 s on the speaker parts; no punches while a card is up.
- Test the whole look: `scripts/make_demo_assets.sh && scripts/render.sh projects/demo_premium.json out/demo_premium.mp4`.

## Transformation reel (photos only, no talking head) - `src/Transformation.tsx`
For client before/after posts in the user's story design (white background, red = before, green = after, ✕/✓ bullet lists, handle at the bottom).
Props JSON `{handle, music?, scenes: [...]}`; each scene has `dur` (s); scenes whip in from the right. Titles: `*word*` = accent colour, `\n` = new line, long titles auto-shrink.
- `hook` {kicker, title, before, after} - both photos side by side with VORHER / JETZT.
- `card` {tone red|green, kicker, title, photo, tag ("VOR 1 MONAT" / "JETZT"), points[], focus?} - bullets pop in one by one.
- `compare` {kicker, title, before, after} - slider wipes from before to after.
- `cta` {title, sub, photo?} - pulsing handle button.
Photos: if the user sends finished story graphics, crop the photo out of the card (1080x1920 story: box ≈ 236,380 → 844,1190); fix phone photos with `ImageOps.exif_transpose`.
Client photos go in `public/<client>/` and stay out of git (privacy). Render: `scripts/render.sh projects/x.json out/x.mp4 Transformation`.
Example: `projects/ilir_transformation.json`. No music is rendered by default - the user adds a trending sound in Instagram.

## Style rules (classic, from the first reference)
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
Fonts are local in `public/fonts` (Montserrat, Inter, Instrument Serif italic; copy more from `node_modules/@fontsource/*`) (the render browser has no internet). Live preview: `npx remotion studio`.
Never reuse other creators' footage, faces or branded images in published output; use the user's own material.

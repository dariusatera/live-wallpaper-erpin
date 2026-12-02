---
name: spine-live-wallpaper
description: >-
  Build or extend an interactive Spine 2D character live wallpaper (HTML +
  spine-player, tap/pinch/pat/drag-food reactions, per-action animation
  families, multi-language voice pools, Indonesian subtitles in a manga speech
  bubble) for ANY character and ANY asset pack. Use when starting a new
  character wallpaper, adding a reaction, wiring or re-mapping voice lines,
  adding subtitles/translations, cutting short vocal clips with ffmpeg, or when
  a reaction's animation/voice does not match the gesture.
---

# Spine 2D Character Live Wallpaper — Generic Runbook

This skill is character-agnostic. The reference implementation is a Trickcal-style
chibi (`chibi_light_mage_live_wallpaper.html` + `<char>/assets/`), but every rule
below works for any Spine 4.x character with any voice pack.

**Read in this order:** this file → `references/asset-audit.md` (Step 1) →
`references/reaction-mapping.md` (Steps 3-4) → `references/verification.md` (Step 6).

If the repo also ships a character-specific skill (for example
`.agents/skills/<character>-live-wallpaper/SKILL.md`), read that one as well: it
holds the rig/skin/voice specifics (mesh weights, skin `pma` flags, calibrated
anchors) that this generic runbook deliberately leaves out.

The single biggest source of user revisions is **a voice line whose meaning does
not match the gesture**, closely followed by **a sound made of several unrelated
clips stacked together**. Steps 2 and 4 exist to prevent exactly that.

## 0. Before writing code

1. Find the entry point (`*.html`) and the asset root (`<char>/assets/`, voice in
   `<char>/assets/voice/<lang>/`). Never invent paths — list them first.
2. If the repository already has `REACTION_FAMILIES`, `ANIM_VOICE_MAP` and a
   subtitle table, you are *extending*; read those three structures fully before
   editing, and keep their existing shape.
3. Identify the animation naming scheme (e.g. `Happy_1..19`, `Surprise_1..7`).
   Group by prefix — that grouping is what becomes a reaction family.

## 1. Audit assets first (never guess)

Run `scripts/audit-voice.sh <voice-root>` to list every key with its duration,
and dump the animation list from the running page (see
`references/asset-audit.md`). Write both lists to `docs/asset-inventory.md`.

Rules:
- A key name is **not** a meaning (`Affinity6` can be a joke about elves, `Die1`
  can be a line about low blood sugar). You must obtain the real text (official
  dialogue list, wiki, store page, fan transcript) before assigning it.
- Record duration per key. A line longer than the animation hold gets cut by the
  next reaction; know this before choosing.
- Mark entries whose text you could not confirm as `UNKNOWN` and keep them out of
  every pool until confirmed.

## 2. Scaffold the wallpaper (only for a new character)

- `spine-player.js`/`.css` vendored locally; no CDN.
- Skin bundles for `file://` (`pma` flag per atlas), lazy-loaded.
- Viewport + foot anchors calibrated so soles sit on the platform; shadow tracks
  `Foot_L`/`Foot_R`.
- One `player` instance, `play()` after every `setAnimation()`.

## 3. Reactions: one family per gesture

Every gesture owns an animation family **and its own voice pool**. Families rotate
deterministically (a per-family cursor), never `Math.random()`.

```js
const REACTION_FAMILIES = {
  puji:  { names: ['Happy_1', …], voice: ['<key>', …] },
  kaget: { names: ['Surprise_1', …], voice: [], sfx: 'startle' },
  // …
};
```

- A voice key may appear in **only one** family unless it is semantically correct
  for both.
- Prop animations (food/tool attached at frame 0) must be followed by a cleanup
  (`clearFoodProp()` on idle and on every other reaction).
- If no line in the pack fits a gesture, **do not borrow one**. Either extend the
  pool with a short clip cut from a fitting line (§5) or leave `voice: []` and use
  a dedicated `sfx`.

## 4. Voice authoring rules (the anti-revision list)

1. **One utterance at a time.** A reaction either plays a dialogue line or a short
   clip — never both, never a line layered under a synthetic tone.
2. **Check the first 0.5 s.** Reactions read as "matching" mostly from the opening
   syllable. Reject lines that open with a topic unrelated to the gesture.
3. **Deterministic rotation.** `pool[cursor++ % pool.length]`; avoid repeating the
   same key twice in a row (`lastVoiceKey` guard).
4. **Playback hygiene:** `force` on gestures, cooldown (`~900 ms`) on continuous
   interactions, fall back to the base (skin 0) URL when a skin variant 404s, and
   stop the previous utterance before starting a new one.
5. **Never mix KR and JP files**; resolve per active language, with per-skin
   variants only for keys that actually exist on disk (`SKIN_VOICED_BASES`).
6. When the pack has no suitable line, say so explicitly and give the user 2-3
   labelled candidates (key, original text, translation, duration) **before**
   wiring one in. One round of choosing beats five rounds of re-mapping.

See `references/reaction-mapping.md` for the per-gesture table format to keep in
the repo.

## 5. Cutting a short clip from a real line (better than a synth tone)

When a gesture needs a gasp/yelp/squeal that the pack does not ship as its own
file, cut the opening of a line that already sounds right:

```bash
# find phrase boundaries first
ffmpeg -i in.ogg -af "silencedetect=noise=-30dB:d=0.06" -f null -
# then trim + loudness-match (see scripts/extract-voice-clip.sh)
scripts/extract-voice-clip.sh in.ogg out.ogg 0 0.34 -12
```

- Keep the clip 0.3-1.0 s, fade edges, normalise to ~-12 dB RMS with a limiter.
- Store per language (`Voice_<Char>_Startle1.ogg` in `kr/` and `jp/`).
- Rotate several cut clips instead of repeating one.
- Document the source key in a comment next to the pool so the next agent knows
  where the audio came from.

## 6. Subtitles + speech bubble

- One table `VOICE_SUBTITLES` keyed by the voice file key **including the skin
  suffix** (`Touch1_Skin2`). Fall back to the base key only if the variant text is
  genuinely identical.
- Text = Indonesian translation of the real line, casual tone, no invented lines.
  Keys you cannot translate stay out of the table (no subtitle > wrong subtitle).
- Show on play, hide on `ended`/`error`/stop, plus a safety timeout.
- Bubble style: rounded panel, 2 px "ink" border, small tail pointing at the
  character; position it from the **top-of-head bone** (`Character_Pat`-style) so it
  floats above the head and never covers the face. Clamp to the viewport and shift
  the tail when clamped. Update the position every frame while visible.
- For sound-only reactions, render a short bubble (`Hah—?!`) with its own timeout.

## 7. Verify without hearing anything

You cannot evaluate audio. Verify what is measurable, then hand the audio decision
to the user:

1. `scripts/check-html-syntax.mjs <file.html>` → 0 script errors.
2. Every referenced voice key resolves to an existing file (build the URL list and
   `test -f` each; also try the JP folder).
3. In the running page: trigger the reaction and assert the loaded `Audio.src`
   file name, `paused === false`, `duration > 0`, bubble text, and that the two
   never overlap (`currentVoiceAudio` cleared before the clip starts).
4. Measure geometry numerically (`getBoundingClientRect()` vs bone screen
   position) instead of trusting a screenshot.
5. If the preview tab is backgrounded (`document.hidden === true`), rAF and Spine
   init may stop; say so and verify at file/asset level rather than claiming the
   visual was seen.

Details and code snippets: `references/verification.md`.

## 8. Ship

- Commit in small, single-purpose commits with a message stating *why* the mapping
  changed.
- Re-verify the syntax check after the last edit, then report what was checked and
  what was **not** (especially: "I did not hear the audio").

## Definition of done

- [ ] Every gesture maps to a family whose animations and voice belong to it.
- [ ] No pool contains a line with unconfirmed text.
- [ ] No reaction plays two utterances at once.
- [ ] Rotation is deterministic and documented.
- [ ] Subtitle table covers every key used at runtime (checked programmatically).
- [ ] Bubble sits above the head and inside the viewport at any head position.
- [ ] Syntax check passes; asset URLs return 200; audio state asserted in-page.
- [ ] Remaining audio judgement explicitly left to the user.

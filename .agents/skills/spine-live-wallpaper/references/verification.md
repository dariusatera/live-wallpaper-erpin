# Step 7 — Verification without hearing the audio

You cannot listen. Verify everything measurable, then state plainly that the
audio judgement is the user's.

## 7.1 Static checks

```bash
node .opencode/skills/spine-live-wallpaper/scripts/check-html-syntax.mjs chibi_light_mage_live_wallpaper.html
```

Must print `errors: 0` (it extracts every `<script>` and compiles it).

## 7.2 Every voice URL exists

```bash
grep -o "'[A-Za-z0-9_]*'" chibi_light_mage_live_wallpaper.html | sort -u   # rough key list
```

Better: in the page, build the exact URL the runtime would build and check status:

```js
const keys = Object.values(REACTION_FAMILIES).flatMap(f => f.voice || []);
const urls = keys.flatMap(k => ['kr', 'jp'].map(l =>
  `erpin/assets/voice/${l}/Voice_Erpin_${k}.ogg`));
const results = await Promise.all(urls.map(async u => ({ u, s: (await fetch(u)).status })));
results.filter(r => r.s !== 200);   // must be []
```

Also assert every key used at runtime has a subtitle (unless it is intentionally
bubble-only):

```js
const missing = [];
for (const [fam, f] of Object.entries(REACTION_FAMILIES))
  for (const k of f.voice || []) if (!VOICE_SUBTITLES[k]) missing.push(`${fam}:${k}`);
for (const [a, pool] of Object.entries(ANIM_VOICE_MAP))
  for (const k of pool) if (!VOICE_SUBTITLES[k]) missing.push(`${a}:${k}`);
missing;   // must be []
```

## 7.3 Runtime assertions after triggering a gesture

```js
triggerReaction('kaget');
// assert: currentVoiceAudio is null (no dialogue line), startle clip playing
({ startle: startleAudio?.src.split('/').pop(),
   playing: startleAudio && !startleAudio.paused,
   dur: startleAudio?.duration,
   bubble: document.getElementById('voice-subtitle').textContent });
```

Expected for a clip-only reaction: dialogue audio `null`, clip `playing: true`,
`duration > 0`, bubble shows the short exclamation. Two audible sources at once is
a bug.

For dialogue reactions: exactly one `currentVoiceAudio`, `paused === false`, and
its file name matches the expected key.

## 7.4 Geometry instead of eyeballing

Never claim a bubble/anchor "looks right" from numbers you did not take:

```js
const b = document.getElementById('voice-subtitle').getBoundingClientRect();
const top = getBoneScreenPos('Character_Pat');
({ bubbleBottom: Math.round(b.bottom), headTop: Math.round(top.y),
   gap: Math.round(top.y - b.bottom),
   inside: b.top >= 0 && b.left >= 0 && b.right <= innerWidth });
```

`gap` should equal the configured clearance (~30 px) and `inside` must be `true`
at every head position you can trigger.

## 7.5 Hidden-tab caveat

A backgrounded browser tab reports `document.hidden === true`; rAF stops and Spine
may never initialise (`Object.keys(availableAnims).length === 0`,
`getBoneScreenPos()` returns `null`). When that happens:

- say the visual/geometry check could not run in this session,
- fall back to file-level and code-level checks (URLs 200, `Audio.duration > 0`,
  syntax, table coverage),
- never report a bubble position or animation as verified.

## 7.6 Audio-side helpers (for you, not a substitute for listening)

```bash
# loudness of a clip vs the dialogue lines around it
ffmpeg -hide_banner -i clip.ogg -af volumedetect -f null - 2>&1 | grep -E "mean_volume|max_volume"
```

Aim for ~-12 dB RMS mean; peaks near 0 dB need a limiter. Report the numbers when
you claim a clip is "level-matched" — that is a measurement, not a listening test.

## 7.7 Reporting template

> Changed: <mapping/file>. Verified: syntax 0 errors, N/N URLs 200, in-page
> assertion showed `<file>` playing with `currentVoiceAudio` cleared, bubble
> `gap = 30 px`, `inside = true`. Not verified: how the audio actually sounds —
> please check `<live url>`.

Anything you did not do belongs in the last sentence.

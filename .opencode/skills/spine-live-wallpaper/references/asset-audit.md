# Step 1 — Asset audit (animations, props, voice)

Do this before touching code. Everything downstream depends on these two lists.

## 1.1 Animation inventory

Spine binary `.skel` files keep animation names as strings, but the reliable way
is to ask the runtime. With the page loaded, in a browser console (or an agent
browser `evaluate`):

```js
Object.keys(availableAnims).sort()            // every animation name
availableAnims['Eat_8'].duration              // seconds, per clip
```

Then group by prefix (`Happy_`, `Surprise_`, `Eat_`, `Present_`, `Smash_`, …).
Prefixes are the natural reaction families; write them to
`docs/asset-inventory.md`:

```md
| Family prefix | Count | Range | Loop? | Notes |
|---|---|---|---|---|
| Happy_ | 19 | 1..19 | no | jawab dipuji |
| Eat_ | 11 | 1..11 | no | Eat_8 memasang prop roti |
```

## 1.2 Prop / attachment audit

Some animations attach a sprite (bread, cake, tool) to a slot at frame 0. If a
reaction uses one of those, the prop stays visible until something clears it:

```js
// find which animations attach something that is not the default skin
const p = player;
for (const anim of p.skeleton.data.animations) {
  // inspect timelines of type 'attachment' for slot names that start empty
}
```

Rule of thumb: audit the slots whose default `attachmentName` is `null`, then run
each animation that sets one and record which slot it fills. Add a
`clearProp()` helper that nulls exactly those slots and call it on idle and at the
start of every other reaction.

## 1.3 Voice inventory

```bash
scripts/audit-voice.sh erpin/assets/voice     # keys + durations per language
```

The script also prints keys that exist in one language but not the other, and the
skin-variant key set (`*_Skin1..3`).

Save the output. Then build the meaning table — this is the step that prevents
revisions:

```md
| Key | Duration KR | Real text (source) | Meaning | Usable for |
|---|---|---|---|---|
| Affinity6 | 4.69 s | "엘프랑 요정이 뭐가 다르냐고? 종족차별 발언이야!" (namu.wiki) | joke about elves vs fairies | — |
| Affinity7 | 3.81 s | "마시멜로 50개 한번에 먹어본 적 있어? 난 있어!" | "50 marshmallows at once? I have!" | eating |
| Die1 | 3.29 s | "으윽⋯ 당 떨어져서 그래⋯" | low blood sugar | startle groan, not defeat |
```

Sources for the text: official wiki / dialogue pages, store listing, patch notes,
fan transcripts. **Never infer meaning from the key name.** Mark unresolvable
keys `UNKNOWN` and exclude them.

## 1.4 Phrase boundaries in a line

Useful when you need a fragment (a gasp, a yelp) instead of the whole sentence:

```bash
ffmpeg -hide_banner -i voice/kr/Voice_Char_Key.ogg \
  -af "silencedetect=noise=-30dB:d=0.06" -f null - 2>&1 | grep silence_
```

Lower the noise floor (`-22dB`) to find syllable gaps inside one phrase, raise it
(`-36dB`) to find only real pauses between sentences.

## 1.5 Language parity

Every language folder must contain the same keys. Diff them:

```bash
comm -3 <(ls voice/kr | sort) <(ls voice/jp | sort)
```

Mismatched keys mean a runtime 404 in one language — fix or exclude.

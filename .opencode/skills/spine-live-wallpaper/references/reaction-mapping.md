# Step 3-6 — Reaction families, voice mapping, subtitles, bubble

## 3.1 Family table (keep this in the repo)

```md
| Gesture | Family key | Animations | Voice pool | Extra |
|---|---|---|---|---|
| tap ubun-ubun | puji | Happy_1..19 | Victory1, LevelUp | heart fx |
| tap pipi | malu | Shy_1..2 | Affinity3, Affinity5 | heart fx |
| tap badan | kaget | Surprise_1..7 | (clip) Startle1..4 | bubble only |
| tap kaki | kesal | Angry_1..16 + Notmyfault_1..4 | Defeat1, Die2 | sweat fx |
| tap perut | lapar | Hungry_1..3 | Affinity2 | growl sfx |
| tepuk paha | sedih | Sad_1..17 | Die1 | sweat fx |
| drag makanan | makan | Eat_1..11 (minus prop clip) | Affinity7, Equipment | heart fx |
| drag roti | roti | silent prop clip only | Eating lines | prop cleanup |
| drag hadiah | hadiah | Present_1..3 | Board, Stage | heart fx |
| tap jidat | hantam | Smash_End_1..2 | short yelp + whimper | impact fx |
```

Fill it per character from the audit. One line per gesture, no shared pools unless
the text genuinely fits both.

## 3.2 Family shape

```js
const REACTION_FAMILIES = {
  kaget: {
    label: 'Kaget', icon: '❗', fx: 'sparkle', burst: 4,
    names: animFamily('Surprise_', 1, 7),   // available only
    voice: [],                              // no dialogue in the pack
    sfx: 'startle',                         // dedicated short clip
  },
};
```

- `names` are filtered against `availableAnims` at runtime — a missing clip must
  not break the rotation.
- `loop: true` + `holdMs` only for loopable prop animations.
- Cursor per family: `reactionCursor[key] = (cursor + 1) % list.length`.

## 3.3 Choosing a voice line — checklist

For each candidate ask, in order:

1. Does the **first 0.4 s** sound like the gesture (exclamation, sigh, giggle…)?
2. Does the rest of the line contradict the gesture (a defeat line, a stage
   announcement, a topic switch)?
3. Is the duration compatible with the reaction hold?
4. Is the line already used by another gesture? If yes, is the wording generic
   enough to justify reuse?

If a line fails (1) or (2), drop it. If every line fails, use `voice: []` plus a
cut clip (§5 of SKILL.md) and give the user the candidate list with translations.

## 3.4 Subtitles

```js
const VOICE_SUBTITLES = {
  Touch1: 'Buu~ jangan ditarik-tarik~!',
  Touch1_Skin2: 'Aduh! Rambut yang dielus Ner jadi rusak nanti!',  // skin 2 audio differs
  Spawn1: 'Pelindung Elias, ratu peri Erpin, muncul~!',
};
```

Resolution must mirror the audio path:

```js
const key = (skinIdx >= 1 && skinIdx <= 3 && SKIN_VOICED_BASES.has(base))
  ? `${base}_Skin${skinIdx}` : base;
const text = VOICE_SUBTITLES[key] || VOICE_SUBTITLES[base];
```

- Translate the confirmed text only; keep the character's tone (casual, childish,
  or haughty as appropriate).
- Show/hide helpers, with a safety timeout in case `ended` never fires:

```js
function showSubtitleText(text, audio, holdMs) { /* … */ }
function hideVoiceSubtitle() { /* … */ }
```

- Hide on `ended`, `error`, `stopVoice()`, and language change.

## 3.5 Bubble above the head

Use the bone that sits at the **top of the skull** (in the reference rig
`Character_Pat`) plus the chin bone (`Head`) for a fallback; never a fixed
`bottom` offset, because the character bobs with every animation.

```css
#voice-subtitle {
  position: fixed; z-index: 48;
  max-width: min(360px, 62vw);
  padding: 8px 14px; border-radius: 15px;
  border: 2px solid rgba(58, 40, 30, 0.62);
  background: #fffdf5; color: #2a1d16; font-weight: 600;
  transform: translate(-50%, -100%); transform-origin: 50% 100%;
  opacity: 0; pointer-events: none;
  transition: opacity .18s ease, transform .18s ease;
}
#voice-subtitle.show { opacity: 1; transform: translate(-50%, -100%) scale(1); }
#voice-subtitle::after {                       /* tail */
  content: ''; position: absolute; bottom: -8px; left: clamp(16px, var(--tail-x, 50%), calc(100% - 16px));
  width: 14px; height: 14px; margin-left: -7px; background: #fffdf5;
  border-right: 2px solid rgba(58, 40, 30, .62);
  border-bottom: 2px solid rgba(58, 40, 30, .62);
  border-bottom-right-radius: 3px; transform: rotate(45deg);
}
```

```js
function positionVoiceSubtitle() {
  const el = document.getElementById('voice-subtitle');
  if (!el || !el.classList.contains('show')) return;
  const top = getBoneScreenPos('Character_Pat');     // skull top
  const head = getBoneScreenPos('Head');             // chin fallback
  const r = stage.getBoundingClientRect();
  const x = top ? top.x : head ? head.x : r.left + r.width / 2;
  const y = top ? top.y : r.top + r.height * 0.3;
  const gap = 30;                                    // keep clear of hat/hair
  const half = el.offsetWidth / 2 + 10;
  const cx = Math.min(Math.max(x, half), window.innerWidth - half);
  const bottomY = Math.max(y - gap, el.offsetHeight + 10);
  el.style.left = `${Math.round(cx)}px`;
  el.style.top = `${Math.round(bottomY)}px`;
  el.style.setProperty('--tail-x', `${(50 + ((x - cx) / el.offsetWidth) * 100).toFixed(1)}%`);
}
```

Call `positionVoiceSubtitle()` from the render loop (cheap early return) and right
after showing. ~30 px of clearance is what keeps the bubble off the head; less
grazes the hat.

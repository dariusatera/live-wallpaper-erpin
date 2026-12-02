# Erpin — Decision log

Keep this file current. Every time a mapping, pool, or clip changes, append a
row here **in the same revision**. The log is what stops the next session from
re-litigating a decision that was already settled.

Format: date · gesture/area · change · why (the complaint that caused it).

## Pool rules distilled from the log

- A pool needs **3-4 lines with different emotional shades**, not one line
  repeated or two near-duplicates. "Monoton" is a real bug report.
- Battle lines (defeat/victory/HP) belong to battle gestures, never to a social
  gesture (scolded, petted, startled).
- One gesture = one utterance. No dialogue layered over a clip, no synth +
  real voice.
- Wire the long/dramatic variant **first** in a big family (17-20 clips), or it
  will never be seen.
- Unused animations (short pose clips) go into the idle rotation, one per entry,
  each paired with a line that matches its expression.
- **One gesture can have two code paths** (a held drag and a quick tap). Audit
  the voice pool of *both* paths. A pool that fits the held drag is no guarantee
  the quick-tap branch speaks the same language; the quick-tap branch usually
  calls a `REACTION_FAMILIES` entry, and that family's pool is a separate table.
- A "cute / flustered" label (`malu`, `shy`) is **not** a meaning. Generic
  grumbling lines ("buy me bread", "I wanna play my own way") read as a moping
  character, not as someone being pinched — even though the animation is a shy
  pose. Prefer the lines the game itself uses for that touch.

## Log

| Date | Area | Change | Why |
|---|---|---|---|
| 2025-12 | roti (bread) | bread uses `Eat_8` (attaches `Bbang`), prop cleared on idle | asked for the real bread-biting clip, not the staff pose `Bbang_1` |
| 2025-12 | roti voice | `Affinity6` removed, pool = `Affinity7` + `Stage` + `Equipment` | `Affinity6` is an elf-vs-fairy joke; "suaranya gak cocok" |
| 2025-12 | kaget (startle) | pinch lines `Touch1/Touch2` dropped | they complain about being pulled, not about being startled |
| 2025-12 | kaget | no dialogue; 4 cut clips `Startle1..4` rotating | pack has no startle line; projecting one long line felt wrong |
| 2025-12 | kaget | synth + real voice mixing removed | "suara sintetis sama suara asli jangan digabung" |
| 2025-12 | hantam | `Die1`/`Defeat1` dropped for `DutchRubEnd1` + `Die2` | those were battle-defeat lines |
| 2025-12 | subtitles | bubble above head from skull-top bone, 30 px clearance | "taruh di atas kayak bubble di manga" + "agak keatas biar gak nutupin karakter" |
| 2025-12 | idle | 13 rotations incl. `Blank_1..8`, `Close_1`, `Ottokhaji _1`, `Bbang_1` | "animasi random yang gak pernah tampil" |
| 2025-12 | sedih | rotation starts `Sad_11` (4.67 s) then `Sad_16` | the long sob sat 17th, so it never showed |
| 2025-12 | sedih voice | pool = `Die2`, `Touch1_1`, `Affinity5`, `Defeat1` | "voice sad kurang beragam, ada yang gak cocok" |
| 2026-12 | malu (pinch tap) | pool = `Touch1`, `Touch1_1`, `Touch1_2` (was `Affinity3`, `Affinity5`) | "reaksi suar saat di cubit gak sesuai, seperti gak kayak di cubit" — the held drag already used `Touch1*`, but the quick-tap branch went through `REACTION_FAMILIES.malu` and said "buy me bread"/"I wanna play my own way" |
| 2026-12 | asset audit | universal `extract-anims.cjs` + `audit-voice.cjs` added to skill; report in `docs/erpin-asset-audit-report.md` | asked whether animations, models and the JP/KR voices are as complete as the original game. Result: 105 animations identical across all 6 skins, 77 voice files per language with identical key sets, 0 missing files, all 12 voiced bases have complete `_Skin1..3` variants. Spare assets not wired: `AsideGet`, `Spawn1`, `Trickcal2` |
| 2026-12 | skill redesign | skill `spine-live-wallpaper` made character-agnostic; Erpin data migrated to `docs/erpin-*.md`; `wallpaper.config.json` added at project root | "buat ulang skill biar lebih universal" — next characters (Speaki, etc.) reuse the same skill via config |

## How to append

1. Change the code first.
2. Add a row with today's date, the area, the new value, and the user's own words.
3. If the change implies a general rule, add it under "Pool rules distilled from
   the log" so the next character's mapping inherits it.
4. Update `docs/erpin-rig-and-voice.md` with the new key list.

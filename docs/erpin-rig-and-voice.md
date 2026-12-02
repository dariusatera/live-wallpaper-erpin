# Erpin — Rig, Mesh, Skin & Voice Reference

Character-specific reference for `chibi_light_mage_live_wallpaper.html` using
Spine 4.1.08 assets in `erpin/` and voices in `erpin/assets/voice/kr/` and
`erpin/assets/voice/jp/`.

Regenerate the data sections with:

```bash
node .agents/skills/spine-live-wallpaper/scripts/extract-anims.cjs wallpaper.config.json
node .agents/skills/spine-live-wallpaper/scripts/audit-voice.cjs wallpaper.config.json
```

## Viewport & Foot Grounding Calibration

- `SPINE_VIEWPORT`: `{ x: -480, y: -20, width: 900, height: 790, padLeft: 0, padRight: 0, padTop: 0, padBottom: 0, transitionTime: 0 }`
- Calibrated sole coordinates: `FOOT_WORLD_X = 12`, `FOOT_WORLD_Y = -3.5`
  - `FOOT_FX = (12 - (-480)) / 900 = 0.5467`
  - `FOOT_FY = (770 - (-3.5)) / 790 = 0.9791`
- Shadow tracking bones: `Foot_L`, `Foot_R` (with `Root` fallback).

## Skins & Premultiplied Alpha (`pma`)

| Index | Label | Skel / Atlas | `pma` |
| :--- | :--- | :--- | :--- |
| 0 | Base | `erpin/assets/Erpin.skel` / `.atlas` | `false` |
| 1 | Skin 1 | `erpin/assets/ErpinSkin1.skel` / `.atlas` | `false` |
| 2 | Skin 2 | `erpin/assets/ErpinSkin2.skel` / `.atlas` | `false` |
| 3 | Skin 3 | `erpin/assets/ErpinSkin3.skel` / `.atlas` | `false` |
| 4 | Skin 4 | `erpin/assets/ErpinSkin4.skel` / `.atlas` | `false` |
| 5 | Skin 5 | `erpin/assets/ErpinSkin5.skel` / `.atlas` | `true` |

## Cheek Mesh & Bone Anatomy (`Face_Color`)

Inspecting `Face_Color` (`worldVerticesLength: 164`) at setup pose:
- `Character_Ball_Move` influences **65** outer-left cheek vertices (`x: -136.2 .. -20.8`, `y: 423.1 .. 553.0`).
- `Face` influences **78** bone bindings (17 face-only vertices across `x: -97.3 .. 112.6`, `y: 422.7 .. 603.0`).
- Key interactive bones:
  - Screen-left cheek (character's right): `Character_Ball_Move`, `Ball_R`
  - Screen-right cheek (character's left): `Ball_L_Root`, `Ball_L`
  - Follow-through / pat / tickle: `Head`, `Face`, `Mouth`, `Body_2`

## Idle Showcases (`IDLE_SHOWCASES`)

Rotasi deterministik; setiap entri = satu animasi pendek + satu baris suara. Semua animasi `Blank_1..8`, `Close_1`, `Ottokhaji _1`, `Bbang_1` tidak dipakai reaksi apa pun, jadi dipakai di sini (0,8–2,7 s, hanya mengubah ekspresi mata/mulut + lengan, tanpa timeline prop).

| Anim | Voice key | Arti baris |
| :--- | :--- | :--- |
| `Idle_2` | `Affinity1_1` | cari tujuan petualangan |
| `Idle_3` | `Affinity1_3` | menyombongkan diri sebagai ratu |
| `Blank_1` | `Affinity1_2` | panik lalu minta bantuan |
| `Blank_2` | `Affinity6` | menggerutu soal elf vs peri |
| `Blank_3` | `Affinity5` | ingin main bebas |
| `Blank_4` | `LevelUp` | mengajak main |
| `Blank_5` | `DeckSetting1` | malas |
| `Blank_6` | `Equipment` | mikirin beli roti |
| `Blank_7` | `Stage` | mau makan brunch |
| `Blank_8` | `Affinity2` | lapar |
| `Bbang_1` | `HeroSkill` | pose tongkat sihir |
| `Ottokhaji _1` | `Spawn2` | tawa sombong |
| `Close_1` | `Board` | langkah jaya |

## Animation-to-Voice Mapping

### Keys with `_Skin1`, `_Skin2`, `_Skin3` Variants (`SKIN_VOICED_BASES`)
`Board`, `DutchRubEnd2`, `Equipment`, `HeroSkill`, `HeroUpgrade`, `LevelUp`, `Touch1`, `Touch1_1`, `Touch1_2`, `Touch2`, `Touch2_1`, `Touch2_2`.

### Animation Mapping (`ANIM_VOICE_MAP`)
- `Touch_Idle`: `Touch1`, `Touch1_1`, `Touch1_2`
- `Touch_End`: `DutchRubEnd1`, `DutchRubEnd2`
- `Pat_Idle`: `Touch2`, `Touch2_1`, `Touch2_2`
- `Pat_End`: `Affinity1_1`, `Affinity1_2`, `Affinity1_3`, `DutchRubEnd1`
- `Tickle_Idle_1`: `Touch2_1`, `Touch2_2`, `Touch1_2`
- `Tickle_Idle_2`: `Touch2_2`, `Touch1_1`, `Touch2`
- `Tickle_End`: `Victory1`, `Affinity4`, `DutchRubEnd2`
- `Shy_1`: `Touch1`, `Touch1_1`, `Touch1_2` (tap cepat di pipi = cubitan gemas; `Affinity3`/`Affinity5` adalah rengekan minta roti / pengin bebas, bukan reaksi cubitan)
- `Happy_1`: `Victory1`, `Victory2`, `LevelUp`, `HeroUpgrade`, `Affinity4`
- `Surprise_1`: tanpa dialog. `playStartleYelp()` memutar `Voice_Erpin_Startle1..4.ogg` BERGANTIAN (potongan awal dari `DutchRubEnd1` "아!", `Touch1` "뿌에엥", `Die1` "으윽", `Touch2` "뭐야"), loudness ~-12 dB RMS, plus balon "Hah—?!" / "Buu—?!" / "Aduh—!" / "Hah?".
- `Angry_1`: `Defeat1`, `Defeat2`, `Die1`, `Die2`
- `Eat_1`: `Affinity7`, `Equipment` (`Affinity6` dibuang: itu lelucon elf vs peri, bukan soal makan)
- `Bbang_1`: `HeroSkill`, `AsideUpgrade`, `Trickcal1`
- `Present_1`: `Board`, `DeckSetting1`, `DeckSetting2`, `Stage`
- `Smash_End_1`: `HeroSkill`, `Trickcal2`, `Victory2`
- `Skin_Change`: `Board`, `DeckSetting1`, `DeckSetting2`, `Equipment`

Urutan rotasi `sedih` sengaja dimulai `Sad_11` (4,67 s, isakan/goyang paling panjang) lalu `Sad_16` (1,6 s) sebelum `Sad_1..17` sisanya, supaya varian panjang tidak terkubur di urutan ke-17.

Durasi varian penting: `Sad_11` 4,67 s · `Sad_16` 1,6 s · `Smash_End_2` 4,27 s · `Eat_3` 2,67 s · `Blank_3` 2,67 s · `Idle_*` 2,67 s.

### Spare voice assets on disk (not currently wired)

| File | Why it is spare | Easy future use |
| :--- | :--- | :--- |
| `Voice_Erpin_AsideGet` | no reaction uses item pickup | add "receive item" reaction |
| `Voice_Erpin_Spawn1` | code uses `Spawn2` | wire to `Idle_1` or spawn-on-load |
| `Voice_Erpin_Trickcal2` | `Smash_End_1` pool uses `Trickcal1` | rotate with `Trickcal1` in `Smash_End_1` pool |

### Voice inventory summary

- Korean: 77 files, all loadable.
- Japanese: 77 files, identical key set to Korean.
- 12 voiced bases carry complete `_Skin1`/`_Skin2`/`_Skin3` variants in both
  languages.
- 0 code-referenced keys missing from disk in either language.

Full report: `docs/erpin-asset-audit-report.md`.

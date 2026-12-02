# Trickcal Erpin Rig, Mesh, Skin & Voice Reference

Reference values calibrated for `chibi_light_mage_live_wallpaper.html` using Spine 4.1.08 assets in `erpin/` and voices in `assets/voice/kr/` and `assets/voice/jp/`.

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
- `Shy_1`: `Affinity2`, `Affinity3`, `Affinity5`
- `Happy_1`: `Victory1`, `Victory2`, `LevelUp`, `HeroUpgrade`, `Affinity4`
- `Surprise_1`: `Spawn1`, `Spawn2`, `AsideGet`
- `Angry_1`: `Defeat1`, `Defeat2`, `Die1`, `Die2`
- `Eat_1`: `Affinity6`, `Affinity7`, `Equipment`
- `Bbang_1`: `HeroSkill`, `AsideUpgrade`, `Trickcal1`
- `Present_1`: `Board`, `DeckSetting1`, `DeckSetting2`, `Stage`
- `Smash_End_1`: `HeroSkill`, `Trickcal2`, `Victory2`
- `Skin_Change`: `Board`, `DeckSetting1`, `DeckSetting2`, `Equipment`

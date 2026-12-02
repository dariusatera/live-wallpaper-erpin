# Erpin — Reaction Mapping

The per-gesture table for `chibi_light_mage_live_wallpaper.html`. The generic
framework lives in
`.agents/skills/spine-live-wallpaper/references/reaction-mapping.md`.

## Family table

| Gesture | Family key | Animations | Voice pool | Extra |
|---|---|---|---|---|
| tap ubun-ubun | puji | Happy_1..19 | Victory1, Victory2, LevelUp, HeroUpgrade, Affinity4 | heart fx |
| tap pipi | malu | Shy_1..2 | Touch1, Touch1_1, Touch1_2 | heart fx |
| tap badan | kaget | Surprise_1..7 | (clip) Startle1..4 | bubble only, no dialogue |
| tap kaki | kesal | Angry_1..16 + Notmyfault_1..4 | Defeat1, Defeat2, Die1, Die2 | sweat fx |
| tap perut | lapar | Hungry_1..3 | Affinity2 | growl sfx |
| tepuk paha | sedih | Sad_11, Sad_16, Sad_1..17 | Die2, Touch1_1, Affinity5, Defeat1 | sweat fx |
| drag makanan | makan | Eat_1..11 (minus prop clip) | Affinity7, Equipment | heart fx |
| drag roti | roti | Eat_8 (silent prop clip) | Affinity7, Stage, Equipment | prop cleanup, hold 3900 ms |
| drag hadiah | hadiah | Present_1..3 | Board, DeckSetting1, DeckSetting2, Stage | heart fx |
| tap jidat | hantam | Smash_End_1..2 | DutchRubEnd1, Die2 | impact fx |
| cubit pipi ditahan | (continuous) | Touch_Idle | Touch1, Touch1_1, Touch1_2 | cooldown 900 ms |
| lepas cubit pipi | (continuous) | Touch_End, Angry_9, Shy_1 | DutchRubEnd1, DutchRubEnd2 | force |
| elus kepala ditahan | (continuous) | Pat_Idle | Touch2, Touch2_1, Touch2_2 | cooldown 900 ms |
| lepas elus kepala | (continuous) | Pat_End, Happy_1 | Affinity1_1, Affinity1_2, Affinity1_3, DutchRubEnd1 | force |
| gelitik ditahan | (continuous) | Tickle_Idle_1/2 | Touch2_1, Touch2_2, Touch1_2 | cooldown 900 ms |
| lepas gelitik | (continuous) | Tickle_End, Happy_5 | Victory1, Affinity4, DutchRubEnd2 | force |
| ganti skin | (continuous) | Skin_Change | Board, DeckSetting1, DeckSetting2, Equipment | force |

## Idle showcase table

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

## Notes specific to this character

- **`malu` pool was corrected on 2026-12.** It used to be `Affinity3` +
  `Affinity5` ("buy me bread" / "I wanna play my own way"), which read as a
  moping character rather than a pinched cheek. Now it uses the game's own
  pinch lines `Touch1` / `Touch1_1` / `Touch1_2`.
- `Affinity3` is now unreferenced by any family. It is still available as a
  spare asset and still has a subtitle.
- `Affinity6` (elf-vs-fairy joke) is deliberately kept out of the food
  reactions but **is** used in the idle rotation, where a joke fits.
- The `kaget` family has no dialogue on purpose; the pack has no startle line,
  so 4 short clipped yelps (`Startle1..4`) rotate instead.

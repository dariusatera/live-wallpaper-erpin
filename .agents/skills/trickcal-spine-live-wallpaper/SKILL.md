---
name: trickcal-spine-live-wallpaper
description: >-
  Build or maintain offline-ready Spine 2D interactive live wallpapers for
  Trickcal: Chibi Go characters (e.g., Erpin) with file:/// data-URI skin
  bundles, mesh-safe elastic cheek pinching, head patting/tickling, grounded
  cel-shaded floating platforms, and multi-language (KR/JP) skin-aware voice
  lines. Use when creating, debugging, or extending Spine 2D character live
  wallpapers, fixing cheek mesh folding, adding voice mappings, or verifying
  file:/// playback in headless Chrome.
---

# Trickcal Spine 2D Live Wallpaper Workflow

Use this runbook when building, debugging, or extending an offline-ready Spine 2D interactive live wallpaper (such as `chibi_light_mage_live_wallpaper.html`) for *Trickcal: Chibi Go* characters.

## 1. Offline `file:///` Support (`rawDataURIs` Skin Bundles)

`SpinePlayer` loads `.skel`, `.atlas`, and `.png` via `XMLHttpRequest`, which browsers block under `file:///` due to CORS.

1. Keep raw Spine assets in `<char>/assets/` and check each `.atlas` header for `pma:true` vs `pma:false` (`SKINS[i].pma` must match, e.g. `ErpinSkin5.atlas` uses `pma: true` while Base and Skins 1–4 use `pma: false`).
2. Generate per-skin JS data-URI bundles with [bundle-spine-skins.mjs](./scripts/bundle-spine-skins.mjs) so each `bundles/skin<idx>.js` populates `window.<CHAR>_BUNDLES[idx]` with base64 data URIs keyed by the exact `skelUrl`, `atlasUrl`, and atlas page `.png` paths.
3. At runtime, when `window.location.protocol === 'file:'`, lazy-load `bundles/skin<idx>.js` via a `<script>` tag (`ensureSkinBundle`) and pass it as `playerConfig.rawDataURIs`.
4. Avoid external CDN links for CSS/JS/fonts; bundle `spine-player.js`, `spine-player.css`, and system font fallbacks locally.

## 2. Spine Playback & Non-Accumulating Bone Physics

1. **Visibility on load / animation change**: Always call `player.play()` inside `playIdle()` and `playAnimSafe()` after `setAnimation()` so `SpinePlayer` never stalls on frame 0.
2. **Prevent multi-frame bone drift**: Track every delta applied to bones in `appliedBoneDeltas`:
   - In `SpinePlayer`'s `frame` callback: call `restoreBoneDeltas()` to revert the previous frame's offsets before Spine evaluates the next animation tick.
   - In `SpinePlayer`'s `update(p, delta)` callback: step the damped spring (`pinchState.springX/Y`, `velX/Y`), apply offsets via `offsetBone(...)`, and call `skel.updateWorldTransform()`.
3. **Clear deltas on skin switch**: Reset `appliedBoneDeltas = []` and `pinchState` inside `loadErpinSkin()` before disposing the player.

## 3. Mesh-Safe Cheek Pinching ("Cubit Pipi")

Trickcal face meshes (such as `Face_Color`) bind many outer-cheek vertices directly to a movable cheek bone (`Character_Ball_Move`), while inner face vertices bind to `Face`. Pushing `Character_Ball_Move` inward or rotating/scaling it causes severe inward mesh folding ("peyok kedalem").

1. Inspect mesh vertex weights (`att.bones` and `att.vertices` on `Face_Color`) before tuning offsets. See [trickcal-erpin-rig-and-voice.md](./references/trickcal-erpin-rig-and-voice.md).
2. On the primary outer-cheek bone (`Character_Ball_Move` on screen-left cheek):
   - Allow smooth outward pull (`outwardX = Math.min(0, sx)`, e.g. up to `-56`).
   - Heavily resist inward push (`inwardResist = Math.min(3.5, Math.max(0, sx) * 0.06)`).
   - Keep `rotation = 0`, `scaleX = 1`, `scaleY = 1` on `Character_Ball_Move`.
3. On the opposite cheek (`Ball_L_Root` / `Ball_L`), similarly allow outward pull (`sx > 0`) and clamp inward push (`inwardResist >= -3.0`).
4. Express squishiness through subtle, bounded follow-through on `Head`, `Face`, `Mouth`, and `Body_2`.

## 4. Platform Grounding & Contact Shadow

1. Lock `SPINE_VIEWPORT` (e.g. `x: -480, y: -20, width: 900, height: 790`) and calibrate normalized foot anchors (`FOOT_FX`, `FOOT_FY`) from `FOOT_WORLD_X/Y` so `stageLeft`/`stageTop` align the character's soles directly onto `anchorY` of the platform deck.
2. Project `Foot_L` and `Foot_R` bone world coordinates (`worldX`, `worldY`) into canvas coordinates each frame to draw the dynamic contact shadow directly under the feet.

## 5. Multi-Language & Skin-Variant Voice System

1. Store `.ogg` lines in `assets/voice/kr/` and `assets/voice/jp/` with matching filenames (`Voice_<Char>_<Key>[_SkinN].ogg`).
2. Maintain:
   - `SKIN_VOICED_BASES`: `Set` of base keys that actually have `_Skin1`..`_Skin3` variants on disk.
   - `ANIM_VOICE_MAP`: Map each Spine animation (`Touch_Idle`, `Touch_End`, `Pat_Idle`, `Pat_End`, `Tickle_Idle_1`/`2`, `Tickle_End`, tap reactions, `Skin_Change`) to candidate base keys.
3. Play via `new Audio(url)` (works on both `file:///` and HTTP):
   - Use a cooldown (`cooldownMs: 900`) on continuous `pointerdown` interactions (`Touch_Idle`, `Pat_Idle`, `Tickle_Idle_*`) and `force: true` on release (`*_End`), tap reactions, and `Skin_Change`.
   - On playback rejection/error for a skin variant, fall back to `skinIdx = 0`.
   - Expose UI toggles (`KR` / `JP` / `Off`) and keyboard mute (`M`).

## 6. Verification Checklist (Headless Chrome CDP)

Run verification against `file:///` using Chrome headless with `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --autoplay-policy=no-user-gesture-required`:

1. Confirm `0` console errors and `0` uncaught exceptions across all skins on `file:///`.
2. Verify every path generated by `ANIM_VOICE_MAP × ['assets/voice/kr', 'assets/voice/jp'] × [0..3]` exists on disk (`MISSING: []`), and confirm `currentVoiceAudio.error === null` during pinch/pat/tickle/tap/skin switches.
3. Simulate both **outward cheek drag** and **inward cheek push** via CDP `Input.dispatchMouseEvent`, assert `Character_Ball_Move.x` resists inward folding, and inspect PNG screenshots with `read` to verify clean cheek silhouettes and foot-to-floor contact.

## Summary
<!-- Describe what you built, fixed, or improved in 2-3 sentences -->

## Type of Change
- [ ] New 3D Building / Interior / Street Prop / Datacenter Construction
- [ ] New Character / Mobster / NPC / Story Dialogue
- [ ] Graphics / Shader / `1024×1024` Procedural Texture Upgrade
- [ ] Curriculum Subject / AI Companion iPad / Pipeline / QIIQ Feature
- [ ] Bug Fix / Performance / Docs

## How To Test
1. Open `index.html` (or run a local static server) and hard-refresh (`Ctrl+Shift+R`).
2. Jump to `<spot>` or press `<hotkey>`.
3. Verify expected behavior:

## Checklist
- [ ] All 8 JS modules pass `node -c` syntax checks (`graphics`, `world`, `movement`, `curriculum`, `story`, `pipeline`, `companion`, `main`).
- [ ] Zero external CDN dependencies added (works offline on `file://` and `http://`).
- [ ] Every new procedural texture uses power-of-two dimensions (`128`/`256`/`512`/`1024`) and no non-texture was attached to `TEX`.
- [ ] Follows the **Anti-Cartoon 3D Craftsmanship Standards** in `CONTRIBUTING.md` (grounded contact shadows, legs/plinths/tie-rods — zero floating slabs or bare mystery cubes, restrained micro-LED emissives, clean `projTag()` verbs without duplicate `[E]`).
- [ ] Bumped `?v=` query strings in `index.html` for edited scripts/styles and verified `0` console/WebGL errors.
- [ ] No API keys, credentials, or proprietary data included (100% mock game simulation).
- [ ] Updated `CHANGELOG.md` / `docs/BEGINNER_CUSTOMIZATION_GUIDE.md` if new tuning knobs were added.

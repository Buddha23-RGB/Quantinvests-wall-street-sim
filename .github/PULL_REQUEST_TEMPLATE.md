## Summary
<!-- Describe what you built, fixed, or improved in 2-3 sentences -->

## Type of Change
- [ ] New 3D Building / Interior / Street Prop
- [ ] New Character / Mobster / NPC / Story Dialogue
- [ ] Graphics / Shader / Procedural Texture Upgrade
- [ ] AI Companion iPad / Pipeline Visualizer Feature
- [ ] Bug Fix / Performance / Docs

## How To Test
1. Open `index.html` (or run a local static server).
2. Jump to `<spot>` or press `<hotkey>`.
3. Verify expected behavior:

## Checklist
- [ ] All 7 JS modules pass `node -c` syntax checks (`graphics`, `world`, `movement`, `story`, `pipeline`, `companion`, `main`).
- [ ] Zero external CDN dependencies added (works offline on `file://` and `http://`).
- [ ] No API keys, credentials, or proprietary data included (100% mock game simulation).
- [ ] Updated `CHANGELOG.md` / `docs/BEGINNER_CUSTOMIZATION_GUIDE.md` if new tuning knobs were added.

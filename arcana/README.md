# Arcana — The Kingdom of Capital

A browser-playable 3D third-person financial fantasy RPG prototype.

## Play locally

Run a static server from the game folder:

```bash
python -m http.server 8000
```

Open http://localhost:8000.

## Controls

- WASD: move
- Mouse: look
- Space: jump
- Shift: sprint
- Q: spell wheel
- B: financial spellbook
- 1 / 2: select spell
- Left click: cast
- E: interact with the rune altar
- Escape: release mouse lock / close spellbook

## Formula seals

- Ember Lance: `FV = PV * (1 + r) ^ n`
- Aether Surge: `WACC = (E/V * Re) + (D/V * Rd * (1-T))`

Three.js 0.160.0 is loaded from jsDelivr. Enemy, mage, wand and environment use local procedural geometry; no third-party monster model is required.

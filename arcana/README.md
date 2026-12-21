# Arcana — The Kingdom of Capital

A browser-playable 3D third-person fantasy sandbox prototype that teaches finance through spellcrafting.

## Play locally

Open this folder with a local static server, for example:

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

## Controls

- WASD: move
- Mouse: look around
- Space: jump
- Shift: sprint
- Q: spell wheel
- B: financial spellbook
- 1 / 2: select spell
- Left click: cast
- E: interact with the rune altar
- Escape: release pointer lock / close book

## Formula seals

- Compound growth unlock: `FV = PV * (1 + r) ^ n`
- Cost of capital unlock: `WACC = (E/V * Re) + (D/V * Rd * (1-T))`

## Runtime dependencies

Three.js 0.160.0 is loaded from jsDelivr. The animated enemy model is loaded externally from the model host described in the project source, with a procedural fallback.

## Asset attribution

Horned Demon model by Vinish.dev, CC BY 4.0: https://vinish.dev/free-3d-models/monsters

## Build source

The deployed source snapshot is stored as a gzip-compressed, Base64-encoded HTML file at `index.html.gz.b64`. The Pages workflow decodes it to `index.html` during deployment. The editable project source remains available in the Arcana ZIP distributed with the project.

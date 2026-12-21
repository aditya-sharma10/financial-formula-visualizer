# Repository integration and reuse audit

Audit date: 21 December 2026.

## Selected foundation: Lunaneco/veilspire

**Status: integrated as a pinned Git submodule.**

Repository: https://github.com/Lunaneco/veilspire  
Pinned commit: 4f18423d1cc718014357b4a5de1e142c4f40c41d  
Licence: MIT.

Why it was selected:
- It is already a playable browser-based third-person 3D RPG.
- It includes a procedural world with a castle, village, ruins and cavern.
- It already has the player, camera, movement, spells, enemies, NPCs, dialogue, quests, inventory, equipment, weather, progression, minimap and local saves.
- Its world and effects are generated at runtime rather than depending on a third-party monster host.
- It uses Three.js/WebGL 2, avoiding a second renderer in the project.

Arcana adds its finance simulation as independent modules and hooks the quest board into the existing game update loop. The upstream source is not flattened or copied into the main repository; the Git submodule pins the upstream commit and preserves its own MIT licence and third-party notices.

## Economic decision design reference: TeamDay-AI/business-tycoon

Repository: https://github.com/TeamDay-AI/business-tycoon  
Licence: MIT.

**Status: reviewed as a design reference; no source files copied.**

Useful ideas include a separate simulation tick, cash-flow tracking, loans, market events, pricing decisions and progression. Its economy code is tightly coupled to its own global game state, isometric office map and staff/project model, so importing it wholesale would create a second game architecture. Arcana implements a smaller, independent kingdom-economy model around quests instead.

## Character and level-tool reference: norio/vrm-game-starter

Repository: https://github.com/norio/vrm-game-starter  
Licence: MIT for source code. The sample VRM and animation assets have separate terms.

**Status: reviewed as a technical reference; no source or bundled assets copied.**

Useful ideas include animation retargeting, foot IK, a character-controller inspector and an in-browser level editor. The starter uses Three.js WebGPU and a separate controller/render graph, while Veilspire uses Three.js WebGL 2. Combining both full stacks would duplicate the renderer and controller. These ideas remain candidates for a later, targeted port after the core game is stable.

## Excluded repositories

| Repository | Reason not to copy |
|---|---|
| hdevx/3D-Action-RPG-JavaScript | Repository metadata does not declare a reusable licence; bundled GLB models and textures should not be assumed permissive. |
| lilithebowman/thirdpersoncontroller | No repository-level licence was found during this audit. |
| Sharar12/3D-Game-Builder | No repository-level licence was found during this audit. |
| Altitude-Interactive/CorpSim | Its custom licence prohibits commercial use; unsuitable for a game that may later be commercialised. |
| SantiagoIP/2D-Pixel-RPG | A 2D pixel-RPG codebase is not a good fit for the selected 3D third-person direction; no source copied. |

## Arcana architecture

- World and character: Veilspire submodule.
- Finance simulation: arcana-core/src/KingdomEconomy.js, deterministic and independent of rendering.
- Quest interface: arcana-core/src/FinanceQuestBoard.js.
- Integration: scripts/integrate-veilspire.mjs overlays the Arcana modules and inserts a small, asserted hook into Veilspire's bootstrap.
- Testing: Node's built-in test runner checks quest availability, unlock progression, decision outcomes and season simulation.
- Hosting: GitHub Actions builds the submodule with Vite and deploys the resulting dist folder to GitHub Pages.

## Deliberate product decision

Arcana is a simulation game taught through quests. Players do not type equations. They choose among plausible courses of action, observe effects on treasury, debt, trade and prosperity, and then receive an explanation of the financial principle. The underlying model may use arithmetic, but the player interface is decision-first.


## Validation status

The pull request workflow installs Chromium, runs the upstream Veilspire unit suite and Arcana economy tests, checks protected-IP identifiers, builds the Vite production bundle, and launches the game in Playwright across desktop and mobile layouts. The browser smoke test also opens the Royal Exchange and verifies that the first finance quest presents three decisions. GitHub Pages deployment is restricted to pushes on the default branch after merge.

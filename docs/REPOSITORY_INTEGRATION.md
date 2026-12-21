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


## Additional GitHub sources reviewed — 21 December 2026

### Roseblox — selective engineering reference

Repository: https://github.com/rosebudai/roseblox  
Licence: MIT.

Roseblox provides a Three.js/Rapier character-controls package and a complete RPG template. Its published template owns player movement, camera, physics, interactions, dialogue, quests, combat, inventory, pause/focus and UI state. Those responsibilities substantially overlap with Veilspire, so Arcana will **not** combine both engines or copy the full template. Its useful contribution is a reference for clean system boundaries, physics/collision patterns, dialogue focus handling and additional automated RPG test cases.

### Gobkit Free 3D Assets — candidate art source

Repository: https://github.com/Ariescar/gobkit-free-assets  
Asset terms stated by the repository: CC0 1.0 Universal.

The repository describes rigged and animated GLB characters (including idle, walk, attack and death motion) plus animals and nature props. It is a promising source for placeholder enemies, wildlife and environment dressing. Import assets selectively, verify the exact model and animation entries against the CC0 manifest, normalise scale/facing, and include an asset inventory in Arcana. Do not load production assets from an uncontrolled third-party URL at runtime; vendor approved files into the project.

### Holokat Game Assets — candidate art source

Repository: https://github.com/holokat/game-assets  
Repository licence metadata: MIT.

This is a potentially useful source of character, armour, farm/building and visual-effect assets. The repository-level MIT metadata is a starting point, not a substitute for checking asset-specific notices or embedded provenance. No model is imported yet. Before use, record the asset path, author, licence/notice and any restrictions in an asset manifest.

### Market Pricing — economic algorithm reference

Repository: https://github.com/DrPaulBrewer/market-pricing  
Licence: MIT. Last recorded push in repository metadata: 1 June 2020.

This small JavaScript package implements supply/demand queue helpers and competitive-equilibrium price calculations. It is useful as a reference for a later market simulation where player pricing affects buyer demand, stock and clearing price. Because it is old and is not required by the first playable slice, Arcana should first implement and test a small, transparent in-house market model rather than add a stale runtime dependency.

### VRM Game Starter — character/editor reference

Repository: https://github.com/norio/vrm-game-starter  
Source licence: MIT. Sample VRM and animation assets have separate terms.

Useful ideas include avatar customisation, animation retargeting, foot IK and a level/scene editor. Its WebGPU renderer and controller would duplicate Veilspire's WebGL 2 stack. Treat it as a later design reference only; do not copy the bundled sample avatars without checking their separate asset licences.

### Repositories not approved for source import

- https://github.com/hdevx/3D-Action-RPG-JavaScript — Babylon.js RPG/scene-builder reference, but the repository metadata has no declared licence. Do not copy code or bundled models/textures without explicit permission or a clear licence.
- Other repositories with unclear or non-commercial-only terms remain excluded from code and asset imports.

### Economia.js — strongest market-simulation reference

Repository: https://github.com/Jimimimi/economia  
Licence: MIT.  
Maintenance note: legacy JavaScript project; latest recorded source push is from 2017.

This is the best direct fit for Arcana's simulation layer. Its model represents economic agents with roles, inventories, needs and production/consumption rules; agents submit bids and asks, trade commodities, and update price beliefs from market outcomes. It gives us a useful design for farmers, miners, millers, blacksmiths, merchants and households interacting through a shared market. It is old ES5-style code with stochastic decisions and should **not** be dropped in as a dependency. Port the useful concepts into a small Arcana-native, deterministic simulation with seeded randomness and explicit tests.

### EconGames — microeconomics learning reference only

Repository: https://github.com/ihelfrich/EconGames

This TypeScript/Phaser project demonstrates buyer/seller agents, perfect competition, monopoly, oligopoly, consumer/producer surplus and deadweight loss, with live supply/demand charts and transaction feedback. It is valuable for how to make market behaviour visually legible. However, GitHub reports no licence metadata and the repository has no separate LICENSE file, even though its README describes an MIT licence. Do not copy its code until the licensing status is clarified; use it as a design reference only.

### Low-Poly City — settlement simulation architecture reference

Repository: https://github.com/LatridellActiveX/lowpoly-city

Its README describes a clean separation between simulation rules/data, Three.js rendering, UI and game-loop wiring. Useful systems include production chains, goods delivery, demand/growth, tax income, operating costs, capacity outages and deterministic visual state. This aligns closely with Arcana's planned settlement economy, but the repository has no declared licence metadata or LICENSE file. Do not copy code or assets; use only the publicly described architecture as a design reference.

### Other 3D city references not imported

- https://github.com/xcryosa/city — Three.js city-building and infrastructure simulation, but the repository explicitly says no licence has been added; no copying.
- https://github.com/lo-th/3d.city — a substantial Three.js/Micropolis-style city project, but GitHub reports no declared licence; no copying.

## Reuse policy

Arcana has one 3D engine and one authoritative owner for each core system. Veilspire owns rendering, player/camera, world collision, combat, NPC interaction and RPG progression. Arcana owns the finance economy, market rules, finance quest content and learning reports. External projects are added as targeted dependencies only when they provide a missing capability without duplicating those owners. All imported source and assets require a recorded licence/provenance entry before merging.

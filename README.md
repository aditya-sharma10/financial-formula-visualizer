# Arcana — Kingdom of Capital

Arcana is a third-person fantasy kingdom simulation where finance is learned through quests, trade-offs and visible consequences—not formula typing.

The game uses the open-source Veilspire 3D RPG as its world foundation and adds an original kingdom-economy and decision-quest layer.

## Gameplay direction

Explore a living fantasy valley, speak with characters, fight magical enemies, gather resources and visit the Royal Exchange. The Royal Exchange presents council commissions where you make consequential decisions about the realm:

- Keep the treasury liquid through a winter supply squeeze.
- Fund a bridge with royal debt or a merchant partnership.
- Set prices for a scarce luxury good.
- Manage customer payments, receivables and the difference between recorded sales and spendable cash.
- Advance the season and watch trade, upkeep, interest and prosperity react.

There are no formula-entry exercises. Players choose a course of action, see the consequences in the kingdom's metrics and receive a short explanation of the underlying financial idea.

## Run locally

~~~bash
git clone --recurse-submodules https://github.com/aditya-sharma10/financial-formula-visualizer.git
cd financial-formula-visualizer
node scripts/integrate-veilspire.mjs
cd engine/veilspire
npm ci
npm run dev
~~~

Open the local URL printed by Vite. Use a modern browser with WebGL 2 support.

If you already cloned without submodules, run this from the repository root:

~~~bash
git submodule update --init --recursive
~~~

## Controls

- WASD / arrows: move
- Mouse: look around
- Shift: sprint
- Space: jump
- F: interact
- Tab: lock on
- I: character and equipment
- J: open the Royal Exchange finance quests
- Escape: close the Royal Exchange / release pointer lock

## Implementation roadmap

See [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) for the staged build plan, system ownership, learning loop and acceptance criteria. The current PR is a prototype; browser CI and hands-on gameplay verification remain required before merge.

## Architecture

~~~text
engine/veilspire/        # MIT-licensed 3D world foundation (Git submodule)
arcana-core/src/         # Arcana's independent finance simulation and UI
arcana-core/tests/       # Deterministic simulation tests
scripts/                 # Reproducible integration step
.github/workflows/       # CI and GitHub Pages deployment
docs/                    # Repository audit and design decisions
~~~

The integration script overlays Arcana's modules into the checked-out Veilspire source and adds one update hook to its existing game loop. The upstream game remains a pinned submodule, so upstream attribution and its own licence/third-party notices stay intact.

## Development checks

~~~bash
node scripts/integrate-veilspire.mjs
cd engine/veilspire
npm ci
npm run check
~~~

npm run check runs the upstream unit tests plus Arcana's deterministic economy tests, then builds the browser game.

## Persistence

The kingdom simulation saves to browser local storage under arcana.kingdom-economy.v1. Clearing site storage resets the realm. Veilspire keeps its own independent veilspire.* save keys.

## Credits and licences

See docs/REPOSITORY_INTEGRATION.md and ATTRIBUTION.md. Arcana's original simulation code is separate from the upstream game. The Veilspire submodule retains its MIT licence and third-party notices.

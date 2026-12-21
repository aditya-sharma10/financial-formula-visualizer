# Arcana implementation plan

**Product direction:** world style = economic simulation; learning mechanic = quests.  
**Learning rule:** the player never types, solves or casts a financial formula. The player makes a decision in a believable situation, observes the kingdom's response, and receives a concise explanation of the trade-off.

## Product loop

1. Explore the realm and meet a character with a problem.
2. Accept a council commission or business quest.
3. Gather context in the world: stock, prices, unpaid invoices, supplier demands, route access or treasury obligations.
4. Choose an action through an in-world conversation or decision panel.
5. Advance time/season and let the simulation calculate the result.
6. See the consequence in the world and in a short before/after report.
7. Unlock a harder scenario and apply the lesson in a new context.

The interface may show money, quantities, price changes, a simple chart and before/after indicators. It must not ask the player to enter equations or remember formula syntax.

## System boundaries

| Area | Owner | Responsibility |
|---|---|---|
| Rendering, world, player, camera, collision, combat | Pinned Veilspire submodule | The 3D RPG foundation; retain its upstream licence and notices. |
| NPCs, dialogue, quests, inventory, equipment, progression, map and save mechanics | Pinned Veilspire submodule | General RPG systems and world interactions. |
| Kingdom economy | `arcana-core/src/KingdomEconomy.js` | Treasury, debt, working capital, stock, production, prices, trade, demand, upkeep, market events and persistence. |
| Finance mission UI and explanations | `arcana-core/src/FinanceQuestBoard.js` plus future quest modules | Scenario choice, consequences, feedback and learning summary. |
| Integration | `scripts/integrate-veilspire.mjs` | Reproducibly overlays Arcana modules and adds only narrow hooks to the upstream game. |

Do not merge Roseblox as a second game engine. Use it as an engineering reference for physics/controller tests and stateful dialogue. Use asset repositories only after asset-level licence and provenance review.

## Milestone 0 — reliable foundation and CI

- Keep Veilspire pinned as a submodule instead of flattening a fork into opaque generated files.
- Run upstream unit tests, Arcana economy tests, IP/provenance checks, production build and browser smoke tests in CI.
- Preserve the full process environment when spawning Playwright and give the six browser profiles a realistic CI timeout.
- Upload verification logs even on failure.
- Keep Pages deployment gated on a successful build from the default branch.

**Acceptance:** CI completes unit tests, IP checks, Vite build, browser launch and Royal Exchange smoke checks; no deployment occurs from a failed run. Desktop and narrow/mobile viewports load without console errors.

## Milestone 1 — playable vertical slice: The Winter Granary

- Add a named Royal Exchange / granary location in the 3D settlement, with an NPC who explains the shortage in ordinary language.
- Let the player approach and interact with the NPC to open the first commission; retain the keyboard/button route as an accessibility fallback.
- Present three plausible responses: sell surplus stock, borrow for immediate liquidity, or negotiate staged supplier payments.
- On selection, update the economy model once, display the trade-off and a clear before/after ledger, and award a small in-game reward.
- Reflect the decision in the world: visible stockpile changes, supplier/NPC dialogue changes, and the next season's treasury and upkeep respond.
- Explain liquidity and working capital through the scenario and result—not through a formula or quiz asking the user to calculate it.

**Acceptance:** a new player can complete the mission from exploration through reward; each option produces a distinct, deterministic outcome; reloading preserves progress; the player cannot resolve the same mission twice.

## Milestone 2 — living market and seasonal simulation

- Model goods with stock, production capacity, input costs, local demand, supply and market price.
- Represent selected producers and consumers as simple economic agents (farmers, millers, smiths, merchants and households) with needs, inventories and production/consumption rules. Let them trade through one transparent market-clearing step per season.
- Player actions (pricing, production allocation, purchasing, storage and trade route decisions) change quantities sold, inventory and cash receipts.
- Use an Arcana-native order book/market-clearing model inspired by the MIT-licensed legacy project Economia.js; port concepts only, replace non-deterministic behaviour with seeded simulation and cover it with unit tests.
- Use market-structure teaching ideas (competition, monopoly and oligopoly) from EconGames as design references only; its licence needs clarification before any source reuse.
- Add market events such as weather disruption, harvest variance, caravan arrivals and festival demand.
- Separate spendable treasury cash from inventory value and customer receivables. Add wages, supplier payments, upkeep, interest and partner distributions to the seasonal cash ledger.
- Show the outcome with an accessible market board: stock left, units sold, revenue received, costs paid and cash remaining.

**Acceptance:** controlled scenarios demonstrate that changing price or supply changes demand/units sold; agent inventories and production/consumption reconcile across each market tick; income is not treated as cash until received; season results reconcile to the model's transactions; unit tests cover boundary cases and event effects.

## Milestone 3 — finance quest campaign

1. **The Royal Bridge:** choose royal bonds, a merchant partnership or postponement; compare scheduled debt service with shared future toll income and delayed trade growth.
2. **The Glassworks:** price a scarce good; observe customer demand, unit margin, stock depletion and reputation.
3. **The Royal Ledger:** manage invoices and cash timing with early settlement, waiting for payment or short-term credit.
4. Add follow-up quests where the consequences of prior choices change available options and difficulty.

**Acceptance:** decisions change later missions and the persistent realm; the same choice is not always optimal; each mission provides a post-decision explanation grounded in the measured outcome.

## Milestone 4 — visible kingdom consequences

- Connect economic variables to world state: bridge/road access, shop stock and displayed prices, workshop production, granary levels, NPC routines and settlement prosperity.
- Change the visual world as seasons and prosperity change (market activity, lighting, weather dressing, construction/repair state).
- Add NPC reactions that refer to the player's prior decisions and their consequences.
- Make the map and quest markers point to places where the player can inspect or act on the relevant economic problem.

**Acceptance:** after each major decision, at least one visible world element changes as well as the ledger; revisiting an affected area confirms the saved state.

## Milestone 5 — art, tools and campaign expansion

- Replace placeholder characters/enemies only with reviewed, locally hosted GLB assets whose exact licences and animation clips are recorded.
- Candidate sources: Gobkit CC0 packs; selected Holokat assets after asset-level provenance review. Preserve Veilspire's own procedural art where it already serves the scene well.
- Use VRM Game Starter as a reference for avatar customisation, animation retargeting and scene editing, not as a second renderer/controller.
- Consider a simple internal level/quest authoring tool after the first slice is stable.
- Expand into merchant businesses, property, investment, portfolio risk, credit cycles and public finance only after the core economy loop works.

**Acceptance:** every third-party asset has a manifest entry (source, file, licence, attribution if required); no runtime dependency on an unreliable external asset host; new quests pass the same economy, browser and accessibility checks.

## Quality gates for every milestone

- Deterministic unit tests for economic transitions, quest prerequisites, save/load and season settlement.
- Browser tests for start/load, in-world interaction, choice selection, pause/resume, persistence and no duplicate rewards.
- Desktop plus phone portrait/landscape layouts; readable panels and reachable controls.
- Production build and performance profiling on the target browser before adding large asset packs.
- Licence/IP audit before importing each external code module or asset.

## Current implementation status

The current PR branch contains the Veilspire submodule integration, the Royal Exchange panel and four initial decision missions. These are a prototype of the economy/quest layer. The first mission is currently selected through the overlay; the next major implementation step is to move the commission trigger into the world and connect decisions to visible settlement/market changes. The browser CI run must pass before merging or treating the rebuild as deployed.

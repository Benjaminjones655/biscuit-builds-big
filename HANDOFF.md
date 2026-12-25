# Biscuit Builds Big · 0.5.0

Six projects are playable from Mayor Duck’s request through the opening ceremony. This is a local playtest. Nothing was published or uploaded.

## Run it

[Start a temporary game](playtest/Start.html) or [open the regular preview](../Biscuit%20Builds%20Big.html) to keep progress. Arrows move, Z or Space is A, X is B and Enter pauses. [README](README.md) lists controls, shortcuts and commands. On the served page, use a temporary browser profile for hash starts. Each project and stage has a shortcut in [passwords](src/passwords.js). The word start opens the map. The word done opens the tower celebration.

## What’s in it

[The skyscraper](art/plans-and-sites.png) has five stages with separate grading and digging orders. [The other five projects](art/town-projects.png) each have four stages. The plan, inventory and site use the same part dimensions. Use B on payday for a full sale or choose a cart item for a smaller refund. Return to the map from a live plan with Left. Each plot stores its current build and inventory separately.

## Checked

- All 139 Node tests passed with zero failures and zero skips.
- In a local browser I selected the bridge, opened the plan, bought three piers, sold one back, rotated and dropped one, and checked the live plan. No errors or warnings were logged during that check.
- Inspected rendered screens for the six plots, purchasing, earthworks, cranes and celebrations. Reviewed samples from the [117-second playtest](../Biscuit%20playtest.mp4) and the [37.68-second trailer](art/trailer.webm) at 720 × 480. The trailer decoded through the end. The [cover](art/cover.png) is 1620 × 1080.

## Only covered by automated tests

- All 26 orders can be cleared. Each completed plan is checked against the live result and the following step within the same project. A search of reachable arrangements for every crane order found a legal placement from every unfinished state.
- The scripted player completed the offline game and all 13 extra shortcuts using the bundled modules and simulated browser interfaces.
- Tests cover earlier saves, a project switch with a loaded crane and a separate shopping cart across a restart, partial concrete pours, partial pack refunds, a single payday sale, and recovery after failed writes and missed placements.

## Not checked

Physical Cubby performance, peak memory, controls and sound. A full manual playthrough with a child, live audio quality, and persistence across actual desktop browser restarts still need testing.

## Compatibility

Save version 5 preserves the version 4 tower geometry, purchases and progress. Versions 1 through 3 used different layouts. Active construction in those versions maps to an approximate number of installed pieces and may be restocked. Goods already discarded before the upgrade cannot be recovered.

## Decisions since the pitch

All plots open immediately. The train and two stations share one project. Each job has an independent budget. Unused construction materials carry into the following assembly stage unless sold. Steel comes in packs of five. A partial pack returns its proportional price. The ceremony uses clapping, cheering, a hat tip, a live band and fireworks. The player can replay a completed project from town.

## Art and sound sources

The warm right side of the [style comparison](art/style/directions.png) guided the OpenAI image generation sheets and scenes. [Recipes](art/recipes/) preserve prompts and references. The atlas packs 192 sprites. The articulated concrete pump follows the four-arm layout of the [Putzmeister M36](https://www.putzmeister.com/web/turk/application-detail/-/product/170/bsf-36-4). The cover uses the game's own sprites and payday background. Both videos use scripted in-game inputs, offline rendered frames, logged effects and edited music.

OpenAI Sound supplied the title, shop and build instrumentals and the duck call. The remaining effects use kit instruments. The earlier number recordings are excluded from the game assets. The starter retains its MIT license. Generated content is subject to the applicable OpenAI terms.

The local server is stopped. After playtesting, the next review step is the cubby-game-review-publish skill.

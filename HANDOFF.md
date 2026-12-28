# Biscuit Builds Big · 0.7.2

Six projects are playable from Mayor Duck’s request through the opening ceremony. This is a local playtest. Nothing was published or uploaded.

## Run it

[Start a temporary game](playtest/Start.html) or [open the regular preview](../Biscuit%20Builds%20Big.html) to keep progress. Arrows move, Z or Space is A, X is B and Enter pauses. [README](README.md) lists controls, shortcuts and commands. On the served page, use a temporary browser profile for hash starts. Each project and stage has a shortcut in [passwords](src/passwords.js). The word start opens the map. The word done opens the tower celebration.

## What’s in it

[The skyscraper](art/plans-and-sites.png) has five stages with separate grading and digging orders. [The other five projects](art/town-projects.png) have five or six stages each, for 37 construction orders across town. The plan, inventory and site use the same part dimensions. Use B on payday for a full sale or choose a cart item for a smaller refund. Return to the map from a live plan with Left. Each plot stores its current build and inventory separately.

## Checked

- All 147 Node tests passed with zero failures and zero skips.
- I checked the gray controls before and after rotating the beam in a browser.
- In the previous 0.7.0 browser check I bought five beams and two parking bays. Right selected the bays in the cart. A refunded two coins, moved the balance from 18 to 20 and selected the remaining beams. On the crane trial, Up rotated a beam and A set it in the center gap. The prompts switched to the empty hook. The browser logged no warnings or errors in that run. Sound was off.
- Reviewed the [controls demo](../Biscuit%20controls.mp4) showing a refund, both floors of one stadium stand before the other, and the faded frames under new work.
- Inspected rendered screens for the six plots, purchasing, earthworks, cranes and celebrations. Reviewed samples from the [106-second playtest](../Biscuit%20playtest.mp4) and the [39.68-second trailer](art/trailer.webm) at 720 × 480. The trailer decoded through the end. The [cover](art/cover.png) is 1620 × 1080.

## Only covered by automated tests

- All 37 orders can be cleared. Each completed plan is checked against the live result and the following step within the same project. A search across all 25 crane orders found a legal placement from every unfinished state. The tower had 111,537 reachable arrangements, the basement 841, the airport frame 729, the stadium frame 625, the station frames 81 and the lighthouse frame 49. The tests report the single-choice counts for each order. They arise from dependencies like finishing a column before spanning it, and placing a final piece.
- The scripted player completed the offline game and all 26 extra shortcuts using the bundled modules and simulated browser interfaces.
- Tests cover earlier saves starting over, a project switch with a loaded crane and a separate shopping cart across a restart, partial concrete pours, partial pack refunds, a single payday sale, and recovery after failed writes and missed placements.

## Size and playback

The ten image and audio files total 10.48 MB before decoding. The atlas, five scenes and one 720 × 480 canvas require about 24 MB of uncompressed RGBA storage, excluding audio, browser copies and code. Measured peaks on the playtest and trailer were −4.2 and −4.6 dB. Listening on a physical device is still needed.

## Not checked

A two-person playtest and a continuous manual run through every stage with the network disabled. Physical Cubby performance, peak memory, controls and sound. A full manual playthrough with a child, live audio quality, and persistence across actual desktop browser restarts still need testing.

## Known issues

The camera can zoom out to keep both short and tall stacks in view. Check small pieces on the handheld.

## Compatibility

Save version 7. Saves from every earlier version, including the published 0.5.0, start over with a fresh town. This was decided on 2026-12-28 because no child had made progress yet. From here on, updates must carry saves forward.

The kit forbids wiping saves. With the owner's approval, `kit/tests/contract.test.js` was edited to allow it for versions 1 to 6 only, and its hash in `kit/manifest.json` was updated. Reinstalling the kit will undo this edit and the test will fail until it is reapplied.

## Decisions since the pitch

All plots open immediately. The train and two stations share one project. Each job has an independent budget. Unused construction materials carry into the following assembly stage unless sold. Steel comes in packs of five. A partial pack returns its proportional price. The shop uses three picture tabs. Down returns from civil equipment. Up and Down rotate steel and concrete piers. The station platforms and island footing use precast slabs. The suspension bridge uses crane placement for the piers, three-part towers, main cable, five hanger pairs and two deck sections. Each new opening zooms into an automatic scene. The soccer match uses one player per side. The ceremony uses clapping, cheering, a hat tip, a live band and fireworks. The player can replay a completed project from town.

The 0.7 changes follow playtest feedback. The control panels use charcoal and silver for rotation, travel and placement. A stays red and B is gray. Right selects refundable stock, A removes a pack and Right from the cart goes to Build. Used rentals stay locked. Each stack can progress as soon as its supports are present. Older framing fades during overlays. The tower crown still goes on last. Version 0.7.2 changes only how older saves load.

## Art and sound sources

The warm right side of the [style comparison](art/style/directions.png) guided the OpenAI image generation sheets and scenes. [Recipes](art/recipes/) preserve prompts and references. The atlas packs 228 sprites. The articulated concrete pump follows the four-arm layout of the [Putzmeister M36](https://www.putzmeister.com/web/turk/application-detail/-/product/170/bsf-36-4). The cover uses the game's own sprites and payday background. All three videos use scripted in-game inputs, offline rendered frames, logged effects and edited music.

OpenAI Sound supplied the title, shop and build instrumentals and the duck call. The remaining effects use kit instruments. The earlier number recordings are excluded from the game assets. The starter retains its MIT license. Generated content is subject to the applicable OpenAI terms.

The local server is stopped. After playtesting, the next review step is the cubby-game-review-publish skill.

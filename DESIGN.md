# Biscuit Builds Big · construction design

All six plots are open. Each has a separate contract and saved progress. Mayor Duck offers Biscuit ten coins to start. The skyscraper has five numbered stages. Stage one opens with grading and proceeds directly to excavation after the first payment. All later stages have one plan each.

## One plan for every view

[Compare the six instruction screens with the work in progress](art/plans-and-sites.png). The left column shows each opening plan. The right column shows play later in that step.

[Construction data](src/content.js) describes a site six blocks wide and four blocks deep. Positions are quarter blocks from the bottom left. Street level is 16 units above the bottom. The same pieces determine the order, placement checks, overview thumbnails, before and after diagrams, worksite and final cutaway. Reviewing the plan brings current work into the left diagram, including concrete already poured. Existing work is muted in the goal. Vehicle and material counts on the wooden board are totals for the entire step.

| Stage | New work | Order | Incoming coins | Cost |
|---|---|---|---:|---:|
| 1 · Level | Clear 1, 2, 0, 1, 1, 1 blocks from left to right | 1 bulldozer, 1 dump truck | 10 | 4 |
| 1 · Excavate | Cut six columns four deep | 1 digger, 4 dump trucks | 10 | 10 |
| 2 · Foundation | Bottom row of six and three more on each side | 2 pump truck loads | 10 | 4 |
| 3 · Basement | Two underground parking decks, each with two full-block parking spaces, half-block columns at both edges, two center columns and four girders | 16 steel beams, 4 bays | 25 | 24 |
| 4 · Structure | Four floors, each with four columns, one central X-brace and six girders over the full footprint | 40 steel beams, 4 X-braces | 45 | 44 |
| 5 · Finishes | Cover every post and girder, then place the spire | 12 window panels, 4 flower balconies, 1 lobby, 1 crown | 40 | 36 |

Cladding covers a six-by-four grid of openings. The lobby fills the middle two columns on the lowest two floors. The double-width balconies start at columns 1, 5, 2 and 3, counting from the left and working upward. Every other opening gets one window. The rooftop spire spans the four central columns.

With no sales, the first 16 beams take four packs of five. Four pieces carry into the next job. Eight more packs bring the total to 44. After using 40, four are still on the shelf. All unused materials carry forward, so windows bought in advance appear in the next cart. A red minus marks the refund action. Rentals are local to the current order.

A beam pack costs five coins. Other purchases cost two. Bays and braces come in pairs. The remaining products are sold singly. Buying the listed orders costs 122, leaving 28 after the ten-coin completion bonus.

## Motion and feedback

- An excavator turns for 145 ms before reversing, drives a block in 295 ms and digs in one second. A queued tap waits for arrival. Terrain changes at bucket contact. The bulldozer uses a separate blade animation.
- Concrete fills a square in 540 ms. A short press gives a minimum pulse of 180 ms. The boom has four articulated sections and a vertical hose. The renderer crops a full-size slab from the bottom to show its rising surface. Releasing retains the partial pour.
- The yard lies beyond the left edge. A crane tap moves half a block in 96 ms. Rapid taps extend the travel, and a queued release waits for the hook. Down with an empty hook returns to stock. The crane slews for 295 ms. The supply shelf fastens to the mast. Up or Down turns steel between horizontal girder and vertical column. The white outline shows first contact. A placement must match its slot and leave no missing support below it. A missed load returns. Welders run to a successful drop.
- The lift moves one opening horizontally or one floor vertically. The topper is installed after all cladding. A spark and the crew mark a successful placement.
- Mayor Duck walks in and holds up the completed plan. Biscuit holds the piggy bank. After the walk each tick transfers one coin between the two counters. A finishes the count, then advances. After the final payday, A cuts the ribbon. The two halves fall away as the band plays, fireworks burst and the mayor tips his hat.
- The canvas is 720 × 480. Layout coordinates use half that scale. The warm [approved reference](art/style/directions.png) guides the art. Sprites are sampled from the larger atlas with smoothing. The corners and edges of variable-size UI frames are drawn separately.

[Controls and jumps](README.md) · [Verification and remaining work](HANDOFF.md)

## Six projects

The town lets the player choose any plot and store unfinished work per site. Each project has its own request, stage progression and opening ceremony. Each stage derives diagrams, inventory requirements and live placements from one set of pieces. All sites use the six-block grid and half-block crane. The [project guide](README.md#choose-a-project) lists the five stages of the airport, stadium, bridge and lighthouse and the six stages of the railway. The [comparison sheet](art/town-projects.png) shows their last orders, worksites and openings. The airport launches a plane, spectators fill the bleachers, the train departs, traffic crosses the bridge above a boat and the lighthouse beam sweeps the water.

Window proportions stay consistent in all menus. Partial material packs can be sold back for the value of the actual pieces. Final payday offers a sale of remaining stock. Grounded poses show applause, cheering, tipping a hat and playing instruments after the cut.

## Construction revision · 0.6

Each contract has a ground or water preparation stage, structural work and a finish. The runway has a delivery pass followed by compaction. The airport terminal, soccer stands, station pair and lighthouse each have steel structures. The bridge has three-piece towers and separate main cables, vertical hangers and deck. Overlays replace or dress their support layers in the shared elevation. B opens the live plan, Down opens the shop from a civil machine, and three illustrated tabs connect the store, plans and site. Rotation is demonstrated on the crane. Openings show each finished project in use.

## Crane and shop controls · 0.7

The highlighted D-pad and silver arrows show rotation and sideways movement. A miniature load drops beside the red A button. On the lift, vertical travel replaces rotation. In the shop, Right goes to a refundable cart item, A removes one pack and Right from the cart selects Build. If nothing is refundable, Right goes straight to Build.

Each stack needs its own supporting pieces. Unrelated stacks can advance independently. The view keeps the lowest unfinished work in sight and fades the framing behind new finishes.

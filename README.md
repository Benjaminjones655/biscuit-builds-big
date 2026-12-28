# Biscuit Builds Big

Help Biscuit and the mole crew build six landmarks. Choose any plot on the town map, follow Mayor Duck’s plans and cut the ribbon. [Compare the tower plans and worksites](art/plans-and-sites.png), [compare 25 construction plans](art/construction-stages.png), [see the five new projects](art/town-projects.png), [watch the 30-second controls demo](../Biscuit%20controls.mp4) or [watch the playtest](../Biscuit%20playtest.mp4).

## Play on a computer

[Start a fresh trial](playtest/Start.html) to see the town and the mayor's offer without touching the saved game. [Open the regular preview](../Biscuit%20Builds%20Big.html) to save progress in the browser. Keep the HTML file beside the game directory for the shortcuts. The standalone game includes its art, code and audio.

| Input | What it does |
|---|---|
| Arrows | Choose, drive, move the hook or move the lift |
| Z or Space | A selects, buys, digs, drops or installs. Hold to pour. |
| X | B opens the plan from the site or shop. Press again to return. In the yard it cancels. |
| Enter | Start pauses or resumes. Choose the house to leave. |

Press A on the title to start or continue. On the town map, use the arrows and A to choose a project. Follow Mayor Duck’s request with A. Numbered pictures preview the stages. Press A on the current stage to open its plan. At the top, compare the current build on the left with the goal on the right. The wooden panel underneath shows the total order for that step.

### Store, plans and worksite

The three tabs show a storefront, a blueprint and a crane. Move left or right between tabs and select with A. The store opens on the first item so a child can buy it immediately.

- Use Up and Down on the left shelf. A buys a rental or pack. Steel comes in packs of five. The cart counts individual pieces including stock carried over from earlier orders. A check marks a rental already in use.
- Press Right from the shelf to select the matching cart item or the closest refundable item. Up and Down move between refundable items. A beside the red minus returns one pack for the coin amount shown. A partial pack refunds just the remaining pieces. When the last item is gone, the cursor returns to the shelf. You can also press Left to return.
- Press Right from the cart, then A to build. If nothing can be refunded, Right goes straight from the shelf to the build tab. Up from the first shelf item also reaches the tabs.
- Press B to check the plan at any time between actions. From a machine, Down opens the store. An empty crane goes to the yard with Down. Choose the cart there, or press B and then Up on any live worksite plan to shop directly.

On payday, B sells all the leftovers for the amount shown. A keeps your materials for the next construction stage. Each project has its own supplies and budget. Finish selling before leaving the last payday. A cuts the ribbon, then A returns to the title after the celebration.

To switch projects mid-build, press B from the worksite or shop, then Left on the live plan. B on the current stage in the overview also returns to town. Blueprints mark unfinished work. A check mark shows a completed project. Choose it again to replay.

## Choose a project

The shortcuts open the mayor’s request in a temporary game. The tower is the first plot on the [town map](playtest/Start.html).

| Project | Construction sequence | Skip to the ribbon |
|---|---|---|
| [Airport](playtest/Airport.html) | Grade the site, [deliver asphalt](playtest/Asphalt.html) and [roll it flat](playtest/Runway.html). Pour the foundation, build the [steel frame](playtest/Hangar.html) and finish the terminal and tower. | [Plane takeoff](playtest/Airport%20Opening.html) |
| [Soccer stadium](playtest/Stadium.html) | Level the site, excavate, pour a foundation, erect the [steel terraces](playtest/Terraces.html), then install the stands, turf, scoreboard and lights. | [Soccer match](playtest/Stadium%20Opening.html) |
| [Railway](playtest/Railway.html) | Clear the hills, lay ballast and track, set platforms, build [station frames](playtest/Station%20Frame.html), add clocks and walls, then couple the train. | [Boarding and departure](playtest/Railway%20Opening.html) |
| [Bridge](playtest/Bridge.html) | Rotate the concrete piers upright. Stack [three sections per tower](playtest/Pylons.html), hang the main cables, attach the [suspenders](playtest/Suspenders.html), then install the deck. | [First traffic](playtest/Bridge%20Opening.html) |
| [Lighthouse](playtest/Lighthouse.html) | Join the island and concrete base, erect the [steel tower](playtest/Lighthouse%20Frame.html), clad it, then install the gallery, lamp and dome. | [Night crossing](playtest/Lighthouse%20Opening.html) |

Press A once to cut the ribbon, then let the scene run. The new opening animations repeat until you press A again.

## Try a machine

The links below start with supplies already in the yard. They use temporary saves.

| Trial | How to play |
|---|---|
| [Leveling](playtest/Level.html) | Drive over a raised block. Press A to clear the gold outline down to the dashed line. |
| [Excavation](playtest/Dig.html) | Scoop all 24 blocks. Each truck carries six. |
| [Foundation](playtest/Pour.html) | Hold A to pour one square, then release. Fill the bottom and both side walls. |
| [Basement](playtest/Parking.html) | Move left into the yard. Choose the car with Right, press A, move Right one half-block, then press A. Fill both decks. |
| [Center column](playtest/Crane.html) | The bays are in. Press Up or Down to rotate the beam, then A to drop it between them. |
| [Steel frame](playtest/Structure.html) | Place four columns, one central X-brace and six horizontal girders on each floor. |
| [Finishes](playtest/Finishes.html) | Choose a panel from the yard. Move the lift with all four arrows. Match the plan and press A. Fit the spire last, centered above the top floor. |
| [Ribbon cutting](playtest/Ribbon.html) | Press A to cut the ribbon. Biscuit cheers, the mayor tips his hat and the band plays. Press A to return to the title. |

Each sideways tap moves the crane half a block. Up or Down rotates a beam or concrete pier when the curved arrow appears. Down with an empty crane swings straight to the shelf. The white outline shows where the load will land. An incorrect piece comes back. With an empty hook, A reloads the previous type if available or opens the yard. Move left into the yard to change pieces or select the shopping cart for more supplies.

The [gray D-pad](art/crane-controls.png) highlights the directions to press. Beside A, a miniature piece drops into a bracket. On the lift, Up and Down move the panel vertically. Earlier steel fades behind the finishes so you can see the new pieces.

Try the [stadium frame](playtest/Terraces.html). You can build either stand all the way up before starting the other. Each girder still needs the supports directly underneath it.

## Develop locally

Run these commands from this directory with Node 24+ and Python 3.11+.

```sh
node --test
node tools/preview.mjs
python3 -c "import http.server as h; h.ThreadingHTTPServer.request_queue_size=128; h.ThreadingHTTPServer(('127.0.0.1',8267),h.SimpleHTTPRequestHandler).serve_forever()"
```

Open the [Cubby frame](http://127.0.0.1:8267/index.html) or [bare game](http://127.0.0.1:8267/index.html?bare). The preview command regenerates the desktop HTML and its shortcuts. Use a separate browser profile for hash starts on the served kit page because they can replace its saved game.

See the [handoff](HANDOFF.md), [current design](DESIGN.md) and [original pitch](PITCH.md).

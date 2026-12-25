# Biscuit Builds Big

Help Biscuit and the mole crew build six landmarks. Choose any plot on the town map, follow Mayor Duck’s plans and cut the ribbon. [Compare the tower plans and worksites](art/plans-and-sites.png), [see the five new projects](art/town-projects.png) or [watch the playtest](../Biscuit%20playtest.mp4).

## Play on a computer

[Start a fresh trial](playtest/Start.html) to see the town and the mayor's offer without touching the saved game. [Open the regular preview](../Biscuit%20Builds%20Big.html) to save progress in the browser. Keep the HTML file beside the game directory for the shortcuts. The standalone game includes its art, code and audio.

| Input | What it does |
|---|---|
| Arrows | Choose, drive, move the hook or move the lift |
| Z or Space | A selects, buys, digs, drops or installs. Hold to pour. |
| X | B opens the plan from the site or shop. Press again to return. In the yard it cancels. |
| Enter | Start pauses or resumes. Choose the house to leave. |

Press A on the title to start or continue. On the town map, use the arrows and A to choose a project. Follow Mayor Duck’s request with A. Numbered pictures preview the stages. Press A on the current stage to open its plan. At the top, compare the current build on the left with the goal on the right. The wooden panel underneath shows the total order for that step.

Use Up and Down on the left shelf. A buys a rental or pack. Steel sells in packs of five. The cart on the right counts individual pieces, including stock carried forward from earlier stages. Buy enough to reach the plan total. Right selects the green exit, then A leaves for the site. To return unused goods, press Up or Down from the exit to select an item in the cart, then press A beside the red minus to sell up to one pack at the displayed price. Open packs refund the value of the remaining pieces. Left returns to the shelf. B lets you check the order at any time between actions.

On payday, B sells all the leftovers for the amount shown. A keeps your materials for the next construction stage. Each project has its own supplies and budget. Finish selling before leaving the last payday. A cuts the ribbon, then A returns to the title after the celebration.

To switch projects mid-build, press B from the worksite or shop, then Left on the live plan. B on the current stage in the overview also returns to town. Blueprints mark unfinished work. A check mark shows a completed project. Choose it again to replay.

## Choose a project

The shortcuts open the mayor’s request in a temporary game. The tower is the first plot on the [town map](playtest/Start.html).

| Project | Construction sequence |
|---|---|
| [Airport](playtest/Airport.html) | Level the field, roll six runway sections with A, build the terminal, then raise the control tower. |
| [Stadium](playtest/Stadium.html) | Excavate one row, pour its foundation, assemble both stands and fit the turf, scoreboard and lights. |
| [Railway](playtest/Railway.html) | Clear the hills, lay the track, build the two clock stations and couple the train. |
| [Bridge](playtest/Bridge.html) | Rotate the two piers upright with Up or Down. Add the deck, pylons and suspension cables. |
| [Lighthouse](playtest/Lighthouse.html) | Join the rocky island, stack the tower, install the gallery and lantern, then add the domed roof. |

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

Each sideways tap moves the crane half a block. Down with an empty crane swings straight to the shelf. The white outline shows where the load will land. An incorrect piece comes back. With an empty hook, A reloads the last available type. Move left into the yard to change pieces or select the shopping cart for more supplies.

## Develop locally

Run these commands from this directory with Node 24+ and Python 3.11+.

```sh
node --test
node tools/preview.mjs
python3 -m http.server 8267 --bind 127.0.0.1
```

Open the [Cubby frame](http://127.0.0.1:8267/index.html) or [bare game](http://127.0.0.1:8267/index.html?bare). The preview command regenerates the desktop HTML and its shortcuts. Use a separate browser profile for hash starts on the served kit page because they can replace its saved game.

See the [handoff](HANDOFF.md), [current design](DESIGN.md) and [original pitch](PITCH.md).

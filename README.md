# Pocket Parlor

Twelve little games for a short break: Klondike, Spider, FreeCell, TriPeaks, Mahjong, Sudoku, Mines, 2048, Block Puzzle, Bubble Pop, Color Sort and Parking Jam. A web app with no build step and no server: scores and levels stay on the device.

## Install on the iPhone

1. Open the page in Safari.
2. Tap Share, then **Add to Home Screen**.
3. Open Pocket Parlor from the Home Screen. It has its own storage there, separate from Safari.

After the first start it also works without a connection.

iOS can delete the scores if the Home Screen app is removed. Settings → Progress → **Copy** gives you a code to keep; **Paste** adds it back, here or on another device.

## Publish

Settings → Pages → Deploy from a branch → `main`, folder `/ (root)`.

With every release, raise `VERSION` in `sw.js`. Phones then offer the new version on the start screen.

## Code

| File | What it does |
| --- | --- |
| `index.html` | All games and scores. The 120 levels each of Color Sort and Parking Jam are tables with one short recipe and a seed per level |
| `style.css` | The look: rooms, boards, buttons, light and dark |
| `art.js` | Drawn artwork: room colours, court cards, start-screen pictures, scenery |
| `lang.js` | German texts, keyed by the English ones in the code |
| `img/grain.png` | The felt texture |
| `tools/` | Search programs that picked the levels, as working files. The app does not use them |
| `sw.js` | Keeps the app on the device |

Run it locally with `python3 -m http.server`.

The fonts are Bagel Fat One and Rubik under the SIL Open Font License, see `fonts/LICENSE.txt`.

# Tools

They all use the Chrome or Edge you already have, hidden in the background. If it is somewhere unusual, set `BROWSER_PATH` to it.

## See a change on every window

```
npm run look -- /team
```

builds the site and puts pictures of the page, from top to end, side by side in `looks/`: one sheet for a desktop, one for a phone.

| To see | Run |
|---|---|
| every page at once | `npm run look` |
| exact moments, 0 is the top and 1 the end | `npm run look -- /team 0.3 0.35` |
| other windows | `npm run look -- /team --on=tablet,sideways,small,tiny,square` |
| a window of your own | `npm run look -- /team --on=412x915` |
| a later moment of the animation, in seconds | `npm run look -- /team 0.3 --time=9` |

## Check a change

```
npm test
```

builds the site and checks it in about a minute. `npm test -- speed` runs one part.

| Part | What it checks |
|---|---|
| `files` | sizes of everything a visitor downloads, no new library, no broken link, the last sun of a page has the colour of the next page |
| `flight` | the dragon does not lie on words people are reading, on a phone and on a desktop |
| `pages` | every page in seven windows: no errors, no sideways scrolling, no text outside the window, nothing that floats while you scroll, colours that follow each other |
| `touch` | page travel, curtain, menu, and every character that answers a hand |
| `quiet` | the page sleeps when nobody is there, memory does not grow, battery saver, less motion, no graphics |
| `speed` | code and throwaway memory per frame, draw calls, shapes, no layout reads, no new styles while scrolling, real frames on a slowed processor, start-up |

The limits are at the top of `tools/checks/files.mjs` and `tools/checks/speed.mjs`. When something goes over one, make the page lighter. Do not raise the limit.

Close heavy programs before you trust a failed `speed`, and run that part alone a second time.

## Change or add a drawing

Every character is drawn by a small function in `tools/drawings/`:

| File | Drawings |
|---|---|
| `animals.js` | cranes, koi, the boat |
| `people.js` | builders, robot, drone, lanterns, gate, pine, bamboo, mountains, beads, the ten seals |
| `castle.js` | roofs, walls and stones of the castle |
| `rewards.js` | shirt, pouch, notes, trophy, certificate, letter |
| `signs.js` | words painted on cloth: the banners of the sponsors' road |
| `pen.js` | the pen they all use |

1. Change a function, or write a new one and add it to the list at the end of the file: name, width, height, function.
2. Draw with `INK`, `PAPER` and `RED` only. The engine turns them into the colours of each screen.
3. Run `npm run drawings`.
4. Use it in a screen: `G.put('name', x, y, z, size)`.

The dragon's head, the cloud and the castle's spire come from the team's own pictures in `drawings/source/`.

## Change the photographs

Put them in a folder, named in the order you want, and run

```
npm run photos -- path/to/folder winners
```

It puts the sheet in `src/pictures/` and prints the lines to put on the page. For the winners, also set the number of photographs in `src/content/rewards.ts`.

## Show a brochure

In Canva: Share, Download, PNG, all pages. Put the files in a folder of their own and run

```
npm run brochure -- path/to/folder sponsor-brochure
```

It makes one light picture of every page in `src/pictures/sponsor-brochure/`, and the sponsors page shows them. With `brochure` as the name, they appear on the Brochure page. Put the link to the PDF itself in `src/content/site.ts`.

# Tools

Both use the Chrome or Edge you already have, hidden in the background. If it is somewhere unusual, set `BROWSER_PATH` to it.

## Change or add a drawing

Every character is drawn by a small function in `tools/drawings/`:

| File | Drawings |
|---|---|
| `animals.js` | cranes, koi, the boat |
| `people.js` | builders, robot, drone, lanterns, gate, pine, bamboo, mountains, the ten seals |
| `castle.js` | roofs, walls and stones of the castle |
| `rewards.js` | shirt, pouch, coin, medal, letter |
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

It prints the line to put on the page. For the winners, also set the number of photographs in `src/content/rewards.ts`.

# How the website works

For everyone who will change it. Read the first half once, and come back to the recipes when you need them.

- Only changing words, names or dates? The table in the [README](../README.md) is all you need.
- Making something in 3D? Read this first, then the [3D guide](3d-guide.md).
- An AI agent? Start with [AGENTS.md](../AGENTS.md).

**Contents:** [In one minute](#in-one-minute), [From opening to sleeping](#from-opening-to-sleeping), [A page is a stack of screens](#a-page-is-a-stack-of-screens), [What a screen does](#what-a-screen-does), [Places, sizes and depth](#places-sizes-and-depth), [One frame](#one-frame-step-by-step), [Recipes](#recipes), [Check and publish](#check-and-publish), [Why it is built this way](#why-it-is-built-this-way), [When something looks wrong](#when-something-looks-wrong)

## In one minute

A page is plain HTML, made by [Astro](https://astro.build). One canvas fills the window behind it, and a small engine draws everything on that canvas: the dragon, the characters, the suns, and the lettering.

The real text stays in the page, see-through, exactly over its drawn copy. That is why links, search engines, screen readers and "find on page" all work.

The engine asks two questions for every frame:

1. How far has the page been scrolled?
2. What time is it?

Everything on the screen follows from those two numbers. Nothing has to be started, stopped or cleaned up, and any moment can be drawn again. Open the site, open the browser's console and try:

```js
scene.at(1.4, 3)            // the page scrolled 1.4 windows down, 3 seconds in
scene.stops()               // every screen with the scroll it starts at
scene.go()                  // carry on
```

## From opening to sleeping

| Moment | What happens | File |
|---|---|---|
| The page arrives | It already has its styles inside, so its colour and the curtain show at once | `layouts/Page.astro` |
| Loading | Fonts, the drawings and the engine load side by side. The work is cut into small pieces, so the phone keeps answering | `start.ts` |
| First frame | The page is measured once, the first screen is lettered, the dragon arrives | `layout.ts`, `lettering.ts` |
| You scroll or point | A frame for every refresh of the screen | `loop.ts`, `frame.ts` |
| 5 seconds without a touch | Half as many frames | `loop.ts` |
| 24 seconds without a touch | It falls asleep and uses nothing, until you move again | `loop.ts` |
| You follow a link | The next page is fetched, a sun swallows the screen, and the new page opens inside it. The engine never starts again | `travel.ts` |

If a device cannot draw with WebGL, the page gets the class `flat` and stays a plain, complete page (`styles/plain.css`). If someone asked their device for less motion, every screen is a still picture.

## A page is a stack of screens

This is a whole page:

```astro
<Page title="Contact, Hacksagon 2027" description="…" ground="red" reading>
  <Screen name="x-open" ground="red" height={1.7}>
    <h1 class="at big title left head"><Lines of={['Reach us']} /></h1>
    <p class="at say left low" data-p>{site.address}</p>
  </Screen>

  <NextPage href="/" name="Start" label="Back to the" ground="red" sun="ink" />
</Page>
```

- **`Page`** is what every page shares. `ground` is the colour it opens on. Set `reading` when the page has papers with ordinary text, so the drawing follows the scroll exactly. On the home page it follows softly, so there everything you see must be drawn.
- **`Screen`** is one picture. `height={1.7}` keeps it in the window for 1.7 windows of scrolling. Without a height it is as long as its text and scrolls like any page. `name` says which object in `src/engine/screens/` draws it.
- **`NextPage`** is the last screen of every page: a sun that leads on.

**The colours form a chain.** The sun of `NextPage` fills the window when you travel, so it must have the colour the next page opens on. `npm test` checks the chain.

### Text

| Write | You get |
|---|---|
| `<Lines of={['One line', 'and another']} />` | lettering on the canvas, one line per entry. The dragon can fly through it |
| `<p data-p>…</p>` | the same for longer text. It is cut into lines to fit the window |
| `<div class="paper">…</div>` | ordinary text on hanging paper, for things people read |
| `<Plate href="…">…</Plate>` | a button: a wooden plate with red ends, for a link that matters. The canvas draws it, so it stays with everything around it |
| `<Reader title="…" link={site.brochure} />` | Google Drive's preview of a PDF, on a paper. Without a link it shows the pages you put inside |

Type comes in four classes: `big` (League Gothic), `title`, `lead` and `say` (Montserrat). `at` places something freely on the screen, `left`, `right` and `low` move it to the margins.

### Marks the engine understands

| Attribute | Meaning |
|---|---|
| `data-box="seat"` | the engine knows where this is: `G.boxes('seat')` |
| `data-id="clock"` | a line of lettering a character can find and move: `G.word('clock')` |
| `data-hue="red"` | the line is red on a white screen |
| `data-on="0"` | the line keeps one colour whatever is behind it: 0 ink, 1 red, 2 paper |
| `data-out` | an outline that fills when the light reaches it |
| `data-digits` | a number that counts: a character sets its `value`. `data-digits="inr"` adds the rupee sign and commas |
| `data-z="-30"` | on a `paper`: its depth. Without it the paper hangs in front of the dragon, so nothing ever covers what is written on it |

## What a screen does

`<Screen name="x-open">` is drawn by the object registered as `'x-open'` in `src/engine/screens/index.ts`:

```ts
export const open: Screen = {
  points: [
    [200, 300, -3600],                              // across, down, depth
    [1440, 560, -520, { N: [1420, 660, -520] }],    // N: another place on phones
    [1160, 214, 40, { v: 0, look: [0.9, 0.3, 0.3] }], // be here when the screen starts
    [1330, 260, 60],
  ],
  suns: [{ ground: RED, sun: PAPER, x: 1130, y: 400, r: 222, z: -900, swell: [0.6, 1.2] }], // so the next screen is paper
  draw(G) {
    G.put('lantern', G.X(300), G.Y(200), -40 * G.u, 0.8 * G.u, Math.sin(G.t) * 0.1);
  },
};
```

- **`points`** is where the dragon's head passes, in order. The engine joins the points of all screens into one smooth line, and scrolling moves the dragon along it.
- **`suns`** are the suns of this screen. With `swell`, a sun grows until it is the ground of the next screen, which must have that colour. If the next screen keeps the ground, let the sun shrink away with `way` instead.
- **`draw(G)`** draws the characters. It runs for every frame while the screen is in the window. `G` is the stage, with everything it can use.
- **`wire(G, wake)`** runs once when the page opens, for things people can click.

Hover any of these names in VS Code to read what it means. The explanations live in `src/engine/types.ts` and `src/engine/stage.ts`.

## Places, sizes and depth

Every screen is planned on a sheet of **1440 x 900**, and the engine fits that to any window.

| Use | For |
|---|---|
| `G.X(1130)`, `G.Y(400)` | a place on the 1440 x 900 sheet. Stretches with the window |
| `G.C(720)`, `G.D(450)` | the same, measured from the middle. Circles stay circles |
| `… * G.u` | every size, distance and depth. `40 * G.u` is about 40 pixels on a 1440 x 900 window, and less on a phone |
| `G.tall`, `G.slim` | a phone held upright, a square or upright window. Give those their own places |
| `G.boxes('seat')` | the places of elements marked with `data-box`, for characters that belong to the text |
| `G.q` | how far this screen has been scrolled, in windows |
| `G.t`, `G.dt` | the time, and the time since the last frame, in seconds |

**Depth** is the third number. 0 is the lettering. Less is further away and drawn first, more is nearer and drawn over it.

```
 -9000   a sun that has swollen into the ground
 -4000   mountains
 -1500   cranes in the distance
  -900   a resting sun
  -300   the dragon behind the letters
     0   the lettering
  +300   the dragon in front of the letters
  +600   waves and clouds close to you
 +1200   your eye
```

The dragon really flies at its depth: far away it is small, close to you it is large. In its `points` you write the place where the head should be *seen*, and the engine works out where that is in space.

Things made with the [building kit](3d-guide.md) stand in space too. The further away, the smaller they are and the closer to the middle of the window.

A drawing placed with `G.put` stays where and as large as you say. Its depth only decides what covers it.

**Letters step aside.** The dragon never cuts through a letter. Where its flight meets large figures, every one of them lies wholly behind the dragon or wholly in front of it, whichever is nearer to the flight. A title and a line of small text always stay in front as a whole, unless the dragon passes more than about 135 units before them. `weave()` in `lettering.ts` works this out once, when the page is measured. For things you draw yourself, do the same: let the dragon fly at depth 0 and hang one scroll at `-130`, the next at `130`, as in `screens/mentors.ts`.

**The camera** waits. While a screen with a `height` is in the window, the picture stands still and only the dragon and the characters move. Then it glides to the next one. `page.ts` works that out.

## One frame, step by step

`paint()` in `src/engine/frame.ts`:

1. **Where are we?** The scroll position gives the camera and how far along its path the dragon is.
2. **The sun** of this moment gives the two colours of the screen: the ground, and the sun growing over it.
3. **The dragon** is bent along its path: `pose()` in `dragon.ts`.
4. **The screens** in the window draw their characters. Nothing appears yet: every `G.put` only adds a few points to one long list.
5. **Sorting.** `gather()` in `draw/batch.ts` puts the dragon's slices and all characters in order of depth, and sends them to the graphics chip in one go.
6. **Drawing, from far to near.** Suns, seas, photographs and lettering lie on flat planes. Between two planes, everything on the list that belongs there is drawn with a call or two. This is how the dragon can pass behind one letter and in front of the next.

| File in `src/engine/` | Its job |
|---|---|
| `main.ts`, `start.ts`, `wait.ts` | starting up |
| `loop.ts`, `now.ts` | running and sleeping, and what changes from frame to frame |
| `travel.ts`, `curtain.ts` | from page to page, the curtain and the menu |
| `view.ts`, `page.ts`, `layout.ts` | the window, the screens, the camera |
| `path.ts`, `dragon.ts` | the dragon's line through space, its body and head |
| `lettering.ts` | the text on the canvas |
| `stage.ts`, `suns.ts`, `photos.ts` | what characters can use |
| `frame.ts`, `draw/` | the frame, the list, the programs on the graphics chip, the sheet of drawings |
| `screens/` | one file per page, plus `kit.ts` (small shared characters and flights), `building.ts` (3D), `castle.ts` and `reader.ts` (leafing through a brochure) |

## Recipes

Run `npm run dev` while you work. The page redraws when you save.

### Move the dragon

Change the `points` of the screen. Useful options, after the depth:

| Option | Effect |
|---|---|
| `{ v: 0.4 }` | the head is here when the screen has been scrolled 0.4 windows. Points without `v` are timed between their neighbours |
| `{ P: [x, y, z] }` | another place on phones, drawn on a sheet of 390 x 844. A loop keeps its shape there |
| `{ N: [x, y, z] }`, `{ S: [x, y, z] }` | another place on phones, and on squarish windows, still on the sheet of 1440 x 900. On a phone that sheet is squeezed to a quarter of its width |
| `{ at: 0.4 }` | read x and y as they look when the screen has come this far, instead of when the head arrives |
| `{ c: 1 }` | measure from the middle, for circles round a sun |
| `{ look: [x, y, z] }` | where the head faces while it hovers |
| `{ m: 0.8 }` | its size |

Never let it pass from in front of a figure to behind it while both are in the window. That cuts it in two. Let it leave the window and come back.

Where people read, use one of the two ready flights from `kit.ts`: `behind(P, things)` goes behind rows of things, once from the left and once from the right, and `beside(P, papers)` goes down the margin. Turns that are too tight for the dragon's body are rounded off by themselves.

To fly it round elements of the page, make `points` a function. It gets the page, and `P.pin(element, across, down, depth)` is a point on that element. `screens/team.ts` does this for every row of people.

### Add a character to a screen

1. Find a drawing in the [catalogue](pictures/drawings.webp).
2. Put it on the stage in the screen's `draw(G)`:

   ```ts
   // name, x, y, depth, size, turn, mirror (1 or -1), held at: across and down, 0 to 1
   G.put('robotA', G.X(300), G.Y(820), -20 * G.u, 0.8 * G.u, 0, 1, 0.5, 1);
   ```

3. Make it move with `G.t`: `Math.sin(G.t * 2) * 5 * G.u`.

`kit.ts` has ready-made ones: `crane`, `flock`, `lantern`, `hills`, `stars`, `swim`, `lights`.

### Add a drawing

Draw it with code in `tools/drawings/` and run `npm run drawings`. [tools/README.md](../tools/README.md) explains how. It also updates the catalogue.

### Replace or add a picture

Pictures live in `src/pictures/`. To replace one, put the new file there under the old name. To use a new one in a page, import it:

```astro
import map from '../pictures/map.webp?url';
…
<img src={map} width="600" height="400" alt="The way to the campus" loading="lazy" />
```

When the site is built, `map.webp` becomes something like `map.C4k9xQ2a.webp`. The letters change whenever the picture does. That is why browsers can keep every picture for a year, which saves data, and still nobody sees an old one. Files in `public/` get no such name, so keep pictures out of it.

### Add a screen to a page

1. Add `<Screen name="t-prizes" ground="red" height={2}>` with its text to the page.
2. Write the object that draws it in `src/engine/screens/`. An empty one is enough to begin: `{ points: [] }`.
3. Register it in `src/engine/screens/index.ts` under the same name.
4. The colours must follow each other: the sun of the screen above swells into the new ground, or both screens have the same ground. `npm test` tells you if they do not.

### Add a page

1. Make `src/pages/venue.astro`. Copying `contact.astro` is a good start.
2. Write its screens as above.
3. Add it to `src/content/pages.ts`. The curtain and the menu both read that list. Use `more: true` to keep it off the rod, which is full.
4. Put it in the chain: the `NextPage` of the page before leads to it, with its opening colour as `sun`, and its own `NextPage` leads on.
5. Run `npm test`. It finds pages by itself and checks the new one too.

### Change the look of text

Styles are in `src/styles/`, one file per area. They are loaded in the order written in `layouts/Page.astro`, and later ones win. After a change, look at every window size: `npm run look -- /venue --on=desktop,phone,tablet,sideways,small,tiny`.

## Check and publish

| Before you ask others to look | |
|---|---|
| `npm run check` | finds typing mistakes in code, pages and content |
| `npm test` | checks every page in seven window sizes, that the dragon stays off the words, every link and button, download sizes, and the cost of a frame. About a minute |
| `npm run look -- /team` | puts pictures of a page side by side in `looks/`. Look at the phone first, most visitors use one |

1. Make a branch and commit in small steps. One idea per commit.
2. Open a pull request. Vercel answers with a link to a preview: open it on a real phone.
3. Merge with a merge commit, so the history keeps every step. A minute later the change is live.
4. `npm test -- --site=https://hacksagon-2027.vercel.app` checks the live site.

## Why it is built this way

| Choice | Reason |
|---|---|
| Astro | It turns pages into plain HTML and adds no code of its own. We measured the same page on a slow phone and network: Next.js sent 165 KB of JavaScript and was ready after 3.9 seconds, Astro 42 KB and 2.5 seconds |
| Our own engine | It does exactly what this site needs in about 42 KB. General 3D libraries are several times larger before the first drawing |
| One canvas, one sheet of drawings | The dragon's body and every character go to the graphics chip together. That keeps a frame under 50 calls |
| No depth buffer | Ink drawings have soft edges. Sorting them and drawing from far to near keeps those edges clean |
| Lettering on the canvas | Only then can the dragon weave through the letters, and the letters lean as it passes |
| Drawings as three flat colours | The graphics chip cuts the edges fresh at every size, so a small sheet stays sharp, and the colours can change with the screen |
| Fewer pixels before fewer frames | When a device is slow, the engine lowers the sharpness a little. If that does not help, it puts it back |
| Tests with numbers | "It feels fast here" says nothing about a cheap phone. `npm test` does |

## When something looks wrong

| You see | Look for |
|---|---|
| A page without dragon or characters | an error in the browser's console. `lastErr` holds the first one |
| A character is missing | the name in `G.put` must be in the [catalogue](pictures/drawings.webp), and its place inside the window |
| A character slides while you scroll | `G.Y()` moves with its screen. Places from `G.boxes()` need `- G.oyCam()` |
| Two things flicker or cut through each other | they have the same depth. Move one by `1` |
| A drawing covers the dragon, or the other way round | their depths. Compare with the list [above](#places-sizes-and-depth) |
| A drawing disappears behind a paper | papers hang at depth 290. Put it at 295, or give the paper another `data-z` |
| The dragon lies on words | its `points`. `npm test -- flight` names the line |
| A button or a line floats while you scroll | it is ordinary page content. Use `<Plate>`, draw it, or put it on a paper. `npm test -- pages` names it |
| Text is there but cannot be seen | lettering (`t`, `Lines`, `data-p`) must be inside a `Screen` |
| A flash of the wrong colour between screens or pages | the sun before it has another colour. `npm test -- files pages` names the place |
| Fine on a computer, slow on a phone | `npm test -- speed` names the page and the reason |
| It ignores what I changed in a drawing | run `npm run drawings`, then reload |

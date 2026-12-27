# Making things in 3D

How the dragon and the castle are made, and how to make something new that stands in the same space, looks drawn by the same hand, and costs almost nothing.

Read [How the website works](how-it-works.md) first, at least "Places, sizes and depth".

**Contents:** [The trick](#the-trick), [Which tool for what](#which-tool-for-what), [Build something new](#build-something-new), [From a flat picture to 3D](#from-a-flat-picture-to-3d-how-the-castle-came-about), [The dragon](#the-dragon), [Things that bend](#things-that-bend), [Depth, and what goes wrong](#depth-and-what-goes-wrong), [What it may cost](#what-it-may-cost), [Before you call it done](#before-you-call-it-done)

## The trick

There is no 3D library, no mesh file and no lighting. There are flat strips of ink drawings, placed on surfaces in space.

1. **A surface is a strip.** It has an upper and a lower edge, cut into a few slices. Every point has a place in space: across, up, deep.
2. **Perspective is one division.** The eye is 1200 units in front of the lettering. A point at depth `z` is drawn `1200 / (1200 - z)` times as large and as far from the middle of the window. That is all the 3D there is.
3. **Surfaces that face away are left out.** Four walls of a house are drawn as the two you can see.
4. **Everything is sorted by depth** and drawn from far to near, the dragon's slices in the same list as the walls. That is why it can wind round a tower.
5. **The light is a second drawing.** A roof has dark tiles, and lit tiles laid over them as strongly as that side faces the light, which comes from the right.
6. **The ink does the rest.** Bold outlines, three flat colours and a drawn texture make simple shapes look like a woodcut. Few slices are enough.

## Which tool for what

| You want | Use | Example |
|---|---|---|
| A flat character that stands in the scene, sways or grows | `G.put()` | cranes, builders, lanterns |
| Something with sides, that keeps its shape and turns or moves | `building()` once, then `G.model()` in every frame | the castle, `screens/castle.ts` |
| A drawing that bends along a line | `G.bend()` | koi, `swim()` in `screens/kit.ts` |
| A surface that changes its shape | `G.strip3()` | the pages of the booklet, `screens/brochure.ts` |
| Plain cloth, boards, ropes | `G.cloth()`, `G.box()`, `G.rope()`, `G.bar()` | banners, hanging papers |
| Water | `G.sea()` | the sea before the castle |
| The dragon | its `points` | every screen |

Take the first line that does the job. A flat drawing with a depth of its own is often all you need.

## Build something new

![Two stone lanterns, one behind the dragon and one in front of it](pictures/stone-lantern.webp)

This stone lantern is the complete example. It is not used on the site, so you can copy it into a new file and change it.

```ts
/** A stone lantern, as in a temple garden. */

import type { Stage } from '../stage';
import type { Model } from '../types';
import { building } from './building';

const build = () => {
  const { model, wall, lid, rim, corners, roof, spire } = building();
  // the foot, wider below than above
  wall('tBase', 0, 0, 70, 70, 0, 58, 58, 30, 140);
  corners(0, 0, 70, 70, 0, 58, 58, 30);
  lid('ink', 0, 0, 58, 58, 30);
  rim(0, 0, 58, 58, 30, 9, 'tRail');
  // the post
  wall('paper', 0, 0, 22, 22, 30, 17, 17, 150, 60);
  corners(0, 0, 22, 22, 30, 17, 17, 150);
  // the shelf, wider above than below
  wall('ink', 0, 0, 24, 24, 150, 56, 56, 172, 200);
  rim(0, 0, 56, 56, 172, 9, 'tRail');
  // the room for the light, and its roof
  wall('tDoor', 0, 0, 42, 42, 172, 42, 42, 234, 84);
  roof(0, 0, 96, 96, 228, 13, 13, 54, 42, 42, 24);
  spire(0, 0, 274, 0.24);
  return model;
};

let built: Model | undefined;

/** x, y: the middle of its foot in the window. k: pixels per unit. */
export const stoneLantern = (G: Stage, x: number, y: number, k: number, turn: number, z = 0) =>
  G.model((built ??= build()), x, y, k, turn, z);
```

And in the `draw(G)` of a screen, one behind the dragon and one in front of it, as in the picture:

```ts
stoneLantern(G, G.X(300), G.Y(830), 1.3 * G.u, 0.62, -300 * G.u);
stoneLantern(G, G.X(1130), G.Y(800), 1.02 * G.u, -0.3, 170 * G.u);
```

### 1. Think in boxes

Draw a side view on paper and cut it into boxes, one above the other. Write down for each box how far it reaches to the side, and from which height to which. The lantern is a foot, a post, a shelf, a room and a roof.

You work on a **ground plan**, as if the thing faced you:

```
             back 2
          ┌──────────┐
          │          │        across   to the right   (cx, A)
  left 3  │    0,0   │  right 1   deep   towards you    (cz, B)
          │          │        up       the height      (h)
          └──────────┘
             front 0          ↓ you
```

- The middle of the foot is `0, 0` at height `0`.
- `A` and `B` are half the width and half the depth. A box with `A = 70` is 140 wide.
- One unit is `k` pixels. The castle's keep reaches 236 units to each side, and is about 1,450 high with twelve floors.

### 2. Put the pieces together

| Piece | What it makes |
|---|---|
| `wall(name, cx, cz, A, B, h, At, Bt, ht, rep)` | four walls from `A x B` at height `h` to `At x Bt` at height `ht`. They may lean. The drawing repeats about every `rep` units |
| `lid(name, cx, cz, A, B, h)` | a flat top |
| `rim(cx, cz, A, B, h, size, name)` | a line round the top edge |
| `corners(cx, cz, A, B, h, At, Bt, ht)` | lines along the four corners |
| `roof(cx, cz, A, B, h, At, Bt, H, Aw, Bw, up)` | a tiled roof: eaves `A x B` at height `h`, rising by `H` to `At x Bt`, on a wall `Aw x Bw`, corners turned up by `up` |
| `gable(cx, cz, side, g, h, H, d, back)` | a small pointed roof on one side |
| `house(cx, cz, A, B, h, floors, At, Bt, { big, lamps, door, gables })` | floors that step in as they rise. Returns the height it reached |
| `spire(cx, cz, h, size)` | the spire |
| `drawing(name, h, size, more)` | a flat drawing at the point found last with `side()` or `along()`. It can swing |

The strokes are in the [catalogue](pictures/drawings.webp): `tWall` windows, `tBase` stone, `tDoor` a red door, `tTop` and `tDark` tiles, `tUnder` the shadow under a roof, `tStep` stairs, `tGable`, `tLine` a line of ink, `tRail` a line of ink with paper in it. Plain colours are `'ink'`, `'paper'` and `'red'`.

For any other shape, use `surface()` and `edge()` yourself. They take the number of slices and a function that says where each slice is:

```ts
// a round pole, 12 slices from its left to its right
surface('paper', 12, (i, o) => {
  const a = (i / 12) * Math.PI;                     // half a circle, the half that faces you
  o[0] = o[3] = -20 * Math.cos(a);                  // across, upper and lower edge
  o[1] = 300;                                       // height of the upper edge
  o[4] = 0;                                         // height of the lower edge
  o[2] = o[5] = 20 * Math.sin(a);                   // towards you
});
```

Slices go **from left to right, the upper edge first**. The other way round, the surface faces away and is not drawn. A round thing that turns needs its other half too, as a second surface.

For shapes that belong to a box, `side()`, `along()` and `set()` do the sums. Their comments in `building.ts` explain them, and the stairs in `castle.ts` show them at work.

### 3. Tell the engine what can be seen

`surface()`, `edge()` and `drawing()` take a last argument with options. The ready pieces set them for you.

| Option | Meaning |
|---|---|
| `side: 1` | the side it belongs to |
| `corner: true` | it stands on the corner between that side and the one before |
| `least: -0.15` | draw it while its side looks at you at least this much. 1 is straight at you, 0 edge on, -1 away |
| `nearer: 4`, `near: 1` | sort it as if it were this much nearer, in units and in pixels. For a door on a wall |
| `light: 'dark'`, `'lit'` | tiles that follow the light |

### 4. Build once, place in every frame

`build()` runs one single time. Afterwards the engine only turns and places the finished model. Never call `building()` inside `draw(G)`: a castle that was worked out again in every frame took about four times as long.

If it comes in several versions, keep each one, as `castle.ts` does with a `Map` for its floors.

`G.model(model, x, y, k, turn, z)` places it:

- `x, y` is the middle of its foot. At depth 0 that is exactly the place in the window. Further away it moves towards the middle, nearer it moves outwards, as real things do.
- `turn` in radians. Around 0.3 to 0.7 shows two sides and looks best.
- `z` its depth. The dragon mostly flies between -300 and +300.
- Let it breathe: `turn + Math.sin(G.t * 0.13) * 0.03`.

### 5. Look at it

```
npm run look -- /team 0.95 1 --on=desktop,phone
```

Look at it on an ink, a red and a paper screen. Dark parts vanish on ink unless they have a `tRail` rim or a lit side.

## From a flat picture to 3D: how the castle came about

The team had one flat ink picture of a pagoda. This is how it became a castle you can fly round, and it works for any picture:

1. **List its strokes.** Not the shape, the handwriting: tiles with a few dark ones between them, windows under a row of beams, rough stones, short lines under the eaves, a triangle with a red dot.
2. **Draw every stroke once, flat, as a small tile.** Ten little functions in `tools/drawings/castle.js`, none larger than 256 x 112. They must fit beside themselves, because walls repeat them. `npm run drawings` puts them on the sheet.
3. **Reduce the shape to boxes and roofs.** A foot, floors that step in, a roof on each. Write the numbers down before you write code.
4. **Lay the tiles on the surfaces.** Now it stands in space, but it looks like cardboard.
5. **Ink the edges.** Eaves, corners, rims. This is the step that turns it back into a drawing.
6. **Light it from one side.** Dark tiles everywhere, lit tiles over them where the light falls.
7. **Give it life.** Lanterns swing at the corners and the whole castle turns a little. Nothing more.
8. **Let the dragon wind round it,** in front of one wall and behind the next. Only now does everyone see that it is 3D.
9. **Measure.** Then leave out what nobody misses: small castles have half the slices, and floors outside the window are skipped.

The dragon's head went the same way with fewer steps: the team's drawing, a net of 26 by 22 points that bulges where the skull does, and a shader that opens the jaw.

## The dragon

![Its points, its ribbon, the finished dragon](pictures/dragon.webp)

It is one line, one ribbon and one drawing of a head.

**1. The line** (`path.ts`). The points of all screens on the page are joined into one smooth curve through space. The curve is cut into even steps, and every step remembers which way is up for the body. This happens once, when the page opens or the window changes its size.

**2. The ribbon** (`place` and `skin` in `dragon.ts`). For every frame, the scroll says how far along the line the head is. Behind it lie 176 slices of body, 120 on weak devices. Each slice is two points: the ribbon always faces you, like a sticker, so it never needs a back.

**3. The skin** (`pInk` in `draw/programs.ts`). The shader turns the flat ribbon into a round body. For every pixel it works out where on the tube it lies, draws scales on the back and bands on the belly, thickens the outline, and leaves lines out where they would be too fine to see. No texture is involved, so the scales are sharp at every size.

**4. The fins, the tail and the head** (`fins`, `tail`, `turnHead`). Fins and plumes are small strips. The head is the team's own drawing, laid over a net of points that bulges like a relief, so it can turn. Its jaw, mane and beard move in the shader.

**5. Its place in the scene.** Every slice has its own depth in the same sorted list as the characters. Nothing special is needed to let it pass behind something: give that thing a depth.

To fly it somewhere new, you only write `points`. A good flight:

- comes from far away (`z` about -3000) and arrives beside the text, not on it;
- changes its depth all the time. That is what makes it look real;
- turns wide. Points closer than about 100 apart make it kink;
- hovers with the head in clear space, with two points: `{ v: 0, look: […] }` and `{ v: 0.5, look: […] }`;
- leaves towards the next screen.

A circle round a sun is a ring of points with `{ c: 1, at: 0 }` whose depth goes from minus to plus. See `screens/next.ts`.

## Things that bend

**A fish, a banner, a tail:** `G.bend(name, n, fn, z, k)` lays a drawing along a line. `fn(i, o)` puts the middle of slice `i` into `o`. Eight to ten slices are enough.

```ts
G.bend('koi', 10, (i, o) => {
  const p = i / 10;
  o[0] = x + p * 200 * G.u;                                          // left to right
  o[1] = y + Math.sin(G.t * 5 - p * 3.4) * (1 - p) * 20 * G.u;       // the tail swings most
}, -40 * G.u, 0.6 * G.u);
```

**A page that turns, a sheet in the wind:** `G.strip3(name, n, fn)` is a surface whose points you work out in every frame, in pixels. Use it only for things that really change their shape. When several lie on one sheet, such as print on a page, set `G.key` to one fixed depth for all of them and back to `null` afterwards.

## Depth, and what goes wrong

There is no depth buffer. A strip is drawn completely before or after another, in the order of its **average** depth. That leads to a few rules:

| Trouble | Cause | Cure |
|---|---|---|
| A door flickers on its wall | both have the same depth | `nearer: 4` for the door |
| A long floor covers what stands on it | its average depth is in the middle, not at the back | give it a negative `nearer`, about minus its half depth. `lid()` does |
| Two surfaces cut through each other wrongly | a strip cannot be half in front | split it where they cross, or keep them apart |
| The dragon is cut in two beside a figure | it changes from in front to behind right there | let it change outside the window |
| A corner shows a gap | two sides meet exactly | put `corners()` over it |
| A drawing looks blurred | it is shown much larger than it was drawn | repeat it more often (`rep`), or use a plain colour with lines |
| Nothing appears | the strip runs from right to left, or `least` is too high | swap the direction, leave `least` out while you try |

## What it may cost

The limits are for a whole frame, everything together. `npm test -- speed` measures them.

| | Limit | Typical |
|---|---|---|
| Shapes: every `put`, strip and edge that is drawn | 650 | 100, the castle page 590 |
| Slices in a surface | 96 | 1 to 4 |
| Code | 0.45 ms on average | 0.1 to 0.25 ms |
| Throwaway memory | 60 KB | 17 KB |
| Calls to the graphics chip | 52 | 20 to 40 |

- The stone lantern has 64 pieces, of which fewer than 30 are drawn at a time.
- A strip is one shape however many slices it has. Two long strips are cheaper than twenty short ones.
- Models are free of throwaway memory. In `strip3` and `bend`, write into the `o` you are given and make no lists of your own.
- Every sea, sun and photograph lies on a plane of its own and splits the list, which costs up to four calls. Two seas, not five.
- Large see-through things, such as clouds as wide as the window, cost the graphics chip more than a hundred small ones. One at a time.

## Before you call it done

- [ ] It is made of ink, paper and red, with bold outlines, like everything around it.
- [ ] It reads as a silhouette. If you squint, you still know what it is.
- [ ] It looks right on ink, red and paper screens.
- [ ] It has its own place on phones (`G.tall`) and covers no text there.
- [ ] The dragon passes it cleanly, in front or behind.
- [ ] `build()` runs once, and nothing in `draw(G)` makes lists or asks the page for sizes.
- [ ] `npm test` passes, and you have looked at the pictures from `npm run look`.

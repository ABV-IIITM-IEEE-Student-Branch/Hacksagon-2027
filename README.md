# Hacksagon 2027

The Dragonverse website. One drawn dragon flies through every page as you scroll, and a cast of ink characters lives on every screen.

**Stack:** [Astro](https://astro.build) for the pages, TypeScript for the content, one small WebGL engine for the drawing, Vercel for hosting. Astro turns the pages into plain HTML and adds no code of its own to them.

## Run it

You need [Node.js](https://nodejs.org) 22 or newer.

```
npm install
npm run dev
```

Then open http://localhost:4321. Pages refresh by themselves when you save.

| Command | What it does |
|---|---|
| `npm run dev` | runs the site on your computer |
| `npm run build` | makes the finished site in `dist/` |
| `npm run preview` | shows the finished site |
| `npm run check` | finds mistakes in the content files and pages |
| `npm run format` | tidies the code |
| `npm run drawings` | redraws the sheet with every character, see `tools/README.md` |
| `npm run photos` | puts a folder of photographs on one sheet, see `tools/README.md` |

Every merge to `main` goes live on Vercel. Every pull request gets a preview link.

## Change the content

Everything a team member is likely to change is in `src/content/`. Open the file, change the words between the quotes, save.

| To change | Open |
|---|---|
| the Unstop link, email, brochures, social links | `site.ts` |
| dates and what happens on them | `schedule.ts` |
| the ten tracks | `tracks.ts` |
| the team | `team.ts` |
| sponsors and their logos | `sponsors.ts`, with the logo in `public/assets/logos/` |
| technical partners | `partners.ts` |
| questions and answers | `questions.ts` |
| rewards | `rewards.ts` |
| the About page | `about.ts` |
| the pages in the curtain and the menu | `pages.ts` |

## Where the rest is

| Folder | What it holds |
|---|---|
| `src/pages/` | one file per page |
| `src/components/` | the curtain, a screen, the sun that leads to the next page |
| `src/layouts/Page.astro` | what every page shares |
| `src/styles/` | type, layout and colours |
| `src/engine/screens/` | one object per screen: where the dragon flies, how the sun grows, what the characters do |
| `src/engine/` | the engine that draws them |
| `public/assets/` | the drawings on one sheet, photographs and logos |
| `tools/` | the scripts that make the drawings and the photograph sheets |

## How the drawing works

A page is a stack of screens. `<Screen name="hero">` in a page is drawn by `hero` in `src/engine/screens/`:

```ts
export const hero: Screen = {
  points: [[900, 520, -3300], …], // the dragon's head passes here: across, down, depth
  suns: [{ ground: INK, sun: RED, … }], // this sun swells into the next screen
  draw(G) { … }, // the characters, every frame
};
```

`src/engine/types.ts` explains every option, and `src/engine/stage.ts` everything `G` can draw. Hover a name in VS Code to read it. To move the dragon, change its points and save: the page redraws.

The engine itself, in the order a frame is made:

| File | Job |
|---|---|
| `start.ts`, `loop.ts`, `travel.ts` | starting up, running only while someone is there, moving between pages |
| `view.ts`, `page.ts`, `layout.ts` | the window, the screens on the page, the camera |
| `path.ts`, `dragon.ts` | the dragon's line through space, its body and head |
| `lettering.ts` | the page's text on the canvas |
| `stage.ts`, `suns.ts` | what characters can draw with, and the suns |
| `frame.ts`, `draw/` | putting it all on the screen |

## Still to be replaced

- **Register:** the Unstop link. Paste it into `site.ts`.
- **Team:** every name is a placeholder.
- **Themes:** the tracks are the 2026 ones.
- **Brochures:** both links lead to the 2026 files.
- **Sponsors:** the logos are from 2026 and earlier, and are labelled so.
- **Mentors and judges:** empty places until names are confirmed.
- **Wordmark:** the bulb still reads "Hacksagon 2025".
- **Dates:** all tentative.

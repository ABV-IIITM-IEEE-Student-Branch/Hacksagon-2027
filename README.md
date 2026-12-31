# Hacksagon 2027

The Hacksagon 27 website. One drawn dragon flies through every page as you scroll, and a cast of ink characters lives on every screen.

Live: https://hacksagon-2027.vercel.app

| You want to | Read |
|---|---|
| change words, names, dates or links | [the table below](#change-the-content) |
| understand the site, add a page, move the dragon | [How the website works](docs/how-it-works.md) |
| make something new in 3D, like the dragon and the castle | [the 3D guide](docs/3d-guide.md) |
| change drawings or photographs, take pictures, run the tests | [Tools](tools/README.md) |
| work on it as, or with, an AI agent | [AGENTS.md](AGENTS.md) |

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
| `npm run check` | finds typing mistakes in the content files and pages |
| `npm test` | builds the site and checks every page, link, size and frame, in about a minute |
| `npm run look -- /team` | takes pictures of a page on a desktop and a phone, in `looks/` |
| `npm run build`, `npm run preview` | makes the finished site in `dist/`, and shows it |
| `npm run format` | tidies the code |
| `npm run drawings`, `npm run photos` | remake the sheet of characters and the sheets of photographs |

`npm test`, `look`, `drawings` and `photos` use the Chrome or Edge you already have.

## Change the content

Everything a team member is likely to change is in `src/content/`. Open the file, change the words between the quotes, save.

| To change | Open |
|---|---|
| the Unstop link, who to write to, the brochures, social links | `site.ts` |
| dates and what happens on them | `schedule.ts` |
| the ten tracks | `tracks.ts` |
| the team | `team.ts` |
| packages, open collaborations, sponsors and their logos | `sponsors.ts`, with the logo in `src/pictures/logos/` |
| mentors and judges | `mentors.ts` |
| technical partners | `partners.ts` |
| questions and answers | `questions.ts` |
| rewards | `rewards.ts` |
| the About page | `about.ts` |
| the pages in the curtain and the menu | `pages.ts` |

**The team page** is a list of rows. Each person has a name, a role if you like, and a `photo`, which counts the portraits in `src/pictures/team.webp`. Without one, a drawn builder stands in:

```ts
{ name: 'Shivansh Katiyar', role: 'Chair', photo: 0 },
{ name: 'Disha Kwatra', role: 'Student Advisor', photo: 18 },
```

**When registration opens,** paste the Unstop link into `register` in `site.ts`. "Registrations open soon on Unstop" turns into "Register on Unstop" everywhere, with the link.

**When the participants' brochure is ready,** upload the PDF to Google Drive, share it with "Anyone with the link", and paste the link into `brochure` in `site.ts`. The Brochure page then shows Drive's own preview instead of the blank pages. The sponsors' one is `sponsorBrochure`. To replace a PDF later, use "Manage versions" on the same file in Drive, and the link stays right.

**To replace a picture,** such as the wordmark or a logo, put the new file in `src/pictures/` under the old name. It gets a new address when the site is built, so everyone sees it at once, even people whose browser has kept the old one.

## Publish a change

1. Make a branch and commit in small steps.
2. Run `npm run check` and `npm test`.
3. Open a pull request. Vercel answers with a preview link: open it on your phone.
4. Merge it with a merge commit. A minute later it is live.

## Where things are

| Folder | What it holds |
|---|---|
| `src/content/` | the words |
| `src/pages/` | one file per page |
| `src/components/`, `src/layouts/` | the curtain, a screen, the sun that leads to the next page, what every page shares |
| `src/styles/` | type, layout and colours |
| `src/engine/` | the engine that draws the dragon and the characters |
| `src/engine/screens/` | one file per page: where the dragon flies, how the sun grows, what the characters do |
| `src/pictures/` | the drawings on one sheet, the wordmark, photographs and logos |
| `docs/` | the guides, and a [catalogue of every drawing](docs/pictures/drawings.webp) |
| `tools/` | drawings, photographs, pictures, tests |

## Still to be replaced

- **Register:** the Unstop link. Until then the site says that registrations open soon.
- **Brochure:** the one for participants. Blank pages hold its place.
- **Mentors and judges:** empty scrolls until their names are revealed.
- **Themes:** the tracks are the 2026 ones.
- **Sponsors:** the logos are from 2026 and earlier, and are labelled so.
- **Wordmark:** the bulb still reads "Hacksagon 2025". It is `src/pictures/wordmark.webp`. Keep its proportions, 1822 to 348, or change them for `.mark` in `src/styles/home.css` too.
- **Dates:** all tentative. They are in `src/content/schedule.ts`, with the note that they may change; the date of round 2 is also in `src/content/questions.ts`.

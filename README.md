# Hacksagon 2027

The Dragonverse website. One drawn dragon flies through the whole page as you scroll, and a cast of ink characters lives on every screen.

Plain HTML, CSS and JavaScript. There is no build step and nothing to install.

## Run it

```
python -m http.server 5178
```

Then open http://localhost:5178.

## Put it online

On Vercel, import this repository, leave the build settings empty and deploy.

## Where things are

| File | What it holds |
|---|---|
| `index.html` | the home page's text |
| `about/`, `themes/`, `rewards/`, `schedule/`, `sponsors/`, `partners/`, `team/`, `brochure/`, `contact/` | one page each: all of its text |
| `nav.js` | the curtain at the top and the map. Add or rename a link here and every page follows |
| `style.css` | type, layout and colours for every page |
| `flight.js` | where the dragon flies on the home page, and how each sun grows into the next screen |
| `pages.js` | the same for every other page, and what the characters do there |
| `cast.js` | the characters of the home page, and the castle |
| `scene.js` | the drawing engine, and the travelling between pages |
| `assets/ink.webp` | every drawing, on one sheet |
| `assets/logos/` | sponsor and partner logos, in their own colours |
| `assets/prints.webp`, `assets/winners.webp` | the photographs |

## Still to be replaced

- **Team:** every person on `team/` is a placeholder.
- **Themes:** the tracks are the 2026 ones.
- **Register:** the button does not have its Unstop link yet.
- **Brochures:** both links lead to the 2026 files.
- **Sponsors:** the logos are from 2026 and earlier, and are labelled so.
- **Mentors and judges:** empty places until names are confirmed.
- **Wordmark:** the bulb still reads "Hacksagon 2025".
- **Dates:** all tentative.

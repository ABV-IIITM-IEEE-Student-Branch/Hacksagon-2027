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
| `index.html` | all the text: dates, tracks, questions, contacts |
| `flight.js` | where the dragon flies on each screen, and how each sun grows into the next page |
| `cast.js` | what the characters do: cranes, koi, builders, boat, lanterns, banners |
| `scene.js` | the drawing engine |
| `assets/ink.webp` | every drawing, on one sheet |
| `assets/prints.webp` | the four photographs |

## Still to be replaced

- The track names are the 2026 ones.
- The Register button does not have its Unstop link yet.
- Mentors, judges and sponsors show empty places until names are confirmed.
- The bulb in the wordmark still reads "Hacksagon 2025".
- The dates are tentative.

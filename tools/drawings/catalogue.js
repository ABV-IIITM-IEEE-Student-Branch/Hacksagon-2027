/* Runs in the browser: every drawing with its name and size, in the engine's colours, for docs/pictures/drawings.webp. */

const COLOURS = { paper: [244, 242, 238], ink: [19, 19, 19], red: [176, 18, 27] };

async function makeCatalogue(address, places) {
  const sheet = new Image();
  sheet.src = address;
  await sheet.decode();

  const WIDE = 1600;
  const ROW = 168;
  const [page, pen] = canvas(WIDE, 2400);
  pen.fillStyle = '#8d8a86'; // neither ink nor paper nor red, so all three show
  pen.fillRect(0, 0, WIDE, page.height);
  pen.font = '15px sans-serif';
  pen.textBaseline = 'top';
  let x = 20;
  let y = 20;
  for (const [name, [left, top, width, height, , , whole, tall, scale]] of Object.entries(places)) {
    const [one, g] = canvas(width, height);
    g.drawImage(sheet, left, top, width, height, 0, 0, width, height);
    const picture = g.getImageData(0, 0, width, height);
    for (let i = 0; i < picture.data.length; i += 4) {
      const [light, shape, red] = picture.data.slice(i, i + 3);
      const colour = red > 127 ? COLOURS.red : light > 127 ? COLOURS.paper : COLOURS.ink;
      picture.data.set([...colour, shape > 127 ? 255 : 0], i);
    }
    g.putImageData(picture, 0, 0);

    const label = `${name}  ${Math.round(whole / scale)} x ${Math.round(tall / scale)}`;
    const shrink = Math.min(1, 124 / height, 300 / width);
    const need = Math.max(width * shrink, pen.measureText(label).width) + 26;
    if (x + need > WIDE) {
      x = 20;
      y += ROW;
    }
    pen.drawImage(one, x, y + 124 - height * shrink, width * shrink, height * shrink);
    pen.fillStyle = '#fff';
    pen.fillText(label, x, y + 132);
    x += need;
  }
  const [cut, final] = canvas(WIDE, y + ROW);
  final.drawImage(page, 0, 0);
  return cut.toDataURL('image/webp', 0.85);
}

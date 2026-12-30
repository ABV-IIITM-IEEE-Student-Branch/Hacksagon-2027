/* The words on the banners along the sponsors' road. Painted on the sheet like every other drawing, so a banner can carry its word through space, wave with it and hide it. */
const SIGNS = ['Title', 'Platinum', 'Diamond', 'Gold', 'Silver', 'Partners'];
const LETTERS = 70; // height of the type

/* Called once the typeface is there, because the words have to be measured. */
const signs = () => {
  const [, pen] = canvas(8, 8);
  pen.font = `${LETTERS}px "League Gothic"`;
  return SIGNS.map((word) => [
    'sign' + word,
    Math.ceil(pen.measureText(word).width) + 8,
    LETTERS,
    () => {
      g.font = pen.font;
      g.textBaseline = 'alphabetic';
      g.fillStyle = INK;
      g.fillText(word, 4, LETTERS * 0.8);
    },
  ]);
};

/* Words on cloth and paper: the banners along the sponsors' road, and the scrolls that still wait for a name. Painted on the sheet like every other drawing, so a banner can carry its word through space, wave with it and hide it. */
const SIGNS = {
  Title: 'Title',
  Platinum: 'Platinum',
  Diamond: 'Diamond',
  Gold: 'Gold',
  Silver: 'Silver',
  Partners: 'Partners',
  Who: '?',
};
const LETTERS = 70; // height of the type

/* Called once the typeface is there, because the words have to be measured. */
const signs = () => {
  const [, pen] = canvas(8, 8);
  pen.font = `${LETTERS}px "League Gothic"`;
  return Object.entries(SIGNS).map(([name, word]) => [
    'sign' + name,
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

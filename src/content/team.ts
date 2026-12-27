/** Who runs Hacksagon 2027, row by row, as the page shows them. Every name is a placeholder until it is no longer "Soon". */
export interface Person {
  name: string;
  role?: string;
  /** What the figure has with it. Leave it out for nothing. */
  with?: 'laptop' | 'robot' | 'drone' | 'lantern' | 'tea' | 'pouch' | 'brush' | 'letter' | 'crane' | 'cheer';
}

export interface Row {
  /** A heading above the row. */
  title?: string;
  /** Larger figures, in the middle of the page. */
  top?: boolean;
  people: Person[];
}

export const team: Row[] = [
  {
    top: true,
    people: [
      { name: 'Soon', role: 'Chairperson', with: 'lantern' },
      { name: 'Soon', role: 'Secretary', with: 'tea' },
    ],
  },
  {
    people: [
      { name: 'Soon', role: 'Webmaster', with: 'laptop' },
      { name: 'Soon', role: 'Vice Chairperson', with: 'lantern' },
      { name: 'Soon', role: 'Vice Secretary', with: 'letter' },
      { name: 'Soon', role: 'Treasurer', with: 'pouch' },
    ],
  },
  {
    title: 'Technical and web operations',
    people: [
      { name: 'Soon', with: 'laptop' },
      { name: 'Soon', with: 'robot' },
      { name: 'Soon', with: 'drone' },
      { name: 'Soon', with: 'laptop' },
    ],
  },
  {
    title: 'Design',
    people: [
      { name: 'Soon', with: 'brush' },
      { name: 'Soon', with: 'tea' },
      { name: 'Soon', with: 'crane' },
      { name: 'Soon', with: 'brush' },
    ],
  },
  {
    title: 'Operations and promotions',
    people: [
      { name: 'Soon', with: 'cheer' },
      { name: 'Soon', with: 'lantern' },
      { name: 'Soon', with: 'letter' },
      { name: 'Soon', with: 'cheer' },
      { name: 'Soon', with: 'tea' },
      { name: 'Soon', with: 'cheer' },
    ],
  },
];

/** Who runs Hacksagon 2027, row by row, as the page shows them. */
export interface Person {
  name: string;
  role?: string;
  /** Index of the portrait in src/pictures/team.webp. Leave it out to show a drawn builder until a photo is ready. */
  photo?: number;
  /** What the stand-in figure holds when there is no photo. Leave it out for nothing. */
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
      { name: 'Shivansh Katiyar', role: 'Chair', photo: 0 },
      { name: 'Prabal Poddar', role: 'Secretary', photo: 1 },
      { name: 'Disha Kwatra', role: 'Student Advisor', with: 'lantern' },
    ],
  },
  {
    people: [
      { name: 'Jayant Chaudhary', role: 'Vice Chair', photo: 2 },
      { name: 'Lohitaksh Sindhe', role: 'Vice Secretary', photo: 3 },
      { name: 'Kelvi Baraiya', role: 'Webmaster', photo: 4 },
    ],
  },
  {
    title: 'Technical and web operations',
    people: [
      { name: 'Soham Agrawal', photo: 5 },
      { name: 'Debojit Malakar', photo: 6 },
      { name: 'Nishkarsh Yadav', photo: 7 },
      { name: 'Dhritiman Roy', photo: 8 },
    ],
  },
  {
    title: 'Design',
    people: [
      { name: 'Rishita Pareek', photo: 9 },
      { name: 'Eva Chaudhari', photo: 10 },
      { name: 'Priyanshi Sai', photo: 11 },
      { name: 'Srajal Baghel', with: 'brush' },
    ],
  },
  {
    title: 'Promotions and operations',
    people: [
      { name: 'Kabir Katare', photo: 12 },
      { name: 'Aryan Jawariya', photo: 13 },
      { name: 'Paridhi Jajoo', photo: 14 },
      { name: 'Anmol Rastogi', photo: 15 },
      { name: 'Bhanupriya H M', photo: 16 },
      { name: 'Pramit Agarwal', photo: 17 },
    ],
  },
];

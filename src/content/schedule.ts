/** The schedule page shows every stage, the home page the ones with a `home` line. Both say that the dates are `tentative`. */
export interface Stage {
  date: string;
  title: string;
  text: string;
  notes?: string[];
  home?: { date?: string; text: string };
}

export const tentative = 'All dates are tentative and may change at the organisers’ discretion.';

export const stages: Stage[] = [
  {
    date: '10 Jan',
    title: 'Registration and ideas',
    text: 'Register, form your team with peers and submit your project idea as a PDF or PPT, in the format given by the organising team.',
    notes: ['Open to individuals and to teams from different universities.'],
    home: { text: 'Registration and ideas open' },
  },
  {
    date: '5 Feb',
    title: 'Idea review and results',
    text: 'Every submitted file is checked for format and relevance, and the shortlisted teams are announced.',
    notes: ['Team leaders get an email when their team is selected.'],
    home: { text: 'Idea results' },
  },
  {
    date: '7 Feb',
    title: 'Round 2 registration',
    text: 'Teams with a place in the final round fill in the form for the prototype round.',
    home: { text: 'Round 2 registration' },
  },
  {
    date: '26 Mar',
    title: 'Prototype round',
    text: '36 hours at ABV-IIITM Gwalior. Teams build their prototypes and get them ready for the final presentation.',
    notes: ['The sprint runs until 28 March.'],
    home: { date: '26–28 Mar', text: '36-hour finale in Gwalior' },
  },
  { date: '28 Mar', title: 'Final result', text: 'Winners are declared and the prizes are given out.' },
];

/** Questions on the home page. Each line of an answer is one line on the paper; keep them under about 30 letters. A line in `red` is the part that matters. */
export interface Question {
  ask: string;
  answer: { line: string; red?: boolean }[];
}

export const questions: Question[] = [
  {
    ask: 'When is it?',
    answer: [
      { line: 'The finale runs from' },
      { line: '26 to 28 March 2027.', red: true },
      { line: 'All dates are tentative' },
      { line: 'and may change.' },
    ],
  },
  {
    ask: 'Where is it?',
    answer: [{ line: 'The finale is on campus at' }, { line: 'ABV-IIITM, Gwalior.', red: true }],
  },
  {
    ask: 'How do I join?',
    answer: [
      { line: 'Registrations open soon', red: true },
      { line: 'on Unstop.', red: true },
      { line: 'Form a team there and' },
      { line: 'send in your idea.' },
    ],
  },
  {
    ask: 'What happens after that?',
    answer: [
      { line: 'Chosen teams register for' },
      { line: 'round 2 on 7 February,', red: true },
      { line: 'then build their prototype' },
      { line: 'at the finale.' },
    ],
  },
  {
    ask: 'What can I build?',
    answer: [
      { line: 'Software, or hardware and' },
      { line: 'software together, in one of' },
      { line: 'ten tracks.', red: true },
    ],
  },
  {
    ask: 'What can I win?',
    answer: [
      { line: 'A share of a prize pool of' },
      { line: 'more than 2.5 lakh rupees,', red: true },
      { line: 'trophies and certificates.' },
    ],
  },
  {
    ask: 'Who do I ask?',
    answer: [
      { line: 'Jayant Chaudhary or' },
      { line: 'Lohitaksh Sindhe.' },
      { line: 'Write to them from the' },
      { line: 'contact page.', red: true },
    ],
  },
];

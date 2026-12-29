/** A logo in src/pictures/logos. Keep its own colours and proportions; width and height are its size on the page. */
export interface Logo {
  /** The file's name. Without an ending it is a .webp; otherwise write it out: 'acme.svg'. */
  file: string;
  name: string;
  href?: string;
  width: number;
  height: number;
  /** Write the name under it, for logos that are only a sign. */
  caption?: boolean;
}

const files = import.meta.glob<string>('../pictures/logos/*', {
  eager: true,
  query: '?url',
  import: 'default',
});

/** Where the browser finds a logo. */
export const logoFile = ({ file, name }: Logo) => {
  const found = files[`../pictures/logos/${file.includes('.') ? file : file + '.webp'}`];
  if (!found) throw new Error(`The logo of ${name} is missing: there is no "${file}" in src/pictures/logos.`);
  return found;
};

export const whySponsor = [
  'Hacksagon brings together dynamic student talent from across India to build hardware and software solutions over 36 hours at ABV-IIITM Gwalior.',
  'The 2027 edition builds on 2026: 4,900+ participants, 1,000+ team registrations, 3L+ impressions on Unstop, and 180+ teams in the offline finale.',
  'Sponsoring puts your brand in front of students, professionals and industry leaders across our campus events and digital campaigns.',
];

export const sponsorBenefits = [
  {
    title: 'Brand visibility',
    text: 'Logo placement on brochures, invitations, the official website and event materials.',
  },
  {
    title: 'On-campus branding',
    text: 'Banners, posters and acknowledgment boards at key locations across campus.',
  },
  {
    title: 'Main stage recognition',
    text: 'Your logo displayed on the backdrop flex design during the event.',
  },
  {
    title: 'Social media exposure',
    text: 'Publicity across associated social channels before, during and after the hackathon.',
  },
  {
    title: 'Recruitment potential',
    text: 'Engage directly with skilled participants for hiring and internships.',
  },
  {
    title: 'Brand alignment',
    text: 'Position your organisation as a leader in innovation and technology.',
  },
];

export const tiers = [
  {
    name: 'Title',
    price: '150K INR · 1,650 USD',
    gets: [
      'Logo on home page, main banner, brochures and prominent locations',
      'Dedicated page in the navigation bar, co-host credit and "Powered by"',
      'Logo on email templates, participant T-shirts and ID cards',
      'Custom banner, flyers in kits, dedicated booth and merchandise distribution',
      'Product video on website and creative social media reel',
      'Opening ceremony recognition, talk, 4 mentors/reps and workshop/event',
      'Sponsored tracks (if possible), pre- and post-event mail, participant database',
      'Recruiters: LinkedIn & GitHub profiles, presentations, IIIT Gwalior drive, project repos and interview room',
    ],
  },
  {
    name: 'Platinum',
    price: '80K INR · 900 USD',
    gets: [
      'Logo on home page, main banner, brochures and prominent locations',
      'Logo on participant T-shirts and ID cards',
      'Custom banner, flyers in kits and merchandise distribution',
      'Product video on website and social media promotion',
      'Opening ceremony recognition, talk, 2 mentors/reps and workshop/event',
      'Sponsored tracks (if possible)',
      'Recruiters: LinkedIn & GitHub profiles, presentations, IIIT Gwalior drive, project repos and interview room',
    ],
  },
  {
    name: 'Diamond',
    price: '50K INR · 550 USD',
    gets: [
      'Logo on home page, main banner, brochures and prominent locations',
      'Custom banner, flyers in kits, logo on ID cards and merchandise distribution',
      'Social media promotion',
      'Opening ceremony recognition, 1 mentor/rep and workshop/event',
      'Recruiters: LinkedIn & GitHub profiles, presentations and IIIT Gwalior drive',
    ],
  },
  {
    name: 'Gold',
    price: '35K INR · 385 USD',
    gets: [
      'Logo on sponsors page, main banner, brochures and prominent locations',
      'Custom banner at venue and merchandise distribution',
      'Social media promotion and opening ceremony recognition',
      'Recruiters: LinkedIn and GitHub profiles',
    ],
  },
  {
    name: 'Silver',
    price: '25K INR · 275 USD',
    gets: [
      'Logo on sponsors page, main banner, brochures and prominent locations',
      'Merchandise distribution and social media promotion',
      'Opening ceremony recognition',
      'Recruiters: LinkedIn and GitHub profiles',
    ],
  },
];

export const tierNote =
  'For in-kind sponsors, we offer a social media shout-out and a feature on the sponsors page. Product videos are provided by the sponsor. Workshops can be online or offline. Emails are sent by organisers and reviewed before sending.';

export const partnerKinds = [
  {
    name: 'Promotion partner',
    text: 'Enhances event visibility through social media, blogs and other marketing channels.',
  },
  {
    name: 'Food and hospitality',
    text: 'Brands sponsoring meals, refreshments or accommodation for participants during the event.',
  },
  {
    name: 'Gift partner',
    text: 'Entities sponsoring cash prizes, gift vouchers, internships or product giveaways for winning teams.',
  },
  {
    name: 'Media partner',
    text: 'Platforms that help promote the event before, during and after the hackathon.',
  },
  {
    name: 'Technology partner',
    text: 'Organisations providing technical tools, platforms, APIs or software licenses for participants.',
  },
];

/** The latest edition with sponsors. When the 2027 ones are known, move this to `earlier` and start a new list. */
export const latest: { edition: string; groups: { title: string; logos: Logo[] }[] } = {
  edition: 'Hacksagon 2026',
  groups: [
    {
      title: 'Hiring partner',
      logos: [
        {
          file: 'agi',
          name: 'The AGI Company',
          href: 'https://theagi.company',
          width: 84,
          height: 84,
          caption: true,
        },
      ],
    },
    {
      title: 'Sponsors',
      logos: [
        { file: 'n8n', name: 'n8n', href: 'https://n8n.io', width: 186, height: 52 },
        { file: 'appwrite', name: 'Appwrite', href: 'https://appwrite.io', width: 190, height: 34 },
        {
          file: 'featherless',
          name: 'Featherless AI',
          href: 'https://featherless.ai',
          width: 190,
          height: 33,
        },
        { file: 'mobbin', name: 'Mobbin', href: 'https://mobbin.com', width: 110, height: 56, caption: true },
        {
          file: 'greenpt',
          name: 'GreenPT',
          href: 'https://greenpt.com',
          width: 84,
          height: 84,
          caption: true,
        },
      ],
    },
    {
      title: 'In kind',
      logos: [
        {
          file: 'codecrafters',
          name: 'CodeCrafters',
          href: 'https://codecrafters.io',
          width: 190,
          height: 40,
        },
        {
          file: 'sublime',
          name: 'Sublime Text',
          href: 'https://www.sublimetext.com',
          width: 83,
          height: 84,
          caption: true,
        },
        { file: 'xyz', name: '.xyz', href: 'https://gen.xyz', width: 128, height: 75 },
      ],
    },
    {
      title: 'Platform partner',
      logos: [{ file: 'unstop', name: 'Unstop', href: 'https://unstop.com', width: 135, height: 71 }],
    },
  ],
};

export const earlier: Logo[] = [
  { file: 'devfolio', name: 'Devfolio', width: 190, height: 40 },
  { file: 'ethindia', name: 'ETHIndia', width: 76, height: 84 },
  { file: 'polygon', name: 'Polygon', width: 190, height: 44 },
  { file: 'xyz', name: '.xyz', width: 128, height: 75 },
  { file: 'chess', name: 'Chess.com', width: 184, height: 52 },
  { file: 'coding-blocks', name: 'Coding Blocks', width: 147, height: 65 },
  { file: 'kitek', name: 'Kitek', width: 190, height: 47 },
  { file: 'advance-tech', name: 'Advance Tech India', width: 190, height: 32 },
  { file: 'techno-scientific', name: 'Techno Scientific Co.', width: 190, height: 44 },
  { file: 'enthutech', name: 'Enthutech', width: 190, height: 32 },
  { file: 'hello-intern', name: 'HelloIntern', width: 177, height: 54 },
  { file: 'bugsee', name: 'Bugsee', width: 190, height: 40 },
  { file: 'jupiter', name: 'Jupiter', width: 160, height: 60 },
  { file: 'voltfraction', name: 'Voltfraction', width: 97, height: 84 },
];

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

export const whySponsor =
  'Hacksagon brings together dynamic student talent from across India to build hardware and software solutions over 36 hours at ABV-IIITM Gwalior.';

/** The 2026 edition in figures. */
export const reach = [
  { figure: '4,900+', of: 'participants in 2026' },
  { figure: '1,000+', of: 'teams registered' },
  { figure: '3L+', of: 'impressions on Unstop' },
  { figure: '180+', of: 'teams at the finale' },
];

export const sponsorBenefits = [
  {
    title: 'Brand visibility',
    text: 'Your logo on brochures, invitations, the official website and event materials.',
  },
  {
    title: 'On-campus branding',
    text: 'Banners, posters and acknowledgment boards at key places across campus.',
  },
  { title: 'Main stage recognition', text: 'Your logo on the backdrop behind the stage.' },
  { title: 'Social media exposure', text: 'Posts on our channels before, during and after the event.' },
  { title: 'Recruitment potential', text: 'Meet skilled participants for hiring and internships.' },
  { title: 'Brand alignment', text: 'Stand out as a leader in innovation and technology.' },
];

export const tiers = [
  { name: 'Title', inr: '150K INR', usd: '1,650 USD' },
  { name: 'Platinum', inr: '80K INR', usd: '900 USD' },
  { name: 'Diamond', inr: '50K INR', usd: '550 USD' },
  { name: 'Gold', inr: '35K INR', usd: '385 USD' },
  { name: 'Silver', inr: '25K INR', usd: '275 USD' },
];

/** What every package holds, as in the sponsorship brochure. The number says how many packages have it, counted from Title: 5 is all of them, 1 only Title. Words in brackets stand in the table instead of a dot; add a number when one of them counts for several packages. */
export const perks: {
  group: string;
  list: [perk: string, upTo: number | [word: string, packages?: number][]][];
}[] = [
  {
    group: 'Branding',
    list: [
      [
        'Logo on our website',
        [
          ['Home page', 3],
          ['Sponsors page', 2],
        ],
      ],
      ['Logo on the main banner, brochures and prominent places', 5],
      ['Your merchandise for participants', 5],
      ['Social media promotion', 5],
      ['Your own banner at the venue', 4],
      ['Flyers in participant kits, logo on ID cards', 3],
      ['Logo on participant T-shirts', 2],
      ['Your product video on our website', 2],
      ['A page of your own in the menu', 1],
      ['A co-host from your company, and “Powered by”', 1],
      ['Logo in our emails', 1],
      ['A booth of your own', 1],
      ['A creative reel by our team', 1],
    ],
  },
  {
    group: 'Engagement',
    list: [
      ['Recognition at the opening ceremony', 5],
      ['Mentors or representatives you bring', [['4'], ['2'], ['1']]],
      ['Host a workshop or an event', 3],
      ['Talk at the opening ceremony', 2],
      ['Sponsored tracks, if possible', 2],
      ['Emails before and after the event', 1],
      ['Participant database', 1],
    ],
  },
  {
    group: 'For recruiters',
    list: [
      ['LinkedIn and GitHub profiles', 5],
      ['The presentations handed in', 3],
      ['Recruitment drive among our students', 3],
      ['Project repositories', 2],
      ['An interview room', 2],
    ],
  },
];

export const perksNote =
  'Product videos come from the sponsor. Workshops can be online or on campus. Emails are sent by the organisers, after a review.';

/** For companies the packages do not fit. */
export const openHand = {
  title: ['This is not', 'all of it'],
  text: 'The packages are only a starting point. We are open to every kind of collaboration: tell us what your company needs, and we shape it around you.',
  ideas: [
    'Support in kind, for a shout-out on social media and a place on this page',
    'A workshop, a talk or a challenge of your own',
    'A hiring drive or internships',
    'Something nobody has tried here yet',
  ],
};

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

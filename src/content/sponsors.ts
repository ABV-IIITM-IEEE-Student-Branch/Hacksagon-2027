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

export const tiers = [
  {
    name: 'Event',
    gets: [
      'A place on our social media',
      'Hoardings at the entrance of the event',
      'Featured on our website',
      'Event brochures and invitation letters',
    ],
  },
  {
    name: 'Platinum',
    gets: ['Prominent branding on stage', 'Recognition during the opening ceremony', 'Social media posts'],
  },
  {
    name: 'Diamond',
    gets: ['Logo on event materials', 'Shout-out in our newsletter', 'Dedicated booth space'],
  },
  { name: 'Gold', gets: ['Branding on digital banners', 'Website mention'] },
  { name: 'Silver', gets: ['Acknowledgment in the event program', 'Logo included at prominent locations'] },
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

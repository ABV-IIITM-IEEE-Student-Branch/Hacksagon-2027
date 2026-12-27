/** Every page in the order it is visited. The curtain, the map and the sun at the end of each page all read this list. */
export interface PageLink {
  name: string;
  href: string;
  /** Under "More" in the curtain instead of on the rod. */
  more?: boolean;
  /** Moves under "More" when the window is too narrow for it. */
  spare?: boolean;
  /** The name on the sun that leads here, when it differs. */
  sun?: string;
}

export const pages: PageLink[] = [
  { name: 'About', href: '/about' },
  { name: 'Themes', href: '/themes' },
  { name: 'Rewards', href: '/rewards' },
  { name: 'Schedule', href: '/schedule' },
  { name: 'Sponsors', href: '/sponsors' },
  { name: 'Partners', href: '/partners' },
  { name: 'Meet our team', href: '/team', spare: true, sun: 'Our team' },
  { name: 'Brochure', href: '/brochure', more: true },
  { name: 'Contact', href: '/contact', more: true },
];

const find = (name: string) => pages.find((page) => page.name === name)!;

/** The map behind the red sun: every page, and the two parts of the home page that have no page of their own. */
export const map: { name: string; href: string }[] = [
  { name: 'Start', href: '/' },
  ...['About', 'Themes', 'Rewards', 'Schedule', 'Sponsors', 'Partners'].map(find),
  { name: 'Mentors and judges', href: '/#mentors' },
  find('Meet our team'),
  { name: 'Questions', href: '/#questions' },
  find('Brochure'),
  find('Contact'),
  { name: 'Register', href: '/#register' },
];

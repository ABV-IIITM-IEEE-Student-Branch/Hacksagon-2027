/** Every page in the order it is visited. The curtain across the top and the menu both read this list. */
export interface PageLink {
  name: string;
  href: string;
  /** Under "More" in the curtain instead of on the rod. */
  more?: boolean;
  /** Moves under "More" when the window is too narrow for it. */
  spare?: boolean;
}

export const pages: PageLink[] = [
  { name: 'About', href: '/about' },
  { name: 'Themes', href: '/themes' },
  { name: 'Rewards', href: '/rewards' },
  { name: 'Schedule', href: '/schedule' },
  { name: 'Mentors and judges', href: '/mentors', more: true },
  { name: 'Sponsors', href: '/sponsors' },
  { name: 'Partners', href: '/partners' },
  { name: 'Meet our team', href: '/team', spare: true },
  { name: 'Brochure', href: '/brochure', more: true },
  { name: 'Contact', href: '/contact', more: true },
];

/** The menu: the home page and every other page, one under the other. Only real pages, no places inside a page. */
export const menu: { name: string; href: string }[] = [{ name: 'Home', href: '/' }, ...pages];

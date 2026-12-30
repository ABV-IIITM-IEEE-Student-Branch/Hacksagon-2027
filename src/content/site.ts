/** Links and facts used all over the site. */
export interface ContactPerson {
  name: string;
  email: string;
}

export const site = {
  name: 'Hacksagon 2027',
  theme: 'Hacksagon 27',
  email: 'ieeestudentbranch@iiitm.ac.in',

  /** Paste the Unstop link here once registration is live. While it is empty, the site says that registrations open soon. */
  register: '',

  /** The brochure for participants as a PDF, once it is ready. Its preview is made of the pictures in src/pictures/brochure, see tools/README.md. */
  brochure: '',
  /** The sponsorship brochure as a PDF. The preview on the sponsors page is made of the pictures in src/pictures/sponsor-brochure; make them again when the PDF changes, see tools/README.md. */
  sponsorBrochure: 'https://drive.google.com/file/d/1GRedIkpbQqKMhYgjnJ-jq8CPqvfGnYu8/view',

  address:
    'ABV-Indian Institute of Information Technology and Management, Morena Link Road, Gwalior, Madhya Pradesh 474015',
  directions:
    'https://www.google.com/maps?q=ABV-Indian+Institute+of+Information+Technology+and+Management,+Morena+Link+Road,+Gwalior,+Madhya+Pradesh+474015,+India',
  social: [
    { name: 'Instagram', href: 'https://www.instagram.com/abv_iiitm_ieee/' },
    { name: 'LinkedIn', href: 'https://www.linkedin.com/in/abv-iiitm-ieee-student-branch/' },
    { name: 'Facebook', href: 'https://www.facebook.com/abviiitmieee/' },
    { name: 'IEEE website', href: 'https://ieee.iiitm.ac.in/' },
  ],
};

/** Who answers questions. Their roles and photographs come from team.ts. */
export const contacts: ContactPerson[] = [
  { name: 'Jayant Chaudhary', email: 'workaccjcb@gmail.com' },
  { name: 'Lohitaksh Sindhe', email: 'lohitaksh012@gmail.com' },
];

/** An email to both of them. */
export const writeTo = (subject: string) =>
  `mailto:${contacts.map(({ email }) => email).join(',')}?subject=${encodeURIComponent(subject)}`;

export const registerLink = site.register || '/#register';
export const registerLines = site.register
  ? ['Register', 'on Unstop']
  : ['Registrations', 'open soon', 'on Unstop'];

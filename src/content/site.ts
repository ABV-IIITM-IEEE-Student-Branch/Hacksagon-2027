/** Links and facts used all over the site. */
export interface ContactPerson {
  name: string;
  role: string;
  email: string;
}

export const site = {
  name: 'Hacksagon 2027',
  theme: 'Hacksagon 27',
  email: 'ieeestudentbranch@iiitm.ac.in',

  /** Paste the Unstop link here once registration is live. While it is empty, the site says that registrations open soon. */
  register: '',

  sponsorBrochure: 'https://drive.google.com/file/d/1uDyE6Wnq1vqY_0pMNyfqVPZAd2AzR2ii/view?usp=drivesdk',
  sponsorBrochureLow: 'https://drive.google.com/file/d/1GRedIkpbQqKMhYgjnJ-jq8CPqvfGnYu8/view?usp=drivesdk',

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

export const contacts: ContactPerson[] = [
  {
    name: 'Dr. Somesh Kumar',
    role: 'Faculty Coordinator, ABV-IIITM IEEE Student Branch · Joint Secretary, SAC IEEE MP Section',
    email: 'somesh@iiitm.ac.in',
  },
  {
    name: 'Jayant Chaudhary',
    role: 'Vice Chairperson',
    email: 'workaccjcb@gmail.com',
  },
  {
    name: 'Lohitaksh Sindhe',
    role: 'Vice Secretary',
    email: 'lohitaksh012@gmail.com',
  },
];

export const registerLink = site.register || '/#register';
export const registerLines = site.register
  ? ['Register', 'on Unstop']
  : ['Registrations', 'open soon', 'on Unstop'];

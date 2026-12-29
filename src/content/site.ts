/** Links and facts used all over the site. */
export const site = {
  name: 'Hacksagon 2027',
  theme: 'Hacksagon 27',
  email: 'ieeestudentbranch@iiitm.ac.in',

  /** Paste the Unstop link here once registration is live. While it is empty, Register leads to the last sun on the home page. */
  register: '',

  /** Both are the 2026 editions until the 2027 files are ready. */
  brochure: 'https://drive.google.com/file/d/1KcnswVUjCV9mlPGB_YNLEVPu5VGOsPhn/view',
  sponsorBrochure: 'https://drive.google.com/file/d/19xKfibIeLEUxWbi2abcHB1Z5wlgWfCkN/view',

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

export const registerLink = site.register || '/#register';

/** Links and facts used all over the site. */
export const site = {
  name: 'Hacksagon 2027',
  theme: 'Hacksagon 27',
  email: 'ieeestudentbranch@iiitm.ac.in',

  /** Paste the Unstop link here once registration is live. While it is empty, Register leads to the last sun on the home page. */
  register: '',

  /** The general brochure is still the 2026 edition until the 2027 file is ready. */
  brochure: 'https://drive.google.com/file/d/1KcnswVUjCV9mlPGB_YNLEVPu5VGOsPhn/view',
  sponsorBrochure: 'https://drive.google.com/file/d/1D8wM7klc3ruxgKW6hcybzwTLrUOUEBR2/view?usp=drivesdk',
  sponsorBrochureLow: 'https://drive.google.com/file/d/17teGxkny6W-EiNkj3Hkl31kSGPM23mLm/view?usp=drivesdk',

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

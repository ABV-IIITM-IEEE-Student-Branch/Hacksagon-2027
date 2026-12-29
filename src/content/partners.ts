import type { Logo } from './sponsors';

export const partners: { name: string; text: string; logo: Logo }[] = [
  {
    name: 'IEEE India Council',
    text: 'The umbrella organisation that coordinates IEEE activities in India. Its primary aim is to assist and coordinate the activities of local Sections, for mutual benefit and to avoid duplication of effort and resources. It was established on 20 May 1976 and is one of the five councils in the Asia Pacific Region, Region 10 of IEEE.',
    logo: { file: 'ieee-india-council', name: 'IEEE India Council', width: 323, height: 58 },
  },
  {
    name: 'IEEE MP Section',
    text: 'Empowering professionals, students and researchers in Madhya Pradesh to collaborate, innovate and excel in their fields. Together, we strive to build a better technological future for the region and beyond.',
    logo: { file: 'ieee-mp-section', name: 'IEEE MP Section', width: 299, height: 94 },
  },
  {
    name: 'ABV-IIITM IEEE Student Branch',
    text: 'Established in 2019 as part of IEEE’s 400,000+ member global network, connecting academia and industry through workshops, seminars and competitions. Honoured with the Outstanding Student Branch Award 2026 by the IEEE India Council and named Best Upcoming Student Branch of the IEEE MP Section in 2024.',
    logo: { file: 'ieee-abv-iiitm', name: 'ABV-IIITM IEEE Student Branch', width: 280, height: 99 },
  },
];

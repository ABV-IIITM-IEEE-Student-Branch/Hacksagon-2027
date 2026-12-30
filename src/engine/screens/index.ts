import type { Screen } from '../types';
import { hero } from './home/hero';
import { crowd } from './home/crowd';
import { hours } from './home/hours';
import { prints } from './home/prints';
import { tracks } from './home/tracks';
import { dates } from './home/dates';
import { prize } from './home/prize';
import { sponsors } from './home/sponsors';
import { faq } from './home/faq';
import { register } from './home/register';
import { end } from './home/end';
import * as about from './about';
import * as themes from './themes';
import * as rewards from './rewards';
import * as schedule from './schedule';
import * as mentors from './mentors';
import * as sponsorsPage from './sponsors';
import * as partners from './partners';
import * as team from './team';
import * as brochure from './brochure';
import * as contact from './contact';
import { next } from './next';

/** Every screen by the name its page uses: <Screen name="hero">. */
export const screens: Record<string, Screen> = {
  // the home page, top to bottom
  hero,
  crowd,
  hours,
  prints,
  tracks,
  dates,
  prize,
  sponsors,
  faq,
  register,
  end,

  'a-open': about.open,
  'a-years': about.years,
  'a-why': about.why,
  'a-who': about.who,
  't-bench': themes.bench,
  'r-open': rewards.open,
  'r-gifts': rewards.gifts,
  'r-wall': rewards.wall,
  'c-climb': schedule.climb,
  'j-open': mentors.open,
  'j-look': mentors.look,
  's-open': sponsorsPage.open,
  's-why': sponsorsPage.why,
  's-tiers': sponsorsPage.tiers,
  's-hand': sponsorsPage.hand,
  's-book': sponsorsPage.book,
  's-wall': sponsorsPage.wall,
  'p-open': partners.open,
  'p-list': partners.list,
  'm-open': team.open,
  'm-crew': team.crew,
  'b-open': brochure.open,
  'b-read': brochure.read,
  'x-open': contact.open,

  // the last screen of every page
  next,
};

/** Lays the page out: once at the start, after every change of size and for every new page. */

import { measure, tend } from './lettering';
import { now } from './now';
import { layOut } from './page';
import { setSuns } from './suns';
import { measureWindow, vh } from './view';
import { route } from './path';

export const layOutPage = () => {
  measureWindow();
  layOut();
  route();
  setSuns();
};

export const build = () => {
  layOutPage();
  measure();
  tend(now.scroll / vh);
};

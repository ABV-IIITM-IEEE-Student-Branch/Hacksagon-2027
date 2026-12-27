/** The page's photographs, fetched once the page is running. */

import { texture } from './draw/batch';
import { wakeUp } from './loop';
import { $ } from './maths';
import { now } from './now';
import { gl } from './view';
import { ready } from './wait';

let sheet: string | undefined;

export const fetchPhotos = () => {
  const m = $('main')!.dataset,
    src = m.shots;
  if (sheet === src) return;
  sheet = src;
  if (now.photos) {
    gl.deleteTexture(now.photos);
    now.photos = null;
  }
  if (!src) return;
  now.album = (m.album || '2,2,.668').split(',').map(Number);
  const i = new Image();
  i.src = src;
  ready(i).then(() => {
    if (i.naturalWidth && sheet === src) {
      now.photos = texture(i, true);
      wakeUp();
    }
  });
};

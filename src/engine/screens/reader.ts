/** Leafing through a brochure: the page number, and the two buttons. The scrolling itself is the browser's. */

import { $ } from '../maths';
import { calm } from '../view';

export const leafThrough = () => {
  const reader = $('.reader')!,
    leaves = reader.querySelector<HTMLElement>('.leaves')!,
    list = [...leaves.querySelectorAll<HTMLElement>('.leaf')],
    count = reader.querySelector('.count')!,
    buttons = [...reader.querySelectorAll<HTMLButtonElement>('[data-turn]')];
  let at = 0;
  const show = () => {
    count.textContent = `${at + 1} of ${list.length}`;
    buttons[0].disabled = !at;
    buttons[1].disabled = at === list.length - 1;
  };
  // the browser says which page fills the middle, so nobody has to measure while it scrolls
  const watch = new IntersectionObserver(
    (seen) => {
      for (const { isIntersecting, target } of seen)
        if (isIntersecting) at = list.indexOf(target as HTMLElement);
      show();
    },
    { root: leaves, rootMargin: '-49%' },
  );
  list.forEach((leaf) => watch.observe(leaf));
  buttons.forEach((button) => {
    button.onclick = () => {
      const leaf = list[Math.max(0, Math.min(list.length - 1, at + Number(button.dataset.turn)))];
      leaves.scrollTo({
        top: leaf.offsetTop - (leaves.clientHeight - Math.min(leaf.offsetHeight, leaves.clientHeight)) / 2,
        left: leaf.offsetLeft - (leaves.clientWidth - leaf.offsetWidth) / 2,
        behavior: calm ? 'auto' : 'smooth',
      });
    };
  });
  show();
};

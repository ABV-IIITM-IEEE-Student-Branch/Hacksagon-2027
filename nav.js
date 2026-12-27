/* The curtain across the top and the map behind the red sun. Every page loads this file first, so a link is changed in one place. */
(() => {
  const BAR = [['About', '/about'], ['Themes', '/themes'], ['Rewards', '/rewards'], ['Schedule', '/schedule'], ['Sponsors', '/sponsors'], ['Partners', '/partners'], ['Meet our team', '/team', 'wide']];
  const MORE = [['Meet our team', '/team', 'spare'], ['Brochure', '/brochure'], ['Contact', '/contact']];
  const MAP = [['Start', '/'], ...BAR.slice(0, 6), ['Mentors and judges', '/#mentors'], ['Meet our team', '/team'], ['Questions', '/#questions'], ['Brochure', '/brochure'], ['Contact', '/contact'], ['Register', '/#register']];

  const bend = i => (Math.sin(i / (MAP.length - 1) * 5.6 - 1.35) * .95).toFixed(2);
  document.body.insertAdjacentHTML('afterbegin', `<header class="rail"><a class="flap brand" href="/">Hacksagon 2027</a>
<nav aria-label="Pages">${BAR.map(([name, to, c = ''], i) => `<a class="flap ${c}" style="--i:${i}" href="${to}">${name}</a>`).join('')}<span class="more"><button class="flap" style="--i:7" aria-expanded="false" aria-controls="drop">More<svg width="11" height="8" aria-hidden="true"><path d="M1.5 1.5L5.5 6L9.5 1.5" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></button><span id="drop" class="drop">${MORE.map(([name, to, c = '']) => `<a class="${c}" href="${to}">${name}</a>`).join('')}</span></span></nav>
<a class="flap reg" href="/#register">Register</a></header>
<button id="open" aria-label="Open the map of every page"><i></i></button>
<dialog id="map" aria-label="Map of every page"><button class="shut">Close</button><ol>${MAP.map(([name, to], i) => `<li style="--x:${bend(i)}"><a href="${to}">${name}</a></li>`).join('')}</ol></dialog>`);

  const $ = q => document.querySelector(q), rail = $('.rail'), more = $('.more'), knob = $('.more .flap'), drop = $('#drop'), map = $('#map'), sun = $('#open'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const here = () => location.pathname.replace(/(\/index\.html|\/)$/, '') || '/';

  // where you are
  const mark = () => {
    const at = here(); document.querySelectorAll('.rail nav a, #map a').forEach(a => a.getAttribute('href') === at ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    knob.classList.toggle('here', MORE.some(m => m[1] === at && !(m[2] === 'spare' && innerWidth > 1239))); $('.brand').textContent = at === '/' ? 'Dragonverse 2027' : 'Hacksagon 2027';
  };

  // it lifts out of the way while you read down, and drops back when you turn round
  let last = scrollY, run = 0, wind = 0, rest = 0; const lift = on => { rail.classList.toggle('up', on); if (on) fold(false); };
  addEventListener('scroll', () => {
    const y = scrollY, d = y - last; last = y; run = d * run > 0 ? run + d : d; if (y < 80 || run < -60) lift(false); else if (run > 80) lift(true); if (calm) return;
    const w = Math.max(-24, Math.min(34, Math.round(d * .5))); if (Math.abs(w - wind) > 3) rail.style.setProperty('--w', wind = w); clearTimeout(rest); rest = setTimeout(() => rail.style.setProperty('--w', wind = 0), 110);
  }, { passive: true });
  rail.addEventListener('pointerenter', () => lift(false));

  const fold = on => { drop.classList.toggle('on', on); knob.setAttribute('aria-expanded', on); };
  let shut = 0; knob.onclick = () => fold(!drop.classList.contains('on')); more.onpointerenter = e => { clearTimeout(shut); if (e.pointerType === 'mouse') setTimeout(() => more.matches(':hover') && fold(true), 90); }; more.onpointerleave = () => { shut = setTimeout(() => fold(false), 260); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && drop.classList.contains('on')) { fold(false); knob.focus(); } }); addEventListener('pointerdown', e => { if (!more.contains(e.target)) fold(false); });

  sun.onclick = () => { map.showModal ? map.showModal() : map.setAttribute('open', ''); (map.querySelector('[aria-current]') || map.querySelector('a')).focus(); };
  const close = () => map.close ? map.close() : map.removeAttribute('open'); map.addEventListener('click', e => { if (e.target === map || e.target.closest('.shut')) close(); });

  // links inside the site travel through a sun instead of loading a new page. If anything is missing, they are ordinary links
  const ours = t => { const a = t.closest && t.closest('a[href]'); return a && a.origin === location.origin && !a.target && !a.hasAttribute('download') ? a : null; };
  addEventListener('click', e => { const a = ours(e.target); if (!a) return; if (map.contains(a)) close(); fold(false); if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !window.travel) return; const r = a.getBoundingClientRect(); if (window.travel(a.href, e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2)) e.preventDefault(); });
  for (const n of ['pointerover', 'touchstart', 'focusin']) addEventListener(n, e => { const a = ours(e.target); if (a && window.travel && window.travel.ready) window.travel.ready(a.href); }, { passive: true });
  mark(); window.NAV = { mark, lift };
})();

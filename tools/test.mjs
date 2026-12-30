/* Checks the built site.

   npm test                      everything, in about a minute
   npm test -- speed             one part
   npm test -- --site=https://…  a site that is already online

   files  what a visitor downloads, and whether every link leads somewhere
   pages  every page in every kind of window
   flight the dragon stays off the words people are reading
   touch  links, the curtain, the menu, and everything that answers a hand
   quiet  a page left alone, a tired battery, people who asked for less motion, devices without graphics
   speed  what one frame costs. It runs last and alone, because anything else would disturb it

   The limits are the rules in AGENTS.md. When something goes over one, make the page lighter. Do not raise the limit. */
import { files } from './checks/files.mjs';
import { flight } from './checks/flight.mjs';
import { pages } from './checks/pages.mjs';
import { quiet } from './checks/quiet.mjs';
import { speed } from './checks/speed.mjs';
import { touch } from './checks/touch.mjs';
import { openSite } from './site.mjs';

const parts = { files, pages, flight, touch, quiet, speed };
const words = process.argv.slice(2);
const online = words.find((word) => word.startsWith('--site='))?.slice(7);
const asked = words.filter((word) => parts[word]);
const chosen = asked.length ? asked : Object.keys(parts).filter((name) => !(online && name === 'files'));

const site = await openSite(online);
let failed = 0;

async function run(name) {
  const said = [];
  const check = (what, passed, detail = '') => {
    if (!passed) failed++;
    said.push(`  ${passed ? 'pass' : 'FAIL'}  ${what}${detail === '' ? '' : `: ${detail}`}`);
  };
  await parts[name](site, check).catch((wrong) => check(`${name} could finish`, false, wrong.message));
  console.log(`${name}\n${said.join('\n')}`);
}

await Promise.all(chosen.filter((name) => name !== 'speed').map(run));
if (chosen.includes('speed')) await run('speed');
site.close();
console.log(failed ? `\n${failed} failed.` : '\nAll passed.');
process.exit(failed ? 1 : 0);

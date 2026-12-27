/* Opens a hidden Chrome or Edge and lets a script draw in it. Nothing to install: it uses the browser you already have. */
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const places = [
  process.env.BROWSER_PATH, // set this if yours is somewhere else
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
];

export async function openBrowser() {
  const program = places.find((place) => place && existsSync(place));
  if (!program) throw new Error('No Chrome or Edge found. Set BROWSER_PATH to yours.');

  const folder = mkdtempSync(path.join(tmpdir(), 'hacksagon-'));
  const flags = ['--headless=new', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0'];
  const child = spawn(program, [...flags, `--user-data-dir=${folder}`, 'about:blank'], {
    stdio: ['ignore', 'ignore', 'pipe'],
  });
  const address = await new Promise((resolve, reject) => {
    let said = '';
    const late = setTimeout(() => reject(new Error('The browser did not start.')), 20000);
    child.stderr.on('data', (piece) => {
      const found = (said += piece).match(/ws:\/\/\S+/);
      if (found) {
        clearTimeout(late);
        resolve(found[0]);
      }
    });
  });

  const line = new WebSocket(address);
  await new Promise((resolve) => (line.onopen = resolve));
  const waiting = new Map();
  let count = 0;
  line.onmessage = ({ data }) => {
    const answer = JSON.parse(data);
    const asked = waiting.get(answer.id);
    if (!asked) return;
    waiting.delete(answer.id);
    if (answer.error) asked.reject(new Error(answer.error.message));
    else asked.resolve(answer.result);
  };
  const ask = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      waiting.set(++count, { resolve, reject });
      line.send(JSON.stringify({ id: count, method, params, sessionId }));
    });

  const { targetId } = await ask('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await ask('Target.attachToTarget', { targetId, flatten: true });

  return {
    /** Runs code in the page and returns what it returns. */
    async run(code) {
      const { result, exceptionDetails } = await ask(
        'Runtime.evaluate',
        { expression: code, awaitPromise: true, returnByValue: true },
        sessionId,
      );
      if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
      return result.value;
    },
    async close() {
      await ask('Browser.close').catch(() => {});
      child.kill();
    },
  };
}

/** Saves a picture the page returned as a data: address. */
export const savePicture = (file, address) =>
  writeFileSync(file, Buffer.from(address.slice(address.indexOf(',') + 1), 'base64'));

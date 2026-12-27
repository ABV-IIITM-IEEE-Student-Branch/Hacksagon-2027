/* Opens a hidden Chrome or Edge and lets a script use it. Nothing to install: it takes the browser you already have. */
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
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

// how each system reaches its graphics card. Anywhere else the processor draws, which is slow but gives the same picture
const card = { win32: ['--use-angle=d3d11'], darwin: ['--use-angle=metal'] };
const flags = {
  true: [
    '--enable-gpu',
    '--ignore-gpu-blocklist',
    ...(card[process.platform] ?? ['--use-angle=swiftshader']),
  ],
  false: ['--disable-gpu'],
};

export const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/** graphics: use the graphics card, for pictures and speed. Without it you get a plain page to draw in. */
export async function openBrowser({ graphics = false } = {}) {
  const program = places.find((place) => place && existsSync(place));
  if (!program) throw new Error('No Chrome or Edge found. Set BROWSER_PATH to yours.');

  const folder = mkdtempSync(path.join(tmpdir(), 'hacksagon-'));
  const child = spawn(
    program,
    [
      '--headless=new',
      '--no-first-run',
      '--hide-scrollbars',
      '--enable-unsafe-swiftshader',
      '--remote-debugging-port=0',
      ...flags[graphics],
      `--user-data-dir=${folder}`,
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  );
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

  /** A new page. One browser runs one page at a time at full speed: open a second browser for a second page. */
  async function page() {
    const { targetId } = await ask('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await ask('Target.attachToTarget', { targetId, flatten: true });
    const send = (method, params) => ask(method, params, sessionId);
    await send('Page.enable');
    const mouse = (type, x, y) =>
      send('Input.dispatchMouseEvent', {
        type,
        x,
        y,
        button: type === 'mouseMoved' ? 'none' : 'left',
        clickCount: type === 'mouseMoved' ? 0 : 1,
      });
    const self = {
      send,
      /** Runs code in the page and returns what it returns. */
      async run(code) {
        const { result, exceptionDetails } = await send('Runtime.evaluate', {
          expression: code,
          awaitPromise: true,
          returnByValue: true,
        });
        if (exceptionDetails)
          throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
        return result.value;
      },
      /** Runs this before anything on the page does. */
      before: (code) => send('Page.addScriptToEvaluateOnNewDocument', { source: code }),
      size: (width, height, deviceScaleFactor = 1) =>
        send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor, mobile: false }),
      move: (x, y) => mouse('mouseMoved', x, y),
      async click(x, y) {
        for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await mouse(type, x, y);
      },
      async press(key, windowsVirtualKeyCode, text) {
        for (const type of ['keyDown', 'keyUp'])
          await send('Input.dispatchKeyEvent', {
            type,
            key,
            code: key,
            windowsVirtualKeyCode,
            ...(type === 'keyDown' && text ? { text } : {}),
          });
      },
      /** Waits until the code is true. Returns how long that took, or 0 if it never was. */
      async until(code, longest = 5000) {
        const from = Date.now();
        while (Date.now() - from < longest) {
          if (await self.run(code).catch(() => false)) return Date.now() - from + 1;
          await wait(40);
        }
        return 0;
      },
      /** A picture of the window, as a JPEG in base64. */
      async picture() {
        const options = { format: 'jpeg', quality: 90, captureBeyondViewport: false };
        return (await send('Page.captureScreenshot', options)).data;
      },
      close: () => ask('Target.closeTarget', { targetId }),
    };
    return self;
  }

  const first = await page();
  return {
    page,
    run: first.run,
    first,
    async close() {
      const gone = new Promise((done) => child.once('exit', done));
      await ask('Browser.close').catch(() => {});
      await Promise.race([gone, wait(3000)]);
      child.kill();
      try {
        rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
      } catch {
        // Windows may still hold on to it. That is no reason to fail a test
      }
    },
  };
}

/** Saves a picture the page returned as a data: address. */
export const savePicture = (file, address) =>
  writeFileSync(file, Buffer.from(address.slice(address.indexOf(',') + 1), 'base64'));

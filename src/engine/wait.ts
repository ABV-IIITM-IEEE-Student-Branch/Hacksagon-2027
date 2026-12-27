/** Lets the phone scroll between two jobs. */
export const breath = () =>
  new Promise((r) => {
    const c = new MessageChannel();
    c.port1.onmessage = r;
    c.port2.postMessage(0);
  });

/** Resolves once a picture can be drawn. */
export const ready = (i) => (i.decode ? i.decode().catch(() => {}) : new Promise((r) => (i.onload = r)));

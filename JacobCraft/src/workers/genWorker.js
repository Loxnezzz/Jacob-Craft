import { createGenHandler } from './genCore.js';

const handle = createGenHandler((d, transfer) => self.postMessage(d, transfer));

self.onmessage = (e) => {
  if (e.data && e.data.type === 'ping') { self.postMessage({ type: 'pong' }); return; }
  handle(e.data);
};

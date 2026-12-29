import { createMeshHandler } from './meshCore.js';

const handle = createMeshHandler((d, transfer) => self.postMessage(d, transfer));

self.onmessage = (e) => {
  if (e.data && e.data.type === 'ping') { self.postMessage({ type: 'pong' }); return; }
  handle(e.data);
};

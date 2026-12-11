import type { WebSocket } from 'ws';
import type { ServerMessage } from '../net/protocol';
import { stringify, type Snapshot } from '../net/replicate';

// Independent compression windows keep memory bounded for reconnecting / stalled peers.
export const snapshotDeflate = {
  serverNoContextTakeover: true,
  clientNoContextTakeover: true,
  threshold: 1024,
  zlibDeflateOptions: { level: 1 },
};
const bodies = new WeakMap<Snapshot, string>();
export function sendLanMessage(socket: WebSocket, message: ServerMessage) {
  if (message.type === 'snap') {
    // One immutable frame is broadcast synchronously. Input acknowledgements belong to each seat.
    let body = bodies.get(message.snap);
    if (!body) {
      body = stringify(message.snap);
      bodies.set(message.snap, body);
    }
    socket.send(`{"type":"snap","ack":${message.ack},"snap":${body}}`, { compress: body.length >= 1024 });
  } else {
    socket.send(stringify(message), { compress: message.type === 'runStart' });
  }
}

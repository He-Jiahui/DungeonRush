import { PeerSnapshotEncoder } from '../net/compactSnapshot';
import type { WebSocket } from 'ws';
import type { ServerMessage } from '../net/protocol';
import { stringify, type Snapshot } from '../net/replicate';

// Only snapshot frames use the outbound dictionary. Private lobby / admission messages stay uncompressed.
export const snapshotDeflate = {
  serverNoContextTakeover: false,
  clientNoContextTakeover: true,
  threshold: 1024,
  zlibDeflateOptions: { level: 6 },
};
const bodies = new WeakMap<Snapshot, string>();
export function sendLanMessage(socket: WebSocket, message: ServerMessage, compact?: PeerSnapshotEncoder) {
  if (message.type === 'snap') {
    if (compact) {
      socket.send(compact.encode(message), { binary: true, compress: true });
      return;
    }
    // One immutable frame is broadcast synchronously. Input acknowledgements belong to each seat.
    let body = bodies.get(message.snap);
    if (!body) {
      body = stringify(message.snap);
      bodies.set(message.snap, body);
    }
    socket.send(`{"type":"snap","ack":${message.ack},"snap":${body}}`, { compress: body.length >= 1024 });
  } else {
    socket.send(stringify(message), { compress: !compact && message.type === 'runStart' });
  }
}

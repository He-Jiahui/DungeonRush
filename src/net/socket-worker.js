import { SnapshotPlayback } from './snapshotPlayback';
import { SnapshotDecoder } from './compactSnapshot';
import { encodeControl, decodeControl, CONTROL, unbatch } from './wireMessages';
import { SNAPSHOT_WINDOW_MS } from './snapshotWindow';
// The worker owns liveness, decoding and receipt pacing independently of the rendering thread.
let playback, timer;
let socket,
  hello,
  address,
  retry,
  watchdog,
  deadline = 0,
  run = false,
  lastFrame = 0,
  lastReceipt = 0,
  badFrame = false;
let probeAt = 0,
  aliveAt = 0,
  latestTick = 0;
function watch(current) {
  const now = performance.now();
  if (socket !== current || !run || now - Math.max(lastFrame, aliveAt) < 500) return;
  // A suspended tab or a stalled host can wake with both its timer and socket callbacks ready.
  // Give an actual on-wire probe a chance before classifying that pause as link failure.
  if (!probeAt) {
    probeAt = now;
    current.send(encodeControl({ type: 'syncProbe' }));
    return;
  }
  if (now - lastFrame > SNAPSHOT_WINDOW_MS && now - aliveAt > SNAPSHOT_WINDOW_MS && now - probeAt >= 350)
    recover(current);
}
function shutdown() {
  clearTimeout(retry);
  clearInterval(watchdog);
  clearTimeout(timer);
  const old = socket;
  socket = null;
  if (old) old.close();
  self.close();
}
function recover(current) {
  if (socket !== current) return;
  socket = null;
  clearInterval(watchdog);
  clearTimeout(timer);
  playback?.finish();
  current.close();
  deadline ||= Date.now() + 90000;
  const grace = run ? Math.max(0, SNAPSHOT_WINDOW_MS - (performance.now() - lastFrame)) : 0;
  retry = setTimeout(
    () => {
      const lost = Date.now() >= deadline;
      self.postMessage({ status: lost ? 'lost' : 'reconnecting', terminal: lost });
      if (lost) shutdown();
      else open();
    },
    Math.max(grace, run ? 0 : 750),
  );
}
function open() {
  const current = (socket = new WebSocket(address)),
    decoder = new SnapshotDecoder(2);
  current.binaryType = 'arraybuffer';
  run = false;
  badFrame = false;
  lastReceipt = 0;
  playback = new SnapshotPlayback((frames) =>
    self.postMessage(frames.length === 1 ? { snapshot: frames[0] } : { snapshots: frames }),
  );
  function schedule() {
    if (timer || !playback.pending) return;
    timer = setTimeout(() => {
      timer = null;
      if (current !== socket) return;
      playback.pump(performance.now());
      schedule();
    }, 17);
  }
  timer = null;
  current.onopen = () => current.send(encodeControl(hello));
  current.onmessage = ({ data }) => {
    if (socket !== current) return;
    try {
      const bytes = typeof data === 'string' ? null : new Uint8Array(data);
      if (bytes && bytes[0] !== CONTROL) {
        if (badFrame) return;
        const snapshots = unbatch(bytes).map((f) => decoder.decode(f));
        lastFrame = aliveAt = performance.now();
        probeAt = 0;
        latestTick = snapshots.at(-1).snap.tick;
        run = true;
        playback.add(snapshots, lastFrame);
        schedule();
        // Cumulative receipt: skip redundant 30 Hz upstream ACKs on a healthy ordered socket.
        if (lastFrame - lastReceipt >= 60 || snapshots.some((m) => m.snap.full) || snapshots.length > 1) {
          current.send(encodeControl({ type: 'seenSnapshot', tick: snapshots.at(-1).snap.tick }));
          lastReceipt = lastFrame;
        }
        return;
      }
      const message = bytes ? decodeControl(bytes) : JSON.parse(data);
      if (message.type === 'syncPong') {
        if (!badFrame && message.tick - latestTick <= 2) {
          aliveAt = performance.now();
          probeAt = 0;
        }
        return;
      }
      if (message.type === 'welcome') {
        hello.token = message.token;
        deadline = 0;
      }
      if (message.type === 'runStart') {
        run = true;
        lastFrame = aliveAt = performance.now();
        probeAt = latestTick = 0;
        clearInterval(watchdog);
        watchdog = setInterval(() => watch(current), 100);
      }
      if (
        message.type === 'complete' ||
        message.type === 'left' ||
        (message.type === 'lobby' && message.state.phase !== 'running')
      ) {
        run = false;
        clearInterval(watchdog);
      }
      if (message.type === 'error' && message.code === 'inUse' && deadline) {
        recover(current);
        return;
      }
      playback.finish();
      self.postMessage({ message });
      if (message.type === 'serverClosing' || (message.type === 'error' && message.fatal)) shutdown();
    } catch (error) {
      console.warn('LAN stream decode:', error.message);
      if (run) badFrame = true;
      else recover(current);
    }
  };
  current.onclose = () => recover(current);
}
self.onmessage = ({ data }) => {
  if (data.hello) {
    hello = data.hello;
    address = data.address;
    open();
  } else if (data.stop) shutdown();
  else if (socket?.readyState === WebSocket.OPEN) socket.send(data.packet);
};

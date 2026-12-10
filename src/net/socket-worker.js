// Socket ownership stays on this thread even when the foreground page is compiling a scene.
let socket, hello, address, retry, deadline = 0;
function shutdown() {
  clearTimeout(retry);
  const current = socket;
  socket = null;
  if (current) current.close();
  self.close();
}
function open() {
  const current = socket = new WebSocket(address);
  current.onopen = () => current.send(JSON.stringify(hello));
  current.onmessage = ({data}) => {
    if (socket !== current) return;
    if (data.startsWith('{"type":"welcome"')) {
      hello.token = JSON.parse(data).token;
      deadline = 0;
    }
    self.postMessage({packet:data});
    if (data.startsWith('{"type":"serverClosing"') ||
        (data.startsWith('{"type":"error"') && JSON.parse(data).fatal)) shutdown();
  };
  current.onclose = () => {
    if (socket !== current) return;
    socket = null;
    deadline ||= Date.now() + 90000;
    const lost = Date.now() >= deadline;
    self.postMessage({status:lost ? 'lost' : 'reconnecting', terminal:lost});
    if (lost) shutdown();
    else retry = setTimeout(open,750);
  };
}
self.onmessage = ({data}) => {
  if (data.hello) {
    hello = data.hello;
    address = data.address;
    open();
  } else if (data.stop) shutdown();
  else if (socket?.readyState === WebSocket.OPEN) socket.send(data.packet);
};

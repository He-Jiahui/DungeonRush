// Extracted from Grey Wolf Contract 3cdc62b300d0e6f6571bbb155a6bdbfff4230f8d21798474b111baa16fff1207 by scripts/scene-bake/greywolf-systems.mjs.
export function startFrameLoop({ game, lan, autoQuality, fatal, stackOf }) {
  let stopped = false, errors = 0, last = performance.now();
  function loop() {
    if (stopped) return;
    requestAnimationFrame(loop);
    const now = performance.now();
    let real = (now - last) / 1000; last = now;
    if (!(real > 0)) real = 0;
    try {
      if (lan && lan.active) lan.frame(real > 0.05 ? 0.05 : real);   // a LAN room owns the frame (fixed 60 Hz inside)
      else { game.frame(real > 0.05 ? 0.05 : real); autoQuality(real); }
      errors = 0;
    } catch (e) {
      fatal(stackOf(e));
      if (++errors >= 3) stopped = true;                             // a frame that keeps failing must not spam forever
    }
  }
  requestAnimationFrame(loop);
  return () => { stopped = true; };
}

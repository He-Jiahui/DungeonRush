// Assemble the browser's WebP still frames as an animated WebP (RIFF ANIM/ANMF).
export function encodeWebP(frames: Uint8Array[], w: number, h: number, ms: number) {
  const ascii = (s: string) => new TextEncoder().encode(s),
    n24 = (v: number) => Uint8Array.of(v, v >> 8, v >> 16),
    n32 = (v: number) => Uint8Array.of(v, v >> 8, v >> 16, v >> 24);
  function cat(...xs: Uint8Array[]) {
    const r = new Uint8Array(xs.reduce((a, x) => a + x.length, 0));
    let at = 0;
    for (const x of xs) {
      r.set(x, at);
      at += x.length;
    }
    return r;
  }
  function chunk(id: string, b: Uint8Array) {
    return cat(ascii(id), n32(b.length), b, new Uint8Array(b.length % 2));
  }
  const parts = [
    ascii('WEBP'),
    chunk('VP8X', cat(Uint8Array.of(2, 0, 0, 0), n24(w - 1), n24(h - 1))),
    chunk('ANIM', new Uint8Array(6)),
  ];
  for (const f of frames) {
    const image: Uint8Array[] = [];
    for (let i = 12; i + 8 <= f.length; ) {
      const len = new DataView(f.buffer, f.byteOffset + i + 4, 4).getUint32(0, true),
        end = i + 8 + len + (len % 2);
      if (end > f.length) throw Error('WebP 帧损坏');
      if (['VP8 ', 'VP8L', 'ALPH'].includes(String.fromCharCode(...f.slice(i, i + 4))))
        image.push(f.slice(i, end));
      i = end;
    }
    if (!image.length) throw Error('WebP 帧缺少像素');
    parts.push(
      chunk('ANMF', cat(new Uint8Array(6), n24(w - 1), n24(h - 1), n24(ms), Uint8Array.of(2), ...image)),
    );
  }
  const body = cat(...parts);
  return new Blob([cat(ascii('RIFF'), n32(body.length), body)], { type: 'image/webp' });
}

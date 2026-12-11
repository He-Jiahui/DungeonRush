const utf8 = new TextEncoder(),
  text = new TextDecoder();
// Unsigned LEB128 for sizes/IDs; signed differences use zigzag. Doubles are little endian.
export class Output {
  bytes: number[] = [];
  u(n: number) {
    if (!Number.isSafeInteger(n) || n < 0) throw Error('Invalid snapshot integer');
    while (n >= 128) {
      this.bytes.push((n % 128) + 128);
      n = Math.floor(n / 128);
    }
    this.bytes.push(n);
  }
  signed(n: number) {
    this.u(n >= 0 ? n * 2 : -n * 2 - 1);
  }
  str(s: string) {
    const b = utf8.encode(s);
    this.u(b.length);
    for (const v of b) this.bytes.push(v);
  }
  double(n: number) {
    const d = new DataView(new ArrayBuffer(8));
    d.setFloat64(0, n, true);
    for (let i = 0; i < 8; i++) this.bytes.push(d.getUint8(i));
  }
}
export class Input {
  pos = 0;
  view: DataView;
  constructor(readonly bytes: Uint8Array) {
    this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  }
  u() {
    let n = 0,
      m = 1;
    for (let i = 0; i < 8; i++) {
      const b = this.view.getUint8(this.pos++);
      n += (b % 128) * m;
      if (b < 128 && Number.isSafeInteger(n)) return n;
      m *= 128;
    }
    throw Error('Invalid snapshot integer');
  }
  signed() {
    const n = this.u();
    return n % 2 ? -(n + 1) / 2 : n / 2;
  }
  str() {
    const size = this.u();
    if (size > this.bytes.length - this.pos) throw Error('Truncated snapshot');
    const start = this.pos;
    this.pos += size;
    return text.decode(this.bytes.subarray(start, this.pos));
  }
  double() {
    const n = this.view.getFloat64(this.pos, true);
    this.pos += 8;
    return n;
  }
}

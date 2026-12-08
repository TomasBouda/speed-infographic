// Generates icon.png (256x256): a speed-limit sign with a speedometer needle on an asphalt tile.
// Run: node tools/make-icon.js
const fs = require('fs');
const zlib = require('zlib');
const path = require('path');

const N = 256, SS = 4; // size and supersampling factor
const px = Buffer.alloc(N * N * 4);

const asphalt = [42, 45, 49], white = [255, 255, 255], red = [227, 6, 19], ink = [21, 24, 27], yellow = [255, 212, 0];

function sample(x, y) {
  // rounded-square tile
  const r = 48, m = 0;
  const qx = Math.max(Math.abs(x - N / 2) - (N / 2 - r - m), 0), qy = Math.max(Math.abs(y - N / 2) - (N / 2 - r - m), 0);
  if (Math.hypot(qx, qy) > r) return null;
  const cx = N / 2, cy = N / 2 + 6, d = Math.hypot(x - cx, y - cy);
  if (d > 104) return asphalt;
  if (d > 80) return red;
  // needle from centre towards upper right (about 150 on a 0-200 dial)
  const ang = -Math.PI / 4, ux = Math.cos(ang), uy = Math.sin(ang);
  const t = (x - cx) * ux + (y - cy) * uy, n = Math.abs(-(x - cx) * uy + (y - cy) * ux);
  if (d < 13) return ink;
  if (t > 0 && t < 66 && n < 7 - t * 0.07) return red;
  // tick marks around the dial
  const a = Math.atan2(y - cy, x - cx);
  if (d > 62 && d < 74) {
    for (let k = 0; k <= 8; k++) {
      const ta = Math.PI * 0.75 + k * (Math.PI * 1.5 / 8);
      const da = Math.atan2(Math.sin(a - ta), Math.cos(a - ta));
      if (Math.abs(da) * d < 3) return ink;
    }
  }
  // the 130 limit band at the bottom of the dial
  if (d > 46 && d < 54 && a > Math.PI * 0.3 && a < Math.PI * 0.7) return yellow;
  return white;
}

for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
  let rr = 0, gg = 0, bb = 0, aa = 0;
  for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) {
    const c = sample(x + (i + 0.5) / SS, y + (j + 0.5) / SS);
    if (c) { rr += c[0]; gg += c[1]; bb += c[2]; aa++; }
  }
  const o = (y * N + x) * 4, k = SS * SS;
  if (aa) { px[o] = rr / aa; px[o + 1] = gg / aa; px[o + 2] = bb / aa; }
  px[o + 3] = Math.round(aa / k * 255);
}

const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = b => { let c = 0xffffffff; for (const x of b) c = crcTable[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(N, 0); ihdr.writeUInt32BE(N, 4); ihdr[8] = 8; ihdr[9] = 6;
const raw = Buffer.alloc((N * 4 + 1) * N);
for (let y = 0; y < N; y++) px.copy(raw, y * (N * 4 + 1) + 1, y * N * 4, (y + 1) * N * 4);
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
fs.writeFileSync(path.join(__dirname, '..', 'icon.png'), png);
console.log('icon.png written', png.length, 'bytes');

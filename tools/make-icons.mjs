// 홈 화면 아이콘(PNG)을 만든다: tools/html-assets/icon-192.png, icon-512.png, apple-touch-icon.png (의존성 없음).
// 사용: node tools/make-icons.mjs   (디자인을 바꿀 때만 실행; 결과 PNG는 저장소에 커밋해 둔다)
// 디자인: 갈색 바탕에 크림색 "E". 글자는 마스크 가능 아이콘의 안전 영역(가운데 60%) 안에 둔다.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'html-assets');
const BG = [0x7a, 0x3b, 0x1e], FG = [0xfb, 0xfa, 0xf7];

// 단위 정사각형(0~1) 안에서 글자 영역이면 true
function inGlyph(x, y) {
  const x0 = 0.31, x1 = 0.69, y0 = 0.25, y1 = 0.75, w = 0.095;
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  if (x < x0 + w) return true;                                   // 세로 기둥
  if (y < y0 + w || y > y1 - w) return true;                     // 위·아래 가로획
  const ym = (y0 + y1) / 2;
  return Math.abs(y - ym) < w / 2 && x < x1 - 0.05;              // 가운데 가로획(조금 짧게)
}

const crcT = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcT[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
  return Buffer.concat([len, td, c]);
}
function png(size) {
  const SS = 4, rows = [];
  for (let py = 0; py < size; py++) {
    const row = Buffer.alloc(1 + size * 3); row[0] = 0;
    for (let px = 0; px < size; px++) {
      let hit = 0;
      for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) if (inGlyph((px + (sx + .5) / SS) / size, (py + (sy + .5) / SS) / size)) hit++;
      const a = hit / (SS * SS);
      for (let k = 0; k < 3; k++) row[1 + px * 3 + k] = Math.round(BG[k] * (1 - a) + FG[k] * a);
    }
    rows.push(row);
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(Buffer.concat(rows), { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

for (const [name, size] of [['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180]]) {
  fs.writeFileSync(path.join(OUT, name), png(size));
  console.log(`${name} (${size}x${size})`);
}

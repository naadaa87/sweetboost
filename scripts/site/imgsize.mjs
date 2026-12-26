// 사진의 실제 가로·세로 크기(webp·jpg 머리 부분만 읽음)
import fs from 'node:fs';
const memo = {};
export function imgSize(p) {
  if (memo[p]) return memo[p];
  let out = [0, 0];
  try {
    const b = fs.readFileSync(`public${p}`);
    if (p.endsWith('.webp')) {
      const kind = b.toString('ascii', 12, 16);
      if (kind === 'VP8 ') out = [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
      else if (kind === 'VP8L') { const n = b.readUInt32LE(21); out = [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
      else if (kind === 'VP8X') out = [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
    } else {
      for (let i = 2; i < b.length - 9; ) {
        const m = b[i + 1];
        if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) { out = [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; break; }
        i += 2 + b.readUInt16BE(i + 2);
      }
    }
  } catch {}
  return (memo[p] = out);
}

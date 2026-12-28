// Check dimensions before browser decoding.
export function dimensions(buffer) {
  const v = new DataView(buffer), n = v.byteLength;
  if (n < 24) return;
  if (v.getUint32(0) === 0x89504e47 && v.getUint32(4) === 0x0d0a1a0a &&
      v.getUint32(8) === 13 && v.getUint32(12) === 0x49484452) {
    return [v.getUint32(16), v.getUint32(20), 'image/png'];
  }
  if (v.getUint16(0) !== 0xffd8) return;
  // Skip JPEG metadata segments to the first frame header.
  let p = 2;
  while (p + 9 <= n && v.getUint8(p++) === 255) {
    while (p < n && v.getUint8(p) === 255) p++;
    if (p + 8 > n) return;
    const marker = v.getUint8(p++), size = v.getUint16(p);
    if (size < 2 || p + size > n || marker === 0xda) return;
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      if (size >= 8) return [v.getUint16(p + 5), v.getUint16(p + 3), 'image/jpeg'];
      return;
    }
    p += size;
  }
}

export const fits = (w, h) => w > 0 && h > 0 && w * h <= 24_000_000;

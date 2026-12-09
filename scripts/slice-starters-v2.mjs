import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const BRAIN = 'C:/Users/ejmor/.gemini/antigravity/brain/d174c857-9f03-487f-92a8-913010e7abb5';
const OUT = path.resolve('public/sprites');
const CAND = path.resolve('public/sprites/candidates');

async function sliceTransparent(srcPath, rect, outPath, size = 320, pad = 12) {
  const { data, info } = await sharp(srcPath).extract(rect).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const w = info.width, h = info.height;
  const buf = Buffer.from(data);
  const visited = new Uint8Array(w * h);
  const isBg = (i) => {
    const r = buf[i], g = buf[i + 1], b = buf[i + 2];
    return 0.299 * r + 0.587 * g + 0.114 * b > 232 && Math.max(r, g, b) - Math.min(r, g, b) < 24;
  };
  const q = [];
  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const p = y * w + x;
    if (visited[p] || !isBg(p * 4)) return;
    visited[p] = 1; q.push(p);
  };
  for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
  for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
  for (let i = 0; i < q.length; i++) {
    const p = q[i]; buf[p * 4 + 3] = 0;
    const x = p % w, y = (p - x) / w;
    push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1);
  }
  let minX = w, minY = h, maxX = 0, maxY = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (buf[(y * w + x) * 4 + 3] > 20) { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); }
  }
  await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left: minX, top: minY, width: maxX - minX + 1, height: maxY - minY + 1 })
    .resize(size - pad * 2, size - pad * 2, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png().toFile(outPath);
  console.log('wrote', path.basename(outPath));
}

async function halves(file, leftId, rightId) {
  const src = path.join(BRAIN, file);
  const m = await sharp(src).metadata();
  const half = Math.floor(m.width / 2);
  await sliceTransparent(src, { left: 0, top: 0, width: half, height: m.height }, path.join(OUT, `${leftId}.png`));
  await sliceTransparent(src, { left: half, top: 0, width: m.width - half, height: m.height }, path.join(OUT, `${rightId}.png`));
}

await halves('monster_sheet_blazeling_tidecrest_1796759623656.jpg', 'blazeling', 'tidecrest');
await halves('blazeling_evolutions_sheet_1796759623472.jpg', 'scorchrex', 'infernarch');

// Candidates that already exist -> live sprites
for (const id of ['pyrofox', 'finspark', 'bramblet', 'thornfawn']) {
  fs.copyFileSync(path.join(CAND, `${id}.png`), path.join(OUT, `${id}.png`));
}

// TEMPORARY stand-ins for Finspark/Bramblet evolutions until image quota resets
const temp = [
  ['surgefang', 'finspark', { brightness: 0.85, saturation: 1.1, hue: -10 }],
  ['abyssaltusk', 'finspark', { brightness: 0.6, saturation: 1.2, hue: -20 }],
  ['canopyrex', 'bramblet', { brightness: 0.85, saturation: 1.1, hue: 10 }],
  ['verdantyr', 'bramblet', { brightness: 0.6, saturation: 1.1, hue: 20 }],
];
for (const [id, base, mod] of temp) {
  await sharp(path.join(OUT, `${base}.png`)).modulate(mod).png().toFile(path.join(OUT, `${id}.png`));
  console.log('placeholder', id);
}

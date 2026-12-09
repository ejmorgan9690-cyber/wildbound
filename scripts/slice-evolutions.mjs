import path from 'node:path';
import sharp from 'sharp';

const BRAIN = 'C:/Users/ejmor/.gemini/antigravity/brain/d174c857-9f03-487f-92a8-913010e7abb5';
const OUT = path.resolve('public/sprites');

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
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (buf[(y * w + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left: minX, top: minY, width: maxX - minX + 1, height: maxY - minY + 1 })
    .resize(size - pad * 2, size - pad * 2, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(outPath);
  console.log('wrote', path.basename(outPath));
}

async function halves(file, leftId, rightId) {
  const src = path.join(BRAIN, file);
  const m = await sharp(src).metadata();
  const half = Math.floor(m.width / 2);
  await sliceTransparent(src, { left: 0, top: 0, width: half, height: m.height }, path.join(OUT, `${leftId}.png`));
  await sliceTransparent(src, { left: half, top: 0, width: m.width - half, height: m.height }, path.join(OUT, `${rightId}.png`));
}

async function thirds(file, leftId, midId, rightId) {
  const src = path.join(BRAIN, file);
  const m = await sharp(src).metadata();
  const w1 = Math.floor(m.width / 3);
  const w2 = Math.floor((m.width * 2) / 3);
  await sliceTransparent(src, { left: 0, top: 0, width: w1, height: m.height }, path.join(OUT, `${leftId}.png`));
  await sliceTransparent(src, { left: w1, top: 0, width: w2 - w1, height: m.height }, path.join(OUT, `${midId}.png`));
  await sliceTransparent(src, { left: w2, top: 0, width: m.width - w2, height: m.height }, path.join(OUT, `${rightId}.png`));
}

await halves('shark_starter_evolutions_v2_1796762342728.jpg', 'surgefang', 'abyssaltusk');
await halves('grass_starter_evolutions_anime_1796762302114.jpg', 'canopyrex', 'verdantyr');
await halves('fire_fox_evolutions_stage2_stage3_1796762399093.jpg', 'cindervulp', 'solakitsune');
await halves('runestag_aetherhart_celart_1796762406346.jpg', 'runestag', 'aetherhart');
await halves('coralotl_astraloth_evolutions_v2_1796762483285.jpg', 'coralotl', 'astraloth');
await thirds('electric_hare_evolution_sheet_1796762626947.jpg', 'sparkit', 'volthare', 'galvanix');
await thirds('twilight_shadow_lynx_evolution_sheet_v2_1796762681117.jpg', 'duskimp', 'shadefox', 'nyxveil');

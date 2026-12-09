import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const OUT = path.resolve('public/sprites');

export async function sliceTransparent(srcPath, rect, outPath, size = 320, pad = 12) {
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
  if (maxX <= minX || maxY <= minY) {
    throw new Error(`Empty crop for ${path.basename(outPath)} from ${path.basename(srcPath)}`);
  }
  await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left: minX, top: minY, width: maxX - minX + 1, height: maxY - minY + 1 })
    .resize(size - pad * 2, size - pad * 2, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(outPath);
  console.log('wrote', path.basename(outPath));
}

export async function sliceSheet(srcPath, ids) {
  let resolved = srcPath;
  if (!fs.existsSync(resolved)) {
    const fallback = path.join('C:/Users/ejmor/.gemini/antigravity/brain/d174c857-9f03-487f-92a8-913010e7abb5', path.basename(srcPath));
    if (fs.existsSync(fallback)) resolved = fallback;
    else throw new Error(`Missing sheet: ${srcPath}`);
  }
  const m = await sharp(resolved).metadata();
  const n = ids.length;
  for (let i = 0; i < n; i++) {
    const left = Math.floor((m.width * i) / n);
    const right = Math.floor((m.width * (i + 1)) / n);
    await sliceTransparent(
      resolved,
      { left, top: 0, width: right - left, height: m.height },
      path.join(OUT, `${ids[i]}.png`),
    );
  }
}

// CLI mode: node scripts/slice-all-anime.mjs <manifest.json>
if (process.argv[2]) {
  const manifest = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  for (const item of manifest) {
    await sliceSheet(item.file, item.ids);
  }
}

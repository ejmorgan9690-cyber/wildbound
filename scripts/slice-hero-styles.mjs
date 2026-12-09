import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const BRAIN = 'C:/Users/ejmor/.gemini/antigravity/brain/d174c857-9f03-487f-92a8-913010e7abb5';
const OUT = path.resolve('public/sprites');

async function cutHeroPose(srcPath, col, outName) {
  const meta = await sharp(srcPath).metadata();
  const cellW = Math.floor(meta.width / 4);
  const cellH = meta.height;

  const { data, info } = await sharp(srcPath)
    .extract({ left: col * cellW, top: 0, width: cellW, height: cellH })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width;
  const h = info.height;
  const vis = new Uint8Array(w * h);
  const q = new Int32Array(w * h);
  let head = 0, tail = 0;

  const isBg = (idx) => {
    const r = data[idx * 4], g = data[idx * 4 + 1], b = data[idx * 4 + 2];
    return r >= 235 && g >= 235 && b >= 235 && Math.abs(r - g) < 18 && Math.abs(g - b) < 18;
  };

  for (let x = 0; x < w; x++) {
    if (isBg(x)) { vis[x] = 1; q[tail++] = x; }
    const b = (h - 1) * w + x;
    if (isBg(b) && !vis[b]) { vis[b] = 1; q[tail++] = b; }
  }
  for (let y = 0; y < h; y++) {
    const l = y * w;
    if (isBg(l) && !vis[l]) { vis[l] = 1; q[tail++] = l; }
    const r = y * w + (w - 1);
    if (isBg(r) && !vis[r]) { vis[r] = 1; q[tail++] = r; }
  }

  while (head < tail) {
    const idx = q[head++];
    data[idx * 4 + 3] = 0;
    const x = idx % w, y = (idx - x) / w;
    if (x > 0 && !vis[idx - 1] && isBg(idx - 1)) { vis[idx - 1] = 1; q[tail++] = idx - 1; }
    if (x + 1 < w && !vis[idx + 1] && isBg(idx + 1)) { vis[idx + 1] = 1; q[tail++] = idx + 1; }
    if (y > 0 && !vis[idx - w] && isBg(idx - w)) { vis[idx - w] = 1; q[tail++] = idx - w; }
    if (y + 1 < h && !vis[idx + w] && isBg(idx + w)) { vis[idx + w] = 1; q[tail++] = idx + w; }
  }

  // Clean 1px white fringe
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (data[idx * 4 + 3] === 0) continue;
      const r = data[idx * 4], g = data[idx * 4 + 1], b = data[idx * 4 + 2];
      if (r > 220 && g > 220 && b > 220) {
        if (
          data[(idx - 1) * 4 + 3] === 0 || data[(idx + 1) * 4 + 3] === 0 ||
          data[(idx - w) * 4 + 3] === 0 || data[(idx + w) * 4 + 3] === 0
        ) {
          data[idx * 4 + 3] = 0;
        }
      }
    }
  }

  let minX = w, minY = h, maxX = 0, maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const cw = Math.max(1, maxX - minX + 1);
  const ch = Math.max(1, maxY - minY + 1);
  // Fit consistently to height = 180 inside 128x192 aligned to bottom y = 186 so all 3 styles line up at neck/waist/ankles!
  const targetH = 180;
  const scaledW = Math.min(124, Math.round((cw / ch) * targetH));
  const resized = await sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left: minX, top: minY, width: cw, height: ch })
    .resize(scaledW, targetH, { fit: 'fill' })
    .png()
    .toBuffer();

  const leftPad = Math.floor((128 - scaledW) / 2);
  const topPad = 186 - targetH;

  await sharp({
    create: { width: 128, height: 192, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{ input: resized, left: leftPad, top: topPad }])
    .png()
    .toFile(path.join(OUT, outName));

  console.log(`Sliced hero -> ${outName}`);
}

async function main() {
  const dirs = ['down', 'up', 'left', 'right'];
  const sheets = [
    ['hero-male-1', `${BRAIN}/adventurer_turnaround_sheet_1796851455975.jpg`],
    ['hero-male-2', `${BRAIN}/adventurer_turnaround_sleek_dark_hair_1796858441374.jpg`],
    ['hero-male-3', `${BRAIN}/wayfarer_turnaround_sheet_edited_1796857458890.jpg`],
    ['hero-female-1', `${BRAIN}/female_adventurer_turnaround_sheet_1796851472062.jpg`],
    ['hero-female-2', `${BRAIN}/solara_adventurer_turnaround_espresso_wavy_v2_1796858441167.jpg`],
    ['hero-female-3', `${BRAIN}/female_adventurer_solara_wayfarer_turnaround_v3_1796857567149.jpg`],
  ];

  for (const [prefix, src] of sheets) {
    for (let c = 0; c < 4; c++) {
      await cutHeroPose(src, c, `${prefix}-${dirs[c]}.png`);
    }
  }
  console.log('ALL 24 PAINTED HERO TURNAROUND SPRITES SLICED & ALIGNED!');
}

main().catch((e) => { console.error(e); process.exit(1); });

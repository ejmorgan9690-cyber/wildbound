import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const BRAIN = 'C:/Users/ejmor/.gemini/antigravity/brain/d174c857-9f03-487f-92a8-913010e7abb5';
const OUT_SPRITES = path.resolve('public/sprites');
const OUT_CANDIDATES = path.resolve('public/sprites/candidates');
fs.mkdirSync(OUT_CANDIDATES, { recursive: true });

/**
 * Extract a region of a sheet, flood-fill remove pure-white background cleanly from borders,
 * trim tightly, and save crisp transparent PNG.
 */
async function sliceTransparent(srcPath, rect, outPath, targetW, targetH, pad = 10) {
  const { data, info } = await sharp(srcPath)
    .extract(rect)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width, h = info.height;
  const buf = Buffer.from(data);
  const visited = new Uint8Array(w * h);

  const isWhiteBg = (idx) => {
    const r = buf[idx], g = buf[idx + 1], b = buf[idx + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    const sat = Math.max(r, g, b) - Math.min(r, g, b);
    return lum > 232 && sat < 24;
  };

  const queue = [];
  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const pos = y * w + x;
    if (visited[pos]) return;
    if (isWhiteBg(pos * 4)) {
      visited[pos] = 1;
      queue.push(pos);
    }
  };

  for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
  for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }

  let head = 0;
  while (head < queue.length) {
    const pos = queue[head++];
    buf[pos * 4 + 3] = 0;
    const x = pos % w;
    const y = (pos - x) / w;
    push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1);
  }

  // Soft anti-halo fringe cleanup along transparent boundary
  for (let pass = 0; pass < 2; pass++) {
    const clear = [];
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = (y * w + x) * 4;
        if (buf[idx + 3] === 0) continue;
        const touchesBg =
          buf[((y - 1) * w + x) * 4 + 3] === 0 ||
          buf[((y + 1) * w + x) * 4 + 3] === 0 ||
          buf[(y * w + (x - 1)) * 4 + 3] === 0 ||
          buf[(y * w + (x + 1)) * 4 + 3] === 0;
        if (touchesBg) {
          const r = buf[idx], g = buf[idx + 1], b = buf[idx + 2];
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          const sat = Math.max(r, g, b) - Math.min(r, g, b);
          if (lum > 195 && sat < 34) clear.push(idx);
        }
      }
    }
    for (const idx of clear) buf[idx + 3] = 0;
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

  const cropW = Math.max(1, maxX - minX + 1);
  const cropH = Math.max(1, maxY - minY + 1);
  const innerW = targetW - pad * 2;
  const innerH = targetH - pad * 2;

  await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left: minX, top: minY, width: cropW, height: cropH })
    .resize(innerW, innerH, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(outPath);

  console.log(`Sliced HD transparent -> ${path.basename(outPath)} (${targetW}x${targetH})`);
}

async function sliceTrio(filename, ids) {
  const srcPath = path.join(BRAIN, filename);
  const meta = await sharp(srcPath).metadata();
  const W = meta.width, H = meta.height;
  const third = Math.floor(W / 3);
  for (let i = 0; i < 3; i++) {
    const left = i * third;
    const width = i === 2 ? W - left : third;
    const candPath = path.join(OUT_CANDIDATES, `${ids[i]}.png`);
    await sliceTransparent(srcPath, { left, top: 0, width, height: H }, candPath, 320, 320, 12);
  }
}

async function main() {
  // 1. Slice all 9 Starter Candidates cleanly
  await sliceTrio('fire_starter_monsters_sheet_1796757089046.jpg', ['kindlekit', 'pyrofox', 'blazeling']);
  await sliceTrio('water_starter_trio_sheet_1796757087251.jpg', ['rippup', 'finspark', 'tidecrest']);
  await sliceTrio('grass_starter_monsters_sheet_1796757151376.jpg', ['sproutlyn', 'bramblet', 'thornfawn']);

  // Immediately upgrade current 3 starters in live game so it looks AAA right away!
  for (const id of ['kindlekit', 'rippup', 'sproutlyn']) {
    fs.copyFileSync(path.join(OUT_CANDIDATES, `${id}.png`), path.join(OUT_SPRITES, `${id}.png`));
  }

  // 2. Slice all 4 Anime Story Cutscene Portraits (2x2 grid) straight into live game!
  const pSrc = path.join(BRAIN, 'wayfarer_character_portraits_grid_1796757149522.jpg');
  const pMeta = await sharp(pSrc).metadata();
  const hw = Math.floor(pMeta.width / 2);
  const hh = Math.floor(pMeta.height / 2);

  await sliceTransparent(pSrc, { left: 0, top: 0, width: hw, height: hh }, path.join(OUT_SPRITES, 'portrait-aldric.png'), 420, 480, 6);
  await sliceTransparent(pSrc, { left: hw, top: 0, width: pMeta.width - hw, height: hh }, path.join(OUT_SPRITES, 'portrait-kael.png'), 420, 480, 6);
  await sliceTransparent(pSrc, { left: 0, top: hh, width: hw, height: pMeta.height - hh }, path.join(OUT_SPRITES, 'portrait-vex.png'), 420, 480, 6);
  await sliceTransparent(pSrc, { left: hw, top: hh, width: pMeta.width - hw, height: pMeta.height - hh }, path.join(OUT_SPRITES, 'portrait-hero.png'), 420, 480, 6);

  console.log('All 9 Starter Candidates & 4 AAA Anime Cutscene Portraits sliced cleanly!');
}

main().catch((e) => { console.error(e); process.exit(1); });

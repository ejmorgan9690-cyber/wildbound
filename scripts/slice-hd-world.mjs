import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const BRAIN = 'C:/Users/ejmor/.gemini/antigravity/brain/d174c857-9f03-487f-92a8-913010e7abb5';
const OUT = path.resolve('public/sprites');
fs.mkdirSync(OUT, { recursive: true });

async function cutCell(srcPath, col, row, cols, rows, outW, outH, outName, whiteThresh = 236) {
  const meta = await sharp(srcPath).metadata();
  const cellW = Math.floor(meta.width / cols);
  const cellH = Math.floor(meta.height / rows);
  const left = col * cellW;
  const top = row * cellH;

  const { data, info } = await sharp(srcPath)
    .extract({ left, top, width: cellW, height: cellH })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width;
  const h = info.height;
  const vis = new Uint8Array(w * h);
  const q = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const isBg = (idx) => {
    const r = data[idx * 4];
    const g = data[idx * 4 + 1];
    const b = data[idx * 4 + 2];
    return r >= whiteThresh && g >= whiteThresh && b >= whiteThresh && Math.abs(r - g) < 18 && Math.abs(g - b) < 18;
  };

  for (let x = 0; x < w; x++) {
    if (isBg(x)) { vis[x] = 1; q[tail++] = x; }
    const bIdx = (h - 1) * w + x;
    if (isBg(bIdx) && !vis[bIdx]) { vis[bIdx] = 1; q[tail++] = bIdx; }
  }
  for (let y = 0; y < h; y++) {
    const lIdx = y * w;
    if (isBg(lIdx) && !vis[lIdx]) { vis[lIdx] = 1; q[tail++] = lIdx; }
    const rIdx = y * w + (w - 1);
    if (isBg(rIdx) && !vis[rIdx]) { vis[rIdx] = 1; q[tail++] = rIdx; }
  }

  while (head < tail) {
    const idx = q[head++];
    data[idx * 4 + 3] = 0;
    const x = idx % w;
    const y = (idx - x) / w;
    if (x > 0) { const n = idx - 1; if (!vis[n] && isBg(n)) { vis[n] = 1; q[tail++] = n; } }
    if (x + 1 < w) { const n = idx + 1; if (!vis[n] && isBg(n)) { vis[n] = 1; q[tail++] = n; } }
    if (y > 0) { const n = idx - w; if (!vis[n] && isBg(n)) { vis[n] = 1; q[tail++] = n; } }
    if (y + 1 < h) { const n = idx + w; if (!vis[n] && isBg(n)) { vis[n] = 1; q[tail++] = n; } }
  }

  // Softly feather 1px fringe on near-white edge pixels adjacent to transparency
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (data[idx * 4 + 3] === 0) continue;
      const r = data[idx * 4], g = data[idx * 4 + 1], b = data[idx * 4 + 2];
      if (r > 220 && g > 220 && b > 220) {
        if (
          data[(idx - 1) * 4 + 3] === 0 ||
          data[(idx + 1) * 4 + 3] === 0 ||
          data[(idx - w) * 4 + 3] === 0 ||
          data[(idx + w) * 4 + 3] === 0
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
  const pad = Math.round(Math.max(cw, ch) * 0.03);
  const exL = Math.max(0, minX - pad);
  const exT = Math.max(0, minY - pad);
  const exW = Math.min(w - exL, cw + pad * 2);
  const exH = Math.min(h - exT, ch + pad * 2);

  await sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left: exL, top: exT, width: exW, height: exH })
    .resize(outW, outH, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(path.join(OUT, outName));

  console.log(`Sliced HD sprite -> ${outName} (${outW}x${outH})`);
}

async function main() {
  // 1. Town Buildings Sheet A (2x2)
  const bldgA = `${BRAIN}/rpg_town_buildings_grid_1796851437261.jpg`;
  await cutCell(bldgA, 0, 0, 2, 2, 192, 160, 'prop-lab.png');
  await cutCell(bldgA, 1, 0, 2, 2, 192, 160, 'prop-sanctuary.png');
  await cutCell(bldgA, 0, 1, 2, 2, 192, 160, 'prop-clinic.png');
  await cutCell(bldgA, 1, 1, 2, 2, 128, 128, 'prop-shop.png');

  // 2. Town Buildings & Props Sheet B (2x2)
  const bldgB = `${BRAIN}/rpg_architectural_props_sheet_hex_fixed_1796851468579.jpg`;
  await cutCell(bldgB, 0, 0, 2, 2, 192, 160, 'prop-sanctum.png');
  await cutCell(bldgB, 1, 0, 2, 2, 128, 128, 'prop-cottage.png');
  await cutCell(bldgB, 0, 1, 2, 2, 128, 96, 'prop-archway.png');
  await cutCell(bldgB, 1, 1, 2, 2, 192, 192, 'prop-plaza.png');

  // 3. Overworld Trees (2x2)
  const trees = `${BRAIN}/rpg_overworld_trees_2x2_1796851438890.jpg`;
  await cutCell(trees, 0, 0, 2, 2, 80, 96, 'prop-tree-oak.png');
  await cutCell(trees, 1, 0, 2, 2, 80, 96, 'prop-tree-blossom.png');
  await cutCell(trees, 0, 1, 2, 2, 80, 96, 'prop-tree-pine.png');
  await cutCell(trees, 1, 1, 2, 2, 80, 96, 'prop-tree-snow.png');

  // 4. Male Hero 4-Direction Turnaround (4x1: down, up, left, right)
  const heroM = `${BRAIN}/adventurer_turnaround_sheet_1796851455975.jpg`;
  await cutCell(heroM, 0, 0, 4, 1, 128, 192, 'hero-male-down.png');
  await cutCell(heroM, 1, 0, 4, 1, 128, 192, 'hero-male-up.png');
  await cutCell(heroM, 2, 0, 4, 1, 128, 192, 'hero-male-left.png');
  await cutCell(heroM, 3, 0, 4, 1, 128, 192, 'hero-male-right.png');

  // 5. Female Hero 4-Direction Turnaround (4x1: down, up, left, right)
  const heroF = `${BRAIN}/female_adventurer_turnaround_sheet_1796851472062.jpg`;
  await cutCell(heroF, 0, 0, 4, 1, 128, 192, 'hero-female-down.png');
  await cutCell(heroF, 1, 0, 4, 1, 128, 192, 'hero-female-up.png');
  await cutCell(heroF, 2, 0, 4, 1, 128, 192, 'hero-female-left.png');
  await cutCell(heroF, 3, 0, 4, 1, 128, 192, 'hero-female-right.png');

  // 6. Town NPCs Sheet (3x2: 1=Aldric, 2=Mira, 3=Kael, 4=Ranger, 5=Bram, 6=Warden)
  const npcs = `${BRAIN}/npc_sprite_sheet_1796851446854.jpg`;
  await cutCell(npcs, 0, 0, 3, 2, 128, 192, 'npc-1.png');
  await cutCell(npcs, 1, 0, 3, 2, 128, 192, 'npc-2.png');
  await cutCell(npcs, 2, 0, 3, 2, 128, 192, 'npc-3.png');
  await cutCell(npcs, 0, 1, 3, 2, 128, 192, 'npc-4.png');
  await cutCell(npcs, 1, 1, 3, 2, 128, 192, 'npc-5.png');
  await cutCell(npcs, 2, 1, 3, 2, 128, 192, 'npc-6.png');

  console.log('ALL 26 HD-2D OVERWORLD & CHARACTER SPRITES SLICED!');
}

main().catch((e) => { console.error(e); process.exit(1); });

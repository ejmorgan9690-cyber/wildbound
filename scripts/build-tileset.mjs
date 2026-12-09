import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const OUT_DIR = path.resolve('public/sprites');
fs.mkdirSync(OUT_DIR, { recursive: true });

const TILE = 32;

class Sheet {
  constructor(cols, rows, tileW = TILE, tileH = TILE) {
    this.cols = cols;
    this.rows = rows;
    this.tw = tileW;
    this.th = tileH;
    this.w = cols * tileW;
    this.h = rows * tileH;
    this.buf = Buffer.alloc(this.w * this.h * 4, 0);
  }
  hex(c) {
    const n = parseInt(c.replace('#', ''), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  px(col, row, x, y, color, alpha = 255) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= this.tw || iy >= this.th) return;
    const gx = col * this.tw + ix;
    const gy = row * this.th + iy;
    const idx = (gy * this.w + gx) * 4;
    const [r, g, b] = this.hex(color);
    if (alpha >= 255 || this.buf[idx + 3] === 0) {
      this.buf[idx] = r; this.buf[idx + 1] = g; this.buf[idx + 2] = b; this.buf[idx + 3] = alpha;
    } else {
      const a = alpha / 255;
      this.buf[idx] = Math.round(r * a + this.buf[idx] * (1 - a));
      this.buf[idx + 1] = Math.round(g * a + this.buf[idx + 1] * (1 - a));
      this.buf[idx + 2] = Math.round(b * a + this.buf[idx + 2] * (1 - a));
      this.buf[idx + 3] = Math.min(255, this.buf[idx + 3] + alpha);
    }
  }
  rect(col, row, x, y, w, h, color, alpha = 255) {
    for (let dy = 0; dy < h; dy++)
      for (let dx = 0; dx < w; dx++)
        this.px(col, row, x + dx, y + dy, color, alpha);
  }
  circ(col, row, cx, cy, r, color, light, dark) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = (x - cx) / r, dy = (y - cy) / r;
        if (dx * dx + dy * dy <= 1) {
          let colHex = color;
          if (light && dx + dy < -0.4) colHex = light;
          else if (dark && dx + dy > 0.45) colHex = dark;
          this.px(col, row, x, y, colHex);
        }
      }
    }
  }
  async save(filename, extrude = false) {
    if (!extrude) {
      await sharp(this.buf, { raw: { width: this.w, height: this.h, channels: 4 } })
        .png()
        .toFile(path.join(OUT_DIR, filename));
      console.log(`Built sheet -> ${filename} (${this.w}x${this.h})`);
      return;
    }
    // Extrude each tile by 1px on all 4 sides (margin=1, spacing=2) to prevent WebGL UV bleeding
    const pad = 1;
    const cellW = this.tw + pad * 2;
    const cellH = this.th + pad * 2;
    const outW = this.cols * cellW;
    const outH = this.rows * cellH;
    const out = Buffer.alloc(outW * outH * 4, 0);

    const copyPx = (sx, sy, dx, dy) => {
      const si = (sy * this.w + sx) * 4;
      const di = (dy * outW + dx) * 4;
      out[di] = this.buf[si];
      out[di + 1] = this.buf[si + 1];
      out[di + 2] = this.buf[si + 2];
      out[di + 3] = this.buf[si + 3];
    };

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const srcX0 = c * this.tw;
        const srcY0 = r * this.th;
        const dstX0 = c * cellW + pad;
        const dstY0 = r * cellH + pad;
        for (let y = 0; y < this.th; y++) {
          for (let x = 0; x < this.tw; x++) {
            copyPx(srcX0 + x, srcY0 + y, dstX0 + x, dstY0 + y);
          }
          // Left & right extruded edges
          copyPx(srcX0, srcY0 + y, dstX0 - 1, dstY0 + y);
          copyPx(srcX0 + this.tw - 1, srcY0 + y, dstX0 + this.tw, dstY0 + y);
        }
        for (let x = -1; x <= this.tw; x++) {
          const cx = Math.max(0, Math.min(this.tw - 1, x));
          copyPx(srcX0 + cx, srcY0, dstX0 + x, dstY0 - 1);
          copyPx(srcX0 + cx, srcY0 + this.th - 1, dstX0 + x, dstY0 + this.th);
        }
      }
    }
    await sharp(out, { raw: { width: outW, height: outH, channels: 4 } })
      .png()
      .toFile(path.join(OUT_DIR, filename));
    console.log(`Built extruded sheet -> ${filename} (${outW}x${outH})`);
  }
}

function fillGrassBase(s, col, row, seed = 0) {
  s.rect(col, row, 0, 0, 32, 32, '#5cb85c');
  // Subtle lush 16-bit dither patches
  for (let y = 0; y < 32; y += 2) {
    for (let x = 0; x < 32; x += 2) {
      const h = (x * 13 + y * 29 + seed * 47) % 19;
      if (h < 4) s.rect(col, row, x, y, 2, 2, '#69c765');
      else if (h === 9) s.rect(col, row, x, y, 2, 2, '#4ea650');
    }
  }
  // Tiny grass blade tufts
  const tufts = [[4, 7], [19, 14], [9, 25], [25, 22]];
  for (const [tx, ty] of tufts) {
    const ox = (tx + seed * 7) % 26 + 2;
    const oy = (ty + seed * 5) % 26 + 3;
    s.px(col, row, ox, oy, '#3e8c41');
    s.px(col, row, ox + 1, oy - 1, '#3e8c41');
    s.px(col, row, ox + 2, oy, '#7cd973');
  }
}

async function buildTileset() {
  // 8 columns x 4 rows = 32 distinct 32x32 tiles!
  const s = new Sheet(8, 4, 32, 32);

  // Tile 0 (0,0): Lush Grass A
  fillGrassBase(s, 0, 0, 1);

  // Tile 1 (1,0): Wildflower Meadow Grass
  fillGrassBase(s, 1, 0, 2);
  const flowers = [[7, 9, '#fef08a', '#f59e0b'], [22, 7, '#ffffff', '#fde047'], [14, 21, '#fda4af', '#fef08a'], [25, 24, '#fef08a', '#f97316']];
  for (const [fx, fy, petal, center] of flowers) {
    s.px(1, 0, fx, fy - 1, petal); s.px(1, 0, fx, fy + 1, petal);
    s.px(1, 0, fx - 1, fy, petal); s.px(1, 0, fx + 1, fy, petal);
    s.px(1, 0, fx, fy, center);
    s.px(1, 0, fx, fy + 2, '#2f7a38');
  }

  // Tile 2 (2,0): Sunlit Dirt Path
  s.rect(2, 0, 0, 0, 32, 32, '#d9b982');
  for (let y = 0; y < 32; y += 2) {
    for (let x = 0; x < 32; x += 2) {
      const h = (x * 17 + y * 31) % 23;
      if (h < 4) s.rect(2, 0, x, y, 2, 2, '#e5ca97');
      else if (h === 10 || h === 11) s.rect(2, 0, x, y, 2, 2, '#c4a068');
      else if (h === 18) s.px(2, 0, x, y, '#a6824e');
    }
  }

  // Tile 3 (3,0): Village Cobblestone Path
  s.rect(3, 0, 0, 0, 32, 32, '#8b96a3');
  const stones = [
    [1, 1, 13, 8], [16, 1, 15, 8],
    [1, 11, 8, 9], [11, 11, 12, 9], [25, 11, 6, 9],
    [1, 22, 14, 9], [17, 22, 14, 9],
  ];
  for (const [sx, sy, sw, sh] of stones) {
    s.rect(3, 0, sx, sy, sw, sh, '#cbd5e1');
    s.rect(3, 0, sx, sy, sw, 2, '#e2e8f0');
    s.rect(3, 0, sx, sy + sh - 2, sw, 2, '#94a3b8');
  }

  // Tile 4 (4,0): Tall Grass Encounter A (Lush layered emerald blades)
  fillGrassBase(s, 4, 0, 4);
  s.rect(4, 0, 1, 4, 30, 26, '#236e36', 140);
  for (let rowBlade = 0; rowBlade < 3; rowBlade++) {
    const by = 10 + rowBlade * 9;
    for (let bx = 2; bx < 30; bx += 5) {
      s.rect(4, 0, bx, by - 5, 2, 7, '#1b5c2c');
      s.rect(4, 0, bx + 1, by - 7, 2, 7, '#2f9442');
      s.rect(4, 0, bx + 2, by - 8, 1, 4, '#6ee36b');
      s.px(4, 0, bx + 3, by - 6, '#9bf58e');
    }
  }

  // Tile 5 (5,0): Tall Grass Encounter B (Swayed right for animation)
  fillGrassBase(s, 5, 0, 4);
  s.rect(5, 0, 1, 4, 30, 26, '#236e36', 140);
  for (let rowBlade = 0; rowBlade < 3; rowBlade++) {
    const by = 10 + rowBlade * 9;
    for (let bx = 2; bx < 30; bx += 5) {
      s.rect(5, 0, bx + 1, by - 5, 2, 7, '#1b5c2c');
      s.rect(5, 0, bx + 2, by - 7, 2, 7, '#2f9442');
      s.rect(5, 0, bx + 3, by - 8, 1, 4, '#6ee36b');
      s.px(5, 0, bx + 4, by - 6, '#9bf58e');
    }
  }

  // Tile 6 (6,0): Sparkling Water A
  s.rect(6, 0, 0, 0, 32, 32, '#1d8cd8');
  for (let y = 0; y < 32; y += 4) {
    s.rect(6, 0, 0, y, 32, 2, '#289ce6');
  }
  s.rect(6, 0, 4, 7, 10, 2, '#93dbff');
  s.rect(6, 0, 18, 19, 10, 2, '#93dbff');
  s.rect(6, 0, 8, 26, 7, 2, '#5ec2f7');

  // Tile 7 (7,0): Sparkling Water B (shifted ripples)
  s.rect(7, 0, 0, 0, 32, 32, '#1d8cd8');
  for (let y = 2; y < 32; y += 4) {
    s.rect(7, 0, 0, y, 32, 2, '#289ce6');
  }
  s.rect(7, 0, 12, 7, 10, 2, '#93dbff');
  s.rect(7, 0, 5, 19, 10, 2, '#93dbff');
  s.rect(7, 0, 19, 26, 7, 2, '#5ec2f7');

  // Tile 8 (0,1): Lush GBA Forest Tree (Full crisp 32x32 canopy + trunk + shadow)
  fillGrassBase(s, 0, 1, 5);
  // Ground shadow
  s.circ(0, 1, 16, 26, 11, '#2a6b34');
  // Trunk
  s.rect(0, 1, 12, 20, 8, 9, '#7c4a26');
  s.rect(0, 1, 13, 20, 3, 9, '#9c6236');
  s.rect(0, 1, 18, 20, 2, 9, '#573116');
  // Multi-cluster vibrant leafy canopy
  s.circ(0, 1, 16, 14, 13, '#1a5e32');
  s.circ(0, 1, 10, 14, 8, '#237a3f', '#42ad58', '#144a27');
  s.circ(0, 1, 22, 14, 8, '#237a3f', '#42ad58', '#144a27');
  s.circ(0, 1, 16, 9, 9, '#2f964a', '#64d16c', '#1a5e32');
  // Leaf highlights
  s.rect(0, 1, 12, 4, 4, 2, '#86ef7d');
  s.rect(0, 1, 8, 9, 3, 2, '#64d16c');

  // Tile 9 (1,1): Dark Pine / Ancient Clearing Tree
  fillGrassBase(s, 1, 1, 6);
  s.circ(1, 1, 16, 27, 10, '#1e5232');
  s.rect(1, 1, 13, 22, 6, 7, '#633a1e');
  s.circ(1, 1, 16, 17, 12, '#134736', '#216e54', '#0b2e23');
  s.circ(1, 1, 16, 10, 9, '#1c634c', '#349974', '#103b2d');
  s.circ(1, 1, 16, 5, 5, '#2b8766', '#5ad1a0', '#134736');

  // Tile 10 (2,1): Wooden Bridge
  s.rect(2, 1, 0, 0, 32, 32, '#1d8cd8');
  s.rect(2, 1, 0, 2, 32, 28, '#9a6334');
  for (let x = 0; x < 32; x += 6) {
    s.rect(2, 1, x, 3, 5, 26, '#ba7c45');
    s.rect(2, 1, x, 3, 5, 2, '#d49961');
    s.rect(2, 1, x + 5, 3, 1, 26, '#5c3719');
  }
  s.rect(2, 1, 0, 2, 32, 3, '#6e421e');
  s.rect(2, 1, 0, 27, 32, 3, '#6e421e');

  // Tile 11 (3,1): Rustic Wooden Fence
  fillGrassBase(s, 3, 1, 7);
  s.rect(3, 1, 0, 12, 32, 4, '#a66b3a');
  s.rect(3, 1, 0, 12, 32, 1, '#cf945d');
  s.rect(3, 1, 0, 21, 32, 4, '#a66b3a');
  s.rect(3, 1, 4, 7, 6, 21, '#8c562b');
  s.rect(3, 1, 5, 7, 3, 20, '#ba7d49');
  s.rect(3, 1, 22, 7, 6, 21, '#8c562b');
  s.rect(3, 1, 23, 7, 3, 20, '#ba7d49');

  // Tile 12 (4,1): Wooden Signpost
  fillGrassBase(s, 4, 1, 8);
  s.circ(4, 1, 16, 27, 6, '#367a3b');
  s.rect(4, 1, 14, 17, 4, 11, '#754621');
  s.rect(4, 1, 5, 6, 22, 14, '#5c3416');
  s.rect(4, 1, 6, 7, 20, 12, '#c99357');
  s.rect(4, 1, 9, 10, 14, 2, '#69401d');
  s.rect(4, 1, 9, 14, 10, 2, '#69401d');

  // Tile 13 (5,1): Terracotta Shingled Roof (Sanctuary Lodge)
  s.rect(5, 1, 0, 0, 32, 32, '#c2410c');
  for (let y = 0; y < 32; y += 8) {
    s.rect(5, 1, 0, y, 32, 2, '#fb923c');
    s.rect(5, 1, 0, y + 6, 32, 2, '#7c2d12');
    const offset = (y / 8) % 2 === 0 ? 0 : 4;
    for (let x = offset; x < 32; x += 8) s.rect(5, 1, x, y, 1, 8, '#9a3412');
  }

  // Tile 14 (6,1): Cerulean Shingled Roof (Wayfarer Lab)
  s.rect(6, 1, 0, 0, 32, 32, '#0369a1');
  for (let y = 0; y < 32; y += 8) {
    s.rect(6, 1, 0, y, 32, 2, '#38bdf8');
    s.rect(6, 1, 0, y + 6, 32, 2, '#0c4a6e');
    const offset = (y / 8) % 2 === 0 ? 0 : 4;
    for (let x = offset; x < 32; x += 8) s.rect(6, 1, x, y, 1, 8, '#075985');
  }

  // Tile 15 (7,1): Cream Plaster & Timber Wall with Window
  s.rect(7, 1, 0, 0, 32, 32, '#f5ebd6');
  s.rect(7, 1, 0, 0, 32, 4, '#6b4423');
  s.rect(7, 1, 0, 27, 32, 5, '#8c7a6b');
  s.rect(7, 1, 0, 0, 3, 32, '#6b4423');
  s.rect(7, 1, 29, 0, 3, 32, '#6b4423');
  // Warm lit pixel window
  s.rect(7, 1, 8, 8, 16, 14, '#59361a');
  s.rect(7, 1, 10, 10, 12, 10, '#38bdf8');
  s.rect(7, 1, 10, 10, 5, 4, '#bae6fd');
  s.rect(7, 1, 15, 10, 2, 10, '#59361a');
  s.rect(7, 1, 10, 14, 12, 2, '#59361a');

  // Tile 16 (0,2): Building Wall + Entrance Door
  s.rect(0, 2, 0, 0, 32, 32, '#f5ebd6');
  s.rect(0, 2, 0, 0, 32, 4, '#6b4423');
  s.rect(0, 2, 0, 27, 32, 5, '#8c7a6b');
  s.rect(0, 2, 7, 6, 18, 26, '#4a2b13');
  s.rect(0, 2, 9, 8, 14, 24, '#8c5327');
  s.rect(0, 2, 11, 10, 10, 10, '#a86734');
  s.rect(0, 2, 20, 19, 2, 3, '#fde047'); // doorknob
  s.rect(0, 2, 8, 29, 16, 3, '#dc2626'); // welcome mat

  // Tile 17 (1,2): Interior Polished Hardwood Floor
  s.rect(1, 2, 0, 0, 32, 32, '#c89b66');
  for (let y = 0; y < 32; y += 8) {
    s.rect(1, 2, 0, y, 32, 1, '#9e7242');
    s.rect(1, 2, 0, y + 1, 32, 1, '#dbb280');
  }
  s.rect(1, 2, 15, 0, 1, 8, '#9e7242');
  s.rect(1, 2, 6, 8, 1, 8, '#9e7242');
  s.rect(1, 2, 22, 16, 1, 8, '#9e7242');
  s.rect(1, 2, 11, 24, 1, 8, '#9e7242');

  // Tile 18 (2,2): Interior Clean Lab / Sanctuary Tile
  s.rect(2, 2, 0, 0, 32, 32, '#dce7f0');
  s.rect(2, 2, 0, 0, 16, 16, '#e8f1f8');
  s.rect(2, 2, 16, 16, 16, 16, '#e8f1f8');
  s.rect(2, 2, 0, 31, 32, 1, '#b8cad8');
  s.rect(2, 2, 31, 0, 1, 32, '#b8cad8');

  // Tile 19 (3,2): Interior Dark Wall
  s.rect(3, 2, 0, 0, 32, 32, '#334155');
  s.rect(3, 2, 0, 24, 32, 8, '#475569');
  s.rect(3, 2, 0, 23, 32, 2, '#94a3b8');
  s.rect(3, 2, 4, 4, 24, 15, '#1e293b');

  // Tile 20 (4,2): Glowing Sanctuary Restoration Fountain!
  s.rect(4, 2, 0, 0, 32, 32, '#dce7f0');
  s.circ(4, 2, 16, 18, 13, '#64748b', '#cbd5e1', '#334155');
  s.circ(4, 2, 16, 17, 10, '#0ea5e9', '#7dd3fc', '#0369a1');
  s.circ(4, 2, 16, 14, 5, '#67e8f9', '#ffffff', '#06b6d4');
  s.px(4, 2, 15, 11, '#ffffff'); s.px(4, 2, 17, 12, '#fef08a');

  // Tile 21 (5,2): Lab Starter Table with Glowing Bind Core!
  s.rect(5, 2, 0, 0, 32, 32, '#dce7f0');
  s.rect(5, 2, 2, 6, 28, 22, '#6e421e');
  s.rect(5, 2, 4, 8, 24, 16, '#ba8249');
  s.circ(5, 2, 16, 15, 6, '#1e293b');
  s.circ(5, 2, 16, 15, 5, '#38bdf8', '#bae6fd', '#0284c7');
  s.rect(5, 2, 11, 14, 10, 2, '#1e293b');
  s.circ(5, 2, 16, 15, 2, '#ffffff');

  // Tile 22 (6,2): Ancient Glowing Waystone Obelisk
  fillGrassBase(s, 6, 2, 9);
  s.circ(6, 2, 16, 27, 9, '#2a6b34');
  s.rect(6, 2, 10, 5, 12, 22, '#475569');
  s.rect(6, 2, 12, 4, 8, 22, '#64748b');
  s.rect(6, 2, 14, 9, 4, 12, '#38bdf8');
  s.rect(6, 2, 15, 11, 2, 8, '#e0f2fe');

  // Tile 23 (7,2): Ground Item Pickup Capsule!
  fillGrassBase(s, 7, 2, 10);
  s.circ(7, 2, 16, 22, 6, '#367a3b');
  s.circ(7, 2, 16, 17, 6, '#1e293b');
  s.circ(7, 2, 16, 17, 5, '#f59e0b', '#fef08a', '#b45309');
  s.rect(7, 2, 11, 16, 10, 2, '#1e293b');
  s.circ(7, 2, 16, 17, 2, '#ffffff');

  // Tile 24 (0,3): Interior Exit Rug
  s.rect(0, 3, 0, 0, 32, 32, '#dce7f0');
  s.rect(0, 3, 4, 10, 24, 18, '#b91c1c');
  s.rect(0, 3, 6, 12, 20, 14, '#ef4444');
  s.rect(0, 3, 8, 14, 16, 10, '#fca5a5');

  // Tile 25 (1,3): Interior Aether Vault Computer Terminal
  s.rect(1, 3, 0, 0, 32, 32, '#dce7f0');
  s.rect(1, 3, 5, 3, 22, 26, '#334155');
  s.rect(1, 3, 7, 5, 18, 12, '#0ea5e9');
  s.rect(1, 3, 9, 7, 10, 3, '#bae6fd');
  s.rect(1, 3, 8, 19, 16, 5, '#64748b');
  s.px(1, 3, 21, 21, '#4ade80');

  // Tile 26 (2,3): Interior Wooden Counter / Bookshelf
  s.rect(2, 3, 0, 0, 32, 32, '#5c3416');
  s.rect(2, 3, 2, 2, 28, 28, '#8c5327');
  s.rect(2, 3, 4, 5, 24, 8, '#3b200d');
  s.rect(2, 3, 5, 6, 4, 7, '#ef4444');
  s.rect(2, 3, 10, 6, 4, 7, '#38bdf8');
  s.rect(2, 3, 15, 6, 4, 7, '#22c55e');
  s.rect(2, 3, 20, 6, 5, 7, '#eab308');
  s.rect(2, 3, 4, 17, 24, 8, '#3b200d');
  s.rect(2, 3, 6, 18, 5, 7, '#a855f7');
  s.rect(2, 3, 13, 18, 6, 7, '#f97316');

  // Tile 27 (3,3): Stone Rock / Cliff Wall
  fillGrassBase(s, 3, 3, 11);
  s.circ(3, 3, 16, 20, 12, '#475569', '#94a3b8', '#1e293b');
  s.circ(3, 3, 13, 16, 7, '#64748b', '#cbd5e1', '#334155');

  // Tile 28 (4,3): Cozy Emerald Roof (Village House)
  s.rect(4, 3, 0, 0, 32, 32, '#15803d');
  for (let y = 0; y < 32; y += 8) {
    s.rect(4, 3, 0, y, 32, 2, '#4ade80');
    s.rect(4, 3, 0, y + 6, 32, 2, '#14532d');
  }

  // Tile 29 (5,3): Clearing Mossy Floor
  s.rect(5, 3, 0, 0, 32, 32, '#3d8f52');
  for (let y = 0; y < 32; y += 2) {
    for (let x = 0; x < 32; x += 2) {
      const h = (x * 19 + y * 11) % 17;
      if (h < 3) s.rect(5, 3, x, y, 2, 2, '#4ea662');
      else if (h === 8) s.rect(5, 3, x, y, 2, 2, '#2d703f');
    }
  }
  s.px(5, 3, 9, 10, '#c084fc'); s.px(5, 3, 22, 21, '#67e8f9');

  await s.save('tileset.png', true);
}

function drawCharacter(s, col, row, palette, dir, step) {
  // Ground shadow
  s.circ(col, row, 16, 28, 7, '#0f172a', undefined, undefined);
  const legOffset = step === 1 ? -2 : step === 2 ? 2 : 0;
  // Legs / shoes
  s.rect(col, row, 11, 23 + (legOffset > 0 ? -1 : 0), 4, 6, palette.pants);
  s.rect(col, row, 17, 23 + (legOffset < 0 ? -1 : 0), 4, 6, palette.pants);
  s.rect(col, row, 11, 27, 4, 2, '#1e293b');
  s.rect(col, row, 17, 27, 4, 2, '#1e293b');
  // Torso jacket
  s.rect(col, row, 10, 15, 12, 9, palette.jacket);
  s.rect(col, row, 12, 15, 8, 8, palette.shirt);
  if (dir === 'up') {
    // Explorer backpack!
    s.rect(col, row, 11, 15, 10, 8, palette.pack);
    s.rect(col, row, 12, 16, 8, 2, '#fde047');
  }
  // Arms
  s.rect(col, row, 8, 16 + (legOffset < 0 ? 1 : 0), 2, 6, palette.jacket);
  s.rect(col, row, 22, 16 + (legOffset > 0 ? 1 : 0), 2, 6, palette.jacket);
  s.rect(col, row, 8, 21, 2, 2, '#f5c7a3');
  s.rect(col, row, 22, 21, 2, 2, '#f5c7a3');
  // Head
  s.rect(col, row, 10, 6, 12, 10, '#f5c7a3');
  // Hair & Cap
  s.rect(col, row, 9, 4, 14, 5, palette.hat);
  s.rect(col, row, 10, 3, 12, 3, palette.hatLight);
  if (dir === 'down') {
    s.rect(col, row, 10, 8, 12, 2, palette.hair);
    s.rect(col, row, 12, 11, 2, 3, '#1e293b');
    s.rect(col, row, 18, 11, 2, 3, '#1e293b');
    s.px(col, row, 12, 11, '#ffffff');
    s.px(col, row, 18, 11, '#ffffff');
  } else if (dir === 'up') {
    s.rect(col, row, 10, 8, 12, 7, palette.hair);
  } else if (dir === 'left') {
    s.rect(col, row, 12, 8, 10, 6, palette.hair);
    s.rect(col, row, 11, 11, 2, 3, '#1e293b');
    s.px(col, row, 11, 11, '#ffffff');
    s.rect(col, row, 7, 7, 4, 2, palette.hat); // cap brim left
  } else {
    s.rect(col, row, 10, 8, 10, 6, palette.hair);
    s.rect(col, row, 19, 11, 2, 3, '#1e293b');
    s.px(col, row, 20, 11, '#ffffff');
    s.rect(col, row, 21, 7, 4, 2, palette.hat); // cap brim right
  }
}

async function buildCharacters() {
  // 12 columns (down 0-2, up 3-5, left 6-8, right 9-11) x 6 character rows
  const s = new Sheet(12, 6, 32, 32);
  const palettes = [
    // 0: Player Tamer (crimson cap, navy-red explorer jacket)
    { hat: '#dc2626', hatLight: '#f87171', hair: '#27272a', jacket: '#dc2626', shirt: '#f8fafc', pants: '#1e3a8a', pack: '#b45309' },
    // 1: Professor Aldric (white coat, emerald vest, silver hair)
    { hat: '#cbd5e1', hatLight: '#f1f5f9', hair: '#94a3b8', jacket: '#f8fafc', shirt: '#16a34a', pants: '#334155', pack: '#475569' },
    // 2: Healer Mira (teal healer tunic, rose hair)
    { hat: '#0d9488', hatLight: '#5eead4', hair: '#f472b6', jacket: '#14b8a6', shirt: '#f0fdfa', pants: '#0f766e', pack: '#0d9488' },
    // 3: Rival Kael (indigo jacket, spiky violet hair)
    { hat: '#4f46e5', hatLight: '#818cf8', hair: '#312e81', jacket: '#312e81', shirt: '#c7d2fe', pants: '#1e293b', pack: '#4338ca' },
    // 4: Scout / Trainer (forest green ranger)
    { hat: '#15803d', hatLight: '#4ade80', hair: '#713f12', jacket: '#16a34a', shirt: '#fef08a', pants: '#3f6212', pack: '#78350f' },
    // 5: Merchant Bram (amber vest)
    { hat: '#b45309', hatLight: '#f59e0b', hair: '#451a03', jacket: '#d97706', shirt: '#fef3c7', pants: '#44403c', pack: '#78350f' },
  ];
  const dirs = ['down', 'up', 'left', 'right'];
  for (let r = 0; r < palettes.length; r++) {
    for (let d = 0; d < 4; d++) {
      for (let step = 0; step < 3; step++) {
        drawCharacter(s, d * 3 + step, r, palettes[r], dirs[d], step);
      }
    }
  }
  await s.save('characters.png');
}

async function main() {
  await buildTileset();
  await buildCharacters();
}

main().catch((e) => { console.error(e); process.exit(1); });

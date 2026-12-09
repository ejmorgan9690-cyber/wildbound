import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const BRAIN_DIR = 'C:/Users/ejmor/.gemini/antigravity/brain/d174c857-9f03-487f-92a8-913010e7abb5';
const OUT_DIR = path.resolve('public/sprites');
fs.mkdirSync(OUT_DIR, { recursive: true });

const AI_SPRITES = {
  sproutlyn: 'sproutlyn_sprite_1796708319018.jpg',
  briarclaw: 'briarclaw_sprite_1796708335537.jpg',
  fungaloo:  'fungaloo_sprite_1796708344910.jpg',
  gustwing:  'gustwing_sprite_1796708343943.jpg',
  pebblit:   'pebblit_sprite_1796708358238.jpg',
  lumimoth:  'lumimoth_sprite_1796708366961.jpg',
};

/**
 * Flood-fill transparent removal from edges so white interiors (eyes, belly) remain intact.
 */
async function processAiSprite(id, filename) {
  const srcPath = path.join(BRAIN_DIR, filename);
  if (!fs.existsSync(srcPath)) {
    console.warn(`Missing AI sprite: ${srcPath}`);
    return false;
  }

  // Downscale gently to 128x128 first so flood-fill is fast and crisp
  const { data, info } = await sharp(srcPath)
    .resize(128, 128, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width;
  const h = info.height;
  const buf = Buffer.from(data);
  const visited = new Uint8Array(w * h);

  const isNearWhite = (idx) => {
    const r = buf[idx];
    const g = buf[idx + 1];
    const b = buf[idx + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    return lum > 224 && (maxC - minC) < 28;
  };

  const queue = [];
  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const pos = y * w + x;
    if (visited[pos]) return;
    if (isNearWhite(pos * 4)) {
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
    push(x + 1, y);
    push(x - 1, y);
    push(x, y + 1);
    push(x, y - 1);
  }

  // Anti-halo fringe pass: clean bright semi-white border pixels touching transparency
  for (let pass = 0; pass < 2; pass++) {
    const toClear = [];
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const pos = y * w + x;
        const idx = pos * 4;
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
          if (lum > 188 && sat < 36) {
            toClear.push(idx);
          }
        }
      }
    }
    for (const idx of toClear) buf[idx + 3] = 0;
  }

  // Find tight bounding box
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

  // Snap to a crisp 64x64 pixel-art grid, then upscale 2x nearest-neighbor to 128x128
  const cropped = await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left: minX, top: minY, width: cropW, height: cropH })
    .resize(56, 56, { fit: 'contain', kernel: sharp.kernel.nearest, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .extend({ top: 4, bottom: 4, left: 4, right: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .resize(128, 128, { kernel: sharp.kernel.nearest })
    .png()
    .toFile(path.join(OUT_DIR, `${id}.png`));

  console.log(`Processed AI sprite -> ${id}.png (${cropped.width}x${cropped.height})`);
  return true;
}

// =============================================================================
// High-detail 16-bit Pixel Art Canvas Sculptor (64x64 -> 128x128 crisp PNG)
// =============================================================================
class PixelCanvas {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.buf = Buffer.alloc(w * h * 4, 0);
  }
  hex(c) {
    const n = parseInt(c.replace('#', ''), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
  }
  set(x, y, hexColor, alpha = 255) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h) return;
    const [r, g, b] = Array.isArray(hexColor) ? hexColor : this.hex(hexColor);
    const idx = (iy * this.w + ix) * 4;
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
  get(x, y) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return [0, 0, 0, 0];
    const idx = (y * this.w + x) * 4;
    return [this.buf[idx], this.buf[idx + 1], this.buf[idx + 2], this.buf[idx + 3]];
  }
  ellipse(cx, cy, rx, ry, base, light, dark) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const d = dx * dx + dy * dy;
        if (d <= 1.0) {
          // Top-left directional 16-bit cel shading
          const shade = dx * 0.55 + dy * 0.72;
          let col = base;
          if (light && shade < -0.35 && d < 0.85) col = light;
          else if (dark && shade > 0.35) col = dark;
          this.set(x, y, col);
        }
      }
    }
  }
  line(x0, y0, x1, y1, color, thickness = 1) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 2;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      if (thickness <= 1) this.set(x, y, color);
      else this.ellipse(x, y, thickness * 0.55, thickness * 0.55, color);
    }
  }
  poly(points, base, light, dark) {
    let minX = this.w, minY = this.h, maxX = 0, maxY = 0;
    for (const [px, py] of points) {
      if (px < minX) minX = Math.floor(px);
      if (py < minY) minY = Math.floor(py);
      if (px > maxX) maxX = Math.ceil(px);
      if (py > maxY) maxY = Math.ceil(py);
    }
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const rx = Math.max(1, (maxX - minX) / 2);
    const ry = Math.max(1, (maxY - minY) / 2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
          const [xi, yi] = points[i], [xj, yj] = points[j];
          const intersect = ((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / (yj - yi + 0.0001) + xi);
          if (intersect) inside = !inside;
        }
        if (inside) {
          const shade = ((x - cx) / rx) * 0.5 + ((y - cy) / ry) * 0.65;
          let col = base;
          if (light && shade < -0.3) col = light;
          else if (dark && shade > 0.35) col = dark;
          this.set(x, y, col);
        }
      }
    }
  }
  eye(x, y, irisColor, facingLeft = true) {
    // Expressive 3x4 pixel RPG eye with white highlight
    this.set(x, y - 1, '#1a1626');
    this.set(x + 1, y - 1, '#1a1626');
    this.set(x, y, irisColor);
    this.set(x + 1, y, '#1a1626');
    this.set(x, y + 1, irisColor);
    this.set(x + 1, y + 1, '#1a1626');
    this.set(facingLeft ? x : x + 1, y - 1, '#ffffff');
  }
  addOutline(outlineHex = '#1a1829') {
    const [or, og, ob] = this.hex(outlineHex);
    const out = Buffer.from(this.buf);
    for (let y = 1; y < this.h - 1; y++) {
      for (let x = 1; x < this.w - 1; x++) {
        const idx = (y * this.w + x) * 4;
        if (this.buf[idx + 3] > 0) continue;
        const n =
          this.buf[((y - 1) * this.w + x) * 4 + 3] > 0 ||
          this.buf[((y + 1) * this.w + x) * 4 + 3] > 0 ||
          this.buf[(y * this.w + (x - 1)) * 4 + 3] > 0 ||
          this.buf[(y * this.w + (x + 1)) * 4 + 3] > 0;
        if (n) {
          out[idx] = or; out[idx + 1] = og; out[idx + 2] = ob; out[idx + 3] = 255;
        }
      }
    }
    this.buf = out;
  }
  async save(filePath, scale = 2) {
    await sharp(this.buf, { raw: { width: this.w, height: this.h, channels: 4 } })
      .resize(this.w * scale, this.h * scale, { kernel: sharp.kernel.nearest })
      .png()
      .toFile(filePath);
  }
}

async function paintKindlekit() {
  const c = new PixelCanvas(64, 64);
  // Flame tail puff (back)
  c.ellipse(48, 35, 6, 5, '#f97316', '#fde047', '#dc2626');
  c.poly([[51, 32], [57, 26], [53, 37]], '#fb923c', '#fef08a', '#ea580c');
  // Back legs
  c.ellipse(39, 49, 3, 6, '#3f3b4a', '#5b566a', '#24212e');
  c.ellipse(45, 48, 3, 6, '#3f3b4a', '#5b566a', '#24212e');
  c.ellipse(39, 54, 3, 2, '#1f1d28'); c.ellipse(45, 53, 3, 2, '#1f1d28');
  // Fluffy charcoal-and-cream volcanic lamb fleece body
  c.ellipse(36, 38, 12, 9, '#484354', '#696278', '#2d2938');
  c.ellipse(29, 36, 7, 7, '#f5ebd6', '#fff9eb', '#d4c3a1');
  c.ellipse(36, 33, 7, 6, '#f5ebd6', '#fff9eb', '#d4c3a1');
  c.ellipse(42, 36, 6, 6, '#ede0c4', '#fff9eb', '#cbb892');
  c.ellipse(35, 42, 8, 5, '#484354', '#5c566a', '#2d2938');
  // Front legs
  c.ellipse(25, 49, 3, 6, '#3f3b4a', '#5b566a', '#24212e');
  c.ellipse(31, 50, 3, 6, '#3f3b4a', '#5b566a', '#24212e');
  c.ellipse(25, 54, 3, 2, '#1f1d28'); c.ellipse(31, 55, 3, 2, '#1f1d28');
  // Head
  c.ellipse(22, 27, 9, 8, '#3f3b4a', '#585266', '#252230');
  // Fluffy cream forehead wool tuft
  c.ellipse(24, 19, 6, 4, '#faf0dc', '#ffffff', '#d6c4a0');
  c.ellipse(20, 20, 4, 3, '#faf0dc', '#ffffff', '#d6c4a0');
  // Ears
  c.poly([[29, 24], [37, 22], [32, 29]], '#484354', '#696278', '#252230');
  c.poly([[30, 25], [34, 24], [32, 27]], '#fb923c');
  // Glowing ember horns
  c.poly([[18, 20], [13, 12], [22, 16]], '#f97316', '#fef08a', '#c2410c');
  c.poly([[25, 18], [26, 10], [29, 17]], '#f97316', '#fef08a', '#c2410c');
  // Bright ember eyes & cute muzzle
  c.eye(17, 27, '#fb923c', true);
  c.eye(23, 28, '#fb923c', true);
  c.set(15, 31, '#f4a28c'); c.set(16, 31, '#f4a28c');
  // Spark particles
  c.set(11, 10, '#fde047'); c.set(55, 22, '#fde047');
  c.addOutline('#1d1724');
  await c.save(path.join(OUT_DIR, 'kindlekit.png'));
}

async function paintCinderam() {
  const c = new PixelCanvas(64, 64);
  // Blazing fire tail
  c.poly([[49, 34], [60, 22], [58, 36], [51, 41]], '#f97316', '#fef08a', '#b91c1c');
  c.poly([[51, 35], [57, 27], [54, 37]], '#fde047');
  // Sturdy obsidian hind legs
  c.ellipse(42, 49, 4, 8, '#363240', '#504a5e', '#1e1b26');
  c.ellipse(48, 48, 4, 8, '#363240', '#504a5e', '#1e1b26');
  c.ellipse(42, 56, 4, 2, '#f97316', '#fde047', '#9a3412');
  c.ellipse(48, 55, 4, 2, '#f97316', '#fde047', '#9a3412');
  // Muscular basalt-armored body
  c.ellipse(36, 37, 15, 11, '#3b3645', '#585166', '#211d29');
  // Glowing magma cracks + basalt plates on back
  c.poly([[28, 28], [44, 26], [49, 35], [30, 36]], '#57534e', '#78716c', '#292524');
  c.line(33, 30, 42, 34, '#fb923c', 1);
  c.line(38, 28, 44, 31, '#fde047', 1);
  // Fiery mane ruff
  c.ellipse(25, 31, 9, 9, '#ea580c', '#fb923c', '#9a3412');
  c.poly([[20, 23], [29, 20], [34, 29], [23, 35]], '#f97316', '#fde047', '#c2410c');
  // Front legs
  c.ellipse(22, 49, 4, 8, '#363240', '#504a5e', '#1e1b26');
  c.ellipse(30, 50, 4, 8, '#363240', '#504a5e', '#1e1b26');
  c.ellipse(22, 56, 4, 2, '#f97316', '#fde047', '#9a3412');
  c.ellipse(30, 57, 4, 2, '#f97316', '#fde047', '#9a3412');
  // Fierce ram head
  c.ellipse(19, 26, 9, 8, '#2f2a38', '#4b4459', '#1b1822');
  // Huge curved magma ram horns
  c.poly([[16, 20], [8, 13], [6, 22], [11, 25], [13, 18]], '#f97316', '#fef08a', '#9a3412');
  c.poly([[23, 19], [27, 10], [36, 13], [32, 19], [26, 16]], '#f97316', '#fef08a', '#9a3412');
  // Glowing fierce eyes
  c.eye(14, 26, '#fde047', true);
  c.eye(20, 27, '#fde047', true);
  c.addOutline('#1a1420');
  await c.save(path.join(OUT_DIR, 'cinderam.png'));
}

async function paintRippup() {
  const c = new PixelCanvas(64, 64);
  // Swirling bubble-tipped otter tail
  c.poly([[39, 42], [53, 37], [55, 44], [43, 49]], '#0ea5e9', '#38bdf8', '#0369a1');
  c.ellipse(54, 34, 5, 5, '#bae6fd', '#ffffff', '#38bdf8');
  c.set(52, 32, '#ffffff');
  // Hind feet
  c.ellipse(38, 52, 5, 3, '#0284c7', '#38bdf8', '#075985');
  // Plump playful seafoam-turquoise body
  c.ellipse(33, 41, 11, 11, '#0ea5e9', '#38bdf8', '#0369a1');
  c.ellipse(30, 42, 7, 8, '#ccfbf1', '#f0fdfa', '#99f6e4');
  // Front webbed paws
  c.ellipse(23, 44, 4, 3, '#0284c7', '#38bdf8', '#075985');
  c.ellipse(33, 46, 4, 3, '#0284c7', '#38bdf8', '#075985');
  // Coral-pink ruffled neck frill
  c.ellipse(24, 33, 5, 4, '#fb7185', '#fda4af', '#e11d48');
  c.ellipse(30, 34, 5, 4, '#fb7185', '#fda4af', '#e11d48');
  c.ellipse(36, 33, 4, 3, '#fb7185', '#fda4af', '#e11d48');
  // Cute round otter head
  c.ellipse(27, 23, 10, 9, '#0ea5e9', '#38bdf8', '#0369a1');
  // Round otter ears
  c.ellipse(19, 16, 3, 3, '#0284c7', '#38bdf8', '#075985');
  c.ellipse(35, 16, 3, 3, '#0284c7', '#38bdf8', '#075985');
  // Cream muzzle & whiskers
  c.ellipse(24, 26, 6, 4, '#e0f2fe', '#ffffff', '#bae6fd');
  c.set(22, 25, '#1e293b'); c.set(23, 25, '#1e293b');
  // Bright aqua eyes
  c.eye(21, 22, '#0284c7', true);
  c.eye(28, 22, '#0284c7', true);
  // Water droplets
  c.ellipse(15, 36, 2, 2, '#bae6fd', '#ffffff');
  c.addOutline('#102338');
  await c.save(path.join(OUT_DIR, 'rippup.png'));
}

async function paintTorrenter() {
  const c = new PixelCanvas(64, 64);
  // Swirling hydro-blade tail
  c.poly([[41, 40], [58, 26], [56, 44], [43, 49]], '#0284c7', '#7dd3fc', '#0c4a6e');
  c.poly([[49, 34], [57, 28], [55, 39]], '#e0f2fe', '#ffffff', '#38bdf8');
  // Athletic stance legs
  c.ellipse(26, 51, 4, 7, '#0369a1', '#0ea5e9', '#0c4a6e');
  c.ellipse(39, 51, 4, 7, '#0369a1', '#0ea5e9', '#0c4a6e');
  // Sleek cerulean torso
  c.ellipse(32, 38, 10, 12, '#0284c7', '#38bdf8', '#075985');
  c.ellipse(30, 39, 6, 9, '#e0f2fe', '#ffffff', '#bae6fd');
  // Pearlescent Alloy shell armor pauldrons & bracers
  c.poly([[20, 30], [28, 27], [27, 36], [18, 35]], '#cbd5e1', '#f8fafc', '#64748b');
  c.poly([[36, 28], [45, 31], [44, 37], [36, 36]], '#cbd5e1', '#f8fafc', '#64748b');
  // Armored fore-lance arm
  c.poly([[12, 37], [24, 34], [24, 41], [10, 41]], '#94a3b8', '#f1f5f9', '#475569');
  c.line(8, 39, 17, 39, '#38bdf8', 2);
  // Heroic otter-warrior head with coral & shell crest
  c.ellipse(29, 21, 9, 8, '#0284c7', '#38bdf8', '#075985');
  c.poly([[25, 14], [32, 8], [38, 16], [30, 17]], '#fb7185', '#fda4af', '#be123c');
  c.poly([[22, 16], [28, 12], [30, 17]], '#cbd5e1', '#f8fafc', '#64748b');
  // Sharp eyes
  c.eye(23, 21, '#38bdf8', true);
  c.eye(30, 21, '#38bdf8', true);
  c.addOutline('#0e1d30');
  await c.save(path.join(OUT_DIR, 'torrenter.png'));
}

async function paintZephyret() {
  const c = new PixelCanvas(64, 64);
  // Tail feathers
  c.poly([[41, 41], [55, 36], [53, 44], [42, 46]], '#0284c7', '#38bdf8', '#1e3a8a');
  c.poly([[44, 42], [56, 39], [52, 43]], '#facc15', '#fef08a', '#ca8a04');
  // Little legs
  c.line(29, 49, 27, 55, '#d97706', 1);
  c.line(35, 49, 36, 55, '#d97706', 1);
  c.line(25, 55, 30, 55, '#d97706', 1);
  c.line(34, 55, 39, 55, '#d97706', 1);
  // Plump sky-blue songbird body
  c.ellipse(33, 39, 12, 10, '#38bdf8', '#7dd3fc', '#0284c7');
  c.ellipse(29, 41, 8, 7, '#fefce8', '#ffffff', '#e2e8f0');
  // Spread wings with golden wind tips
  c.poly([[32, 34], [51, 21], [53, 30], [42, 39]], '#0ea5e9', '#7dd3fc', '#0369a1');
  c.poly([[45, 24], [54, 20], [53, 28]], '#facc15', '#fef08a', '#ca8a04');
  // Head & wind crest
  c.ellipse(25, 25, 9, 8, '#38bdf8', '#7dd3fc', '#0284c7');
  c.poly([[23, 18], [32, 11], [34, 18], [28, 20]], '#facc15', '#fef08a', '#d97706');
  // Sharp little beak
  c.poly([[17, 25], [11, 27], [17, 29]], '#f59e0b', '#fde047', '#b45309');
  // Expressive eye
  c.eye(21, 24, '#1e293b', true);
  c.addOutline('#13243d');
  await c.save(path.join(OUT_DIR, 'zephyret.png'));
}

async function paintDewgrub() {
  const c = new PixelCanvas(64, 64);
  // Cute segmented emerald-and-teal caterpillar body
  c.ellipse(47, 45, 6, 6, '#14b8a6', '#5eead4', '#0f766e');
  c.ellipse(40, 44, 7, 7, '#22c55e', '#86efac', '#15803d');
  c.ellipse(33, 41, 8, 8, '#14b8a6', '#5eead4', '#0f766e');
  c.ellipse(26, 37, 8, 8, '#22c55e', '#86efac', '#15803d');
  // Glowing lantern spots along segments
  c.ellipse(46, 44, 2, 2, '#fef08a', '#ffffff');
  c.ellipse(39, 43, 2, 2, '#fef08a', '#ffffff');
  c.ellipse(32, 40, 2, 2, '#fef08a', '#ffffff');
  // Little stubby feet
  for (const fx of [26, 33, 40, 46]) c.ellipse(fx, 49, 2, 2, '#15803d');
  // Plump cute head
  c.ellipse(21, 29, 9, 8, '#4ade80', '#bbf7d0', '#16a34a');
  // Dewdrop glowing antennae
  c.line(18, 22, 13, 14, '#15803d', 1);
  c.line(23, 21, 23, 12, '#15803d', 1);
  c.ellipse(13, 13, 3, 3, '#bae6fd', '#ffffff', '#38bdf8');
  c.ellipse(23, 12, 3, 3, '#fef08a', '#ffffff', '#facc15');
  // Adorable wide eyes & blush
  c.eye(16, 28, '#0f172a', true);
  c.eye(22, 29, '#0f172a', true);
  c.set(14, 32, '#fda4af'); c.set(24, 33, '#fda4af');
  c.addOutline('#102a1d');
  await c.save(path.join(OUT_DIR, 'dewgrub.png'));
}

async function paintSparkit() {
  const c = new PixelCanvas(64, 64);
  // Fluffy electric-spark tail
  c.poly([[44, 42], [56, 36], [52, 44], [57, 47], [46, 49]], '#facc15', '#fef9c3', '#ca8a04');
  // Springy hind leg
  c.ellipse(41, 48, 6, 6, '#1e293b', '#334155', '#0f172a');
  c.ellipse(38, 54, 6, 3, '#facc15', '#fef08a', '#ca8a04');
  // Energetic navy-and-yellow jackrabbit body
  c.ellipse(34, 41, 10, 10, '#facc15', '#fef08a', '#ca8a04');
  c.ellipse(31, 42, 6, 7, '#f8fafc', '#ffffff', '#cbd5e1');
  // Navy shoulder band & front paws
  c.ellipse(26, 36, 5, 5, '#1e293b', '#334155', '#0f172a');
  c.ellipse(23, 47, 3, 5, '#facc15', '#fef08a', '#ca8a04');
  // Head
  c.ellipse(25, 28, 9, 8, '#facc15', '#fef08a', '#ca8a04');
  // White cheek tufts
  c.ellipse(19, 31, 4, 3, '#ffffff');
  c.ellipse(29, 31, 4, 3, '#ffffff');
  // Long zigzag lightning ears!
  c.poly([[21, 21], [13, 12], [19, 11], [15, 5], [24, 15], [25, 21]], '#1e293b', '#334155', '#0f172a');
  c.poly([[16, 8], [21, 14], [19, 16]], '#facc15', '#fef08a');
  c.poly([[27, 21], [32, 11], [38, 12], [35, 5], [29, 14], [30, 21]], '#1e293b', '#334155', '#0f172a');
  c.poly([[34, 8], [31, 14], [33, 16]], '#facc15', '#fef08a');
  // Bright eyes & spark bolts
  c.eye(20, 27, '#0ea5e9', true);
  c.eye(27, 27, '#0ea5e9', true);
  c.set(11, 24, '#fef08a'); c.set(12, 23, '#38bdf8');
  c.set(42, 22, '#fef08a'); c.set(43, 23, '#38bdf8');
  c.addOutline('#131726');
  await c.save(path.join(OUT_DIR, 'sparkit.png'));
}

async function paintDuskimp() {
  const c = new PixelCanvas(64, 64);
  // Curling smoky violet lantern-wisp tail
  c.poly([[39, 43], [53, 35], [56, 25], [49, 28], [47, 38], [40, 47]], '#6366f1', '#a5b4fc', '#312e81');
  c.ellipse(54, 21, 5, 6, '#c084fc', '#f5d0fe', '#7e22ce');
  c.ellipse(54, 20, 2, 3, '#fef08a', '#ffffff');
  // Sleek dark-indigo fox kit legs
  c.ellipse(25, 50, 3, 6, '#312e81', '#4f46e5', '#1e1b4b');
  c.ellipse(32, 51, 3, 6, '#312e81', '#4f46e5', '#1e1b4b');
  c.ellipse(41, 50, 3, 6, '#312e81', '#4f46e5', '#1e1b4b');
  // Fox body + twilight scarf ruff
  c.ellipse(34, 41, 11, 8, '#3730a3', '#6366f1', '#1e1b4b');
  c.ellipse(26, 35, 8, 5, '#818cf8', '#c7d2fe', '#4338ca');
  // Mischievous fox head
  c.ellipse(24, 26, 9, 8, '#3730a3', '#6366f1', '#1e1b4b');
  // Big pointed twilight ears
  c.poly([[18, 20], [11, 9], [23, 17]], '#312e81', '#6366f1', '#1e1b4b');
  c.poly([[17, 17], [14, 12], [20, 17]], '#c084fc');
  c.poly([[27, 19], [36, 9], [33, 21]], '#312e81', '#6366f1', '#1e1b4b');
  c.poly([[29, 18], [33, 12], [32, 19]], '#c084fc');
  // Glowing golden crescent eyes
  c.eye(19, 26, '#facc15', true);
  c.eye(26, 26, '#facc15', true);
  // Floating tiny violet wisps
  c.ellipse(12, 32, 2, 2, '#c084fc', '#f5d0fe');
  c.ellipse(44, 18, 2, 2, '#a5b4fc', '#ffffff');
  c.addOutline('#141129');
  await c.save(path.join(OUT_DIR, 'duskimp.png'));
}

async function paintBattleBackground(filename, variant = 'meadow') {
  const w = 320, h = 180;
  const c = new PixelCanvas(w, h);
  const isClearing = variant === 'clearing';

  // Sky gradient bands (16-bit style)
  const skyBands = isClearing
    ? ['#1e3a5f', '#255078', '#337099', '#569bb8', '#89c4cf', '#bce0d4']
    : ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bae6fd', '#e0f2fe'];

  for (let y = 0; y < 96; y++) {
    const band = Math.min(skyBands.length - 1, Math.floor((y / 96) * skyBands.length));
    for (let x = 0; x < w; x++) c.set(x, y, skyBands[band]);
  }

  // Fluffy pixel clouds
  const clouds = [[42, 24, 24, 9], [60, 21, 18, 8], [148, 30, 28, 9], [170, 27, 20, 8], [260, 22, 26, 10], [278, 26, 18, 7]];
  for (const [cx, cy, rx, ry] of clouds) {
    c.ellipse(cx, cy + 2, rx, ry, isClearing ? '#b8d8d8' : '#cbd5e1');
    c.ellipse(cx, cy, rx, ry - 1, isClearing ? '#e2f4f0' : '#ffffff');
  }

  // Distant atmospheric rolling hills
  for (let x = 0; x < w; x++) {
    const h1 = Math.floor(78 + Math.sin(x * 0.022) * 12 + Math.cos(x * 0.05) * 4);
    for (let y = h1; y < 110; y++) c.set(x, y, isClearing ? '#2a5a63' : '#4d8a7a');
    const h2 = Math.floor(86 + Math.sin(x * 0.035 + 1.8) * 8 + Math.cos(x * 0.08) * 3);
    for (let y = h2; y < 114; y++) c.set(x, y, isClearing ? '#1e4d40' : '#2f7a53');
  }

  // Distant pine treeline silhouettes
  for (let tx = 4; tx < w; tx += 11) {
    const ty = 82 + ((tx * 17) % 10);
    c.poly([[tx, ty - 14], [tx - 7, ty + 4], [tx + 7, ty + 4]], isClearing ? '#143d32' : '#1e5e3f', isClearing ? '#1f5e4d' : '#2c7d54');
  }

  // Lush grass field
  for (let y = 98; y < h; y++) {
    const stripe = Math.floor((y - 98) / 8) % 2 === 0;
    const base = isClearing
      ? (stripe ? '#246646' : '#1f593c')
      : (stripe ? '#449e48' : '#3a8f40');
    for (let x = 0; x < w; x++) c.set(x, y, base);
  }

  // Wildflowers & grass tufts scattered across field
  const flowerColors = isClearing ? ['#c084fc', '#67e8f9', '#fef08a'] : ['#fef08a', '#fb7185', '#ffffff'];
  for (let i = 0; i < 65; i++) {
    const fx = (i * 47 + 13) % (w - 8) + 4;
    const fy = 102 + ((i * 29) % 72);
    c.set(fx, fy, isClearing ? '#15402b' : '#276b2c');
    c.set(fx + 1, fy - 1, isClearing ? '#15402b' : '#276b2c');
    if (i % 3 === 0) c.set(fx, fy - 2, flowerColors[i % flowerColors.length]);
  }

  // Enemy battle platform (top-right oval)
  c.ellipse(234, 114, 58, 16, isClearing ? '#173f2c' : '#286e30');
  c.ellipse(234, 112, 54, 14, isClearing ? '#34825b' : '#65c458', isClearing ? '#4da377' : '#86e075', isClearing ? '#225e40' : '#459e40');

  // Player battle platform (bottom-left oval)
  c.ellipse(86, 158, 70, 20, isClearing ? '#173f2c' : '#286e30');
  c.ellipse(86, 155, 65, 17, isClearing ? '#34825b' : '#65c458', isClearing ? '#4da377' : '#86e075', isClearing ? '#225e40' : '#459e40');

  // Subtle sunbeam / firefly accents
  if (isClearing) {
    for (let i = 0; i < 18; i++) {
      const gx = (i * 53 + 20) % w;
      const gy = 30 + ((i * 37) % 110);
      c.set(gx, gy, '#fef08a', 200);
      c.set(gx + 1, gy, '#67e8f9', 110);
    }
  }

  await c.save(path.join(OUT_DIR, filename), 2);
  console.log(`Built battle backdrop -> ${filename}`);
}

async function main() {
  for (const [id, file] of Object.entries(AI_SPRITES)) {
    await processAiSprite(id, file);
  }
  await paintKindlekit();
  await paintCinderam();
  await paintRippup();
  await paintTorrenter();
  await paintZephyret();
  await paintDewgrub();
  await paintSparkit();
  await paintDuskimp();
  await paintBattleBackground('battle-bg-meadow.png', 'meadow');
  await paintBattleBackground('battle-bg-clearing.png', 'clearing');
  console.log('All 14 Wildkin sprites + 2 battle backdrops built successfully!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

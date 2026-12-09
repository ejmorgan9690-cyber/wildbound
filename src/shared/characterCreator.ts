import type { PlayerAppearance } from './types';

export interface SwatchOption {
  id: string;
  label: string;
  color: string;
}

export interface StyleOption {
  id: string;
  label: string;
  sheetIndex: 1 | 2 | 3;
}

export const SKIN_OPTIONS: SwatchOption[] = [
  { id: 'porcelain', label: 'Porcelain', color: '#fde8d8' },
  { id: 'peach', label: 'Warm Peach', color: '#f5c7a3' },
  { id: 'tan', label: 'Golden Tan', color: '#d89a68' },
  { id: 'chestnut', label: 'Chestnut', color: '#9e623a' },
  { id: 'espresso', label: 'Espresso', color: '#613820' },
];

export const HAIR_COLOR_OPTIONS: SwatchOption[] = [
  { id: 'brown', label: 'Chestnut', color: '#845032' },
  { id: 'black', label: 'Jet Black', color: '#262b36' },
  { id: 'blonde', label: 'Golden Blonde', color: '#eab308' },
  { id: 'auburn', label: 'Copper Red', color: '#b54624' },
  { id: 'silver', label: 'Silver Frost', color: '#cbd5e1' },
];

export const MALE_HAIRSTYLES: StyleOption[] = [
  { id: 'spiky', label: 'Spiky Anime', sheetIndex: 1 },
  { id: 'short_crop', label: 'Short Crop', sheetIndex: 2 },
  { id: 'swept_beard', label: 'Swept + Beard', sheetIndex: 3 },
];

export const FEMALE_HAIRSTYLES: StyleOption[] = [
  { id: 'ponytail', label: 'High Ponytail', sheetIndex: 1 },
  { id: 'long_straight', label: 'Long Straight', sheetIndex: 2 },
  { id: 'bob_star', label: 'Bob + Star Clip', sheetIndex: 3 },
];

export const SHIRT_STYLE_OPTIONS: StyleOption[] = [
  { id: 'jacket', label: 'Explorer Jacket', sheetIndex: 1 },
  { id: 'short_tee', label: 'Short-Sleeve Tee', sheetIndex: 2 },
  { id: 'hoodie', label: 'Cozy Hoodie', sheetIndex: 3 },
];

export const SHIRT_COLOR_OPTIONS: SwatchOption[] = [
  { id: 'teal', label: 'Teal', color: '#2b8a88' },
  { id: 'navy', label: 'Royal Blue', color: '#2563eb' },
  { id: 'forest', label: 'Forest Green', color: '#2d7a47' },
  { id: 'amber', label: 'Amber Gold', color: '#d97706' },
  { id: 'violet', label: 'Violet', color: '#7c3aed' },
];

export const MALE_PANTS_STYLES: StyleOption[] = [
  { id: 'jeans', label: 'Classic Jeans', sheetIndex: 1 },
  { id: 'shorts', label: 'Trail Shorts', sheetIndex: 2 },
  { id: 'cargo', label: 'Cargo Pants', sheetIndex: 3 },
];

export const FEMALE_PANTS_STYLES: StyleOption[] = [
  { id: 'jeans', label: 'Classic Jeans', sheetIndex: 1 },
  { id: 'skirt', label: 'Pleated Skirt', sheetIndex: 2 },
  { id: 'joggers', label: 'Cuffed Joggers', sheetIndex: 3 },
];

export const PANTS_COLOR_OPTIONS: SwatchOption[] = [
  { id: 'slate', label: 'Slate Blue', color: '#3b526b' },
  { id: 'charcoal', label: 'Charcoal', color: '#333945' },
  { id: 'khaki', label: 'Khaki Tan', color: '#b59466' },
  { id: 'indigo', label: 'Deep Indigo', color: '#1e3a8a' },
  { id: 'forest', label: 'Olive Green', color: '#2e593c' },
];

export const MALE_SHOES_STYLES: StyleOption[] = [
  { id: 'boots', label: 'Tall Boots', sheetIndex: 1 },
  { id: 'sneakers', label: 'Tennis Shoes', sheetIndex: 2 },
  { id: 'hightops', label: 'High-Tops', sheetIndex: 3 },
];

export const FEMALE_SHOES_STYLES: StyleOption[] = [
  { id: 'boots', label: 'Tall Boots', sheetIndex: 1 },
  { id: 'sandals', label: 'Trail Sandals', sheetIndex: 2 },
  { id: 'sneakers', label: 'Tennis Shoes', sheetIndex: 3 },
];

export const SHOES_COLOR_OPTIONS: SwatchOption[] = [
  { id: 'brown', label: 'Leather', color: '#8a5232' },
  { id: 'white', label: 'White', color: '#e2e8f0' },
  { id: 'slate', label: 'Charcoal', color: '#2c3442' },
  { id: 'emerald', label: 'Emerald', color: '#147a5b' },
  { id: 'crimson', label: 'Crimson', color: '#c4313d' },
];

export function createDefaultAppearance(gender: 'male' | 'female' = 'male'): PlayerAppearance {
  return {
    gender,
    skinId: 'peach',
    hairStyleId: gender === 'male' ? 'spiky' : 'ponytail',
    hairColorId: 'brown',
    featureId: 'none',
    shirtId: 'jacket',
    shirtColorId: 'teal',
    pantsId: 'jeans',
    pantsColorId: 'slate',
    shoesId: 'boots',
    shoesColorId: 'brown',
  };
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      default: h = (r - g) / d + 4; break;
    }
    h *= 60;
  }
  return [h, s, l];
}

function findColor(list: SwatchOption[], id?: string): [number, number, number] {
  const item = list.find((s) => s.id === id) ?? list[0];
  return hexToRgb(item.color);
}

function getSheetIdx(list: StyleOption[], id: string): 1 | 2 | 3 {
  return list.find((s) => s.id === id)?.sheetIndex ?? 1;
}

const heroCache = new Map<string, Promise<HTMLImageElement>>();

export function loadPaintedHeroPose(
  gender: 'male' | 'female',
  styleIndex: 1 | 2 | 3,
  dir: 'down' | 'up' | 'left' | 'right',
): Promise<HTMLImageElement> {
  const key = `${gender}_${styleIndex}_${dir}`;
  const hit = heroCache.get(key);
  if (hit) return hit;
  const p = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = `/sprites/hero-${gender}-${styleIndex}-${dir}.png?v=hd3`;
  });
  heroCache.set(key, p);
  return p;
}

function isWarmSkinPixel(h: number, s: number, l: number): boolean {
  // Strictly matches warm peach skin (higher saturation than off-white cream shirts!)
  return l >= 0.67 && l <= 0.91 && h >= 10 && h <= 36 && s >= 0.24 && s <= 0.72;
}

function applyLuminanceTint(
  d: Uint8ClampedArray,
  idx: number,
  targetRgb: [number, number, number],
  origL: number,
  refL: number,
) {
  const factor = Math.max(0.32, Math.min(1.5, origL / Math.max(0.1, refL)));
  d[idx] = Math.min(255, Math.round(targetRgb[0] * factor));
  d[idx + 1] = Math.min(255, Math.round(targetRgb[1] * factor));
  d[idx + 2] = Math.min(255, Math.round(targetRgb[2] * factor));
}

function recolorSlice(
  img: HTMLImageElement,
  yStart: number,
  yEnd: number,
  mode: 'head' | 'torso' | 'pants' | 'shoes',
  appearance: PlayerAppearance,
  sheetIndex: 1 | 2 | 3,
): HTMLCanvasElement {
  const W = 128;
  const H = 192;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  ctx.drawImage(img, 0, yStart, W, yEnd - yStart, 0, yStart, W, yEnd - yStart);

  const imgData = ctx.getImageData(0, 0, W, H);
  const d = imgData.data;

  const skinRgb = findColor(SKIN_OPTIONS, appearance.skinId);
  const hairRgb = findColor(HAIR_COLOR_OPTIONS, appearance.hairColorId);
  const shirtRgb = findColor(SHIRT_COLOR_OPTIONS, appearance.shirtColorId);
  const pantsRgb = findColor(PANTS_COLOR_OPTIONS, appearance.pantsColorId);
  const shoeRgb = findColor(SHOES_COLOR_OPTIONS, appearance.shoesColorId);

  for (let y = yStart; y < yEnd; y++) {
    for (let x = 0; x < W; x++) {
      const idx = (y * W + x) * 4;
      if (d[idx + 3] < 20) continue;

      const [h, s, l] = rgbToHsl(d[idx], d[idx + 1], d[idx + 2]);
      // Always keep crisp dark ink outlines & bright white eye sparkles!
      if (l < 0.16 || (s < 0.08 && l > 0.92)) continue;

      // 1. Skin Tone (strictly peach skin, NEVER off-white cream shirt!)
      if (isWarmSkinPixel(h, s, l)) {
        if (appearance.skinId !== 'peach') {
          applyLuminanceTint(d, idx, skinRgb, l, 0.80);
        }
        continue;
      }

      if (mode === 'head') {
        // Hair & painted beard ONLY inside the head band (never touches backpack!)
        // Skip tiny golden star clip on Female Style 3 (bright yellow h=44..62, s>0.55, l>0.58)
        if (sheetIndex === 3 && appearance.gender === 'female' && h >= 42 && h <= 65 && s > 0.5 && l > 0.55) {
          continue;
        }
        if (h >= 8 && h <= 48 && s >= 0.14 && l <= 0.66) {
          if (appearance.hairColorId !== 'brown') {
            applyLuminanceTint(d, idx, hairRgb, l, 0.39);
          }
        }
      } else if (mode === 'torso') {
        // Skip brown leather backpack / belt / straps (warm brown hue 14..42, l < 0.62) and cream inner shirt (s < 0.18)
        const isLeather = h >= 14 && h <= 42 && l < 0.62;
        const isCreamOrWhite = s < 0.18;
        if (!isLeather && !isCreamOrWhite) {
          // Recolor the jacket/tee/hoodie fabric!
          const defaultColorId =
            sheetIndex === 1
              ? 'teal'
              : sheetIndex === 2
                ? 'navy'
                : appearance.gender === 'male'
                  ? 'forest'
                  : 'violet';
          if ((appearance.shirtColorId ?? defaultColorId) !== defaultColorId) {
            applyLuminanceTint(d, idx, shirtRgb, l, 0.46);
          }
        }
      } else if (mode === 'pants') {
        // Recolor pants/shorts/skirt/joggers fabric (skip white/very bright highlights)
        if (l < 0.86) {
          const defaultPantsId =
            sheetIndex === 1 ? 'slate' : sheetIndex === 2 ? 'khaki' : 'charcoal';
          if ((appearance.pantsColorId ?? defaultPantsId) !== defaultPantsId) {
            applyLuminanceTint(d, idx, pantsRgb, l, sheetIndex === 2 ? 0.56 : 0.34);
          }
        }
      } else if (mode === 'shoes') {
        // Recolor shoe uppers (skip pure white soles/laces unless target is non-white on white sneakers!)
        const isWhiteSneakerBase =
          (appearance.gender === 'male' && sheetIndex === 2) ||
          (appearance.gender === 'female' && sheetIndex === 3);
        const defaultShoeId =
          sheetIndex === 1
            ? 'brown'
            : isWhiteSneakerBase
              ? 'white'
              : appearance.gender === 'male'
                ? 'crimson'
                : 'brown';
        if ((appearance.shoesColorId ?? defaultShoeId) !== defaultShoeId) {
          if (isWhiteSneakerBase) {
            if (l < 0.90) applyLuminanceTint(d, idx, shoeRgb, l, 0.78);
          } else if (s > 0.14 || l < 0.72) {
            applyLuminanceTint(d, idx, shoeRgb, l, 0.42);
          }
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return c;
}

/**
 * Composites a seamless 128x192 painted anime hero by mixing & matching:
 * Head/Hair (3 styles) + Shirt (3 styles) + Pants (3 styles) + Shoes (3 styles)
 * with clean zone-locked color tinting (zero color bleed!).
 */
export async function renderPaintedModularHero(
  appearance: PlayerAppearance,
  dir: 'down' | 'up' | 'left' | 'right',
): Promise<HTMLCanvasElement> {
  const isMale = appearance.gender === 'male';
  const headIdx = getSheetIdx(isMale ? MALE_HAIRSTYLES : FEMALE_HAIRSTYLES, appearance.hairStyleId);
  const torsoIdx = getSheetIdx(SHIRT_STYLE_OPTIONS, appearance.shirtId);
  const pantsIdx = getSheetIdx(isMale ? MALE_PANTS_STYLES : FEMALE_PANTS_STYLES, appearance.pantsId);
  const shoesIdx = getSheetIdx(isMale ? MALE_SHOES_STYLES : FEMALE_SHOES_STYLES, appearance.shoesId);

  const [headImg, torsoImg, pantsImg, shoesImg] = await Promise.all([
    loadPaintedHeroPose(appearance.gender, headIdx, dir),
    loadPaintedHeroPose(appearance.gender, torsoIdx, dir),
    loadPaintedHeroPose(appearance.gender, pantsIdx, dir),
    loadPaintedHeroPose(appearance.gender, shoesIdx, dir),
  ]);

  const out = document.createElement('canvas');
  out.width = 128;
  out.height = 192;
  const ctx = out.getContext('2d')!;

  // Draw bottom-to-top so clothing edges overlap cleanly: Shoes -> Pants -> Torso -> Head/Hair!
  const shoesSlice = recolorSlice(shoesImg, 160, 192, 'shoes', appearance, shoesIdx);
  const pantsSlice = recolorSlice(pantsImg, 129, 164, 'pants', appearance, pantsIdx);
  const torsoSlice = recolorSlice(torsoImg, 86, 133, 'torso', appearance, torsoIdx);
  const headSlice = recolorSlice(headImg, 0, 91, 'head', appearance, headIdx);

  ctx.drawImage(shoesSlice, 0, 0);
  ctx.drawImage(pantsSlice, 0, 0);
  ctx.drawImage(torsoSlice, 0, 0);
  ctx.drawImage(headSlice, 0, 0);

  return out;
}

/**
 * Generates a crisp HD 768x96 (12 frames x 64x96: Down 0-2, Up 3-5, Left 6-8, Right 9-11)
 * animated painted anime spritesheet for Phaser 3!
 */
export async function buildCustomPlayerSpritesheetAsync(
  appearance: PlayerAppearance,
): Promise<HTMLCanvasElement> {
  const fw = 64;
  const fh = 96;
  const canvas = document.createElement('canvas');
  canvas.width = fw * 12;
  canvas.height = fh;
  const ctx = canvas.getContext('2d')!;
  const dirs: Array<'down' | 'up' | 'left' | 'right'> = ['down', 'up', 'left', 'right'];

  const frames = await Promise.all(dirs.map((dir) => renderPaintedModularHero(appearance, dir)));

  dirs.forEach((_, dIdx) => {
    const base = frames[dIdx];
    ([0, 1, 2] as const).forEach((step) => {
      const ox = (dIdx * 3 + step) * fw;
      ctx.save();
      // Soft sunlight ground shadow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
      ctx.beginPath();
      ctx.ellipse(ox + fw / 2, fh - 5, 16, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      const bobY = step === 0 ? 0 : -3;
      const tilt = step === 1 ? -0.04 : step === 2 ? 0.04 : 0;
      ctx.translate(ox + fw / 2, fh - 5 + bobY);
      ctx.rotate(tilt);
      ctx.drawImage(base, -fw / 2, -fh + 5, fw, fh);
      ctx.restore();
    });
  });

  return canvas;
}

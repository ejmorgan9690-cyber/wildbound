import type { PlayerAppearance } from './types';

export interface SwatchOption {
  id: string;
  label: string;
  color: string;
  accent?: string;
}

export const SKIN_OPTIONS: SwatchOption[] = [
  { id: 'porcelain', label: 'Porcelain', color: '#fde6d6', accent: '#f3bfa0' },
  { id: 'peach', label: 'Warm Peach', color: '#f5c7a3', accent: '#dfa178' },
  { id: 'tan', label: 'Golden Tan', color: '#d89b6a', accent: '#b87948' },
  { id: 'chestnut', label: 'Chestnut', color: '#9e623a', accent: '#7c4825' },
  { id: 'espresso', label: 'Espresso', color: '#633921', accent: '#452615' },
];

export const HAIR_COLOR_OPTIONS: SwatchOption[] = [
  { id: 'black', label: 'Jet Black', color: '#262b36', accent: '#4b5563' },
  { id: 'brown', label: 'Chestnut', color: '#8a5534', accent: '#b87a52' },
  { id: 'blonde', label: 'Golden Blonde', color: '#eab308', accent: '#fef08a' },
  { id: 'auburn', label: 'Copper Red', color: '#b44820', accent: '#f97316' },
  { id: 'silver', label: 'Silver Frost', color: '#cbd5e1', accent: '#f8fafc' },
];

export const MALE_HAIRSTYLES: Array<{ id: string; label: string }> = [
  { id: 'spiky', label: 'Spiky Anime' },
  { id: 'short_crop', label: 'Clean Crop' },
  { id: 'messy', label: 'Windy Sweep' },
  { id: 'slick', label: 'Slick Back' },
  { id: 'curly', label: 'Tousled Top' },
];

export const FEMALE_HAIRSTYLES: Array<{ id: string; label: string }> = [
  { id: 'ponytail', label: 'High Ponytail' },
  { id: 'long_straight', label: 'Long Flow' },
  { id: 'pigtails', label: 'Twin Ties' },
  { id: 'bob', label: 'Cute Bob' },
  { id: 'wavy', label: 'Wavy Locks' },
];

export const MALE_FEATURES: Array<{ id: string; label: string }> = [
  { id: 'none', label: 'Clean Shaven' },
  { id: 'stubble', label: 'Light Stubble' },
  { id: 'short_beard', label: 'Short Beard' },
  { id: 'goatee', label: 'Goatee' },
  { id: 'full_beard', label: 'Full Beard' },
];

export const FEMALE_FEATURES: Array<{ id: string; label: string }> = [
  { id: 'none', label: 'Natural' },
  { id: 'lashes_blush', label: 'Rosy Blush' },
  { id: 'ribbon', label: 'Hair Ribbon' },
  { id: 'earrings', label: 'Gold Earrings' },
  { id: 'star_clip', label: 'Star Hairclip' },
];

export const SHIRT_OPTIONS: SwatchOption[] = [
  { id: 'teal_tunic', label: 'Teal Jacket', color: '#2b8a88', accent: '#99f6e4' },
  { id: 'navy_coat', label: 'Navy Coat', color: '#1e3a8a', accent: '#fef3c7' },
  { id: 'forest_vest', label: 'Forest Vest', color: '#15803d', accent: '#dcfce7' },
  { id: 'amber_hoodie', label: 'Amber Jacket', color: '#d97706', accent: '#fef3c7' },
  { id: 'violet_jacket', label: 'Violet Coat', color: '#6d28d9', accent: '#ede9fe' },
];

export const PANTS_OPTIONS: SwatchOption[] = [
  { id: 'slate_jeans', label: 'Slate Jeans', color: '#3b526b', accent: '#475569' },
  { id: 'charcoal_cargo', label: 'Charcoal', color: '#272b33', accent: '#374151' },
  { id: 'khaki_trail', label: 'Khaki Trail', color: '#a1743a', accent: '#ca8a04' },
  { id: 'midnight_denim', label: 'Indigo Denim', color: '#1e3a8a', accent: '#2563eb' },
  { id: 'emerald_leggings', label: 'Forest Trail', color: '#1e5638', accent: '#166534' },
];

export const SHOES_OPTIONS: SwatchOption[] = [
  { id: 'leather_boots', label: 'Leather Boots', color: '#8a5534', accent: '#b45309' },
  { id: 'white_sneakers', label: 'White Boots', color: '#e2e8f0', accent: '#94a3b8' },
  { id: 'charcoal_runners', label: 'Slate Boots', color: '#2b3340', accent: '#38bdf8' },
  { id: 'emerald_trail', label: 'Forest Boots', color: '#115e4b', accent: '#34d399' },
  { id: 'crimson_tops', label: 'Crimson Boots', color: '#991b1b', accent: '#f87171' },
];

export function createDefaultAppearance(gender: 'male' | 'female' = 'male'): PlayerAppearance {
  return {
    gender,
    skinId: 'peach',
    hairStyleId: gender === 'male' ? 'spiky' : 'ponytail',
    hairColorId: 'brown',
    featureId: gender === 'male' ? 'none' : 'lashes_blush',
    shirtId: 'teal_tunic',
    pantsId: 'slate_jeans',
    shoesId: 'leather_boots',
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

function findColor(list: SwatchOption[], id: string): [number, number, number] {
  const item = list.find((s) => s.id === id) ?? list[0];
  return hexToRgb(item.color);
}

// Cache loaded base hero turnaround PNGs so both the Character Creator & Phaser are instant!
const heroImgCache = new Map<string, Promise<HTMLImageElement>>();

export function loadHeroBaseImage(
  gender: 'male' | 'female',
  dir: 'down' | 'up' | 'left' | 'right',
): Promise<HTMLImageElement> {
  const key = `${gender}_${dir}`;
  const existing = heroImgCache.get(key);
  if (existing) return existing;
  const p = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = `/sprites/hero-${gender}-${dir}.png`;
  });
  heroImgCache.set(key, p);
  return p;
}

/**
 * Pixel-recolors a painted anime turnaround sprite (128x192) preserving 100% of its
 * cel-shading, highlights, and dark ink outlines!
 */
export function renderRecoloredHeroCanvas(
  baseImg: HTMLImageElement,
  appearance: PlayerAppearance,
  dir: 'down' | 'up' | 'left' | 'right',
  outW = 128,
  outH = 192,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(baseImg, 0, 0, outW, outH);

  const imgData = ctx.getImageData(0, 0, outW, outH);
  const d = imgData.data;

  const skinRgb = findColor(SKIN_OPTIONS, appearance.skinId);
  const hairRgb = findColor(HAIR_COLOR_OPTIONS, appearance.hairColorId);
  const shirtRgb = findColor(SHIRT_OPTIONS, appearance.shirtId);
  const pantsRgb = findColor(PANTS_OPTIONS, appearance.pantsId);
  const shoesRgb = findColor(SHOES_OPTIONS, appearance.shoesId);

  const tintTo = (
    idx: number,
    target: [number, number, number],
    origLum: number,
    refLum: number,
  ) => {
    const factor = Math.max(0.28, Math.min(1.55, origLum / Math.max(0.08, refLum)));
    d[idx] = Math.min(255, Math.round(target[0] * factor));
    d[idx + 1] = Math.min(255, Math.round(target[1] * factor));
    d[idx + 2] = Math.min(255, Math.round(target[2] * factor));
  };

  for (let y = 0; y < outH; y++) {
    const ny = y / outH;
    for (let x = 0; x < outW; x++) {
      const idx = (y * outW + x) * 4;
      const a = d[idx + 3];
      if (a < 20) continue;

      const r = d[idx], g = d[idx + 1], b = d[idx + 2];
      const [h, s, l] = rgbToHsl(r, g, b);

      // Preserve dark ink outlines & bright white eye sparkles!
      if (l < 0.16 || (s < 0.08 && l > 0.92)) continue;

      // 1. Emerald-Teal Jacket (torso band, hue 145..205)
      if (ny > 0.36 && ny < 0.72 && h >= 145 && h <= 205 && s > 0.18) {
        if (appearance.shirtId !== 'teal_tunic') {
          tintTo(idx, shirtRgb, l, 0.44);
        }
        continue;
      }

      // 2. Slate-Blue Pants (lower legs band, hue 195..245)
      if (ny >= 0.64 && ny < 0.86 && h >= 190 && h <= 245 && s > 0.12) {
        if (appearance.pantsId !== 'slate_jeans') {
          tintTo(idx, pantsRgb, l, 0.36);
        }
        continue;
      }

      // 3. Leather Boots (bottom band, warm brown hue 12..46)
      if (ny >= 0.76 && h >= 12 && h <= 48 && s > 0.16) {
        if (appearance.shoesId !== 'leather_boots') {
          tintTo(idx, shoesRgb, l, 0.40);
        }
        continue;
      }

      // 4. Head Zone: Skin vs Hair!
      if (ny < 0.49) {
        // Warm Peach Skin (high lightness, soft warm hue 12..38)
        if (l > 0.68 && h >= 10 && h <= 42 && s > 0.14 && s < 0.75) {
          if (appearance.skinId !== 'peach') {
            tintTo(idx, skinRgb, l, 0.80);
          }
          continue;
        }
        // Chestnut Hair (mid lightness 0.18..0.66, warm brown hue 10..46)
        if (h >= 8 && h <= 48 && s > 0.16 && l <= 0.68) {
          if (appearance.hairColorId !== 'brown') {
            tintTo(idx, hairRgb, l, 0.42);
          }
          continue;
        }
      }

      // 5. Hands / Neck Skin (outside head band)
      if (ny >= 0.49 && ny < 0.72 && l > 0.68 && h >= 10 && h <= 40 && s > 0.22 && s < 0.75) {
        if (appearance.skinId !== 'peach') {
          tintTo(idx, skinRgb, l, 0.80);
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  // Subtle painted accessories / facial hair overlays scaled cleanly to outW x outH!
  const sx = outW / 128;
  const sy = outH / 192;
  ctx.save();
  ctx.scale(sx, sy);

  const isFemale = appearance.gender === 'female';
  const [hr, hg, hb] = hairRgb;
  const hairCss = `rgb(${hr},${hg},${hb})`;

  // Male facial hair (Front & Side profiles)
  if (!isFemale && appearance.featureId !== 'none' && dir !== 'up') {
    ctx.fillStyle = hairCss;
    ctx.strokeStyle = 'rgba(24, 24, 27, 0.75)';
    ctx.lineWidth = 1.4;
    if (dir === 'down') {
      if (appearance.featureId === 'stubble') {
        ctx.globalAlpha = 0.42;
        ctx.beginPath();
        ctx.arc(64, 77, 13, 0.18 * Math.PI, 0.82 * Math.PI);
        ctx.fill();
        ctx.globalAlpha = 1;
      } else if (appearance.featureId === 'goatee') {
        ctx.beginPath();
        ctx.ellipse(64, 86, 7.5, 5.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (appearance.featureId === 'short_beard') {
        ctx.beginPath();
        ctx.arc(64, 75, 16, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.fill();
        ctx.stroke();
      } else if (appearance.featureId === 'full_beard') {
        ctx.beginPath();
        ctx.arc(64, 76, 19, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.fill();
        ctx.stroke();
      }
    } else {
      const bx = dir === 'left' ? 49 : 79;
      ctx.globalAlpha = appearance.featureId === 'stubble' ? 0.42 : 0.92;
      ctx.beginPath();
      ctx.ellipse(bx, 83, appearance.featureId === 'full_beard' ? 9 : 6, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  // Female features & accessories (Rosy Blush, Hair Ribbon, Gold Earrings, Star Hairclip)
  if (isFemale && appearance.featureId !== 'none') {
    if (appearance.featureId === 'lashes_blush' && dir === 'down') {
      ctx.fillStyle = 'rgba(244, 114, 182, 0.5)';
      ctx.beginPath();
      ctx.ellipse(47, 75, 6.5, 3.6, 0, 0, Math.PI * 2);
      ctx.ellipse(81, 75, 6.5, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (appearance.featureId === 'earrings' && dir !== 'up') {
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.4;
      if (dir === 'down') {
        ctx.beginPath();
        ctx.arc(38, 76, 3.6, 0, Math.PI * 2);
        ctx.arc(90, 76, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(dir === 'left' ? 66 : 62, 76, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (appearance.featureId === 'ribbon') {
      ctx.fillStyle = '#f43f5e';
      ctx.strokeStyle = '#881337';
      ctx.lineWidth = 1.6;
      const rx = dir === 'left' ? 76 : dir === 'right' ? 52 : 64;
      const ry = dir === 'up' ? 32 : 24;
      ctx.beginPath();
      ctx.ellipse(rx - 8, ry, 9, 5.5, -0.25, 0, Math.PI * 2);
      ctx.ellipse(rx + 8, ry, 9, 5.5, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(rx, ry, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (appearance.featureId === 'star_clip' && dir !== 'up') {
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.5;
      const cx = dir === 'left' ? 54 : dir === 'right' ? 74 : 84;
      ctx.beginPath();
      ctx.arc(cx, 48, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  ctx.restore();
  return canvas;
}

/**
 * Generates a crisp HD 768x96 (12 frames x 64x96: Down 0-2, Up 3-5, Left 6-8, Right 9-11)
 * animated spritesheet for Phaser 3 from the real painted anime turnaround sprites!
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

  const loaded = await Promise.all(dirs.map((d) => loadHeroBaseImage(appearance.gender, d)));

  dirs.forEach((dir, dIdx) => {
    const colored = renderRecoloredHeroCanvas(loaded[dIdx], appearance, dir, fw, fh);
    // 3 walk-cycle frames: 0=idle, 1=step-left (subtle hop & tilt), 2=step-right (subtle hop & counter-tilt)
    ([0, 1, 2] as const).forEach((step) => {
      const ox = (dIdx * 3 + step) * fw;
      ctx.save();
      // Soft sunlight ground shadow under boots
      ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
      ctx.beginPath();
      ctx.ellipse(ox + fw / 2, fh - 6, 17, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      const bobY = step === 0 ? 0 : -3;
      const tilt = step === 1 ? -0.045 : step === 2 ? 0.045 : 0;
      ctx.translate(ox + fw / 2, fh - 6 + bobY);
      ctx.rotate(tilt);
      ctx.drawImage(colored, -fw / 2, -fh + 6, fw, fh);
      ctx.restore();
    });
  });

  return canvas;
}

import type { PlayerAppearance } from './types';

export interface HeroPreset {
  id: string;
  gender: 'male' | 'female';
  sheetIndex: 1 | 2 | 3;
  name: string;
  skinLabel: string;
  outfitSummary: string;
}

export const HERO_PRESETS: HeroPreset[] = [
  {
    id: 'male_1',
    gender: 'male',
    sheetIndex: 1,
    name: 'Trailblazer',
    skinLabel: 'Fair',
    outfitSummary: 'Teal Jacket · Slate Jeans · Leather Boots',
  },
  {
    id: 'male_2',
    gender: 'male',
    sheetIndex: 2,
    name: 'Ranger',
    skinLabel: 'Tan',
    outfitSummary: 'Forest Vest · Amber Scarf · Trail Boots',
  },
  {
    id: 'male_3',
    gender: 'male',
    sheetIndex: 3,
    name: 'Vanguard',
    skinLabel: 'Deep',
    outfitSummary: 'Navy Wayfarer Coat · Leather Satchel · Boots',
  },
  {
    id: 'female_1',
    gender: 'female',
    sheetIndex: 1,
    name: 'Wayfinder',
    skinLabel: 'Fair',
    outfitSummary: 'Teal Jacket · Slate Jeans · Leather Boots',
  },
  {
    id: 'female_2',
    gender: 'female',
    sheetIndex: 2,
    name: 'Skylark',
    skinLabel: 'Tan',
    outfitSummary: 'Cobalt Tunic · Utility Belt · Laced Boots',
  },
  {
    id: 'female_3',
    gender: 'female',
    sheetIndex: 3,
    name: 'Solstice',
    skinLabel: 'Deep',
    outfitSummary: 'Crimson Vest · Braided Ponytail · Explorer Boots',
  },
];

export function createDefaultAppearance(gender: 'male' | 'female' = 'male'): PlayerAppearance {
  return {
    gender,
    skinId: '1',
    hairStyleId: gender === 'male' ? 'male_1' : 'female_1',
    hairColorId: 'default',
    featureId: 'none',
    shirtId: 'default',
    pantsId: 'default',
    shoesId: 'default',
  };
}

export function resolveHeroPreset(appearance?: PlayerAppearance): HeroPreset {
  if (!appearance) return HERO_PRESETS[0];
  const byId = HERO_PRESETS.find((p) => p.id === appearance.hairStyleId);
  if (byId) return byId;
  const idxNum = Number(appearance.skinId);
  if (idxNum === 1 || idxNum === 2 || idxNum === 3) {
    const byIdx = HERO_PRESETS.find(
      (p) => p.gender === appearance.gender && p.sheetIndex === idxNum,
    );
    if (byIdx) return byIdx;
  }
  return HERO_PRESETS.find((p) => p.gender === appearance.gender) ?? HERO_PRESETS[0];
}

export function getHeroSpriteUrl(
  gender: 'male' | 'female',
  sheetIndex: 1 | 2 | 3,
  dir: 'down' | 'up' | 'left' | 'right',
): string {
  return `/sprites/hero-${gender}-${sheetIndex}-${dir}.png?v=hd6`;
}

export function getHeroPortraitUrl(appearance?: PlayerAppearance): string {
  const preset = resolveHeroPreset(appearance);
  return `/sprites/portrait-hero-${preset.gender}-${preset.sheetIndex}.png?v=hd2`;
}

const heroCache = new Map<string, Promise<HTMLImageElement>>();

export function loadHeroSprite(
  gender: 'male' | 'female',
  sheetIndex: 1 | 2 | 3,
  dir: 'down' | 'up' | 'left' | 'right',
): Promise<HTMLImageElement> {
  const url = getHeroSpriteUrl(gender, sheetIndex, dir);
  const hit = heroCache.get(url);
  if (hit) return hit;
  const p = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
  heroCache.set(url, p);
  return p;
}

/**
 * Generates a crisp, 100% untouched HD 768x96 (12 frames x 64x96: Down 0-2, Up 3-5, Left 6-8, Right 9-11)
 * animated spritesheet for Phaser 3 from the chosen painted hero — ZERO pixel-hacking, ZERO glitches!
 */
export async function buildCustomPlayerSpritesheetAsync(
  appearance: PlayerAppearance,
): Promise<HTMLCanvasElement> {
  const preset = resolveHeroPreset(appearance);
  const fw = 64;
  const fh = 96;
  const canvas = document.createElement('canvas');
  canvas.width = fw * 12;
  canvas.height = fh;
  const ctx = canvas.getContext('2d')!;
  const dirs: Array<'down' | 'up' | 'left' | 'right'> = ['down', 'up', 'left', 'right'];

  const imgs = await Promise.all(
    dirs.map((dir) => loadHeroSprite(preset.gender, preset.sheetIndex, dir)),
  );

  dirs.forEach((_, dIdx) => {
    const img = imgs[dIdx];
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
      ctx.drawImage(img, -fw / 2, -fh + 5, fw, fh);
      ctx.restore();
    });
  });

  return canvas;
}

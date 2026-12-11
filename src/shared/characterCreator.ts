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

const spriteImgCache = new Map<string, Promise<HTMLImageElement>>();

function loadCachedImage(url: string): Promise<HTMLImageElement> {
  const hit = spriteImgCache.get(url);
  if (hit) return hit;
  const p = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
  spriteImgCache.set(url, p);
  return p;
}

export function loadHeroSprite(
  gender: 'male' | 'female',
  sheetIndex: 1 | 2 | 3,
  dir: 'down' | 'up' | 'left' | 'right',
): Promise<HTMLImageElement> {
  return loadCachedImage(getHeroSpriteUrl(gender, sheetIndex, dir));
}

export function getNpcSpriteUrl(
  npcId: number,
  dir: 'down' | 'up' | 'left' | 'right',
): string {
  const clamped = Math.max(1, Math.min(16, Math.round(npcId)));
  return `/sprites/npc-${clamped}-${dir}.png?v=hd4`;
}

/**
 * Shared articulated 12-frame (768x96: Down 0-2, Up 3-5, Left 6-8, Right 9-11)
 * HD animated spritesheet builder used by BOTH playable Heroes and all 12 Overworld NPCs!
 */
function renderDirectionalSpritesheet(imgs: HTMLImageElement[]): HTMLCanvasElement {
  const fw = 64;
  const fh = 96;
  const canvas = document.createElement('canvas');
  canvas.width = fw * 12;
  canvas.height = fh;
  const ctx = canvas.getContext('2d')!;
  const dirs: Array<'down' | 'up' | 'left' | 'right'> = ['down', 'up', 'left', 'right'];

  dirs.forEach((dir, dIdx) => {
    const img = imgs[dIdx];
    const sw = img.naturalWidth || 128;
    const sh = img.naturalHeight || 192;
    const splitRatio = 0.66;
    const sSplitY = Math.round(sh * splitRatio);
    const sLegH = sh - sSplitY;
    const dSplitY = Math.round((fh - 5) * splitRatio);
    const dLegH = (fh - 5) - dSplitY;
    const isSide = dir === 'left' || dir === 'right';

    ([0, 1, 2] as const).forEach((step) => {
      const ox = (dIdx * 3 + step) * fw;

      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
      ctx.beginPath();
      ctx.ellipse(ox + fw / 2, fh - 4, step === 0 ? 16 : 18, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (step === 0) {
        ctx.drawImage(img, ox, 0, fw, fh - 5);
        return;
      }

      const strideSign = step === 1 ? 1 : -1;
      const bodyBobY = -2.2;

      if (!isSide) {
        const halfSrcW = Math.floor(sw / 2);
        const halfDstW = fw / 2;
        const leftIsLifted = step === 1;

        const drawLegHalf = (isLeftHalf: boolean, lifted: boolean) => {
          const sx = isLeftHalf ? 0 : halfSrcW;
          const dx = ox + (isLeftHalf ? 0 : halfDstW);
          // Keep legs tucked naturally closer together during walk stride (no wide splay!)
          const inwardX = isLeftHalf ? 1.3 : -1.3;
          ctx.save();
          if (lifted) {
            ctx.filter = 'brightness(0.88)';
            ctx.translate(dx + halfDstW / 2 + inwardX, dSplitY - 1.8);
            ctx.rotate((isLeftHalf ? 1 : -1) * 0.022);
            ctx.drawImage(img, sx, sSplitY, halfSrcW, sLegH, -halfDstW / 2, -2.8, halfDstW, dLegH * 0.85);
          } else {
            ctx.translate(dx + halfDstW / 2 + inwardX * 0.6, dSplitY);
            ctx.rotate((isLeftHalf ? -1 : 1) * 0.015);
            ctx.drawImage(img, sx, sSplitY, halfSrcW, sLegH, -halfDstW / 2, 1.2, halfDstW, dLegH * 1.02);
          }
          ctx.restore();
        };

        if (leftIsLifted) {
          drawLegHalf(true, true);
          drawLegHalf(false, false);
        } else {
          drawLegHalf(false, true);
          drawLegHalf(true, false);
        }

        ctx.save();
        ctx.translate(ox + fw / 2, dSplitY + bodyBobY * 0.8);
        ctx.rotate(strideSign * 0.02);
        ctx.drawImage(img, 0, 0, sw, sSplitY + 4, -fw / 2, -dSplitY, fw, dSplitY + 2);
        ctx.restore();
      } else {
        const hipX = ox + fw / 2;
        const hipY = dSplitY - 1;
        const swingAngle = 0.16 * strideSign;

        ctx.save();
        ctx.filter = 'brightness(0.82)';
        ctx.translate(hipX - swingAngle * 4.5, hipY - 0.8);
        ctx.rotate(-swingAngle);
        ctx.drawImage(img, 0, sSplitY - 2, sw, sLegH + 2, -fw / 2, -1, fw, dLegH + 1);
        ctx.restore();

        ctx.save();
        ctx.translate(hipX + swingAngle * 4.5, hipY);
        ctx.rotate(swingAngle);
        ctx.drawImage(img, 0, sSplitY - 2, sw, sLegH + 2, -fw / 2, -1, fw, dLegH + 1);
        ctx.restore();

        const lean = dir === 'left' ? -0.02 : 0.02;
        ctx.save();
        ctx.translate(hipX, hipY + bodyBobY * 0.8);
        ctx.rotate(lean + strideSign * 0.015);
        ctx.drawImage(img, 0, 0, sw, sSplitY + 4, -fw / 2, -dSplitY + 1, fw, dSplitY + 2);
        ctx.restore();
      }
    });
  });

  return canvas;
}

export async function buildCustomPlayerSpritesheetAsync(
  appearance: PlayerAppearance,
): Promise<HTMLCanvasElement> {
  const preset = resolveHeroPreset(appearance);
  const dirs: Array<'down' | 'up' | 'left' | 'right'> = ['down', 'up', 'left', 'right'];
  const imgs = await Promise.all(
    dirs.map((dir) => loadHeroSprite(preset.gender, preset.sheetIndex, dir)),
  );
  return renderDirectionalSpritesheet(imgs);
}

const npcSheetCache = new Map<number, Promise<HTMLCanvasElement>>();

export function buildNpcSpritesheetAsync(npcId: number): Promise<HTMLCanvasElement> {
  const clamped = Math.max(1, Math.min(16, Math.round(npcId)));
  const hit = npcSheetCache.get(clamped);
  if (hit) return hit;
  const dirs: Array<'down' | 'up' | 'left' | 'right'> = ['down', 'up', 'left', 'right'];
  const p = Promise.all(
    dirs.map((dir) => loadCachedImage(getNpcSpriteUrl(clamped, dir))),
  ).then(renderDirectionalSpritesheet);
  npcSheetCache.set(clamped, p);
  return p;
}

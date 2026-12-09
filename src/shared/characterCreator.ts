import type { PlayerAppearance } from './types';

export interface SwatchOption {
  id: string;
  label: string;
  color: string;
  accent?: string;
}

export const SKIN_OPTIONS: SwatchOption[] = [
  { id: 'porcelain', label: 'Porcelain', color: '#fde2cc', accent: '#f3bfa0' },
  { id: 'peach', label: 'Warm Peach', color: '#f5c7a3', accent: '#dfa178' },
  { id: 'tan', label: 'Golden Tan', color: '#dda16f', accent: '#bd7e4c' },
  { id: 'chestnut', label: 'Chestnut', color: '#a86b42', accent: '#824d29' },
  { id: 'espresso', label: 'Espresso', color: '#6b3f26', accent: '#4a2917' },
];

export const HAIR_COLOR_OPTIONS: SwatchOption[] = [
  { id: 'black', label: 'Jet Black', color: '#1f2937', accent: '#4b5563' },
  { id: 'brown', label: 'Chestnut', color: '#6b3e26', accent: '#9a5b38' },
  { id: 'blonde', label: 'Golden Blonde', color: '#eab308', accent: '#fef08a' },
  { id: 'auburn', label: 'Copper Red', color: '#b45309', accent: '#f97316' },
  { id: 'silver', label: 'Silver Frost', color: '#94a3b8', accent: '#e2e8f0' },
];

export const MALE_HAIRSTYLES: Array<{ id: string; label: string }> = [
  { id: 'short_crop', label: 'Short Crop' },
  { id: 'spiky', label: 'Spiky Anime' },
  { id: 'messy', label: 'Messy Sweep' },
  { id: 'slick', label: 'Slick Back' },
  { id: 'curly', label: 'Curly Top' },
];

export const FEMALE_HAIRSTYLES: Array<{ id: string; label: string }> = [
  { id: 'long_straight', label: 'Long Straight' },
  { id: 'ponytail', label: 'High Ponytail' },
  { id: 'pigtails', label: 'Twin Pigtails' },
  { id: 'bob', label: 'Shoulder Bob' },
  { id: 'wavy', label: 'Wavy Cascade' },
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
  { id: 'lashes_blush', label: 'Lashes & Blush' },
  { id: 'ribbon', label: 'Hair Ribbon' },
  { id: 'earrings', label: 'Gold Earrings' },
  { id: 'star_clip', label: 'Star Hairclip' },
];

export const SHIRT_OPTIONS: SwatchOption[] = [
  { id: 'teal_tunic', label: 'Teal Tunic', color: '#0f766e', accent: '#99f6e4' },
  { id: 'navy_coat', label: 'Navy Coat', color: '#1e3a8a', accent: '#fef3c7' },
  { id: 'forest_vest', label: 'Forest Vest', color: '#15803d', accent: '#dcfce7' },
  { id: 'amber_hoodie', label: 'Amber Hoodie', color: '#d97706', accent: '#fef3c7' },
  { id: 'violet_jacket', label: 'Violet Jacket', color: '#6d28d9', accent: '#ede9fe' },
];

export const PANTS_OPTIONS: SwatchOption[] = [
  { id: 'slate_jeans', label: 'Slate Jeans', color: '#334155', accent: '#475569' },
  { id: 'charcoal_cargo', label: 'Charcoal Cargo', color: '#1f2937', accent: '#374151' },
  { id: 'khaki_trail', label: 'Khaki Trail', color: '#a16207', accent: '#ca8a04' },
  { id: 'midnight_denim', label: 'Midnight Denim', color: '#1e3a5f', accent: '#2563eb' },
  { id: 'emerald_leggings', label: 'Forest Trail', color: '#14532d', accent: '#166534' },
];

export const SHOES_OPTIONS: SwatchOption[] = [
  { id: 'leather_boots', label: 'Leather Boots', color: '#78350f', accent: '#b45309' },
  { id: 'white_sneakers', label: 'White Sneakers', color: '#f1f5f9', accent: '#94a3b8' },
  { id: 'charcoal_runners', label: 'Slate Runners', color: '#1e293b', accent: '#38bdf8' },
  { id: 'emerald_trail', label: 'Emerald Trail', color: '#065f46', accent: '#34d399' },
  { id: 'crimson_tops', label: 'Crimson Tops', color: '#991b1b', accent: '#f87171' },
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

function findSwatch(list: SwatchOption[], id: string): SwatchOption {
  return list.find((s) => s.id === id) ?? list[0];
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.stroke();
}

/**
 * Draws a single crisp 32x48 anime chibi character frame (no weird hat!) onto ctx at (ox, oy).
 * Used both for the live Character Creator preview and for the Phaser 3 overworld spritesheet.
 */
export function drawCustomCharacterFrame(
  ctx: CanvasRenderingContext2D,
  appearance: PlayerAppearance,
  dir: 'down' | 'up' | 'left' | 'right',
  step: 0 | 1 | 2,
  ox = 0,
  oy = 0,
) {
  const skin = findSwatch(SKIN_OPTIONS, appearance.skinId);
  const hair = findSwatch(HAIR_COLOR_OPTIONS, appearance.hairColorId);
  const shirt = findSwatch(SHIRT_OPTIONS, appearance.shirtId);
  const pants = findSwatch(PANTS_OPTIONS, appearance.pantsId);
  const shoes = findSwatch(SHOES_OPTIONS, appearance.shoesId);

  const isFemale = appearance.gender === 'female';
  const bob = step === 0 ? 0 : -1.5;
  const legL = step === 1 ? -2.4 : step === 2 ? 2.0 : 0;
  const legR = step === 1 ? 2.0 : step === 2 ? -2.4 : 0;
  const armL = step === 1 ? 2.0 : step === 2 ? -2.0 : 0;
  const armR = -armL;

  ctx.save();
  ctx.translate(ox, oy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // 1. Soft ground shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.36)';
  ctx.beginPath();
  ctx.ellipse(16, 43.5, 8.2, 3.0, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Long back hair layer (behind torso when facing down/side)
  if (
    dir !== 'up' &&
    (appearance.hairStyleId === 'long_straight' ||
      appearance.hairStyleId === 'wavy' ||
      appearance.hairStyleId === 'pigtails')
  ) {
    ctx.fillStyle = hair.color;
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 1.2;
    if (appearance.hairStyleId === 'pigtails') {
      // Twin pigtails hanging on sides
      drawRoundedRect(ctx, 5.2, 16 + bob, 4.2, 13, 2);
      drawRoundedRect(ctx, 22.6, 16 + bob, 4.2, 13, 2);
    } else if (appearance.hairStyleId === 'long_straight') {
      drawRoundedRect(ctx, 7.8, 16 + bob, 16.4, 15, 4);
    } else if (appearance.hairStyleId === 'wavy') {
      drawRoundedRect(ctx, 7.0, 16 + bob, 18.0, 16, 6);
    }
  }

  // 3. Legs & Pants
  ctx.fillStyle = pants.color;
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 1.1;
  drawRoundedRect(ctx, 11.2, 34.5 + legL * 0.4, 4.1, 7.8, 1.8);
  drawRoundedRect(ctx, 16.7, 34.5 + legR * 0.4, 4.1, 7.8, 1.8);

  // 4. Shoes
  ctx.fillStyle = shoes.color;
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(13.2, 42.6 + legL * 0.4, 2.8, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(18.8, 42.6 + legR * 0.4, 2.8, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 5. Arms (Sleeves + Skin hands)
  ctx.fillStyle = shirt.color;
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 1.1;
  drawRoundedRect(ctx, 7.4, 24.8 + bob + armL * 0.45, 3.4, 8.2, 1.6);
  drawRoundedRect(ctx, 21.2, 24.8 + bob + armR * 0.45, 3.4, 8.2, 1.6);
  ctx.fillStyle = skin.color;
  ctx.beginPath();
  ctx.arc(9.1, 32.8 + bob + armL * 0.45, 1.5, 0, Math.PI * 2);
  ctx.arc(22.9, 32.8 + bob + armR * 0.45, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // 6. Torso / Shirt / Jacket
  ctx.fillStyle = shirt.color;
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 1.25;
  const torsoW = isFemale ? 11.8 : 13.0;
  const torsoX = 16 - torsoW / 2;
  drawRoundedRect(ctx, torsoX, 24 + bob, torsoW, 12.2, 3.2);

  // Shirt accent trim / collar / inner tee
  ctx.fillStyle = shirt.accent ?? '#f8fafc';
  ctx.fillRect(13.4, 24.8 + bob, 5.2, 10.2);

  // Explorer backpack when walking UP
  if (dir === 'up') {
    ctx.fillStyle = '#92400e';
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 1.15;
    drawRoundedRect(ctx, 10.6, 25.4 + bob, 10.8, 9.2, 2.8);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(12.2, 27.6 + bob, 7.6, 2.0);
  }

  // 7. Chibi Head
  ctx.fillStyle = skin.color;
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.ellipse(16, 17.5 + bob, 8.0, 7.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 8. Face Details (Eyes, Blush, Beards, Earrings)
  if (dir === 'down') {
    // Expressive Anime Eyes
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.ellipse(12.7, 19.2 + bob, 1.5, 2.1, 0, 0, Math.PI * 2);
    ctx.ellipse(19.3, 19.2 + bob, 1.5, 2.1, 0, 0, Math.PI * 2);
    ctx.fill();
    // Eye highlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(12.2, 18.4 + bob, 0.7, 0, Math.PI * 2);
    ctx.arc(18.8, 18.4 + bob, 0.7, 0, Math.PI * 2);
    ctx.fill();

    // Subtle feminine eyelashes
    if (isFemale) {
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(10.6, 17.6 + bob);
      ctx.lineTo(11.6, 18.2 + bob);
      ctx.moveTo(21.4, 17.6 + bob);
      ctx.lineTo(20.4, 18.2 + bob);
      ctx.stroke();
    }

    // Cheek blush (extra bright if lashes_blush selected)
    ctx.fillStyle =
      isFemale && appearance.featureId === 'lashes_blush'
        ? 'rgba(244, 114, 182, 0.72)'
        : 'rgba(251, 146, 160, 0.42)';
    ctx.beginPath();
    ctx.ellipse(10.4, 21.4 + bob, 1.4, 0.8, 0, 0, Math.PI * 2);
    ctx.ellipse(21.6, 21.4 + bob, 1.4, 0.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Male facial hair features
    if (!isFemale && appearance.featureId !== 'none') {
      ctx.fillStyle = hair.color;
      if (appearance.featureId === 'stubble') {
        ctx.globalAlpha = 0.48;
        ctx.beginPath();
        ctx.arc(16, 22.8 + bob, 4.2, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.fill();
        ctx.globalAlpha = 1;
      } else if (appearance.featureId === 'goatee') {
        ctx.beginPath();
        ctx.ellipse(16, 23.8 + bob, 2.2, 1.6, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (appearance.featureId === 'short_beard') {
        ctx.beginPath();
        ctx.arc(16, 21.5 + bob, 5.2, 0.12 * Math.PI, 0.88 * Math.PI);
        ctx.fill();
      } else if (appearance.featureId === 'full_beard') {
        ctx.beginPath();
        ctx.arc(16, 21.8 + bob, 6.2, 0.06 * Math.PI, 0.94 * Math.PI);
        ctx.fill();
      }
    }

    // Female gold earrings
    if (isFemale && appearance.featureId === 'earrings') {
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.arc(8.1, 20.8 + bob, 1.3, 0, Math.PI * 2);
      ctx.arc(23.9, 20.8 + bob, 1.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (dir === 'left' || dir === 'right') {
    const isLeft = dir === 'left';
    const eyeX = isLeft ? 11.4 : 20.6;
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.ellipse(eyeX, 19.2 + bob, 1.4, 2.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(eyeX + (isLeft ? -0.4 : 0.4), 18.4 + bob, 0.65, 0, Math.PI * 2);
    ctx.fill();

    if (!isFemale && appearance.featureId !== 'none') {
      ctx.fillStyle = hair.color;
      const bx = isLeft ? 11.2 : 20.8;
      ctx.beginPath();
      ctx.ellipse(bx, 23.0 + bob, appearance.featureId === 'full_beard' ? 3.2 : 2.1, 1.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (isFemale && appearance.featureId === 'earrings') {
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(isLeft ? 16.5 : 15.5, 21.0 + bob, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 9. Hairstyles (Front, Back, Side — crisp & unmistakable!)
  ctx.fillStyle = hair.color;
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 1.25;

  if (dir === 'up') {
    // Full back of head hair
    ctx.beginPath();
    ctx.ellipse(16, 16.6 + bob, 8.6, 8.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (appearance.hairStyleId === 'long_straight' || appearance.hairStyleId === 'wavy') {
      drawRoundedRect(ctx, 8.2, 18 + bob, 15.6, 13.5, 4);
    } else if (appearance.hairStyleId === 'ponytail') {
      drawRoundedRect(ctx, 13.0, 15 + bob, 6.0, 13.5, 3);
    } else if (appearance.hairStyleId === 'pigtails') {
      drawRoundedRect(ctx, 5.2, 16 + bob, 4.4, 13, 2);
      drawRoundedRect(ctx, 22.4, 16 + bob, 4.4, 13, 2);
    } else if (appearance.hairStyleId === 'bob') {
      drawRoundedRect(ctx, 8.0, 17 + bob, 16.0, 7.5, 3);
    }
  } else {
    // Top hair crown
    ctx.beginPath();
    ctx.moveTo(7.4, 16.8 + bob);
    ctx.quadraticCurveTo(8.0, 8.2 + bob, 16, 8.2 + bob);
    ctx.quadraticCurveTo(24.0, 8.2 + bob, 24.6, 16.8 + bob);
    ctx.quadraticCurveTo(16, 13.8 + bob, 7.4, 16.8 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Style-specific silhouette accents
    if (appearance.hairStyleId === 'spiky') {
      ctx.beginPath();
      ctx.moveTo(9, 12 + bob);
      ctx.lineTo(12, 5.5 + bob);
      ctx.lineTo(15, 10 + bob);
      ctx.lineTo(17.5, 4.8 + bob);
      ctx.lineTo(20, 10.5 + bob);
      ctx.lineTo(23, 7.2 + bob);
      ctx.lineTo(23.5, 14 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (appearance.hairStyleId === 'messy') {
      ctx.beginPath();
      ctx.moveTo(8, 15 + bob);
      ctx.lineTo(13, 17.8 + bob);
      ctx.lineTo(16.5, 14.5 + bob);
      ctx.lineTo(20.5, 17.2 + bob);
      ctx.lineTo(24, 14 + bob);
      ctx.lineTo(22, 10 + bob);
      ctx.lineTo(10, 10 + bob);
      ctx.closePath();
      ctx.fill();
    } else if (appearance.hairStyleId === 'curly') {
      for (const [cx, cy] of [
        [10.5, 10.5],
        [14.2, 8.8],
        [18.0, 8.8],
        [21.5, 10.5],
      ]) {
        ctx.beginPath();
        ctx.arc(cx, cy + bob, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (appearance.hairStyleId === 'ponytail') {
      const px = dir === 'left' ? 23.5 : dir === 'right' ? 8.5 : 22.8;
      drawRoundedRect(ctx, px - 2.4, 9.5 + bob, 4.8, 10.5, 2.4);
    } else if (appearance.hairStyleId === 'bob') {
      drawRoundedRect(ctx, 6.8, 14 + bob, 3.4, 9.5, 1.7);
      drawRoundedRect(ctx, 21.8, 14 + bob, 3.4, 9.5, 1.7);
    }

    // Side back-of-head hair fill when facing left/right
    if (dir === 'left') {
      ctx.beginPath();
      ctx.ellipse(20.5, 16.8 + bob, 4.2, 6.0, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (dir === 'right') {
      ctx.beginPath();
      ctx.ellipse(11.5, 16.8 + bob, 4.2, 6.0, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hair sheen highlight
    ctx.strokeStyle = hair.accent ?? '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(11.5, 11.2 + bob);
    ctx.quadraticCurveTo(16, 9.6 + bob, 20.5, 11.2 + bob);
    ctx.stroke();
  }

  // 10. Female Hair Accessories (Ribbon or Star Clip!)
  if (isFemale && appearance.featureId === 'ribbon') {
    ctx.fillStyle = '#f43f5e';
    ctx.strokeStyle = '#881337';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.ellipse(21.2, 10.5 + bob, 3.0, 1.8, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(19.6, 11.2 + bob, 1.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (isFemale && appearance.featureId === 'star_clip') {
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(20.8, 11.8 + bob, 2.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

/** Generates a complete 384x48 (12 frames x 1 row) HTMLCanvasElement spritesheet for Phaser 3 */
export function buildCustomPlayerSpritesheet(appearance: PlayerAppearance): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 32 * 12;
  canvas.height = 48;
  const ctx = canvas.getContext('2d')!;
  const dirs: Array<'down' | 'up' | 'left' | 'right'> = ['down', 'up', 'left', 'right'];
  dirs.forEach((dir, dIdx) => {
    ([0, 1, 2] as const).forEach((step) => {
      drawCustomCharacterFrame(ctx, appearance, dir, step, (dIdx * 3 + step) * 32, 0);
    });
  });
  return canvas;
}

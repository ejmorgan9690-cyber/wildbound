import type { PlayerAppearance } from './types';

export interface SwatchOption {
  id: string;
  label: string;
  color: string;
  shade: string;
  highlight?: string;
}

export interface StyleOption {
  id: string;
  label: string;
}

export const SKIN_OPTIONS: SwatchOption[] = [
  { id: 'porcelain', label: 'Porcelain', color: '#fde4d2', shade: '#e9bfa5', highlight: '#fff3ea' },
  { id: 'peach', label: 'Warm Peach', color: '#f6c8a4', shade: '#d99e75', highlight: '#ffdec4' },
  { id: 'tan', label: 'Golden Tan', color: '#dca06e', shade: '#b87a4a', highlight: '#efb98a' },
  { id: 'chestnut', label: 'Chestnut', color: '#a5673f', shade: '#7d4928', highlight: '#be8057' },
  { id: 'espresso', label: 'Espresso', color: '#6b3e26', shade: '#492716', highlight: '#855338' },
];

export const HAIR_COLOR_OPTIONS: SwatchOption[] = [
  { id: 'black', label: 'Jet Black', color: '#262b36', shade: '#14171f', highlight: '#4b5563' },
  { id: 'brown', label: 'Chestnut', color: '#845032', shade: '#59331d', highlight: '#b0724c' },
  { id: 'blonde', label: 'Golden Blonde', color: '#e5b83b', shade: '#b5841d', highlight: '#fde68a' },
  { id: 'auburn', label: 'Copper Red', color: '#b54624', shade: '#7d2a12', highlight: '#ea7546' },
  { id: 'silver', label: 'Silver Frost', color: '#cbd5e1', shade: '#94a3b8', highlight: '#f8fafc' },
];

export const MALE_HAIRSTYLES: StyleOption[] = [
  { id: 'spiky', label: 'Spiky Anime' },
  { id: 'short_crop', label: 'Short Crop' },
  { id: 'messy', label: 'Side Sweep' },
  { id: 'slick', label: 'Slick Back' },
  { id: 'curly', label: 'Curly Top' },
];

export const FEMALE_HAIRSTYLES: StyleOption[] = [
  { id: 'ponytail', label: 'High Ponytail' },
  { id: 'long_straight', label: 'Long Straight' },
  { id: 'pigtails', label: 'Twin Pigtails' },
  { id: 'bob', label: 'Shoulder Bob' },
  { id: 'wavy', label: 'Wavy Cascade' },
];

export const MALE_FEATURES: StyleOption[] = [
  { id: 'none', label: 'Clean Shaven' },
  { id: 'stubble', label: 'Light Stubble' },
  { id: 'goatee', label: 'Goatee' },
  { id: 'short_beard', label: 'Short Beard' },
  { id: 'full_beard', label: 'Full Beard' },
];

export const FEMALE_FEATURES: StyleOption[] = [
  { id: 'none', label: 'Natural' },
  { id: 'lashes_blush', label: 'Lashes & Blush' },
  { id: 'ribbon', label: 'Hair Ribbon' },
  { id: 'earrings', label: 'Gold Earrings' },
  { id: 'star_clip', label: 'Star Hairclip' },
];

export const SHIRT_STYLE_OPTIONS: StyleOption[] = [
  { id: 'jacket', label: 'Explorer Jacket' },
  { id: 'short_tee', label: 'Short Sleeve' },
  { id: 'mid_sleeve', label: '3/4 Rolled' },
  { id: 'long_tunic', label: 'Long Sleeve' },
  { id: 'hoodie', label: 'Cozy Hoodie' },
];

export const SHIRT_COLOR_OPTIONS: SwatchOption[] = [
  { id: 'teal', label: 'Teal', color: '#2b8a88', shade: '#1b6060', highlight: '#5eead4' },
  { id: 'navy', label: 'Navy', color: '#24478f', shade: '#162d5e', highlight: '#60a5fa' },
  { id: 'forest', label: 'Forest', color: '#2d7a47', shade: '#1b522e', highlight: '#6ee7b7' },
  { id: 'amber', label: 'Amber', color: '#d97706', shade: '#9a4f04', highlight: '#fcd34d' },
  { id: 'violet', label: 'Violet', color: '#6d35b8', shade: '#481f80', highlight: '#c4b5fd' },
];

export const PANTS_STYLE_OPTIONS: StyleOption[] = [
  { id: 'jeans', label: 'Classic Jeans' },
  { id: 'shorts', label: 'Trail Shorts' },
  { id: 'cargo', label: 'Cargo Pants' },
  { id: 'joggers', label: 'Cuffed Joggers' },
  { id: 'skirt', label: 'Explorer Skirt' },
];

export const PANTS_COLOR_OPTIONS: SwatchOption[] = [
  { id: 'slate', label: 'Slate Blue', color: '#3b526b', shade: '#243547' },
  { id: 'charcoal', label: 'Charcoal', color: '#2f3540', shade: '#1b1f26' },
  { id: 'khaki', label: 'Khaki Tan', color: '#b0864f', shade: '#825e30' },
  { id: 'indigo', label: 'Deep Indigo', color: '#223a78', shade: '#14244d' },
  { id: 'forest', label: 'Olive Green', color: '#2e593c', shade: '#1c3a26' },
];

export const SHOES_STYLE_OPTIONS: StyleOption[] = [
  { id: 'boots', label: 'Tall Boots' },
  { id: 'sneakers', label: 'Tennis Shoes' },
  { id: 'sandals', label: 'Trail Sandals' },
  { id: 'hightops', label: 'High-Tops' },
  { id: 'loafers', label: 'Loafers' },
];

export const SHOES_COLOR_OPTIONS: SwatchOption[] = [
  { id: 'brown', label: 'Leather', color: '#8a5232', shade: '#5c331c' },
  { id: 'white', label: 'White', color: '#e2e8f0', shade: '#94a3b8' },
  { id: 'slate', label: 'Charcoal', color: '#2c3442', shade: '#161b24' },
  { id: 'emerald', label: 'Emerald', color: '#147a5b', shade: '#0b4f3a' },
  { id: 'crimson', label: 'Crimson', color: '#b52b37', shade: '#7a1922' },
];

export function createDefaultAppearance(gender: 'male' | 'female' = 'male'): PlayerAppearance {
  return {
    gender,
    skinId: 'peach',
    hairStyleId: gender === 'male' ? 'spiky' : 'ponytail',
    hairColorId: 'brown',
    featureId: gender === 'male' ? 'none' : 'lashes_blush',
    shirtId: 'jacket',
    shirtColorId: 'teal',
    pantsId: 'jeans',
    pantsColorId: 'slate',
    shoesId: 'boots',
    shoesColorId: 'brown',
  };
}

function findSwatch(list: SwatchOption[], id?: string): SwatchOption {
  return list.find((s) => s.id === id) ?? list[0];
}

const INK = '#2b1e17';

function rr(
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
 * Modular, zero-glitch HD 128x192 anime chibi character renderer!
 * Every layer (skin, hair, beard/features, shirt style+color, pants style+color,
 * shoe style+color, backpack) is drawn independently with crisp cel-shading and zero color bleed.
 */
export function drawHdCharacterFrame(
  ctx: CanvasRenderingContext2D,
  appearance: PlayerAppearance,
  dir: 'down' | 'up' | 'left' | 'right',
  step: 0 | 1 | 2 = 0,
) {
  const skin = findSwatch(SKIN_OPTIONS, appearance.skinId);
  const hair = findSwatch(HAIR_COLOR_OPTIONS, appearance.hairColorId);
  const shirtCol = findSwatch(SHIRT_COLOR_OPTIONS, appearance.shirtColorId);
  const pantsCol = findSwatch(PANTS_COLOR_OPTIONS, appearance.pantsColorId);
  const shoeCol = findSwatch(SHOES_COLOR_OPTIONS, appearance.shoesColorId);

  const isFemale = appearance.gender === 'female';
  const isSide = dir === 'left' || dir === 'right';
  const mirror = dir === 'right';

  const bobY = step === 0 ? 0 : -4;
  const legSwing = step === 1 ? 6 : step === 2 ? -6 : 0;
  const armSwing = -legSwing * 0.75;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;

  // Ground shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
  ctx.beginPath();
  ctx.ellipse(64, 182, 26, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mirror cleanly for right-facing side profile!
  if (mirror) {
    ctx.translate(128, 0);
    ctx.scale(-1, 1);
  }

  // =========================================================================
  // LAYER 1: BACK HAIR (behind torso & head for long/wavy/pigtails/ponytail)
  // =========================================================================
  if (dir !== 'up') {
    ctx.fillStyle = hair.shade;
    ctx.lineWidth = 2.6;
    if (appearance.hairStyleId === 'long_straight') {
      if (isSide) {
        rr(ctx, 56, 46 + bobY, 34, 72, 12);
      } else {
        rr(ctx, 27, 46 + bobY, 74, 70, 16);
      }
    } else if (appearance.hairStyleId === 'wavy') {
      ctx.beginPath();
      if (isSide) {
        ctx.moveTo(58, 44 + bobY);
        ctx.bezierCurveTo(96, 56 + bobY, 94, 88 + bobY, 84, 118 + bobY);
        ctx.lineTo(54, 114 + bobY);
      } else {
        ctx.moveTo(26, 48 + bobY);
        ctx.bezierCurveTo(16, 76 + bobY, 22, 102 + bobY, 30, 120 + bobY);
        ctx.lineTo(98, 120 + bobY);
        ctx.bezierCurveTo(106, 102 + bobY, 112, 76 + bobY, 102, 48 + bobY);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (appearance.hairStyleId === 'pigtails') {
      ctx.fillStyle = hair.color;
      if (isSide) {
        ctx.beginPath();
        ctx.ellipse(90, 68 + bobY, 13, 24, -0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.ellipse(22, 68 + bobY, 12, 24, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(106, 68 + bobY, 12, 24, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (appearance.hairStyleId === 'ponytail') {
      ctx.fillStyle = hair.color;
      if (isSide) {
        ctx.beginPath();
        ctx.moveTo(82, 34 + bobY);
        ctx.bezierCurveTo(112, 32 + bobY, 116, 68 + bobY, 102, 86 + bobY);
        ctx.bezierCurveTo(96, 72 + bobY, 88, 62 + bobY, 78, 52 + bobY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.ellipse(84, 34 + bobY, 14, 18, 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
  }

  // =========================================================================
  // LAYER 2: BACKPACK (Side profile sits behind torso!)
  // =========================================================================
  if (isSide) {
    ctx.fillStyle = '#8b5734';
    ctx.lineWidth = 2.6;
    rr(ctx, 72, 92 + bobY, 24, 38, 9);
    ctx.fillStyle = '#a86d42';
    rr(ctx, 76, 96 + bobY, 16, 15, 5);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(83, 107 + bobY, 5, 4);
  }

  // =========================================================================
  // LAYER 3: LEGS (Skin base) + PANTS STYLE + SHOES STYLE
  // =========================================================================
  const drawLeg = (lx: number, lyOff: number, isBackLeg = false) => {
    const legTop = 132 + bobY;
    const legBot = 174 + lyOff;
    const legW = isSide ? 16 : 15;

    // Bare skin leg base (visible with shorts, skirt, or sandals!)
    ctx.fillStyle = isBackLeg ? skin.shade : skin.color;
    ctx.lineWidth = 2.4;
    rr(ctx, lx - legW / 2, legTop, legW, legBot - legTop, 5);

    // Pants Style
    const pStyle = appearance.pantsId;
    ctx.fillStyle = isBackLeg ? pantsCol.shade : pantsCol.color;
    if (pStyle === 'jeans' || pStyle === 'cargo' || pStyle === 'joggers') {
      const pBot = pStyle === 'joggers' ? legBot - 8 : legBot - 4;
      rr(ctx, lx - legW / 2 - 1, legTop, legW + 2, pBot - legTop, 4);
      if (pStyle === 'cargo') {
        // Side cargo pocket detail
        ctx.fillStyle = pantsCol.shade;
        rr(ctx, lx - legW / 2 + 2, legTop + 14, legW - 4, 11, 2);
      } else if (pStyle === 'joggers') {
        // Tapered ankle cuff
        ctx.fillStyle = pantsCol.shade;
        rr(ctx, lx - legW / 2 + 1, pBot - 6, legW - 2, 7, 3);
      }
    } else if (pStyle === 'shorts') {
      rr(ctx, lx - legW / 2 - 1, legTop, legW + 2, 19, 4);
    }

    // Shoes Style
    const sStyle = appearance.shoesId;
    const footY = legBot - 2;
    ctx.lineWidth = 2.4;
    if (sStyle === 'boots') {
      ctx.fillStyle = isBackLeg ? shoeCol.shade : shoeCol.color;
      rr(ctx, lx - legW / 2 - 2, footY - 14, legW + 4, 18, 5);
      // Boot cuff rim
      ctx.fillStyle = shoeCol.shade;
      rr(ctx, lx - legW / 2 - 3, footY - 16, legW + 6, 6, 3);
    } else if (sStyle === 'hightops') {
      ctx.fillStyle = isBackLeg ? shoeCol.shade : shoeCol.color;
      rr(ctx, lx - legW / 2 - 2, footY - 11, legW + 4, 14, 4);
      // Crisp white sole
      ctx.fillStyle = '#f8fafc';
      rr(ctx, lx - legW / 2 - 2, footY + 1, legW + 4, 5, 2);
    } else if (sStyle === 'sneakers') {
      ctx.fillStyle = isBackLeg ? shoeCol.shade : shoeCol.color;
      rr(ctx, lx - legW / 2 - 2, footY - 6, legW + 5, 9, 4);
      // White athletic sole + lace stripe
      ctx.fillStyle = '#ffffff';
      rr(ctx, lx - legW / 2 - 2, footY + 1, legW + 5, 5, 2);
    } else if (sStyle === 'sandals') {
      // Flat sandal sole + straps showing bare skin foot!
      ctx.fillStyle = shoeCol.shade;
      rr(ctx, lx - legW / 2 - 2, footY + 2, legW + 4, 4, 2);
      ctx.fillStyle = shoeCol.color;
      ctx.fillRect(lx - legW / 2 - 1, footY - 3, legW + 2, 3);
      ctx.fillRect(lx - legW / 2, footY - 7, legW, 2.5);
    } else {
      // Loafers
      ctx.fillStyle = isBackLeg ? shoeCol.shade : shoeCol.color;
      rr(ctx, lx - legW / 2 - 2, footY - 5, legW + 4, 10, 5);
    }
  };

  if (isSide) {
    drawLeg(66 + legSwing * 0.65, -Math.abs(legSwing) * 0.25, true);
    drawLeg(60 - legSwing * 0.65, 0, false);
  } else {
    drawLeg(52, legSwing * 0.45, false);
    drawLeg(76, -legSwing * 0.45, false);
  }

  // Explorer Skirt overlay if pantsId === 'skirt'
  if (appearance.pantsId === 'skirt') {
    ctx.fillStyle = pantsCol.color;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    if (isSide) {
      ctx.moveTo(48, 128 + bobY);
      ctx.lineTo(78, 128 + bobY);
      ctx.lineTo(84, 152 + bobY);
      ctx.lineTo(42, 152 + bobY);
    } else {
      ctx.moveTo(43, 128 + bobY);
      ctx.lineTo(85, 128 + bobY);
      ctx.lineTo(92, 152 + bobY);
      ctx.lineTo(36, 152 + bobY);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Subtle skirt pleat lines
    ctx.strokeStyle = pantsCol.shade;
    ctx.lineWidth = 1.8;
    if (!isSide) {
      ctx.beginPath();
      ctx.moveTo(55, 132 + bobY); ctx.lineTo(52, 150 + bobY);
      ctx.moveTo(73, 132 + bobY); ctx.lineTo(76, 150 + bobY);
      ctx.stroke();
    }
    ctx.strokeStyle = INK;
  }

  // =========================================================================
  // LAYER 4: TORSO & ARMS (5 Distinct Shirt Styles + Bare Skin Sleeves!)
  // =========================================================================
  const drawArm = (ax: number, ayOff: number, isBackArm = false) => {
    const aTop = 96 + bobY;
    const aLen = 34;
    const aW = 12;
    // Bare skin arm & hand
    ctx.fillStyle = isBackArm ? skin.shade : skin.color;
    ctx.lineWidth = 2.4;
    rr(ctx, ax - aW / 2, aTop + ayOff, aW, aLen, 6);

    // Sleeve length based on shirtId!
    const sStyle = appearance.shirtId;
    const sleeveLen =
      sStyle === 'short_tee'
        ? 12
        : sStyle === 'mid_sleeve' || sStyle === 'jacket'
          ? 20
          : 27; // long_tunic & hoodie
    ctx.fillStyle = isBackArm ? shirtCol.shade : shirtCol.color;
    rr(ctx, ax - aW / 2 - 1, aTop + ayOff - 1, aW + 2, sleeveLen, 5);
    if (sStyle === 'mid_sleeve' || sStyle === 'jacket') {
      // Rolled cuff band
      ctx.fillStyle = shirtCol.highlight ?? shirtCol.shade;
      rr(ctx, ax - aW / 2 - 1.5, aTop + ayOff + sleeveLen - 5, aW + 3, 5, 2);
    }
  };

  if (isSide) {
    // Back arm behind torso
    drawArm(62 - armSwing * 0.5, 0, true);
  } else {
    drawArm(37, armSwing * 0.4, false);
    drawArm(91, -armSwing * 0.4, false);
  }

  // Main Torso
  const torsoW = isSide ? 30 : isFemale ? 40 : 44;
  const torsoX = 64 - torsoW / 2;
  ctx.fillStyle = shirtCol.color;
  ctx.lineWidth = 2.6;
  rr(ctx, torsoX, 92 + bobY, torsoW, 44, 10);

  // Shirt style details
  if (appearance.shirtId === 'jacket') {
    // Open adventurer jacket over crisp cream inner tunic + leather belt!
    if (dir === 'down') {
      ctx.fillStyle = '#fef7e6';
      rr(ctx, 54, 93 + bobY, 20, 41, 4);
      // Jacket lapels
      ctx.fillStyle = shirtCol.shade;
      ctx.fillRect(51, 94 + bobY, 4, 38);
      ctx.fillRect(73, 94 + bobY, 4, 38);
    } else if (isSide) {
      ctx.fillStyle = '#fef7e6';
      ctx.fillRect(49, 95 + bobY, 7, 38);
    }
    // Explorer waist belt
    ctx.fillStyle = '#6b3f26';
    rr(ctx, torsoX - 1, 126 + bobY, torsoW + 2, 7, 2);
    if (dir === 'down') {
      ctx.fillStyle = '#fbbf24';
      rr(ctx, 59, 125 + bobY, 10, 9, 2);
    }
  } else if (appearance.shirtId === 'hoodie') {
    // Cozy hoodie collar & front kangaroo pocket
    ctx.fillStyle = shirtCol.shade;
    rr(ctx, torsoX + 4, 90 + bobY, torsoW - 8, 9, 5);
    if (dir === 'down') {
      rr(ctx, 49, 118 + bobY, 30, 14, 5);
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(58, 99 + bobY); ctx.lineTo(58, 112 + bobY);
      ctx.moveTo(70, 99 + bobY); ctx.lineTo(70, 112 + bobY);
      ctx.stroke();
      ctx.strokeStyle = INK;
    }
  } else if (appearance.shirtId === 'long_tunic') {
    // Crisp v-neck collar trim
    if (dir === 'down') {
      ctx.fillStyle = shirtCol.highlight ?? '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(54, 92 + bobY);
      ctx.lineTo(64, 105 + bobY);
      ctx.lineTo(74, 92 + bobY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else {
    // Short sleeve / 3/4 sleeve crisp neckline trim
    if (dir === 'down') {
      ctx.fillStyle = skin.color;
      ctx.beginPath();
      ctx.arc(64, 92 + bobY, 9, 0, Math.PI);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Front arm in side view
  if (isSide) {
    drawArm(63 + armSwing * 0.5, 0, false);
  }

  // Explorer Backpack (Back view — fixed rich leather palette, never glitches!)
  if (dir === 'up') {
    ctx.fillStyle = '#8b5734';
    ctx.lineWidth = 2.6;
    rr(ctx, 44, 95 + bobY, 40, 38, 10);
    ctx.fillStyle = '#a86d42';
    rr(ctx, 48, 98 + bobY, 32, 16, 6);
    ctx.fillStyle = '#fbbf24';
    rr(ctx, 60, 111 + bobY, 8, 6, 2);
  }

  // =========================================================================
  // LAYER 5: NECK & CHIBI ANIME HEAD (100% Pure Skin Tone!)
  // =========================================================================
  ctx.fillStyle = skin.shade;
  ctx.lineWidth = 2.2;
  rr(ctx, 57, 84 + bobY, 14, 11, 4);

  // Cute ears
  ctx.fillStyle = skin.color;
  ctx.lineWidth = 2.4;
  if (!isSide) {
    ctx.beginPath();
    ctx.ellipse(31, 66 + bobY, 5.5, 7.5, 0, 0, Math.PI * 2);
    ctx.ellipse(97, 66 + bobY, 5.5, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Main Head Oval
  ctx.fillStyle = skin.color;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(64, 58 + bobY, 31, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // =========================================================================
  // LAYER 6: ANIME FACE + ALIGNED BEARDS / FEMALE FEATURES
  // =========================================================================
  if (dir === 'down') {
    // Expressive Glossy Anime Eyes
    const drawEye = (ex: number) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ex, 63 + bobY, 6.2, 7.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2d1f18';
      ctx.beginPath();
      ctx.ellipse(ex, 63.5 + bobY, 4.8, 6.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7c4d32';
      ctx.beginPath();
      ctx.arc(ex, 65.5 + bobY, 2.8, 0, Math.PI * 2);
      ctx.fill();
      // Glossy catchlights
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 1.8, 60.5 + bobY, 2.1, 0, Math.PI * 2);
      ctx.arc(ex + 1.8, 66.5 + bobY, 1.0, 0, Math.PI * 2);
      ctx.fill();
      // Upper eyelid lash arc
      ctx.strokeStyle = INK;
      ctx.lineWidth = isFemale ? 2.8 : 2.3;
      ctx.beginPath();
      ctx.arc(ex, 63 + bobY, 6.5, 1.15 * Math.PI, 1.85 * Math.PI);
      ctx.stroke();
    };
    drawEye(50);
    drawEye(78);

    // Subtle rosy cheeks
    ctx.fillStyle =
      isFemale && appearance.featureId === 'lashes_blush'
        ? 'rgba(244, 114, 182, 0.58)'
        : 'rgba(251, 146, 160, 0.34)';
    ctx.beginPath();
    ctx.ellipse(41, 71 + bobY, 5.2, 2.8, 0, 0, Math.PI * 2);
    ctx.ellipse(87, 71 + bobY, 5.2, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Friendly Anime Smile
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(64, 73 + bobY, 4.5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // Male Facial Hair (100% Aligned to the exact chin & jaw at y=74..88!)
    if (!isFemale && appearance.featureId !== 'none') {
      ctx.fillStyle = hair.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      if (appearance.featureId === 'stubble') {
        ctx.globalAlpha = 0.42;
        ctx.beginPath();
        ctx.arc(64, 67 + bobY, 21, 0.18 * Math.PI, 0.82 * Math.PI);
        ctx.fill();
        ctx.globalAlpha = 1;
      } else if (appearance.featureId === 'goatee') {
        ctx.beginPath();
        ctx.ellipse(64, 83 + bobY, 8.5, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (appearance.featureId === 'short_beard') {
        ctx.beginPath();
        ctx.arc(64, 65 + bobY, 23, 0.16 * Math.PI, 0.84 * Math.PI);
        ctx.quadraticCurveTo(64, 81 + bobY, 44, 76 + bobY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (appearance.featureId === 'full_beard') {
        ctx.beginPath();
        ctx.arc(64, 66 + bobY, 26, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.quadraticCurveTo(64, 82 + bobY, 39, 74 + bobY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    // Female Gold Earrings
    if (isFemale && appearance.featureId === 'earrings') {
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(31, 74 + bobY, 3.6, 0, Math.PI * 2);
      ctx.arc(97, 74 + bobY, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (isSide) {
    // Clean Side Profile Anime Eye (facing left; mirrored automatically for right!)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(45, 63 + bobY, 4.6, 7.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2d1f18';
    ctx.beginPath();
    ctx.ellipse(44, 63.5 + bobY, 3.4, 5.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(43, 60.5 + bobY, 1.7, 0, Math.PI * 2);
    ctx.fill();
    // Cute side smile
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(37, 74 + bobY);
    ctx.quadraticCurveTo(42, 76 + bobY, 46, 74 + bobY);
    ctx.stroke();

    // Side profile cheek blush
    ctx.fillStyle =
      isFemale && appearance.featureId === 'lashes_blush'
        ? 'rgba(244, 114, 182, 0.56)'
        : 'rgba(251, 146, 160, 0.34)';
    ctx.beginPath();
    ctx.ellipse(49, 71 + bobY, 4.5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Side profile male beard aligned to jaw!
    if (!isFemale && appearance.featureId !== 'none') {
      ctx.fillStyle = hair.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.globalAlpha = appearance.featureId === 'stubble' ? 0.42 : 1;
      ctx.beginPath();
      const bw = appearance.featureId === 'full_beard' ? 13 : appearance.featureId === 'short_beard' ? 10 : 7;
      ctx.ellipse(43, 81 + bobY, bw, 6.5, -0.15, 0, Math.PI * 2);
      ctx.fill();
      if (appearance.featureId !== 'stubble') ctx.stroke();
      ctx.globalAlpha = 1;
    }

    if (isFemale && appearance.featureId === 'earrings') {
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(65, 74 + bobY, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // =========================================================================
  // LAYER 7: CRISP ANIME HAIRSTYLES (Real Front, Back, Left, AND Right Shapes!)
  // =========================================================================
  ctx.fillStyle = hair.color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;

  if (dir === 'up') {
    // Full sculpted back-of-head hair (NEVER bald!)
    ctx.beginPath();
    ctx.ellipse(64, 54 + bobY, 33, 31, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Style-specific BACK silhouette!
    if (appearance.hairStyleId === 'spiky') {
      ctx.beginPath();
      ctx.moveTo(32, 46 + bobY);
      ctx.lineTo(24, 30 + bobY); ctx.lineTo(40, 32 + bobY);
      ctx.lineTo(44, 14 + bobY); ctx.lineTo(58, 25 + bobY);
      ctx.lineTo(68, 10 + bobY); ctx.lineTo(78, 25 + bobY);
      ctx.lineTo(94, 18 + bobY); ctx.lineTo(90, 34 + bobY);
      ctx.lineTo(104, 34 + bobY); ctx.lineTo(94, 52 + bobY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (appearance.hairStyleId === 'curly') {
      for (const [cx, cy, r] of [[40, 32, 12], [56, 24, 13], [73, 24, 13], [88, 32, 12], [35, 48, 10], [93, 48, 10]]) {
        ctx.beginPath();
        ctx.arc(cx, cy + bobY, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (appearance.hairStyleId === 'long_straight') {
      rr(ctx, 30, 56 + bobY, 68, 58, 14);
    } else if (appearance.hairStyleId === 'wavy') {
      ctx.beginPath();
      ctx.moveTo(30, 56 + bobY);
      ctx.bezierCurveTo(22, 82 + bobY, 28, 102 + bobY, 34, 118 + bobY);
      ctx.lineTo(94, 118 + bobY);
      ctx.bezierCurveTo(100, 102 + bobY, 106, 82 + bobY, 98, 56 + bobY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (appearance.hairStyleId === 'ponytail') {
      ctx.beginPath();
      ctx.ellipse(64, 70 + bobY, 15, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (appearance.hairStyleId === 'pigtails') {
      ctx.beginPath();
      ctx.ellipse(22, 68 + bobY, 12, 26, 0.2, 0, Math.PI * 2);
      ctx.ellipse(106, 68 + bobY, 12, 26, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (appearance.hairStyleId === 'bob') {
      rr(ctx, 29, 54 + bobY, 70, 36, 12);
    }
    // Hair shine arc on back of head
    ctx.strokeStyle = hair.highlight ?? '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(64, 52 + bobY, 20, 1.2 * Math.PI, 1.8 * Math.PI);
    ctx.stroke();
  } else {
    // Front or Side Hair Crown + Bangs!
    ctx.beginPath();
    if (isSide) {
      // Smooth anime side-profile hair covering the back & crown naturally!
      ctx.moveTo(32, 54 + bobY);
      ctx.quadraticCurveTo(32, 22 + bobY, 66, 22 + bobY);
      ctx.quadraticCurveTo(98, 22 + bobY, 98, 56 + bobY);
      ctx.quadraticCurveTo(98, 82 + bobY, 76, 88 + bobY);
      ctx.lineTo(66, 76 + bobY);
      ctx.lineTo(62, 64 + bobY);
      ctx.lineTo(54, 52 + bobY);
      ctx.lineTo(42, 56 + bobY);
      ctx.closePath();
    } else {
      // Front anime hair crown with natural bangs
      ctx.moveTo(30, 62 + bobY);
      ctx.quadraticCurveTo(28, 22 + bobY, 64, 22 + bobY);
      ctx.quadraticCurveTo(100, 22 + bobY, 98, 62 + bobY);
      ctx.lineTo(90, 52 + bobY);
      ctx.lineTo(80, 58 + bobY);
      ctx.lineTo(72, 46 + bobY);
      ctx.lineTo(62, 58 + bobY);
      ctx.lineTo(52, 46 + bobY);
      ctx.lineTo(42, 58 + bobY);
      ctx.closePath();
    }
    ctx.fill();
    ctx.stroke();

    // Style-specific Front/Side accents!
    if (appearance.hairStyleId === 'spiky') {
      ctx.beginPath();
      ctx.moveTo(36, 36 + bobY);
      ctx.lineTo(30, 18 + bobY); ctx.lineTo(48, 26 + bobY);
      ctx.lineTo(58, 10 + bobY); ctx.lineTo(70, 24 + bobY);
      ctx.lineTo(86, 12 + bobY); ctx.lineTo(86, 28 + bobY);
      ctx.lineTo(100, 24 + bobY); ctx.lineTo(92, 40 + bobY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (appearance.hairStyleId === 'messy') {
      // Swept side bangs
      ctx.beginPath();
      ctx.moveTo(34, 42 + bobY);
      ctx.quadraticCurveTo(58, 58 + bobY, 92, 44 + bobY);
      ctx.quadraticCurveTo(64, 34 + bobY, 34, 42 + bobY);
      ctx.fill();
      ctx.stroke();
    } else if (appearance.hairStyleId === 'slick') {
      // Swept-back forehead crest
      ctx.beginPath();
      ctx.ellipse(64, 30 + bobY, 28, 12, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (appearance.hairStyleId === 'curly') {
      for (const [cx, cy, r] of [[42, 30, 11], [58, 23, 12], [74, 24, 12], [88, 32, 11]]) {
        ctx.beginPath();
        ctx.arc(cx, cy + bobY, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (appearance.hairStyleId === 'bob' && !isSide) {
      rr(ctx, 25, 52 + bobY, 13, 34, 6);
      rr(ctx, 90, 52 + bobY, 13, 34, 6);
    }

    // Glossy anime hair sheen
    ctx.strokeStyle = hair.highlight ?? '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(64, 46 + bobY, 20, 1.22 * Math.PI, 1.78 * Math.PI);
    ctx.stroke();
  }

  // Female Hair Accessories (Ribbon or Star Clip!)
  if (isFemale && appearance.featureId === 'ribbon') {
    ctx.fillStyle = '#f43f5e';
    ctx.strokeStyle = '#881337';
    ctx.lineWidth = 2.0;
    const rx = isSide ? 76 : 82;
    const ry = dir === 'up' ? 36 + bobY : 28 + bobY;
    ctx.beginPath();
    ctx.ellipse(rx - 8, ry, 9, 5.5, -0.25, 0, Math.PI * 2);
    ctx.ellipse(rx + 8, ry, 9, 5.5, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rx, ry, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (isFemale && appearance.featureId === 'star_clip' && dir !== 'up') {
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1.8;
    const cx = isSide ? 54 : 84;
    ctx.beginPath();
    ctx.arc(cx, 44 + bobY, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Generates a crisp HD 768x96 (12 frames x 64x96: Down 0-2, Up 3-5, Left 6-8, Right 9-11)
 * zero-glitch custom character spritesheet for Phaser 3!
 */
export function buildCustomPlayerSpritesheetSync(
  appearance: PlayerAppearance,
): HTMLCanvasElement {
  const fw = 64;
  const fh = 96;
  const canvas = document.createElement('canvas');
  canvas.width = fw * 12;
  canvas.height = fh;
  const ctx = canvas.getContext('2d')!;
  const dirs: Array<'down' | 'up' | 'left' | 'right'> = ['down', 'up', 'left', 'right'];

  const tmp = document.createElement('canvas');
  tmp.width = 128;
  tmp.height = 192;
  const tctx = tmp.getContext('2d')!;

  dirs.forEach((dir, dIdx) => {
    ([0, 1, 2] as const).forEach((step) => {
      tctx.clearRect(0, 0, 128, 192);
      drawHdCharacterFrame(tctx, appearance, dir, step);
      ctx.drawImage(tmp, (dIdx * 3 + step) * fw, 0, fw, fh);
    });
  });

  return canvas;
}

export async function buildCustomPlayerSpritesheetAsync(
  appearance: PlayerAppearance,
): Promise<HTMLCanvasElement> {
  return buildCustomPlayerSpritesheetSync(appearance);
}

// Sprites whose source PNG artwork naturally faces RIGHT.
// All other species naturally face LEFT (or front-left).
// Visually verified across all 140 species so player (left) always faces RIGHT and enemy (right) always faces LEFT.
export const RIGHT_FACING_SPRITES = new Set<string>([
  'blazeling',
  'surgefang',
  'pebblit',
  'sparkit',
  'nibblefin',
  'fungaloo',
  'tinklet',
  'chirpuff',
  'rustling',
  'sandskink',
  'cactusk',
  'vialet',
  'reedstalk',
  'coralyn',
  'zapray',
  'anchorite',
  'rimeowl',
  'hailram',
  'shiverfin',
  'morphkin',
  'tidekin',
  'plasmaw',
  'grimveil',
  'relicore',
  'solarius',
  'thalassor',
  'torrenter',
  'briarclaw',
  'cindervulp',
  'runestag',
  'coralotl',
  'heronblade',
  // Early-zone common species whose source art faces RIGHT:
  'pipmouse',
  'twigsprout',
  'loamworm',
  'dewsnail',
  'pebblite',
  'bramblehare',
  'fieldlark',
  'mosshell',
  'cobblebug',
]);

// Species that have dedicated 3/4 over-the-shoulder battle back sprites (/sprites/<id>-back.png)
export const BACK_SPRITES = new Set<string>([
  'blazeling',
  'finspark',
  'bramblet',
  'zephyret',
  'dewgrub',
  'pebblit',
]);

export const SPRITE_VERSION = 'hd3';

export function getWildkinSpriteUrl(spriteKey: string): string {
  return `/sprites/${spriteKey}.png?v=${SPRITE_VERSION}`;
}

export function getPlayerBattleSprite(speciesId: string, spriteKey: string): { src: string; flip: boolean } {
  if (BACK_SPRITES.has(speciesId)) {
    return { src: `/sprites/${speciesId}-back.png?v=${SPRITE_VERSION}`, flip: false };
  }
  return { src: getWildkinSpriteUrl(spriteKey), flip: shouldFlipSprite(speciesId, 'right') };
}

export function shouldFlipSprite(speciesId: string, wantFacing: 'left' | 'right'): boolean {
  const naturallyRight = RIGHT_FACING_SPRITES.has(speciesId);
  return wantFacing === 'right' ? !naturallyRight : naturallyRight;
}

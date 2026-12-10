// Sprites whose source PNG artwork naturally faces RIGHT.
// All other species naturally face LEFT (or front-left).
export const RIGHT_FACING_SPRITES = new Set<string>([
  'blazeling',
  'surgefang',
  'canopyrex',
  'pebblit',
  'sparkit',
  'nibblefin',
  'fungaloo',
  'tinklet',
  'chirpuff',
  'stinglet',
  'mudhop',
  'cragmite',
  'flarebat',
  'rustling',
  'sandskink',
  'glimwisp',
  'cactusk',
  'boggart',
  'vialet',
  'reedstalk',
  'coralyn',
  'zapray',
  'anchorite',
  'galekite',
  'cubfrost',
  'rimeowl',
  'hailram',
  'shiverfin',
  'morphkin',
  'tidekin',
  'magmite',
  'plasmaw',
  'grimveil',
  'stardust',
  'relicore',
  'solarius',
  'thalassor',
  'kindlekit',
  'cinderam',
  'torrenter',
  'sproutlyn',
  'briarclaw',
  'cindervulp',
  'runestag',
  'coralotl',
  // Early-zone common species whose source art faces RIGHT:
  'pipmouse',
  'twigsprout',
  'loamworm',
  'dewsnail',
  'pebblite',
  'bramblehare',
  'fieldlark',
  'mosshell',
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

export const SPRITE_VERSION = 'hd2';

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

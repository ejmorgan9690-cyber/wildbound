export type ElementType =
  | 'Fire'
  | 'Water'
  | 'Grass'
  | 'Electric'
  | 'Wind'
  | 'Earth'
  | 'Ice'
  | 'Poison'
  | 'Metal'
  | 'Shadow'
  | 'Aether'
  | 'Fighting'
  | 'Normal';

export type MoveCategory = 'Physical' | 'Spirit' | 'Support';

export type StatusEffect =
  | 'None'
  | 'Scorched'
  | 'Chilled'
  | 'Jolted'
  | 'Toxified'
  | 'Drowsy';

export type StatKey = 'hp' | 'atk' | 'def' | 'spi' | 'res' | 'spd';

export interface BaseStats {
  hp: number;
  atk: number;
  def: number;
  spi: number;
  res: number;
  spd: number;
}

export interface MoveDef {
  id: string;
  name: string;
  element: ElementType;
  category: MoveCategory;
  power: number;
  accuracy: number;
  maxUses: number;
  priority?: number;
  highCrit?: boolean;
  description: string;
  statusEffect?: {
    type: Exclude<StatusEffect, 'None'>;
    chance: number;
  };
  statChange?: {
    target: 'self' | 'enemy';
    stat: Exclude<StatKey, 'hp'>;
    stages: number;
    chance: number;
  };
  healFraction?: number;
  drainFraction?: number;
  vfx:
    | 'impact'
    | 'bite'
    | 'peck'
    | 'slash'
    | 'beam'
    | 'burst'
    | 'wave'
    | 'spark'
    | 'leaf'
    | 'gust'
    | 'rock'
    | 'frost'
    | 'spore'
    | 'drain'
    | 'shadow'
    | 'buff';
}

export interface LearnsetEntry {
  level: number;
  moveId: string;
}

export interface EvolutionRule {
  targetSpeciesId: string;
  level?: number;
  shardItemId?: string;
}

export type RarityTier = 'Common' | 'Uncommon' | 'Rare' | 'Ultra Rare' | 'Starter' | 'Mythic';

export interface SpeciesDef {
  dexNumber: number;
  id: string;
  name: string;
  title: string;
  elements: [ElementType] | [ElementType, ElementType];
  baseStats: BaseStats;
  trait: {
    name: string;
    description: string;
  };
  catchRate: number;
  baseExpYield: number;
  learnset: LearnsetEntry[];
  evolution?: EvolutionRule;
  habitat: string;
  description: string;
  spriteKey: string;
  accentColor: string;
  implemented: boolean;
  isMythic?: boolean;
  rarity: RarityTier;
}

export interface MoveSlot {
  moveId: string;
  uses: number;
  maxUses: number;
}

export interface WildkinInstance {
  uid: string;
  speciesId: string;
  nickname?: string;
  level: number;
  exp: number;
  nextLevelExp: number;
  currentHp: number;
  maxHp: number;
  stats: BaseStats;
  ivs: BaseStats;
  mastery: BaseStats;
  moves: MoveSlot[];
  status: StatusEffect;
  isRadiant: boolean;
  bond: number;
  heldItemId?: string;
  caughtZone: string;
  /** Individual physical height (inches) & weight (pounds) rolled per specimen */
  heightIn?: number;
  weightLb?: number;
  sizeClass?: 'XS' | 'S' | 'M' | 'L' | 'XL';
}

export interface CaughtFish {
  uid: string;
  speciesId: string;
  weightLb: number;
  lengthIn: number;
  caughtZone: string;
  isTrophy: boolean;
}

export interface ItemDef {
  id: string;
  name: string;
  category: 'core' | 'medicine' | 'shard' | 'tool' | 'ore' | 'bait' | 'fruit' | 'mushroom';
  price: number;
  sellPrice?: number;
  minFishingLevel?: number;
  /** Minimum Wildkin level required to equip this held orchard fruit or battle mushroom */
  minEquipLevel?: number;
  /** HP percentage threshold (0..1) at which a Wildkin auto-eats this held fruit in battle */
  autoHealThreshold?: number;
  /** Whole-battle stat boosted when a Wildkin eats this held mushroom at battle start */
  battleBuffStat?: 'atk' | 'def' | 'spd' | 'crit';
  /** Fractional boost (e.g. 0.35 = +35% Atk/Def/Spd, or 0.25 = +25% Crit Chance) */
  battleBuffBonus?: number;
  description: string;
  catchMultiplier?: number;
  guaranteedCatch?: boolean;
  bonusElement?: ElementType;
  healAmount?: number;
  fullRestore?: boolean;
  curesStatus?: boolean;
  revive?: boolean;
  iconColor: string;
}

export interface InventorySlot {
  itemId: string;
  quantity: number;
}

export type MapId =
  | 'sunmeadow_village'
  | 'sunmeadow_home'
  | 'kael_home'
  | 'orin_cottage'
  | 'talia_cottage'
  | 'rowan_cottage'
  | 'fern_cottage'
  | 'pip_cottage'
  | 'sunmeadow_barn'
  | 'wayfarer_lab'
  | 'sanctuary_lodge'
  | 'healing_clinic'
  | 'outfitter_shop'
  | 'route_1'
  | 'orchard_trail'
  | 'sunmeadow_orchard'
  | 'orchard_cottage'
  | 'orchard_cider_house'
  | 'orchard_grower_cottage'
  | 'dewdrop_brook'
  | 'brook_cabin'
  | 'sunlit_clearing'
  | 'clearing_outpost'
  | 'glimmer_cavern'
  | 'elder_grove'
  | 'whispering_woods'
  | 'woods_hermit_cabin'
  | 'millbrook_town'
  | 'millbrook_sanctum'
  | 'millbrook_cottage'
  | 'rustcanyon_trail'
  | 'bogveil_marsh'
  | 'sunken_coast'
  | 'frostspire_pass'
  | 'cinderpeak_wastes'
  | 'astral_summit';

export type BattleBgType =
  | 'lab'
  | 'indoor'
  | 'sanctum'
  | 'meadow'
  | 'clearing'
  | 'woods'
  | 'cave'
  | 'canyon'
  | 'marsh'
  | 'coast'
  | 'frost'
  | 'volcano'
  | 'astral';

export interface PlayerAppearance {
  gender: 'male' | 'female';
  skinId: string;
  hairStyleId: string;
  hairColorId: string;
  featureId: string;
  shirtId: string;
  shirtColorId?: string;
  pantsId: string;
  pantsColorId?: string;
  shoesId: string;
  shoesColorId?: string;
}

export type TreasureMapTier = 'common' | 'uncommon' | 'rare' | 'mythic';

export interface OwnedTreasureMap {
  uid: string;
  tier: TreasureMapTier;
  spotId: string;
  foundIn: string;
}

export interface PlayerProgress {
  playerName: string;
  appearance?: PlayerAppearance;
  starterChosen: boolean;
  starterSpeciesId?: string;
  kaelStarterId?: string;
  mapId: MapId;
  tileX: number;
  tileY: number;
  facing: 'up' | 'down' | 'left' | 'right';
  gold: number;
  sigils: string[];
  defeatedTrainers: string[];
  defeatedMythics: string[];
  completedCutscenes: string[];
  collectedPickups: string[];
  visitedMaps: MapId[];
  /** Major towns & story Wayshrine obelisks discovered/attuned by approaching them */
  unlockedWaystones?: MapId[];
  party: WildkinInstance[];
  vault: WildkinInstance[];
  inventory: InventorySlot[];
  seenSpecies: string[];
  caughtSpecies: string[];
  expShareEnabled: boolean;
  lastCoreId: string;
  playTimeSeconds: number;
  soundEnabled: boolean;
  overworldMusicVolume: number;
  overworldMusicMuted: boolean;
  battleMusicVolume: number;
  battleMusicMuted: boolean;
  voiceVolume: number;
  voiceMuted: boolean;
  activeQuests: string[];
  completedQuests: string[];
  /** Current 0-based stage index for multi-stage mystery & clue quests */
  questStages: Record<string, number>;
  /** Hidden world clue spots & caches already uncovered */
  inspectedClues: string[];
  keyItems: string[];
  bagTier: 1 | 2 | 3 | 4;
  miningLevel: number;
  miningXp: number;
  fishingLevel: number;
  fishingXp: number;
  activeBaitId?: string;
  diggingLevel: number;
  diggingXp: number;
  harvestingLevel: number;
  harvestingXp: number;
  /** Unlocked by talking to Cidermaker Bramwell inside the Orchard Cider House */
  hasHarvestingSkill?: boolean;
  /** Total orchard fruits harvested from trees (used for Bramwell's Harvesting quest) */
  harvestedFruitsCount?: number;
  treasureMaps: OwnedTreasureMap[];
  treasuresDug: number;
  /** Individually sized caught fish (non-stacking because each fish has its own weight & length!) */
  caughtFish: CaughtFish[];
}

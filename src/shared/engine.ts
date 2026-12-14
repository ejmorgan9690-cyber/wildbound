import { MOVES } from './moves';
import { SHARD_EVOLUTIONS, SPECIES } from './species';
import { getTypeEffectiveness } from './elements';
import type {
  BaseStats,
  MoveDef,
  MoveSlot,
  PlayerProgress,
  RarityTier,
  SpeciesDef,
  WildkinInstance,
} from './types';

export function xpForLevel(level: number): number {
  return Math.floor(16 * Math.pow(level, 2.32));
}

export function calcStats(
  species: SpeciesDef,
  level: number,
  ivs: BaseStats,
  mastery: BaseStats,
): BaseStats {
  const baseHpOffset = Math.max(8, Math.round(species.baseStats.hp / 3.1));
  const hp =
    Math.floor(((2 * species.baseStats.hp + ivs.hp + Math.floor(mastery.hp / 2)) * level) / 50) +
    level +
    baseHpOffset;
  const calc = (base: number, iv: number, m: number) =>
    Math.floor(((2 * base + iv + Math.floor(m / 2)) * level) / 50) + Math.max(3, Math.round(base / 6.5));
  return {
    hp,
    atk: calc(species.baseStats.atk, ivs.atk, mastery.atk),
    def: calc(species.baseStats.def, ivs.def, mastery.def),
    spi: calc(species.baseStats.spi, ivs.spi, mastery.spi),
    res: calc(species.baseStats.res, ivs.res, mastery.res),
    spd: calc(species.baseStats.spd, ivs.spd, mastery.spd),
  };
}

/**
 * Computes realistic baseline height (inches) & weight (lbs) for a Wildkin species,
 * then rolls natural ±16% individual variation (preserving occasional XS/XL specimens).
 */
export function getSpeciesBaseMetrics(species: SpeciesDef): { baseHeightIn: number; baseWeightLb: number } {
  const bst =
    species.baseStats.hp +
    species.baseStats.atk +
    species.baseStats.def +
    species.baseStats.spi +
    species.baseStats.res +
    species.baseStats.spd;
  // Scale naturally from small ~14-24 in starters/critters up to ~68-96 in apex/mythics
  const sizeRatio = Math.max(0.15, (bst - 220) / 360);
  const baseHeightIn = Math.round(13 + sizeRatio * 56 + (species.isMythic ? 24 : 0));
  const heavyEl = species.elements.some((e) => e === 'Earth' || e === 'Metal' || e === 'Ice');
  const lightEl = species.elements.some((e) => e === 'Wind' || e === 'Aether' || e === 'Shadow');
  const density = heavyEl ? 1.48 : lightEl ? 0.68 : 1.0;
  const baseWeightLb = Number(
    Math.max(2.5, Math.pow(baseHeightIn / 12, 2.35) * 7.8 * density).toFixed(1),
  );
  return { baseHeightIn, baseWeightLb };
}

export function rollWildkinBodyMetrics(
  species: SpeciesDef,
  seedMult?: number,
): { heightIn: number; weightLb: number; sizeClass: 'XS' | 'S' | 'M' | 'L' | 'XL' } {
  const { baseHeightIn, baseWeightLb } = getSpeciesBaseMetrics(species);
  // Bell-curve roll around 1.0 (±18%) so most Wildkins are typical size with occasional XS/XL outliers
  const u = seedMult ?? (Math.random() + Math.random() + Math.random()) / 3;
  const mult = 0.82 + u * 0.36; // 0.82 .. 1.18
  const heightIn = Number(Math.max(6, baseHeightIn * mult).toFixed(1));
  const weightVariance = 0.94 + Math.random() * 0.12;
  const weightLb = Number(Math.max(1.2, baseWeightLb * Math.pow(mult, 1.8) * weightVariance).toFixed(1));
  const sizeClass: 'XS' | 'S' | 'M' | 'L' | 'XL' =
    mult <= 0.88 ? 'XS' : mult <= 0.95 ? 'S' : mult >= 1.12 ? 'XL' : mult >= 1.05 ? 'L' : 'M';
  return { heightIn, weightLb, sizeClass };
}

export function getWildkinBodyMetrics(kin: WildkinInstance): {
  heightIn: number;
  weightLb: number;
  sizeClass: 'XS' | 'S' | 'M' | 'L' | 'XL';
} {
  if (typeof kin.heightIn === 'number' && typeof kin.weightLb === 'number' && kin.sizeClass) {
    return { heightIn: kin.heightIn, weightLb: kin.weightLb, sizeClass: kin.sizeClass };
  }
  const sp = SPECIES[kin.speciesId];
  if (!sp) return { heightIn: 24, weightLb: 20, sizeClass: 'M' };
  // Deterministic fallback hash for legacy saved Wildkins so their size never flickers
  let h = 0;
  for (let i = 0; i < kin.uid.length; i++) h = (h * 31 + kin.uid.charCodeAt(i)) % 1000;
  return rollWildkinBodyMetrics(sp, (h % 100) / 100);
}

export function formatHeightFtIn(heightIn: number): string {
  const rounded = Math.round(heightIn);
  const ft = Math.floor(rounded / 12);
  const rem = rounded % 12;
  return ft > 0 ? `${ft}'${rem}"` : `${rem}"`;
}

/**
 * Tiered encounter odds for ultra-rare Aether-Touched Wildkins.
 * Rarer species carry correspondingly rarer Aether-Touched odds.
 */
export function getAetherTouchedOdds(rarity: RarityTier): number {
  switch (rarity) {
    case 'Mythic':
      return 4096;
    case 'Ultra Rare':
    case 'Starter':
      return 2048;
    case 'Rare':
      return 1024;
    case 'Common':
    case 'Uncommon':
    default:
      return 512;
  }
}

export function createWildkin(
  speciesId: string,
  level: number,
  caughtZone: string,
  forceAetherTouched = false,
): WildkinInstance {
  const species = SPECIES[speciesId];
  if (!species) throw new Error(`Unknown species: ${speciesId}`);

  const randIv = () => Math.floor(Math.random() * 16) + 8;
  const ivs: BaseStats = {
    hp: randIv(),
    atk: randIv(),
    def: randIv(),
    spi: randIv(),
    res: randIv(),
    spd: randIv(),
  };
  const mastery: BaseStats = { hp: 0, atk: 0, def: 0, spi: 0, res: 0, spd: 0 };
  const stats = calcStats(species, level, ivs, mastery);

  const learned = species.learnset
    .filter((entry) => entry.level <= level)
    .slice(-4);
  const moves: MoveSlot[] = learned.map((entry) => {
    const def = MOVES[entry.moveId];
    return { moveId: entry.moveId, uses: def.maxUses, maxUses: def.maxUses };
  });

  if (moves.length === 0) {
    const fallback = MOVES.tackle;
    moves.push({ moveId: 'tackle', uses: fallback.maxUses, maxUses: fallback.maxUses });
  }

  // Tiered Aether-Touched Starlight odds (1/512 Common -> 1/1024 Rare -> 1/2048 Ultra Rare -> 1/4096 Mythic)
  const isRadiant = forceAetherTouched || Math.random() < 1 / getAetherTouchedOdds(species.rarity);
  const body = rollWildkinBodyMetrics(species);

  return {
    uid: `wk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    speciesId,
    level,
    exp: 0,
    nextLevelExp: xpForLevel(level + 1) - xpForLevel(level),
    currentHp: stats.hp,
    maxHp: stats.hp,
    stats,
    ivs,
    mastery,
    moves,
    status: 'None',
    isRadiant,
    bond: 10,
    caughtZone,
    heightIn: body.heightIn,
    weightLb: body.weightLb,
    sizeClass: body.sizeClass,
  };
}

export function healWildkin(kin: WildkinInstance): WildkinInstance {
  return {
    ...kin,
    currentHp: kin.maxHp,
    status: 'None',
    moves: kin.moves.map((m) => ({ ...m, uses: m.maxUses })),
  };
}

export function getDisplayName(kin: WildkinInstance): string {
  return kin.nickname || SPECIES[kin.speciesId]?.name || kin.speciesId;
}

export interface DamageResult {
  damage: number;
  effectiveness: number;
  isCrit: boolean;
  missed: boolean;
}

export function computeDamage(
  attacker: WildkinInstance,
  defender: WildkinInstance,
  move: MoveDef,
  atkStage = 0,
  defStage = 0,
): DamageResult {
  if (Math.random() * 100 > move.accuracy) {
    return { damage: 0, effectiveness: 1, isCrit: false, missed: true };
  }
  if (move.category === 'Support' || move.power <= 0) {
    return { damage: 0, effectiveness: 1, isCrit: false, missed: false };
  }

  const atkSpecies = SPECIES[attacker.speciesId];
  const defSpecies = SPECIES[defender.speciesId];

  const stageMult = (stage: number) =>
    stage >= 0 ? (2 + stage) / 2 : 2 / (2 - stage);

  const atkStat =
    (move.category === 'Physical' ? attacker.stats.atk : attacker.stats.spi) *
    stageMult(atkStage);
  const defStat =
    (move.category === 'Physical' ? defender.stats.def : defender.stats.res) *
    stageMult(defStage);

  const stab = atkSpecies.elements.includes(move.element) ? 1.25 : 1.0;
  const effectiveness = getTypeEffectiveness(move.element, defSpecies.elements);

  // Passive trait boosts
  let traitMult = 1.0;
  const lowHp = attacker.currentHp / attacker.maxHp <= 0.35;
  if (lowHp && (atkSpecies.trait.name === 'Kindle Fleece' || atkSpecies.trait.name === 'Magma Core') && move.element === 'Fire') traitMult = 1.3;
  if (lowHp && atkSpecies.trait.name === 'Tide Surge' && move.element === 'Water') traitMult = 1.3;
  if (lowHp && atkSpecies.trait.name === 'Overgrowth' && move.element === 'Grass') traitMult = 1.3;
  if (atkSpecies.trait.name === 'Grit Paws' && move.category === 'Physical') traitMult = 1.1;
  if (atkSpecies.trait.name === 'Live Wire' && move.element === 'Electric') traitMult = 1.15;

  // Scorched reduces physical damage slightly
  const burnPenalty =
    attacker.status === 'Scorched' && move.category === 'Physical' ? 0.8 : 1.0;

  const hasShadowCrit = atkSpecies.trait.name === 'Shadow Play' && move.element === 'Shadow';
  const critChance = move.highCrit
    ? hasShadowCrit
      ? 0.25
      : 0.167
    : hasShadowCrit
      ? 0.14
      : 0.0625;
  const isCrit = Math.random() < critChance;
  const critMult = isCrit ? 1.5 : 1.0;

  const variance = 0.88 + Math.random() * 0.14;
  const statRatio = atkStat / Math.max(1, defStat);
  const base =
    (((2 * attacker.level) / 5 + 2) * move.power * statRatio) / 36 +
    Math.max(1, Math.round(1.5 * statRatio));
  const finalDamage = Math.max(
    1,
    Math.round(base * stab * effectiveness * traitMult * burnPenalty * critMult * variance),
  );

  return { damage: finalDamage, effectiveness, isCrit, missed: false };
}

export function estimateCatchChance(
  target: WildkinInstance,
  coreMultiplier: number,
  bonusElement?: string,
  guaranteedCatch = false,
): number {
  if (guaranteedCatch) return 1.0;
  const species = SPECIES[target.speciesId];
  const hpFactor = (3 * target.maxHp - 2 * target.currentHp) / (3 * target.maxHp);
  const statusBonus =
    target.status === 'Drowsy' || target.status === 'Chilled'
      ? 1.65
      : target.status !== 'None'
        ? 1.35
        : 1.0;
  const elemBonus =
    bonusElement && species.elements.includes(bonusElement as never) ? 1.85 : 1.0;

  const score = (species.catchRate / 255) * hpFactor * coreMultiplier * statusBonus * elemBonus;
  return Math.min(0.97, Math.max(0.04, score * 1.15));
}

export function computeCatchOutcome(
  target: WildkinInstance,
  coreMultiplier: number,
  bonusElement?: string,
  guaranteedCatch = false,
): { caught: boolean; shakes: number } {
  if (guaranteedCatch) return { caught: true, shakes: 3 };
  const catchProb = estimateCatchChance(target, coreMultiplier, bonusElement, guaranteedCatch);

  if (Math.random() < catchProb) {
    return { caught: true, shakes: 3 };
  }
  const shakes = Math.min(2, Math.floor(Math.random() * 3));
  return { caught: false, shakes };
}

export interface LevelUpSummary {
  updated: WildkinInstance;
  leveledUp: boolean;
  newLevel: number;
  learnedMoveNames: string[];
  pendingMoveIds: string[];
  pendingEvolutionTo?: string;
}

export function learnMoveOnWildkin(
  kin: WildkinInstance,
  moveId: string,
  replaceIndex?: number,
): WildkinInstance {
  const mDef = MOVES[moveId];
  if (!mDef) return kin;
  if (kin.moves.some((m) => m.moveId === moveId)) return kin;
  const slot: MoveSlot = { moveId, uses: mDef.maxUses, maxUses: mDef.maxUses };
  if (kin.moves.length < 4) {
    return { ...kin, moves: [...kin.moves, slot] };
  }
  if (replaceIndex !== undefined && replaceIndex >= 0 && replaceIndex < kin.moves.length) {
    const nextMoves = kin.moves.map((m, i) => (i === replaceIndex ? slot : m));
    return { ...kin, moves: nextMoves };
  }
  return kin;
}

export function getRelearnableMoves(kin: WildkinInstance): string[] {
  const sp = SPECIES[kin.speciesId];
  if (!sp) return [];
  const currentIds = new Set(kin.moves.map((m) => m.moveId));
  const seen = new Set<string>();
  const out: string[] = [];
  for (const entry of sp.learnset) {
    if (entry.level <= kin.level && !currentIds.has(entry.moveId) && !seen.has(entry.moveId) && MOVES[entry.moveId]) {
      seen.add(entry.moveId);
      out.push(entry.moveId);
    }
  }
  return out;
}

export interface EvolutionResult {
  updated: WildkinInstance;
  fromSpeciesId: string;
  toSpeciesId: string;
  evolvedFrom: string;
  evolvedTo: string;
  oldStats: BaseStats;
  newStats: BaseStats;
  learnedMoveNames: string[];
  pendingMoveIds: string[];
}

export function applyEvolution(kin: WildkinInstance, targetSpeciesId: string): EvolutionResult | null {
  const oldSp = SPECIES[kin.speciesId];
  const newSp = SPECIES[targetSpeciesId];
  if (!oldSp || !newSp) return null;

  const oldStats: BaseStats = { ...kin.stats };
  const newStats = calcStats(newSp, kin.level, kin.ivs, kin.mastery);
  const hpGain = Math.max(2, newStats.hp - kin.maxHp);

  let moves = [...kin.moves];
  const learnedMoveNames: string[] = [];
  const pendingMoveIds: string[] = [];

  for (const entry of newSp.learnset) {
    if (entry.level <= kin.level && !moves.some((m) => m.moveId === entry.moveId)) {
      const mDef = MOVES[entry.moveId];
      if (!mDef) continue;
      // Only offer signature/evolution-level moves (at or near current level, or if slots < 4)
      if (moves.length < 4) {
        moves = [...moves, { moveId: entry.moveId, uses: mDef.maxUses, maxUses: mDef.maxUses }];
        learnedMoveNames.push(mDef.name);
      } else if (entry.level === kin.level) {
        pendingMoveIds.push(entry.moveId);
      }
    }
  }

  // Preserve relative size class (XS/S/M/L/XL) when scaling up to evolved species body metrics!
  const seedFromClass =
    kin.sizeClass === 'XS' ? 0.1 : kin.sizeClass === 'S' ? 0.3 : kin.sizeClass === 'L' ? 0.72 : kin.sizeClass === 'XL' ? 0.92 : 0.5;
  const evolvedBody = rollWildkinBodyMetrics(newSp, seedFromClass);

  return {
    updated: {
      ...kin,
      speciesId: targetSpeciesId,
      maxHp: newStats.hp,
      currentHp: Math.min(newStats.hp, kin.currentHp + hpGain),
      stats: newStats,
      moves,
      heightIn: evolvedBody.heightIn,
      weightLb: evolvedBody.weightLb,
      sizeClass: evolvedBody.sizeClass,
    },
    fromSpeciesId: oldSp.id,
    toSpeciesId: newSp.id,
    evolvedFrom: oldSp.name,
    evolvedTo: newSp.name,
    oldStats,
    newStats,
    learnedMoveNames,
    pendingMoveIds,
  };
}

export function grantExp(kin: WildkinInstance, amount: number): LevelUpSummary {
  let current = { ...kin, exp: kin.exp + amount, bond: Math.min(100, kin.bond + 2) };
  let leveledUp = false;
  const learnedMoveNames: string[] = [];
  const pendingMoveIds: string[] = [];
  let pendingEvolutionTo: string | undefined;

  while (current.exp >= current.nextLevelExp && current.level < 100) {
    current.exp -= current.nextLevelExp;
    current.level += 1;
    leveledUp = true;

    const species = SPECIES[current.speciesId];
    // Award a little Mastery growth on level up!
    current.mastery = {
      hp: Math.min(40, current.mastery.hp + 1),
      atk: Math.min(40, current.mastery.atk + 1),
      def: Math.min(40, current.mastery.def + 1),
      spi: Math.min(40, current.mastery.spi + 1),
      res: Math.min(40, current.mastery.res + 1),
      spd: Math.min(40, current.mastery.spd + 1),
    };

    const newStats = calcStats(species, current.level, current.ivs, current.mastery);
    current.maxHp = newStats.hp;
    // Full heal + restore all move uses whenever a Wildkin levels up!
    current.currentHp = newStats.hp;
    current.moves = current.moves.map((m) => ({ ...m, uses: m.maxUses }));
    current.stats = newStats;
    current.nextLevelExp = xpForLevel(current.level + 1) - xpForLevel(current.level);

    // Check newly learned moves at this level
    for (const entry of species.learnset) {
      if (
        entry.level === current.level &&
        !current.moves.some((m) => m.moveId === entry.moveId) &&
        !pendingMoveIds.includes(entry.moveId)
      ) {
        const mDef = MOVES[entry.moveId];
        if (mDef) {
          const slot: MoveSlot = { moveId: entry.moveId, uses: mDef.maxUses, maxUses: mDef.maxUses };
          if (current.moves.length < 4) {
            current.moves = [...current.moves, slot];
            learnedMoveNames.push(mDef.name);
          } else {
            pendingMoveIds.push(entry.moveId);
          }
        }
      }
    }

    // Flag evolution trigger (executed in cinematic EvolutionOverlay after battle!)
    if (species.evolution?.level && current.level >= species.evolution.level) {
      if (SPECIES[species.evolution.targetSpeciesId]) {
        pendingEvolutionTo = species.evolution.targetSpeciesId;
      }
    }
  }

  return {
    updated: current,
    leveledUp,
    newLevel: current.level,
    learnedMoveNames,
    pendingMoveIds,
    pendingEvolutionTo,
  };
}

export function evolveWithShard(
  kin: WildkinInstance,
  shardItemId: string,
): EvolutionResult | null {
  const map = SHARD_EVOLUTIONS[kin.speciesId];
  const targetId = map?.[shardItemId];
  if (!targetId) return null;
  return applyEvolution(kin, targetId);
}

export const SAVE_STORAGE_KEY = 'wildbound_solara_save_v1';
export type SaveSlotId = 1 | 2 | 3;
export const SAVE_SLOT_IDS: readonly SaveSlotId[] = [1, 2, 3] as const;

function slotKey(slot: SaveSlotId): string {
  return `wildbound_solara_save_slot_${slot}`;
}

export function createInitialProgress(): PlayerProgress {
  return {
    playerName: 'Wayfarer',
    starterChosen: false,
    mapId: 'sunmeadow_village',
    tileX: 12,
    tileY: 14,
    facing: 'up',
    gold: 10,
    sigils: [],
    defeatedTrainers: [],
    defeatedMythics: [],
    completedCutscenes: [],
    collectedPickups: [],
    visitedMaps: ['sunmeadow_village'],
    party: [],
    vault: [],
    inventory: [
      { itemId: 'bind_core', quantity: 6 },
      { itemId: 'herb_tonic', quantity: 4 },
      { itemId: 'purity_salve', quantity: 2 },
    ],
    seenSpecies: [],
    caughtSpecies: [],
    expShareEnabled: false,
    lastCoreId: 'bind_core',
    playTimeSeconds: 0,
    soundEnabled: true,
    overworldMusicVolume: 0.45,
    overworldMusicMuted: false,
    battleMusicVolume: 0.38,
    battleMusicMuted: false,
    voiceVolume: 0.35,
    voiceMuted: true,
    activeQuests: [],
    completedQuests: [],
    questStages: {},
    inspectedClues: [],
    keyItems: ['heirloom_shard'],
    bagTier: 1,
    miningLevel: 1,
    miningXp: 0,
    fishingLevel: 1,
    fishingXp: 0,
    diggingLevel: 1,
    diggingXp: 0,
    harvestingLevel: 1,
    harvestingXp: 0,
    treasureMaps: [],
    treasuresDug: 0,
    caughtFish: [],
  };
}

function parseSavedProgress(raw: string | null): PlayerProgress | null {
  try {
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    if (!parsed || !parsed.mapId || !Array.isArray(parsed.party)) return null;
    const base = createInitialProgress();
    // Recalculate party & vault stats from current balance curve while preserving HP%
    const refreshStats = (list: WildkinInstance[]) =>
      list.map((kin) => {
        const sp = SPECIES[kin.speciesId];
        if (!sp) return kin;
        const freshStats = calcStats(sp, kin.level, kin.ivs, kin.mastery);
        const ratio = kin.maxHp > 0 ? kin.currentHp / kin.maxHp : 1;
        const metrics = getWildkinBodyMetrics(kin);
        return {
          ...kin,
          stats: freshStats,
          maxHp: freshStats.hp,
          currentHp: kin.currentHp <= 0 ? 0 : Math.max(1, Math.min(freshStats.hp, Math.round(freshStats.hp * ratio))),
          heightIn: metrics.heightIn,
          weightLb: metrics.weightLb,
          sizeClass: metrics.sizeClass,
        };
      });
    return {
      ...base,
      ...parsed,
      party: refreshStats(parsed.party),
      vault: Array.isArray(parsed.vault) ? refreshStats(parsed.vault) : [],
      defeatedMythics: Array.isArray(parsed.defeatedMythics) ? parsed.defeatedMythics : [],
      completedCutscenes: Array.isArray(parsed.completedCutscenes) ? parsed.completedCutscenes : [],
      visitedMaps: Array.isArray(parsed.visitedMaps) ? parsed.visitedMaps : [parsed.mapId],
      expShareEnabled: parsed.expShareEnabled ?? false,
      lastCoreId: parsed.lastCoreId ?? 'bind_core',
      overworldMusicVolume: typeof parsed.overworldMusicVolume === 'number' ? parsed.overworldMusicVolume : 0.45,
      overworldMusicMuted: parsed.overworldMusicMuted ?? false,
      battleMusicVolume: typeof parsed.battleMusicVolume === 'number' ? parsed.battleMusicVolume : 0.5,
      battleMusicMuted: parsed.battleMusicMuted ?? false,
      voiceVolume:
        typeof parsed.voiceVolume === 'number' && parsed.voiceVolume !== 0.95
          ? parsed.voiceVolume
          : 0.35,
      voiceMuted: parsed.voiceMuted ?? true,
      activeQuests: Array.isArray(parsed.activeQuests) ? parsed.activeQuests : [],
      completedQuests: Array.isArray(parsed.completedQuests) ? parsed.completedQuests : [],
      questStages:
        parsed.questStages && typeof parsed.questStages === 'object' ? parsed.questStages : {},
      inspectedClues: Array.isArray(parsed.inspectedClues) ? parsed.inspectedClues : [],
      keyItems: Array.isArray(parsed.keyItems) ? parsed.keyItems : [],
      bagTier:
        parsed.bagTier === 1 || parsed.bagTier === 2 || parsed.bagTier === 3 || parsed.bagTier === 4
          ? parsed.bagTier
          : 1,
      miningLevel: typeof parsed.miningLevel === 'number' && parsed.miningLevel >= 1 ? parsed.miningLevel : 1,
      miningXp: typeof parsed.miningXp === 'number' && parsed.miningXp >= 0 ? parsed.miningXp : 0,
      fishingLevel: typeof parsed.fishingLevel === 'number' && parsed.fishingLevel >= 1 ? parsed.fishingLevel : 1,
      fishingXp: typeof parsed.fishingXp === 'number' && parsed.fishingXp >= 0 ? parsed.fishingXp : 0,
      diggingLevel: typeof parsed.diggingLevel === 'number' && parsed.diggingLevel >= 1 ? parsed.diggingLevel : 1,
      diggingXp: typeof parsed.diggingXp === 'number' && parsed.diggingXp >= 0 ? parsed.diggingXp : 0,
      harvestingLevel: typeof parsed.harvestingLevel === 'number' && parsed.harvestingLevel >= 1 ? parsed.harvestingLevel : 1,
      harvestingXp: typeof parsed.harvestingXp === 'number' && parsed.harvestingXp >= 0 ? parsed.harvestingXp : 0,
      treasureMaps: Array.isArray(parsed.treasureMaps) ? parsed.treasureMaps : [],
      treasuresDug: typeof parsed.treasuresDug === 'number' && parsed.treasuresDug >= 0 ? parsed.treasuresDug : 0,
      caughtFish: Array.isArray(parsed.caughtFish) ? parsed.caughtFish : [],
    };
  } catch {
    return null;
  }
}

export function migrateLegacySave(): void {
  try {
    if (!localStorage.getItem(slotKey(1))) {
      const legacy = localStorage.getItem(SAVE_STORAGE_KEY);
      if (legacy && parseSavedProgress(legacy)) {
        localStorage.setItem(slotKey(1), legacy);
      }
    }
  } catch {
    // ignore storage errors
  }
}

export function loadSaveSlot(slot: SaveSlotId): PlayerProgress | null {
  try {
    migrateLegacySave();
    const loaded = parseSavedProgress(localStorage.getItem(slotKey(slot)));
    if (loaded && !localStorage.getItem(`wildbound_reset_ronan_slot_${slot}_v2`)) {
      localStorage.setItem(`wildbound_reset_ronan_slot_${slot}_v2`, '1');
      if (loaded.defeatedTrainers.includes('syndicate_ronan')) {
        loaded.defeatedTrainers = loaded.defeatedTrainers.filter((id) => id !== 'syndicate_ronan');
        if (!loaded.completedQuests.includes('story_orchard_lens')) {
          loaded.keyItems = loaded.keyItems.filter((k) => k !== 'sunpetal_lens');
        }
        saveProgressToSlot(slot, loaded);
      }
    }
    return loaded;
  } catch {
    return null;
  }
}

export function loadAllSaveSlots(): Record<SaveSlotId, PlayerProgress | null> {
  migrateLegacySave();
  return {
    1: loadSaveSlot(1),
    2: loadSaveSlot(2),
    3: loadSaveSlot(3),
  };
}

export function saveProgressToSlot(slot: SaveSlotId, progress: PlayerProgress): void {
  try {
    localStorage.setItem(slotKey(slot), JSON.stringify(progress));
  } catch {
    // ignore quota errors
  }
}

export function deleteSaveSlot(slot: SaveSlotId): void {
  try {
    localStorage.removeItem(slotKey(slot));
    if (slot === 1) {
      localStorage.removeItem(SAVE_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function loadProgress(): PlayerProgress | null {
  return loadSaveSlot(1);
}

export function saveProgress(progress: PlayerProgress): void {
  saveProgressToSlot(1, progress);
}

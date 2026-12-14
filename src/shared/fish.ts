import type { CaughtFish, InventorySlot, MapId } from './types';

export interface FishingRodStats {
  id: 'reed_rod' | 'willow_rod' | 'silverstream_rod' | 'tidecaller_rod' | 'grandmaster_rod';
  name: string;
  tier: 1 | 2 | 3 | 4 | 5;
  minFishingLevel: number;
  price: number;
  /** Catch-zone width multiplier in the reel-in minigame (wider = easier & calmer!) */
  zoneWidthBonus: number;
  /** Progress fill speed multiplier */
  reelSpeedMult: number;
  /** Bonus to Rare/Trophy fish weight & rare Wildkin bite odds */
  rarityBoost: number;
  accentHex: string;
}

export const FISHING_ROD_TIERS: FishingRodStats[] = [
  {
    id: 'reed_rod',
    name: 'Reed Fishing Rod',
    tier: 1,
    minFishingLevel: 1,
    price: 0,
    zoneWidthBonus: 0,
    reelSpeedMult: 1.0,
    rarityBoost: 0,
    accentHex: '#38bdf8',
  },
  {
    id: 'willow_rod',
    name: 'Willow Angler Rod',
    tier: 2,
    minFishingLevel: 15,
    price: 280,
    zoneWidthBonus: 0.18,
    reelSpeedMult: 1.15,
    rarityBoost: 0.15,
    accentHex: '#34d399',
  },
  {
    id: 'silverstream_rod',
    name: 'Silverstream Rod',
    tier: 3,
    minFishingLevel: 35,
    price: 950,
    zoneWidthBonus: 0.3,
    reelSpeedMult: 1.32,
    rarityBoost: 0.3,
    accentHex: '#60a5fa',
  },
  {
    id: 'tidecaller_rod',
    name: 'Sovereign Tidecaller Rod',
    tier: 4,
    minFishingLevel: 60,
    price: 2400,
    zoneWidthBonus: 0.42,
    reelSpeedMult: 1.48,
    rarityBoost: 0.48,
    accentHex: '#a855f7',
  },
  {
    id: 'grandmaster_rod',
    name: 'Grandmaster Aether Rod',
    tier: 5,
    minFishingLevel: 80,
    price: 4800,
    zoneWidthBonus: 0.55,
    reelSpeedMult: 1.65,
    rarityBoost: 0.7,
    accentHex: '#fbbf24',
  },
];

export interface FishingBaitStats {
  id: 'none' | 'river_worm' | 'honey_grub' | 'shimmer_lure' | 'aether_bait';
  name: string;
  /** Probability (0..1) of reeling in a real fish vs a Water Wildkin */
  fishChance: number;
  /** Extra Rare/Trophy fish & rare Wildkin boost */
  rarityBoost: number;
  tagline: string;
  accentHex: string;
}

export const FISHING_BAIT_DEFS: Record<FishingBaitStats['id'], FishingBaitStats> = {
  none: {
    id: 'none',
    name: 'Bare Hook (No Bait)',
    fishChance: 0.6,
    rarityBoost: 0,
    tagline: '60% Fish · 40% Wildkin',
    accentHex: '#94a3b8',
  },
  river_worm: {
    id: 'river_worm',
    name: 'River Worms',
    fishChance: 1.0,
    rarityBoost: 0.08,
    tagline: '100% Fish Only',
    accentHex: '#f97316',
  },
  honey_grub: {
    id: 'honey_grub',
    name: 'Honeyed Grub',
    fishChance: 0.75,
    rarityBoost: 0.22,
    tagline: '75% Fish · 25% Wildkin (+Rare/Trophy)',
    accentHex: '#fbbf24',
  },
  shimmer_lure: {
    id: 'shimmer_lure',
    name: 'Shimmer Lure',
    fishChance: 0.5,
    rarityBoost: 0.32,
    tagline: '50% Fish · 50% Wildkin (+Rare Odds)',
    accentHex: '#38bdf8',
  },
  aether_bait: {
    id: 'aether_bait',
    name: 'Aether Essence Bait',
    fishChance: 0.0,
    rarityBoost: 0.25,
    tagline: '100% Water Wildkin',
    accentHex: '#c084fc',
  },
};

export function hasAnyFishingRod(inventory: InventorySlot[]): boolean {
  return inventory.some(
    (s) =>
      s.quantity > 0 &&
      (s.itemId === 'reed_rod' ||
        s.itemId === 'willow_rod' ||
        s.itemId === 'silverstream_rod' ||
        s.itemId === 'tidecaller_rod' ||
        s.itemId === 'grandmaster_rod'),
  );
}

export function getBestFishingRod(inventory: InventorySlot[]): FishingRodStats {
  let best = FISHING_ROD_TIERS[0];
  for (const rod of FISHING_ROD_TIERS) {
    if (inventory.some((s) => s.itemId === rod.id && s.quantity > 0) && rod.tier > best.tier) {
      best = rod;
    }
  }
  return best;
}

export type FishRarity = 'Common' | 'Uncommon' | 'Rare' | 'Trophy Rare';

export interface FishSpeciesDef {
  id: string;
  name: string;
  rarity: FishRarity;
  minFishingLevel: number;
  /** Realistic real-world weight range in pounds */
  minWeightLb: number;
  typicalWeightLb: number;
  maxWeightLb: number;
  /** Threshold at or above which this catch is celebrated as a Trophy lunker */
  trophyWeightLb: number;
  /** Realistic real-world length range in inches */
  minLengthIn: number;
  maxLengthIn: number;
  /** Base sell value in Gold at typical weight (scales dynamically with weight!) */
  basePriceGold: number;
  accentColor: string;
  habitatNote: string;
  cookingNote: string;
  /** Optional map affinities (boosted weight in matching zones) */
  preferredMaps?: MapId[];
  weight: number;
}

export const FISH_SPECIES: Record<string, FishSpeciesDef> = {
  sunmeadow_minnow: {
    id: 'sunmeadow_minnow',
    name: 'Sunmeadow Minnow',
    rarity: 'Common',
    minFishingLevel: 1,
    minWeightLb: 0.1,
    typicalWeightLb: 0.25,
    maxWeightLb: 0.6,
    trophyWeightLb: 0.48,
    minLengthIn: 3.0,
    maxLengthIn: 6.5,
    basePriceGold: 8,
    accentColor: '#94a3b8',
    habitatNote: 'Shallow village ponds & clear brooks',
    cookingNote: 'Crisp pan-fried baitfish or light herb broth stock.',
    preferredMaps: ['sunmeadow_village', 'route_1', 'sunmeadow_orchard'],
    weight: 30,
  },
  brook_perch: {
    id: 'brook_perch',
    name: 'Brook Perch',
    rarity: 'Common',
    minFishingLevel: 1,
    minWeightLb: 0.4,
    typicalWeightLb: 1.0,
    maxWeightLb: 2.6,
    trophyWeightLb: 2.0,
    minLengthIn: 6.0,
    maxLengthIn: 13.5,
    basePriceGold: 16,
    accentColor: '#eab308',
    habitatNote: 'Reedy creek bends & meadow ponds',
    cookingNote: 'Sweet flaky white fillets prized in village chowders.',
    preferredMaps: ['sunmeadow_village', 'route_1', 'dewdrop_brook', 'sunmeadow_orchard'],
    weight: 28,
  },
  silver_trout: {
    id: 'silver_trout',
    name: 'Silver Trout',
    rarity: 'Common',
    minFishingLevel: 1,
    minWeightLb: 0.9,
    typicalWeightLb: 2.4,
    maxWeightLb: 6.8,
    trophyWeightLb: 5.0,
    minLengthIn: 10.0,
    maxLengthIn: 23.0,
    basePriceGold: 26,
    accentColor: '#38bdf8',
    habitatNote: 'Cool running brooks & mountain clearings',
    cookingNote: 'Delicate, nutty flavor when roasted over hearth coals with meadow herbs.',
    preferredMaps: ['dewdrop_brook', 'sunlit_clearing', 'whispering_woods', 'millbrook_town'],
    weight: 26,
  },
  largemouth_bass: {
    id: 'largemouth_bass',
    name: 'Largemouth Bass',
    rarity: 'Uncommon',
    minFishingLevel: 1,
    minWeightLb: 1.2,
    typicalWeightLb: 3.6,
    maxWeightLb: 11.4,
    trophyWeightLb: 8.5,
    minLengthIn: 11.0,
    maxLengthIn: 25.0,
    basePriceGold: 36,
    accentColor: '#22c55e',
    habitatNote: 'Lily-rimmed ponds, fallen logs & creek pools',
    cookingNote: 'Hearty fillets — a 10-pounder can feed a whole cottage table.',
    preferredMaps: ['sunmeadow_village', 'route_1', 'dewdrop_brook', 'elder_grove', 'bogveil_marsh'],
    weight: 22,
  },
  golden_carp: {
    id: 'golden_carp',
    name: 'Golden Carp',
    rarity: 'Uncommon',
    minFishingLevel: 2,
    minWeightLb: 2.0,
    typicalWeightLb: 5.8,
    maxWeightLb: 16.5,
    trophyWeightLb: 12.5,
    minLengthIn: 13.0,
    maxLengthIn: 29.0,
    basePriceGold: 48,
    accentColor: '#f59e0b',
    habitatNote: 'Quiet garden ponds & sanctuary waters',
    cookingNote: 'Rich golden scales treasured by merchants and herbal brewers alike.',
    preferredMaps: ['sunmeadow_village', 'sunmeadow_orchard', 'millbrook_town', 'elder_grove'],
    weight: 18,
  },
  river_pike: {
    id: 'river_pike',
    name: 'River Pike',
    rarity: 'Uncommon',
    minFishingLevel: 2,
    minWeightLb: 2.8,
    typicalWeightLb: 7.4,
    maxWeightLb: 21.5,
    trophyWeightLb: 16.0,
    minLengthIn: 18.0,
    maxLengthIn: 40.0,
    basePriceGold: 56,
    accentColor: '#10b981',
    habitatNote: 'Deep woodland streams & misty marshes',
    cookingNote: 'Lean, firm river fish often smoked for long trail rations.',
    preferredMaps: ['dewdrop_brook', 'whispering_woods', 'bogveil_marsh', 'sunlit_clearing'],
    weight: 16,
  },
  channel_catfish: {
    id: 'channel_catfish',
    name: 'Channel Catfish',
    rarity: 'Rare',
    minFishingLevel: 2,
    minWeightLb: 3.4,
    typicalWeightLb: 9.5,
    maxWeightLb: 32.0,
    trophyWeightLb: 23.0,
    minLengthIn: 16.0,
    maxLengthIn: 39.0,
    basePriceGold: 64,
    accentColor: '#64748b',
    habitatNote: 'Muddy creek bottoms, cavern lakes & marsh channels',
    cookingNote: 'Rich, savory bottom-feeder — monster 30-pounders are local legends.',
    preferredMaps: ['dewdrop_brook', 'glimmer_cavern', 'bogveil_marsh', 'rustcanyon_trail'],
    weight: 14,
  },
  crimson_salmon: {
    id: 'crimson_salmon',
    name: 'Crimson Salmon',
    rarity: 'Rare',
    minFishingLevel: 3,
    minWeightLb: 4.2,
    typicalWeightLb: 11.2,
    maxWeightLb: 28.5,
    trophyWeightLb: 21.0,
    minLengthIn: 20.0,
    maxLengthIn: 38.0,
    basePriceGold: 82,
    accentColor: '#fb7185',
    habitatNote: 'Fast highland rivers & frost-fed lakes',
    cookingNote: 'Vibrant rosy fillets prized for restorative stews and feast platters.',
    preferredMaps: ['sunlit_clearing', 'whispering_woods', 'millbrook_town', 'frostspire_pass'],
    weight: 12,
  },
  tidewater_snapper: {
    id: 'tidewater_snapper',
    name: 'Tidewater Snapper',
    rarity: 'Rare',
    minFishingLevel: 4,
    minWeightLb: 2.5,
    typicalWeightLb: 7.2,
    maxWeightLb: 19.5,
    trophyWeightLb: 14.5,
    minLengthIn: 14.0,
    maxLengthIn: 32.0,
    basePriceGold: 98,
    accentColor: '#f97316',
    habitatNote: 'Saltwater piers, reefs & coastal coves',
    cookingNote: 'Crisp ocean-sweet flesh sought after by coastal tavern chefs.',
    preferredMaps: ['sunken_coast', 'bogveil_marsh'],
    weight: 11,
  },
  solara_sturgeon: {
    id: 'solara_sturgeon',
    name: 'Solara Sturgeon',
    rarity: 'Trophy Rare',
    minFishingLevel: 5,
    minWeightLb: 14.0,
    typicalWeightLb: 30.0,
    maxWeightLb: 68.0,
    trophyWeightLb: 48.0,
    minLengthIn: 34.0,
    maxLengthIn: 72.0,
    basePriceGold: 165,
    accentColor: '#a78bfa',
    habitatNote: 'Ancient cavern lakes, deep coasts & glacial basins',
    cookingNote: 'Armored prehistoric river giant whose roe and oil brew master elixirs.',
    preferredMaps: ['glimmer_cavern', 'sunken_coast', 'frostspire_pass', 'elder_grove'],
    weight: 7,
  },
};

export const FISH_SPECIES_LIST: FishSpeciesDef[] = Object.values(FISH_SPECIES);

/**
 * Computes realistic merchant sell value scaled dynamically by species & caught weight!
 */
export function getFishSellPrice(fish: CaughtFish): number {
  const def = FISH_SPECIES[fish.speciesId];
  if (!def) return 10;
  const weightRatio = fish.weightLb / Math.max(0.1, def.typicalWeightLb);
  const scaled = def.basePriceGold * Math.pow(Math.max(0.45, weightRatio), 0.78);
  const trophyBonus = fish.isTrophy ? 1.35 : 1.0;
  return Math.max(5, Math.round(scaled * trophyBonus));
}

/**
 * Rolls a realistic caught fish species + right-skewed natural weight & length!
 * Most catches cluster around the realistic typical size, with rare exciting lunkers
 * (e.g., 10 lb Largemouth Bass or 30 lb Channel Catfish!).
 */
export function rollCaughtFish(
  mapId: MapId,
  fishingLevel: number,
  mapName: string,
  rarityBoost = 0,
): CaughtFish {
  const eligible = FISH_SPECIES_LIST.filter((f) => f.minFishingLevel <= Math.max(1, fishingLevel));
  const pool = eligible.length > 0 ? eligible : [FISH_SPECIES.sunmeadow_minnow];

  const weighted = pool.map((f) => {
    const habitatBoost = f.preferredMaps?.includes(mapId) ? 2.1 : 0.7;
    const rareBonus =
      rarityBoost > 0 && (f.rarity === 'Rare' || f.rarity === 'Trophy Rare')
        ? 1 + rarityBoost * 1.4
        : rarityBoost > 0 && f.rarity === 'Uncommon'
          ? 1 + rarityBoost * 0.6
          : 1;
    return { def: f, w: f.weight * habitatBoost * rareBonus };
  });
  const totalW = weighted.reduce((acc, e) => acc + e.w, 0);
  let r = Math.random() * totalW;
  let picked = weighted[0].def;
  for (const entry of weighted) {
    r -= entry.w;
    if (r <= 0) {
      picked = entry.def;
      break;
    }
  }

  // Right-skewed biological size roll:
  // Average of 3 uniforms nudged upward by fishing skill & rod/bait rarityBoost!
  const skillBonus = Math.min(0.18, (fishingLevel - 1) * 0.02 + rarityBoost * 0.14);
  const isMonsterRoll = Math.random() < 0.06 + skillBonus * 0.38;
  let t: number;
  if (isMonsterRoll) {
    t = 0.72 + Math.random() * 0.28;
  } else {
    const u = (Math.random() + Math.random() + Math.random()) / 3;
    // Skew towards smaller-to-typical real-world sizes
    t = Math.min(0.95, Math.pow(u, 1.35) + skillBonus * 0.5);
  }

  const rawWeight = picked.minWeightLb + (picked.maxWeightLb - picked.minWeightLb) * t;
  const weightLb = Number(rawWeight.toFixed(rawWeight < 2 ? 2 : 1));

  // Length correlates strongly with weight + tiny natural body-shape variance
  const lenT = Math.max(0, Math.min(1, Math.pow(t, 0.72) + (Math.random() - 0.5) * 0.08));
  const rawLen = picked.minLengthIn + (picked.maxLengthIn - picked.minLengthIn) * lenT;
  const lengthIn = Number(rawLen.toFixed(1));

  return {
    uid: `fish_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    speciesId: picked.id,
    weightLb,
    lengthIn,
    caughtZone: mapName,
    isTrophy: weightLb >= picked.trophyWeightLb,
  };
}

export function formatFishWeight(weightLb: number): string {
  return weightLb < 1 ? `${weightLb.toFixed(2)} lb` : `${weightLb.toFixed(1)} lb`;
}

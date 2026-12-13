import type { InventorySlot, MapId, OwnedTreasureMap, TreasureMapTier } from './types';

export interface TreasureTierMeta {
  tier: TreasureMapTier;
  name: string;
  shortLabel: string;
  stars: number;
  waxColor: string;
  badgeClass: string;
  accentHex: string;
  goldMin: number;
  goldMax: number;
  digXp: number;
  lootSummary: string;
}

export const TREASURE_TIER_META: Record<TreasureMapTier, TreasureTierMeta> = {
  common: {
    tier: 'common',
    name: 'Weathered Treasure Map',
    shortLabel: 'Tier I · Weathered',
    stars: 1,
    waxColor: '#78716c',
    badgeClass: 'bg-stone-700/80 text-stone-200 border-stone-500/60',
    accentHex: '#a8a29e',
    goldMin: 180,
    goldMax: 340,
    digXp: 45,
    lootSummary: '180–340G + field supplies, basic prisms, or surface ore',
  },
  uncommon: {
    tier: 'uncommon',
    name: 'Gilded Treasure Map',
    shortLabel: 'Tier II · Gilded',
    stars: 2,
    waxColor: '#d97706',
    badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/50',
    accentHex: '#f59e0b',
    goldMin: 440,
    goldMax: 760,
    digXp: 85,
    lootSummary: '440–760G + Gilded/Elemental Prisms, Silver Ore, Revival Dew, chance for Evolution Shards',
  },
  rare: {
    tier: 'rare',
    name: 'Ancient Treasure Map',
    shortLabel: 'Tier III · Ancient',
    stars: 3,
    waxColor: '#7c3aed',
    badgeClass: 'bg-violet-500/20 text-violet-200 border-violet-400/50',
    accentHex: '#a855f7',
    goldMin: 980,
    goldMax: 1520,
    digXp: 150,
    lootSummary: '980–1,520G + guaranteed Evolution Shard, Obsidian Prisms, Sun Quartz / Aetherite, Hyper Elixirs',
  },
  mythic: {
    tier: 'mythic',
    name: 'Sovereign Relic Map',
    shortLabel: 'Tier IV · Sovereign',
    stars: 4,
    waxColor: '#be123c',
    badgeClass: 'bg-rose-500/25 text-rose-200 border-rose-400/60',
    accentHex: '#fb7185',
    goldMin: 2150,
    goldMax: 3350,
    digXp: 250,
    lootSummary: '2,150–3,350G + guaranteed 2× Evolution Shards, Aetherite Ore, Obsidian Prisms, & high chance for a Sovereign Prism!',
  },
};

export interface TreasureDigSpot {
  id: string;
  mapId: MapId;
  x: number;
  y: number;
  regionClue: string;
  landmarkNote: string;
  /** Which tiers can roll this spot */
  tiers: TreasureMapTier[];
}

export const TREASURE_DIG_SPOTS: TreasureDigSpot[] = [
  // === Early & Mid Solara Spots ===
  {
    id: 'dig_village_wildflowers',
    mapId: 'sunmeadow_village',
    x: 4,
    y: 18,
    regionClue: 'Somewhere along the quiet wildflower edge of Sunmeadow Village...',
    landmarkNote: 'South of the blue supply shop, tucked near the southern treeline.',
    tiers: ['common', 'uncommon'],
  },
  {
    id: 'dig_route1_west_loop',
    mapId: 'route_1',
    x: 9,
    y: 16,
    regionClue: 'Sketched along the breezy meadow loops of Route 1: Dewdrop Trail...',
    landmarkNote: 'Just west of the western dirt trail, north of the crossroads.',
    tiers: ['common', 'uncommon'],
  },
  {
    id: 'dig_route1_brook_bank',
    mapId: 'route_1',
    x: 35,
    y: 30,
    regionClue: 'Tucked near the sparkling stream cutting across Dewdrop Trail...',
    landmarkNote: 'On the southern bank of Dewdrop Brook, between the center and eastern bridges.',
    tiers: ['common', 'uncommon'],
  },
  {
    id: 'dig_orchard_south',
    mapId: 'sunmeadow_orchard',
    x: 13,
    y: 20,
    regionClue: 'Hidden among the drifting petals of Blossom Orchard...',
    landmarkNote: 'Between the southern petal glades, south of the lower orchard dirt path.',
    tiers: ['common', 'uncommon'],
  },
  {
    id: 'dig_brook_north_bank',
    mapId: 'dewdrop_brook',
    x: 16,
    y: 4,
    regionClue: 'Marked beside the rushing creek inside Dewdrop Brook Hollow...',
    landmarkNote: 'On the quiet northern grassy bank just east of the creek.',
    tiers: ['common', 'uncommon', 'rare'],
  },
  {
    id: 'dig_clearing_east_pool',
    mapId: 'sunlit_clearing',
    x: 43,
    y: 16,
    regionClue: 'Inked beneath ancient pines somewhere in Sunlit Clearing...',
    landmarkNote: 'Right beside the southern rim of the elevated northeast reflection pool.',
    tiers: ['common', 'uncommon', 'rare'],
  },
  {
    id: 'dig_cavern_south_gallery',
    mapId: 'glimmer_cavern',
    x: 28,
    y: 28,
    regionClue: 'Chiseled from underground tunnels inside Glimmerstone Cavern...',
    landmarkNote: 'Along the southern crystal gallery east of Spelunker Kieran’s patrol.',
    tiers: ['uncommon', 'rare'],
  },
  {
    id: 'dig_elder_south_hollow',
    mapId: 'elder_grove',
    x: 20,
    y: 22,
    regionClue: 'Glowing fireflies drift over this spot inside Elder Moss Hollow...',
    landmarkNote: 'Right along the mossy trail south of the central Waystone shrine.',
    tiers: ['uncommon', 'rare'],
  },
  // === Mid-to-Late Solara Spots ===
  {
    id: 'dig_woods_west_glade',
    mapId: 'whispering_woods',
    x: 12,
    y: 31,
    regionClue: 'Lost beneath the towering canopy of Whispering Woods...',
    landmarkNote: 'Along the western dirt fork in the southern half of the woods.',
    tiers: ['common', 'uncommon', 'rare'],
  },
  {
    id: 'dig_millbrook_east',
    mapId: 'millbrook_town',
    x: 34,
    y: 18,
    regionClue: 'Marked near the breezy riverbank of Millbrook Town...',
    landmarkNote: 'On the quiet grassy north bank of Millbrook’s river, east of the twin waterwheels.',
    tiers: ['common', 'uncommon', 'rare'],
  },
  {
    id: 'dig_canyon_mesa',
    mapId: 'rustcanyon_trail',
    x: 35,
    y: 20,
    regionClue: 'Weathered by red dust somewhere along Rustcanyon Trail...',
    landmarkNote: 'Along the southeast corner of Redmesa’s Sandstone Bazaar plaza.',
    tiers: ['uncommon', 'rare', 'mythic'],
  },
  {
    id: 'dig_marsh_knoll',
    mapId: 'bogveil_marsh',
    x: 23,
    y: 22,
    regionClue: 'Half-sunk in swirling mist inside Bogveil Marsh...',
    landmarkNote: 'Along the southern lantern boardwalk between Mirehaven’s lotus lagoons.',
    tiers: ['uncommon', 'rare', 'mythic'],
  },
  // === Late & Endgame Solara Spots ===
  {
    id: 'dig_coast_tide_cove',
    mapId: 'sunken_coast',
    x: 33,
    y: 21,
    regionClue: 'Washed ashore on the sunlit sands of Sunken Coast...',
    landmarkNote: 'On the sandy harbor cove east of Tideport’s wooden pier.',
    tiers: ['rare', 'mythic'],
  },
  {
    id: 'dig_frost_glacier_rim',
    mapId: 'frostspire_pass',
    x: 29,
    y: 11,
    regionClue: 'Frozen beneath the aurora winds of Frostspire Pass...',
    landmarkNote: 'In the snow clearing just north of the eastern rim of Frosthearth’s frozen glacier lake.',
    tiers: ['rare', 'mythic'],
  },
  {
    id: 'dig_cinder_obsidian',
    mapId: 'cinderpeak_wastes',
    x: 28,
    y: 16,
    regionClue: 'Scorched by volcanic embers inside Cinderpeak & Eclipse Wastes...',
    landmarkNote: 'On the volcanic flagstones east of Emberforge’s central Waystone courtyard.',
    tiers: ['rare', 'mythic'],
  },
  {
    id: 'dig_astral_starfield',
    mapId: 'astral_summit',
    x: 16,
    y: 15,
    regionClue: 'Etched in stardust atop Astral Ruins & Celestial Summit...',
    landmarkNote: 'Along the western starlit flagstones overlooking the twin sky-waterfalls.',
    tiers: ['mythic'],
  },
];

export const DIG_SPOT_BY_ID: Record<string, TreasureDigSpot> = Object.fromEntries(
  TREASURE_DIG_SPOTS.map((s) => [s.id, s]),
);

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Roll a random Treasure Map tier weighted logically by zone/enemy level + Excavation skill!
 */
export function rollTreasureMapTier(contextLevel: number, diggingLevel = 1): TreasureMapTier {
  const bonus = Math.min(18, (diggingLevel - 1) * 1.5);
  let wCommon: number;
  let wUncommon: number;
  let wRare: number;
  let wMythic: number;

  if (contextLevel <= 8) {
    wCommon = Math.max(40, 68 - bonus);
    wUncommon = 24 + bonus * 0.55;
    wRare = 7 + bonus * 0.35;
    wMythic = 1 + bonus * 0.1;
  } else if (contextLevel <= 20) {
    wCommon = Math.max(22, 42 - bonus);
    wUncommon = 36 + bonus * 0.3;
    wRare = 17 + bonus * 0.5;
    wMythic = 5 + bonus * 0.2;
  } else if (contextLevel <= 35) {
    wCommon = Math.max(10, 22 - bonus * 0.6);
    wUncommon = 34;
    wRare = 31 + bonus * 0.35;
    wMythic = 13 + bonus * 0.25;
  } else {
    wCommon = 8;
    wUncommon = 24;
    wRare = 40;
    wMythic = 28 + bonus * 0.35;
  }

  const total = wCommon + wUncommon + wRare + wMythic;
  let r = Math.random() * total;
  if ((r -= wCommon) < 0) return 'common';
  if ((r -= wUncommon) < 0) return 'uncommon';
  if ((r -= wRare) < 0) return 'rare';
  return 'mythic';
}

export function createRandomTreasureMap(opts: {
  contextLevel: number;
  diggingLevel?: number;
  foundIn: string;
  visitedMaps?: MapId[];
  existingSpotIds?: string[];
  forcedTier?: TreasureMapTier;
}): OwnedTreasureMap {
  const tier = opts.forcedTier ?? rollTreasureMapTier(opts.contextLevel, opts.diggingLevel ?? 1);
  const existing = new Set(opts.existingSpotIds ?? []);
  const visited = new Set(opts.visitedMaps ?? []);

  const tierSpots = TREASURE_DIG_SPOTS.filter((s) => s.tiers.includes(tier));
  // Prefer spots not already held, and gently favor visited zones for lower tiers so early finds feel reachable!
  const unowned = tierSpots.filter((s) => !existing.has(s.id));
  const basePool = unowned.length > 0 ? unowned : tierSpots;
  const visitedPool = basePool.filter((s) => visited.has(s.mapId));
  const useVisited = visitedPool.length > 0 && (tier === 'common' ? Math.random() < 0.75 : tier === 'uncommon' ? Math.random() < 0.55 : Math.random() < 0.35);
  const chosen = pickRandom(useVisited ? visitedPool : basePool);

  return {
    uid: `tmap_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    tier,
    spotId: chosen.id,
    foundIn: opts.foundIn,
  };
}

export interface TreasureChestReward {
  tier: TreasureMapTier;
  gold: number;
  items: InventorySlot[];
  digXp: number;
  spotName: string;
}

/**
 * Roll tiered Buried Treasure Chest loot! Higher tiers strictly guarantee more Gold & rarer items.
 */
export function rollTreasureChestLoot(
  tier: TreasureMapTier,
  diggingLevel: number,
  spotName: string,
): TreasureChestReward {
  const meta = TREASURE_TIER_META[tier];
  const lvMult = 1 + Math.min(0.45, (diggingLevel - 1) * 0.03);
  const rawGold =
    meta.goldMin + Math.floor(Math.random() * (meta.goldMax - meta.goldMin + 1));
  const gold = Math.round(rawGold * lvMult);

  const itemsMap = new Map<string, number>();
  const addItem = (id: string, qty: number) => {
    itemsMap.set(id, (itemsMap.get(id) ?? 0) + qty);
  };

  const shards = ['ember_shard', 'tide_shard', 'volt_shard'];
  const elemPrisms = ['tide_core', 'dusk_core', 'terra_core'];

  if (tier === 'common') {
    // 1 guaranteed practical supply + 65% chance for a second bonus item
    const primaryRoll = Math.random();
    if (primaryRoll < 0.35) addItem('bind_core', 3);
    else if (primaryRoll < 0.65) addItem('super_tonic', 2);
    else if (primaryRoll < 0.85) addItem('copper_ore', 3);
    else addItem('iron_ore', 2);

    if (Math.random() < 0.65) {
      const bonusRoll = Math.random();
      if (bonusRoll < 0.45) addItem('herb_tonic', 3);
      else if (bonusRoll < 0.75) addItem('purity_salve', 2);
      else if (bonusRoll < 0.92) addItem('prime_core', 1);
      else addItem('revival_dew', 1);
    }
  } else if (tier === 'uncommon') {
    // Guaranteed 2 solid loot rolls + 50% chance for a 3rd rare drop (Evolution Shard / Silver Ore)
    addItem('prime_core', 2 + (Math.random() < 0.4 ? 1 : 0));
    addItem(pickRandom(elemPrisms), 2);

    const bonusRoll = Math.random();
    if (bonusRoll < 0.36) addItem(pickRandom(shards), 1);
    else if (bonusRoll < 0.68) addItem('silver_ore', 2);
    else addItem('revival_dew', 2);
  } else if (tier === 'rare') {
    // Guaranteed Evolution Shard + Obsidian Prisms + Hyper Elixirs + high-tier Ore!
    addItem(pickRandom(shards), 1);
    addItem('apex_core', 2 + (Math.random() < 0.45 ? 1 : 0));
    addItem('hyper_tonic', 2);
    if (Math.random() < 0.42 + diggingLevel * 0.015) {
      addItem('aetherite_ore', 1);
    } else {
      addItem('quartz_crystal', 2);
    }
    if (Math.random() < 0.45) addItem('revival_dew', 2);
  } else {
    // Mythic Sovereign Relic Map: Guaranteed jackpot haul every single time!
    const shardA = pickRandom(shards);
    const shardB = pickRandom(shards.filter((s) => s !== shardA));
    addItem(shardA, 1);
    addItem(shardB, 1);
    addItem('apex_core', 4);
    addItem('aetherite_ore', 2);
    addItem('hyper_tonic', 3);
    // High chance (45% + Digging Lv bonus) for a legendary 100%-catch Sovereign Prism!
    if (Math.random() < Math.min(0.8, 0.45 + diggingLevel * 0.02)) {
      addItem('relic_core', 1);
    } else {
      addItem('revival_dew', 3);
    }
  }

  const items: InventorySlot[] = Array.from(itemsMap.entries()).map(([itemId, quantity]) => ({
    itemId,
    quantity,
  }));

  return {
    tier,
    gold,
    items,
    digXp: meta.digXp,
    spotName,
  };
}

export function getCompassDirection(fromX: number, fromY: number, toX: number, toY: number): string {
  const dx = toX - fromX;
  const dy = toY - fromY;
  const ns = dy < 0 ? 'north' : dy > 0 ? 'south' : '';
  const ew = dx < 0 ? 'west' : dx > 0 ? 'east' : '';
  if (ns && ew) return `${ns}-${ew}`;
  return ns || ew || 'right here';
}

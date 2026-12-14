import type { ItemDef } from './types';

export const ITEMS: Record<string, ItemDef> = {
  bind_core: {
    id: 'bind_core', name: 'Aether Prism', category: 'core', price: 150,
    description: 'A faceted hexagonal crystal seal that resonates with wild Wildkins to form a bond.',
    catchMultiplier: 1.0, iconColor: '#38bdf8',
  },
  prime_core: {
    id: 'prime_core', name: 'Gilded Prism', category: 'core', price: 400,
    description: 'An engraved gold-ringed Aether Prism with 1.7x stronger harmonic resonance.',
    catchMultiplier: 1.7, iconColor: '#f59e0b',
  },
  apex_core: {
    id: 'apex_core', name: 'Obsidian Prism', category: 'core', price: 850,
    description: 'Master-cut obsidian crystal seal with 2.5x binding potency for rare Wildkins.',
    catchMultiplier: 2.5, iconColor: '#eab308',
  },
  tide_core: {
    id: 'tide_core', name: 'Tide Prism', category: 'core', price: 460,
    description: 'Ocean-attuned crystal seal with 2.4x potency on Water & Ice Wildkins.',
    catchMultiplier: 1.3, bonusElement: 'Water', iconColor: '#06b6d4',
  },
  dusk_core: {
    id: 'dusk_core', name: 'Eclipse Prism', category: 'core', price: 460,
    description: 'Twilight-cut crystal seal with 2.4x potency on Shadow & Poison Wildkins.',
    catchMultiplier: 1.3, bonusElement: 'Shadow', iconColor: '#818cf8',
  },
  terra_core: {
    id: 'terra_core', name: 'Quartz Prism', category: 'core', price: 480,
    description: 'Canyon-forged crystal seal with 2.4x potency on Earth & Metal Wildkins.',
    catchMultiplier: 1.3, bonusElement: 'Earth', iconColor: '#d97706',
  },
  relic_core: {
    id: 'relic_core', name: 'Sovereign Prism', category: 'core', price: 5000,
    description: 'An ancient star-cut Relic Prism — 100% guaranteed bond with any wild Wildkin, even Mythic Guardians!',
    catchMultiplier: 100, guaranteedCatch: true, iconColor: '#ec4899',
  },
  herb_tonic: {
    id: 'herb_tonic', name: 'Herb Tonic', category: 'medicine', price: 120,
    description: 'Fragrant Sunmeadow brew restoring 35 HP.',
    healAmount: 35, iconColor: '#4ade80',
  },
  super_tonic: {
    id: 'super_tonic', name: 'Super Tonic', category: 'medicine', price: 320,
    description: 'Concentrated sanctuary elixir restoring 90 HP.',
    healAmount: 90, iconColor: '#10b981',
  },
  hyper_tonic: {
    id: 'hyper_tonic', name: 'Hyper Elixir', category: 'medicine', price: 700,
    description: 'Restores 220 HP and cures all status ailments.',
    healAmount: 220, curesStatus: true, iconColor: '#22d3ee',
  },
  purity_salve: {
    id: 'purity_salve', name: 'Purity Salve', category: 'medicine', price: 180,
    description: 'Cures Scorched, Jolted, Toxified, Chilled, or Drowsy.',
    curesStatus: true, iconColor: '#f472b6',
  },
  revival_dew: {
    id: 'revival_dew', name: 'Revival Dew', category: 'medicine', price: 600,
    description: 'Revives a fainted Wildkin with half of its max HP.',
    revive: true, iconColor: '#fde047',
  },
  ember_shard: {
    id: 'ember_shard', name: 'Ember Shard', category: 'shard', price: 900,
    description: 'Volcanic crystal. Evolves Morphkin → Pyrekin!',
    iconColor: '#f97316',
  },
  tide_shard: {
    id: 'tide_shard', name: 'Tide Shard', category: 'shard', price: 900,
    description: 'Oceanic crystal. Evolves Morphkin → Tidekin!',
    iconColor: '#0ea5e9',
  },
  volt_shard: {
    id: 'volt_shard', name: 'Volt Shard', category: 'shard', price: 900,
    description: 'Storm crystal. Evolves Morphkin → Voltkin!',
    iconColor: '#eab308',
  },
  // === FIELD TOOLS ===
  reed_rod: {
    id: 'reed_rod', name: 'Reed Fishing Rod', category: 'tool', price: 0, minFishingLevel: 1,
    description: 'Starter fishing pole earned from Old Angler Finn. Stand next to any pond, brook, or shore to fish!',
    iconColor: '#38bdf8',
  },
  willow_rod: {
    id: 'willow_rod', name: 'Willow Angler Rod', category: 'tool', price: 280, minFishingLevel: 15,
    description: 'Supple willow rod (Req. Fishing Lv. 15 + Reed Rod). +18% wider reel zone & +15% Rare/Trophy bite odds.',
    iconColor: '#34d399',
  },
  silverstream_rod: {
    id: 'silverstream_rod', name: 'Silverstream Rod', category: 'tool', price: 950, minFishingLevel: 35,
    description: 'Silver-ringed river rod (Req. Fishing Lv. 35 + Reed Rod). +30% wider reel zone & +30% Rare/Trophy odds.',
    iconColor: '#60a5fa',
  },
  tidecaller_rod: {
    id: 'tidecaller_rod', name: 'Sovereign Tidecaller Rod', category: 'tool', price: 2400, minFishingLevel: 60,
    description: 'Masterwork Waystone-core rod (Req. Fishing Lv. 60 + Reed Rod). +42% wider reel zone & +48% Rare/Trophy odds!',
    iconColor: '#a855f7',
  },
  grandmaster_rod: {
    id: 'grandmaster_rod', name: 'Grandmaster Aether Rod', category: 'tool', price: 4800, minFishingLevel: 80,
    description: 'Legendary Solara angler rod (Req. Fishing Lv. 80 + Reed Rod). +55% wider reel zone & +70% Rare/Trophy odds!',
    iconColor: '#fbbf24',
  },
  // === ORCHARD HELD FRUITS (Equip on Wildkins — Auto-eaten in battle at low HP, zero turn cost!) ===
  crisp_sunapple: {
    id: 'crisp_sunapple', name: 'Crisp Sunapple', category: 'fruit', price: 60, sellPrice: 28,
    healAmount: 18, minEquipLevel: 1, autoHealThreshold: 0.5,
    description: 'Equip on a Wildkin (Lv. 1+). Automatically eaten in battle below 50% HP to restore 18 HP without using your turn!',
    iconColor: '#ef4444',
  },
  blossom_peach: {
    id: 'blossom_peach', name: 'Sweet Blossom Peach', category: 'fruit', price: 160, sellPrice: 75,
    healAmount: 40, minEquipLevel: 8, autoHealThreshold: 0.5,
    description: 'Equip on a Wildkin (Lv. 8+). Automatically eaten in battle below 50% HP to restore 40 HP without using your turn!',
    iconColor: '#f472b6',
  },
  golden_pear: {
    id: 'golden_pear', name: 'Golden Orchard Pear', category: 'fruit', price: 340, sellPrice: 160,
    healAmount: 75, minEquipLevel: 18, autoHealThreshold: 0.5,
    description: 'Equip on a Wildkin (Lv. 18+). Automatically eaten in battle below 50% HP to restore 75 HP without using your turn!',
    iconColor: '#facc15',
  },
  honeyed_sunfig: {
    id: 'honeyed_sunfig', name: 'Honeyed Sunfig', category: 'fruit', price: 680, sellPrice: 320,
    healAmount: 130, minEquipLevel: 30, autoHealThreshold: 0.45,
    description: 'Equip on a Wildkin (Lv. 30+). Automatically eaten in battle below 45% HP to restore 130 HP without using your turn!',
    iconColor: '#a855f7',
  },
  sovereign_starfruit: {
    id: 'sovereign_starfruit', name: 'Sovereign Starfruit', category: 'fruit', price: 1400, sellPrice: 650,
    healAmount: 240, minEquipLevel: 45, autoHealThreshold: 0.45,
    description: 'Equip on a Wildkin (Lv. 45+). Automatically eaten in battle below 45% HP to restore 240 HP without using your turn!',
    iconColor: '#fbbf24',
  },
  // === FISHING BAITS (Sold at Bait & Tackle Shops!) ===
  river_worm: {
    id: 'river_worm', name: 'River Worms', category: 'bait', price: 15, sellPrice: 7,
    description: '100% Fish Only — pure angling bait for reeling in fish, Trophy lunkers & Gold (0% Wildkin encounters).',
    iconColor: '#f97316',
  },
  honey_grub: {
    id: 'honey_grub', name: 'Honeyed Grub', category: 'bait', price: 30, sellPrice: 15,
    description: '75% Fish / 25% Wildkin — sweet meadow bait that boosts Rare & Trophy fish size odds.',
    iconColor: '#fbbf24',
  },
  shimmer_lure: {
    id: 'shimmer_lure', name: 'Shimmer Lure', category: 'bait', price: 45, sellPrice: 22,
    description: '50% Fish / 50% Wildkin — gleaming lure that attracts Rare species & Trophy catches.',
    iconColor: '#38bdf8',
  },
  aether_bait: {
    id: 'aether_bait', name: 'Aether Essence Bait', category: 'bait', price: 75, sellPrice: 35,
    description: '100% Water Wildkin — infused with Waystone Aether to draw aquatic Wildkins every single cast!',
    iconColor: '#c084fc',
  },
  iron_pickaxe: {
    id: 'iron_pickaxe', name: 'Guild Pickaxe', category: 'tool', price: 0,
    description: 'Mine gleaming Ore Veins across caves and rocky ledges! Levels up your Mining skill to uncover rarer ores.',
    iconColor: '#94a3b8',
  },
  iron_shovel: {
    id: 'iron_shovel', name: 'Relic-Hunter’s Shovel', category: 'tool', price: 0,
    description: 'Tempered obsidian-edged spade for unearthing buried Treasure Chests marked on Treasure Maps! Stand on the exact ✕ and dig (or press G). Levels up Excavation.',
    iconColor: '#f59e0b',
  },
  // === MINEABLE ORES (Sell at Merchants or deliver for Quests!) ===
  copper_ore: {
    id: 'copper_ore', name: 'Copper Ore', category: 'ore', price: 70, sellPrice: 35,
    description: 'Warm russet ore mined from surface ledges and early caverns. Sells cleanly to merchants or blacksmiths.',
    iconColor: '#d97706',
  },
  iron_ore: {
    id: 'iron_ore', name: 'Iron Ore', category: 'ore', price: 130, sellPrice: 65,
    description: 'Sturdy grey iron chunk prized by Solara’s toolmakers. Found in deeper caverns and rocky trails.',
    iconColor: '#94a3b8',
  },
  silver_ore: {
    id: 'silver_ore', name: 'Silver Ore', category: 'ore', price: 250, sellPrice: 125,
    description: 'Lustrous silver vein ore uncovered by experienced miners (Mining Lv. 3+).',
    iconColor: '#e2e8f0',
  },
  quartz_crystal: {
    id: 'quartz_crystal', name: 'Sun Quartz', category: 'ore', price: 360, sellPrice: 180,
    description: 'Radiant golden crystal humming with faint Waystone warmth (Mining Lv. 5+).',
    iconColor: '#fbbf24',
  },
  aetherite_ore: {
    id: 'aetherite_ore', name: 'Aetherite Ore', category: 'ore', price: 680, sellPrice: 340,
    description: 'Ultra-rare violet-cyan mineral infused with pure Leyline Aether (Mining Lv. 7+). Commands top gold at any mart!',
    iconColor: '#a855f7',
  },
  // Held Whole-Battle Stat-Boosting Woodland Mushrooms (consumed at battle start for the entire fight!)
  swiftcap_mushroom: {
    id: 'swiftcap_mushroom', name: 'Swiftcap Mushroom', category: 'mushroom', price: 160, sellPrice: 75,
    minEquipLevel: 1, battleBuffStat: 'spd', battleBuffBonus: 0.35,
    description: 'Equip on a Wildkin (Lv. 1+). Eaten at battle start to boost Speed by +35% for the entire battle!',
    iconColor: '#38bdf8',
  },
  ironbark_morel: {
    id: 'ironbark_morel', name: 'Ironbark Morel', category: 'mushroom', price: 210, sellPrice: 100,
    minEquipLevel: 6, battleBuffStat: 'def', battleBuffBonus: 0.35,
    description: 'Equip on a Wildkin (Lv. 6+). Eaten at battle start to boost Defense by +35% for the entire battle!',
    iconColor: '#a8a29e',
  },
  embercap_truffle: {
    id: 'embercap_truffle', name: 'Embercap Truffle', category: 'mushroom', price: 260, sellPrice: 125,
    minEquipLevel: 12, battleBuffStat: 'atk', battleBuffBonus: 0.35,
    description: 'Equip on a Wildkin (Lv. 12+). Eaten at battle start to boost Attack by +35% for the entire battle!',
    iconColor: '#f97316',
  },
  focuscap_shroom: {
    id: 'focuscap_shroom', name: 'Focuscap Shroom', category: 'mushroom', price: 340, sellPrice: 165,
    minEquipLevel: 18, battleBuffStat: 'crit', battleBuffBonus: 0.25,
    description: 'Equip on a Wildkin (Lv. 18+). Eaten at battle start to boost Critical Hit Chance by +25% for the entire battle!',
    iconColor: '#c084fc',
  },
};

export interface BagTierDef {
  tier: 1 | 2 | 3 | 4;
  name: string;
  slots: number;
  price: number;
  description: string;
}

export const BAG_TIERS: Record<1 | 2 | 3 | 4, BagTierDef> = {
  1: { tier: 1, name: 'Starter Satchel', slots: 12, price: 0, description: 'Compact cloth pack holding up to 12 stacked item types.' },
  2: { tier: 2, name: 'Seeker’s Field Pack', slots: 20, price: 650, description: 'Reinforced leather backpack expanding storage to 20 stacked item slots.' },
  3: { tier: 3, name: 'Explorer’s Greatpack', slots: 30, price: 1800, description: 'Multi-pocket expedition pack with 30 stacked slots for long cave & trail hauls.' },
  4: { tier: 4, name: 'Master Aether Satchel', slots: 44, price: 4200, description: 'Aether-lined artisan satchel offering a cavernous 44 stacked slots!' },
};

export function getBagCapacity(tier: 1 | 2 | 3 | 4 = 1): number {
  return BAG_TIERS[tier]?.slots ?? 12;
}

export function getUsedBagSlots(inventory: Array<{ itemId: string; quantity: number }>): number {
  return inventory.filter((s) => s.quantity > 0 && ITEMS[s.itemId]?.category !== 'tool').length;
}

export function canAddToBag(
  inventory: Array<{ itemId: string; quantity: number }>,
  itemId: string,
  bagTier: 1 | 2 | 3 | 4 = 1,
): boolean {
  if (ITEMS[itemId]?.category === 'tool') return true;
  if (inventory.some((s) => s.itemId === itemId && s.quantity > 0)) return true;
  return getUsedBagSlots(inventory) < getBagCapacity(bagTier);
}

export function getItemSellPrice(itemId: string): number {
  const def = ITEMS[itemId];
  if (!def || def.category === 'tool') return 0;
  return def.sellPrice ?? Math.max(10, Math.round(def.price * 0.45));
}

export const MAX_SKILL_LEVEL = 99;

/**
 * Classic RuneScape-style 1–99 exponential XP curve:
 * Fast, rewarding early levels (Lv. 1→15), steady mid-game climb (Lv. 15→60),
 * and prestigious long-term mastery up to Lv. 99!
 */
export function skillXpForNextLevel(level: number): number {
  const lv = Math.max(1, Math.min(MAX_SKILL_LEVEL - 1, Math.floor(level)));
  return Math.max(83, Math.floor((lv + 300 * Math.pow(2, lv / 7)) / 4));
}

export function grantSkillXp(
  level: number,
  xp: number,
  gain: number,
): { level: number; xp: number; leveledUp: boolean } {
  let curLv = Math.max(1, Math.min(MAX_SKILL_LEVEL, level));
  let curXp = xp + gain;
  let leveledUp = false;
  while (curLv < MAX_SKILL_LEVEL && curXp >= skillXpForNextLevel(curLv)) {
    curXp -= skillXpForNextLevel(curLv);
    curLv += 1;
    leveledUp = true;
  }
  if (curLv >= MAX_SKILL_LEVEL) {
    curXp = 0;
  }
  return { level: curLv, xp: curXp, leveledUp };
}

export const ORCHARD_FRUIT_IDS = [
  'crisp_sunapple',
  'blossom_peach',
  'golden_pear',
  'honeyed_sunfig',
  'sovereign_starfruit',
] as const;

export const MUSHROOM_ITEM_IDS = [
  'swiftcap_mushroom',
  'ironbark_morel',
  'embercap_truffle',
  'focuscap_shroom',
] as const;

export type FruitTreeKind = 'sunapple' | 'peach' | 'pear' | 'sunfig' | 'starfruit';

export interface FruitTreeSpec {
  kind: FruitTreeKind;
  treeName: string;
  itemId: string;
  spriteKey: string;
  minLevel: number;
  /** Drop chance at unlock level (0..1) */
  baseChance: number;
  /** Drop chance at Harvesting Lv. 99 (0..1) */
  maxChance: number;
  /** Per-tree cooldown in seconds so roaming between groves beats camping one tree */
  cooldownSec: number;
  baseXp: number;
  bonusXp: number;
  petalColor: number;
}

export const FRUIT_TREE_SPECS: Record<FruitTreeKind, FruitTreeSpec> = {
  sunapple: {
    kind: 'sunapple',
    treeName: 'Sunapple Tree',
    itemId: 'crisp_sunapple',
    spriteKey: 'prop_tree_sunapple',
    minLevel: 1,
    baseChance: 0.3,
    maxChance: 0.78,
    cooldownSec: 300, // 5 min
    baseXp: 18,
    bonusXp: 28,
    petalColor: 0xef4444,
  },
  peach: {
    kind: 'peach',
    treeName: 'Blossom Peach Tree',
    itemId: 'blossom_peach',
    spriteKey: 'prop_blossom',
    minLevel: 10,
    baseChance: 0.26,
    maxChance: 0.72,
    cooldownSec: 480, // 8 min
    baseXp: 24,
    bonusXp: 40,
    petalColor: 0xf9a8d4,
  },
  pear: {
    kind: 'pear',
    treeName: 'Golden Pear Tree',
    itemId: 'golden_pear',
    spriteKey: 'prop_tree_pear',
    minLevel: 25,
    baseChance: 0.22,
    maxChance: 0.66,
    cooldownSec: 720, // 12 min
    baseXp: 34,
    bonusXp: 58,
    petalColor: 0xfacc15,
  },
  sunfig: {
    kind: 'sunfig',
    treeName: 'Honeyed Sunfig Tree',
    itemId: 'honeyed_sunfig',
    spriteKey: 'prop_tree_sunfig',
    minLevel: 45,
    baseChance: 0.18,
    maxChance: 0.58,
    cooldownSec: 1080, // 18 min
    baseXp: 48,
    bonusXp: 90,
    petalColor: 0xc084fc,
  },
  starfruit: {
    kind: 'starfruit',
    treeName: 'Sovereign Starfruit Tree',
    itemId: 'sovereign_starfruit',
    spriteKey: 'prop_tree_starfruit',
    minLevel: 70,
    baseChance: 0.14,
    maxChance: 0.5,
    cooldownSec: 1500, // 25 min
    baseXp: 68,
    bonusXp: 150,
    petalColor: 0xfde047,
  },
};

export function getFruitTreeDropChance(kind: FruitTreeKind, harvestingLevel: number): number {
  const spec = FRUIT_TREE_SPECS[kind];
  if (harvestingLevel < spec.minLevel) return 0;
  const span = Math.max(1, MAX_SKILL_LEVEL - spec.minLevel);
  const ratio = Math.max(0, Math.min(1, (harvestingLevel - spec.minLevel) / span));
  return spec.baseChance + (spec.maxChance - spec.baseChance) * ratio;
}

export const SHOP_ITEM_IDS = [
  'bind_core',
  'prime_core',
  'apex_core',
  'tide_core',
  'dusk_core',
  'terra_core',
  'herb_tonic',
  'super_tonic',
  'hyper_tonic',
  'purity_salve',
  'revival_dew',
  'ember_shard',
  'tide_shard',
  'volt_shard',
  'relic_core',
];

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
    id: 'reed_rod', name: 'Reed Fishing Rod', category: 'tool', price: 0,
    description: 'Stand next to any brook, pond, or shoreline and cast your line to reel in aquatic Wildkins! Levels up your Fishing skill.',
    iconColor: '#38bdf8',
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

export function skillXpForNextLevel(level: number): number {
  return 60 + (level - 1) * 45;
}

export function grantSkillXp(
  level: number,
  xp: number,
  gain: number,
): { level: number; xp: number; leveledUp: boolean } {
  let curLv = level;
  let curXp = xp + gain;
  let leveledUp = false;
  while (curLv < 20 && curXp >= skillXpForNextLevel(curLv)) {
    curXp -= skillXpForNextLevel(curLv);
    curLv += 1;
    leveledUp = true;
  }
  return { level: curLv, xp: curXp, leveledUp };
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

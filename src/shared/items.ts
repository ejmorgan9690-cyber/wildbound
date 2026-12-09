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
};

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

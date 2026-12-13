import { ELEMENT_META } from './elements';
import type { BaseStats, ElementType, EvolutionRule, LearnsetEntry, RarityTier, SpeciesDef } from './types';

interface CompactSpeciesInput {
  n: number;
  id: string;
  name: string;
  title: string;
  el: [ElementType] | [ElementType, ElementType];
  stats: [number, number, number, number, number, number]; // hp, atk, def, spi, res, spd
  catchRate: number;
  exp: number;
  evo?: EvolutionRule;
  habitat: string;
  desc: string;
  moves?: LearnsetEntry[];
  trait?: { name: string; description: string };
  mythic?: boolean;
  rarity?: RarityTier;
}

const ELEMENT_TRAITS: Record<ElementType, { name: string; description: string }> = {
  Fire:   { name: 'Kindle Fleece', description: 'Boosts Fire move power by 30% when below 35% HP.' },
  Water:    { name: 'Tide Surge',    description: 'Boosts Water move power by 30% when below 35% HP.' },
  Grass: { name: 'Overgrowth',    description: 'Boosts Grass move power by 30% when below 35% HP.' },
  Electric:    { name: 'Live Wire',     description: 'Boosts Electric attack power by 15%.' },
  Wind:    { name: 'Tailwind',      description: 'Graceful wind rider with swift aerial reflexes.' },
  Earth:   { name: 'Bedrock Guard', description: 'Physical attacks deal 10% extra damage.' },
  Ice:   { name: 'Permafrost',    description: 'Boosts Ice attacks by 15% in chilly arenas.' },
  Poison:   { name: 'Spore Coat',    description: 'Poison attacks carry potent lingering toxins.' },
  Metal:   { name: 'Steel Shell',   description: 'Armored hide boosts physical strikes by 10%.' },
  Shadow:   { name: 'Shadow Play',   description: 'Shadow attacks have an elevated critical hit rate.' },
  Aether:  { name: 'Aether Pulse',  description: 'Channels Solara’s leyline energy to sharpen Spirit moves.' },
  Fighting:   { name: 'Grit Paws',     description: 'Physical attacks deal 10% extra damage.' },
  Normal: { name: 'Resilient',     description: 'Steady spirit built for long adventures.' },
};

const ELEMENT_LEARNSETS: Record<ElementType, LearnsetEntry[]> = {
  Fire:     [{ level: 1, moveId: 'tackle' }, { level: 1, moveId: 'hush_growl' }, { level: 5, moveId: 'spark_nip' }, { level: 9, moveId: 'scratch' }, { level: 13, moveId: 'ember_spark' }, { level: 18, moveId: 'rally_cry' }, { level: 22, moveId: 'flame_fang' }, { level: 28, moveId: 'magma_charge' }, { level: 36, moveId: 'caldera_eruption' }],
  Water:    [{ level: 1, moveId: 'tackle' }, { level: 1, moveId: 'taunt_glare' }, { level: 5, moveId: 'tide_flick' }, { level: 9, moveId: 'guard_curl' }, { level: 13, moveId: 'aqua_dart' }, { level: 18, moveId: 'nibble' }, { level: 22, moveId: 'reef_slap' }, { level: 28, moveId: 'coral_whirl' }, { level: 36, moveId: 'abyssal_surge' }],
  Grass:    [{ level: 1, moveId: 'tackle' }, { level: 1, moveId: 'taunt_glare' }, { level: 5, moveId: 'leaf_flick' }, { level: 9, moveId: 'guard_curl' }, { level: 13, moveId: 'briar_swipe' }, { level: 18, moveId: 'quick_pounce' }, { level: 22, moveId: 'razor_fern' }, { level: 28, moveId: 'sap_drain' }, { level: 36, moveId: 'sylvan_nova' }],
  Electric: [{ level: 1, moveId: 'nibble' }, { level: 1, moveId: 'swift_step' }, { level: 5, moveId: 'volt_zap' }, { level: 9, moveId: 'quick_pounce' }, { level: 13, moveId: 'static_hop' }, { level: 18, moveId: 'taunt_glare' }, { level: 22, moveId: 'arc_kick' }, { level: 28, moveId: 'thunder_wing' }, { level: 36, moveId: 'volt_overdrive' }],
  Wind:     [{ level: 1, moveId: 'quick_peck' }, { level: 1, moveId: 'swift_step' }, { level: 5, moveId: 'wing_flutter' }, { level: 9, moveId: 'quick_pounce' }, { level: 13, moveId: 'wind_peck' }, { level: 18, moveId: 'focus_mind' }, { level: 22, moveId: 'zephyr_pulse' }, { level: 28, moveId: 'tempest_dive' }, { level: 36, moveId: 'sky_cyclone' }],
  Earth:    [{ level: 1, moveId: 'tackle' }, { level: 1, moveId: 'guard_curl' }, { level: 5, moveId: 'pebble_flick' }, { level: 9, moveId: 'hush_growl' }, { level: 13, moveId: 'stone_toss' }, { level: 18, moveId: 'rally_cry' }, { level: 22, moveId: 'burrow_slam' }, { level: 28, moveId: 'basalt_crash' }, { level: 36, moveId: 'tectonic_quake' }],
  Ice:      [{ level: 1, moveId: 'scratch' }, { level: 1, moveId: 'hush_growl' }, { level: 5, moveId: 'frost_flake' }, { level: 9, moveId: 'guard_curl' }, { level: 13, moveId: 'frost_shard' }, { level: 18, moveId: 'nibble' }, { level: 22, moveId: 'glacier_fang' }, { level: 28, moveId: 'aurora_beam' }, { level: 36, moveId: 'permafrost_nova' }],
  Poison:   [{ level: 1, moveId: 'nibble' }, { level: 1, moveId: 'taunt_glare' }, { level: 5, moveId: 'venom_spit' }, { level: 9, moveId: 'scratch' }, { level: 13, moveId: 'spore_puff' }, { level: 18, moveId: 'hush_growl' }, { level: 22, moveId: 'acid_vial' }, { level: 28, moveId: 'venom_bloom' }, { level: 36, moveId: 'bog_cataclysm' }],
  Metal:    [{ level: 1, moveId: 'tackle' }, { level: 1, moveId: 'guard_curl' }, { level: 5, moveId: 'clang_tap' }, { level: 9, moveId: 'taunt_glare' }, { level: 13, moveId: 'cog_bite' }, { level: 18, moveId: 'rally_cry' }, { level: 22, moveId: 'shell_bash' }, { level: 28, moveId: 'gear_rush' }, { level: 36, moveId: 'anchor_crush' }],
  Shadow:   [{ level: 1, moveId: 'scratch' }, { level: 1, moveId: 'hush_growl' }, { level: 5, moveId: 'dusk_wisp' }, { level: 9, moveId: 'quick_pounce' }, { level: 13, moveId: 'dusk_nip' }, { level: 18, moveId: 'focus_mind' }, { level: 22, moveId: 'lantern_wisp' }, { level: 28, moveId: 'eclipse_pounce' }, { level: 36, moveId: 'void_reap' }],
  Aether:   [{ level: 1, moveId: 'tackle' }, { level: 1, moveId: 'focus_mind' }, { level: 5, moveId: 'star_gleam' }, { level: 9, moveId: 'swift_step' }, { level: 14, moveId: 'prism_pulse' }, { level: 22, moveId: 'rune_fang' }, { level: 28, moveId: 'starlight_veil' }, { level: 36, moveId: 'astral_meteor' }],
  Fighting: [{ level: 1, moveId: 'tackle' }, { level: 1, moveId: 'rally_cry' }, { level: 5, moveId: 'quick_jab' }, { level: 9, moveId: 'guard_curl' }, { level: 13, moveId: 'pebble_jab' }, { level: 18, moveId: 'feral_rend' }, { level: 22, moveId: 'heron_kick' }, { level: 28, moveId: 'boulder_knuckle' }, { level: 36, moveId: 'titan_breaker' }],
  Normal:   [{ level: 1, moveId: 'tackle' }, { level: 1, moveId: 'taunt_glare' }, { level: 5, moveId: 'nibble' }, { level: 9, moveId: 'swift_step' }, { level: 13, moveId: 'quick_pounce' }, { level: 18, moveId: 'rally_cry' }, { level: 24, moveId: 'feral_rend' }],
};

function buildLearnset(el: ElementType[], custom?: LearnsetEntry[]): LearnsetEntry[] {
  if (custom) return custom;
  const primary = ELEMENT_LEARNSETS[el[0]] ?? ELEMENT_LEARNSETS.Normal;
  if (el.length === 1) return primary;
  const secondary = ELEMENT_LEARNSETS[el[1]] ?? [];
  const merged: LearnsetEntry[] = [
    primary[0],
    primary[1],
    secondary[1] ? { level: 7, moveId: secondary[1].moveId } : primary[2],
    primary[2],
    secondary[2] ? { level: 13, moveId: secondary[2].moveId } : primary[3],
    primary[3],
    secondary[3] ? { level: 20, moveId: secondary[3].moveId } : primary[4],
    primary[4],
  ].filter(Boolean);
  // Deduplicate by moveId
  const seen = new Set<string>();
  return merged
    .filter((e) => {
      if (seen.has(e.moveId)) return false;
      seen.add(e.moveId);
      return true;
    })
    .sort((a, b) => a.level - b.level);
}

const RAW_100: CompactSpeciesInput[] = [
  // === 001-009: STARTER LINES ===
  { n: 1, id: 'kindlekit', name: 'Kindlekit', title: 'Hearth Lamb Kin', el: ['Fire'], stats: [52, 58, 48, 54, 46, 57], catchRate: 45, exp: 64, evo: { targetSpeciesId: 'cinderam', level: 10 }, habitat: 'Wayfarer Guildhall Starter', desc: 'Its charcoal fleece stays pleasantly warm even in mountain frost. When excited, its tiny horns glow like embers.', moves: [{ level: 1, moveId: 'tackle' }, { level: 1, moveId: 'rally_cry' }, { level: 5, moveId: 'cinder_butt' }, { level: 8, moveId: 'ember_spark' }, { level: 12, moveId: 'magma_charge' }] },
  { n: 2, id: 'cinderam', name: 'Cinderam', title: 'Basalt Ram Kin', el: ['Fire', 'Earth'], stats: [72, 84, 74, 68, 62, 70], catchRate: 45, exp: 142, evo: { targetSpeciesId: 'pyrehorn', level: 18 }, habitat: 'Evolved from Kindlekit', desc: 'Clad in cooled volcanic stone plates, Cinderam charges headlong through boulders, leaving glowing trails behind.', moves: [{ level: 1, moveId: 'cinder_butt' }, { level: 1, moveId: 'ember_spark' }, { level: 10, moveId: 'basalt_crash' }, { level: 14, moveId: 'magma_charge' }] },
  { n: 3, id: 'pyrehorn', name: 'Pyrehorn', title: 'Caldera Sovereign Kin', el: ['Fire', 'Earth'], stats: [94, 112, 96, 88, 78, 82], catchRate: 30, exp: 235, habitat: 'Evolved from Cinderam', desc: 'A towering volcanic titan whose crown of molten horns illuminates entire mountain ridges at dusk.', moves: [{ level: 1, moveId: 'basalt_crash' }, { level: 1, moveId: 'magma_charge' }, { level: 18, moveId: 'caldera_eruption' }, { level: 22, moveId: 'tectonic_quake' }] },
  { n: 4, id: 'rippup', name: 'Rippup', title: 'Reef Otter Kin', el: ['Water'], stats: [56, 52, 54, 58, 54, 51], catchRate: 45, exp: 64, evo: { targetSpeciesId: 'torrenter', level: 10 }, habitat: 'Wayfarer Guildhall Starter', desc: 'Playful and clever, Rippup collects shiny river pebbles and flicks pressurized water bubbles from its tail tip.', moves: [{ level: 1, moveId: 'tackle' }, { level: 1, moveId: 'guard_curl' }, { level: 5, moveId: 'aqua_dart' }, { level: 8, moveId: 'reef_slap' }, { level: 12, moveId: 'riptide_lance' }] },
  { n: 5, id: 'torrenter', name: 'Torrenter', title: 'Shell Lancer Kin', el: ['Water', 'Metal'], stats: [76, 74, 82, 72, 70, 62], catchRate: 45, exp: 142, evo: { targetSpeciesId: 'abyssail', level: 18 }, habitat: 'Evolved from Rippup', desc: 'Natural pearlescent shell armor coats its arms, letting Torrenter parry heavy blows and counter with hydro-lances.', moves: [{ level: 1, moveId: 'aqua_dart' }, { level: 1, moveId: 'reef_slap' }, { level: 10, moveId: 'shell_bash' }, { level: 14, moveId: 'riptide_lance' }] },
  { n: 6, id: 'abyssail', name: 'Abyssail', title: 'Tidal Knight Kin', el: ['Water', 'Metal'], stats: [98, 96, 106, 92, 90, 74], catchRate: 30, exp: 235, habitat: 'Evolved from Torrenter', desc: 'Master of deep ocean trenches, Abyssail glides effortlessly in pearlescent armor forged by crushing abyssal pressure.', moves: [{ level: 1, moveId: 'shell_bash' }, { level: 1, moveId: 'riptide_lance' }, { level: 18, moveId: 'abyssal_surge' }, { level: 22, moveId: 'anchor_crush' }] },
  { n: 7, id: 'sproutlyn', name: 'Sproutlyn', title: 'Moss Lynx Kin', el: ['Grass'], stats: [50, 56, 46, 54, 48, 65], catchRate: 45, exp: 64, evo: { targetSpeciesId: 'briarclaw', level: 10 }, habitat: 'Wayfarer Guildhall Starter', desc: 'Swift and silent among sunlit branches, Sproutlyn’s leaf-tufted ears twitch at the faintest breeze.', moves: [{ level: 1, moveId: 'quick_pounce' }, { level: 1, moveId: 'rally_cry' }, { level: 5, moveId: 'briar_swipe' }, { level: 8, moveId: 'razor_fern' }, { level: 11, moveId: 'sun_bloom' }] },
  { n: 8, id: 'briarclaw', name: 'Briarclaw', title: 'Rune Lynx Kin', el: ['Grass', 'Aether'], stats: [68, 78, 62, 78, 66, 86], catchRate: 45, exp: 142, evo: { targetSpeciesId: 'sylvanark', level: 18 }, habitat: 'Evolved from Sproutlyn', desc: 'Ancient forest runes shimmer along its flanks. It darts through dense canopy faster than the eye can track.', moves: [{ level: 1, moveId: 'briar_swipe' }, { level: 1, moveId: 'razor_fern' }, { level: 10, moveId: 'rune_fang' }, { level: 14, moveId: 'canopy_storm' }] },
  { n: 9, id: 'sylvanark', name: 'Sylvanark', title: 'Emerald Stag Kin', el: ['Grass', 'Aether'], stats: [86, 96, 78, 102, 86, 106], catchRate: 30, exp: 235, habitat: 'Evolved from Briarclaw', desc: 'Crowned in living flowering antlers, Sylvanark channels ancient forest leyline energy to heal blighted groves.', moves: [{ level: 1, moveId: 'rune_fang' }, { level: 1, moveId: 'canopy_storm' }, { level: 18, moveId: 'sylvan_nova' }, { level: 22, moveId: 'sun_bloom' }] },

  // === 010-036: ZONE 1-2 MEADOW, CLEARING & WOODS ===
  { n: 10, id: 'pebblit', name: 'Pebblit', title: 'Knuckle Badger Kin', el: ['Fighting'], stats: [42, 38, 36, 22, 28, 36], catchRate: 245, exp: 48, evo: { targetSpeciesId: 'burrowmaw', level: 12 }, habitat: 'Route 1: Dewdrop Trail (Common)', desc: 'Stout meadow diggers that harden their paws by boxing smooth river stones all morning.' },
  { n: 11, id: 'burrowmaw', name: 'Burrowmaw', title: 'Granite Badger Kin', el: ['Fighting', 'Earth'], stats: [82, 92, 84, 42, 58, 62], catchRate: 95, exp: 148, habitat: 'Rustcanyon Trail', desc: 'Its granite gauntlets can shatter solid canyon sandstone in a single uppercut.' },
  { n: 12, id: 'zephyret', name: 'Zephyret', title: 'Breeze Finch Kin', el: ['Wind'], stats: [38, 34, 30, 32, 30, 46], catchRate: 255, exp: 45, evo: { targetSpeciesId: 'gustwing', level: 9 }, habitat: 'Route 1: Dewdrop Trail (Common)', desc: 'A cheerful sky-blue songbird whose chirps predict warm afternoon updrafts over Sunmeadow.' },
  { n: 13, id: 'gustwing', name: 'Gustwing', title: 'Storm Falcon Kin', el: ['Wind', 'Electric'], stats: [66, 74, 56, 78, 60, 94], catchRate: 90, exp: 138, evo: { targetSpeciesId: 'skyrend', level: 17 }, habitat: 'Whispering Woods (Uncommon)', desc: 'Golden wingtips crackle with static as it dives from thunderheads at breathtaking velocity.' },
  { n: 14, id: 'skyrend', name: 'Skyrend', title: 'Thunder Raptor Kin', el: ['Wind', 'Electric'], stats: [80, 92, 68, 102, 76, 116], catchRate: 45, exp: 215, habitat: 'Evolved from Gustwing', desc: 'Soars above canyon storm clouds, slicing the sky with supersonic lightning trails.' },
  { n: 15, id: 'dewgrub', name: 'Dewgrub', title: 'Lantern Grub Kin', el: ['Grass'], stats: [38, 26, 30, 28, 28, 30], catchRate: 255, exp: 42, evo: { targetSpeciesId: 'silkpod', level: 6 }, habitat: 'Route 1: Dewdrop Trail (Common)', desc: 'Collects morning dew on its antennae to glow softly at dusk.', moves: [{ level: 1, moveId: 'bug_bite' }, { level: 1, moveId: 'leaf_flick' }, { level: 1, moveId: 'guard_curl' }, { level: 4, moveId: 'briar_swipe' }, { level: 9, moveId: 'sap_drain' }] },
  { n: 16, id: 'silkpod', name: 'Silkpod', title: 'Luminous Cocoon Kin', el: ['Grass'], stats: [58, 38, 68, 48, 60, 32], catchRate: 180, exp: 78, evo: { targetSpeciesId: 'lumimoth', level: 9 }, habitat: 'Sunlit Clearing & Woods', desc: 'Hangs beneath oak boughs pulsing like a soft emerald lantern while preparing to unfurl its wings.' },
  { n: 17, id: 'lumimoth', name: 'Lumimoth', title: 'Moonlit Moth Kin', el: ['Grass', 'Wind'], stats: [68, 48, 56, 90, 80, 84], catchRate: 90, exp: 142, habitat: 'Sunlit Clearing', desc: 'Its stained-glass wings scatter golden pollen that gently guides lost travelers back toward Sunmeadow.' },
  { n: 18, id: 'sparkit', name: 'Sparkit', title: 'Static Hare Kin', el: ['Electric'], stats: [46, 54, 40, 58, 44, 76], catchRate: 140, exp: 66, evo: { targetSpeciesId: 'volthare', level: 13 }, habitat: 'Whispering Woods (Uncommon)', desc: 'Bounds across tall grass leaving tiny pops of harmless static.' },
  { n: 19, id: 'volthare', name: 'Volthare', title: 'Plasma Strider Kin', el: ['Electric'], stats: [68, 80, 58, 88, 66, 112], catchRate: 75, exp: 158, evo: { targetSpeciesId: 'galvanix', level: 26 }, habitat: 'Rustcanyon Trail', desc: 'Sprints faster than a lightning arc, leaving shimmering trails of golden plasma across canyon cliffs.' },
  { n: 20, id: 'acornip', name: 'Acornip', title: 'Seedling Armadillo Kin', el: ['Grass'], stats: [44, 34, 42, 28, 34, 24], catchRate: 245, exp: 46, evo: { targetSpeciesId: 'barkbrute', level: 13 }, habitat: 'Route 1 & Sunlit Clearing (Common)', desc: 'Tucks into its tough acorn-cap shell when startled, rolling down mossy woodland slopes.' },
  { n: 21, id: 'barkbrute', name: 'Barkbrute', title: 'Oak Juggernaut Kin', el: ['Grass', 'Earth'], stats: [96, 88, 104, 58, 76, 40], catchRate: 70, exp: 165, habitat: 'Whispering Woods', desc: 'A walking fortress of ancient moss-draped timber that shelters tiny woodland creatures beneath its shell.' },
  { n: 22, id: 'duskimp', name: 'Duskimp', title: 'Twilight Kit Kin', el: ['Shadow'], stats: [48, 52, 42, 62, 50, 68], catchRate: 110, exp: 72, evo: { targetSpeciesId: 'shadefox', level: 13 }, habitat: 'Whispering Woods (Rare)', desc: 'Playful twilight trickster that lures curious Tamers deeper into the woods with its violet tail-wisp.' },
  { n: 23, id: 'shadefox', name: 'Shadefox', title: 'Umbral Kitsune Kin', el: ['Shadow'], stats: [70, 80, 62, 94, 76, 100], catchRate: 65, exp: 164, evo: { targetSpeciesId: 'nyxveil', level: 26 }, habitat: 'Whispering Woods', desc: 'Draped in wisps of living twilight, Shadefox slips effortlessly from shadow to shadow beneath moonlit pines.' },
  { n: 24, id: 'nibblefin', name: 'Nibblefin', title: 'Brook Minnow Kin', el: ['Water'], stats: [48, 58, 42, 46, 40, 66], catchRate: 220, exp: 58, evo: { targetSpeciesId: 'ripjaw', level: 14 }, habitat: 'Sunken Coast', desc: 'A scrappy silver river fish known for leaping out of brooks to snap at falling berries.' },
  { n: 25, id: 'ripjaw', name: 'Ripjaw', title: 'Reef Barracuda Kin', el: ['Water'], stats: [74, 98, 66, 72, 62, 96], catchRate: 85, exp: 156, habitat: 'Sunken Coast', desc: 'Darts through coastal surf like a torpedoing spear, crushing driftwood with steel-sharp jaws.' },
  { n: 26, id: 'fungaloo', name: 'Fungaloo', title: 'Glowcap Kin', el: ['Grass', 'Poison'], stats: [46, 30, 38, 42, 42, 26], catchRate: 235, exp: 50, evo: { targetSpeciesId: 'sporecap', level: 12 }, habitat: 'Sunlit Clearing & Woods (Common)', desc: 'Its violet cap pulses with calming cyan spots under ancient oak roots.' },
  { n: 27, id: 'sporecap', name: 'Sporecap', title: 'Mycelium Mage Kin', el: ['Grass', 'Poison'], stats: [78, 52, 72, 82, 82, 44], catchRate: 110, exp: 128, evo: { targetSpeciesId: 'mycelord', level: 20 }, habitat: 'Bogveil Marsh', desc: 'Weaves luminescent spore rings across swamp hollows to lull predators into gentle sleep.' },
  { n: 28, id: 'mycelord', name: 'Mycelord', title: 'Fungal Sovereign Kin', el: ['Grass', 'Poison'], stats: [104, 68, 92, 108, 106, 52], catchRate: 45, exp: 215, habitat: 'Bogveil Marsh', desc: 'Commands entire subterranean root networks, glowing like an eerie bioluminescent cathedral in the mist.' },
  { n: 29, id: 'tinklet', name: 'Tinklet', title: 'Clockwork Pup Kin', el: ['Metal'], stats: [52, 58, 64, 40, 50, 56], catchRate: 170, exp: 66, evo: { targetSpeciesId: 'gearhound', level: 14 }, habitat: 'Whispering Woods', desc: 'Born near Millbrook’s ancient waterwheels, Tinklet’s brass tail ticks happily whenever its Tamer nears.' },
  { n: 30, id: 'gearhound', name: 'Gearhound', title: 'Turbine Hound Kin', el: ['Metal'], stats: [76, 90, 96, 58, 72, 86], catchRate: 70, exp: 168, habitat: 'Rustcanyon Trail', desc: 'Sleek interlocking steel plates spin as it sprints with fearless loyalty.' },
  { n: 31, id: 'chirpuff', name: 'Chirpuff', title: 'Chime Bird Kin', el: ['Wind', 'Aether'], stats: [50, 40, 44, 64, 58, 64], catchRate: 185, exp: 65, evo: { targetSpeciesId: 'echojay', level: 14 }, habitat: 'Whispering Woods', desc: 'Hums melodic chords that resonate off tree trunks to confuse predators.' },
  { n: 32, id: 'echojay', name: 'Echojay', title: 'Resonance Jay Kin', el: ['Wind', 'Aether'], stats: [72, 58, 62, 98, 86, 94], catchRate: 75, exp: 162, habitat: 'Whispering Woods', desc: 'Its crystalline feathers amplify whispers into concussive waves of pure Aether sound.' },
  { n: 33, id: 'stinglet', name: 'Stinglet', title: 'Amber Wasp Kin', el: ['Poison', 'Wind'], stats: [46, 62, 44, 48, 42, 74], catchRate: 180, exp: 64, evo: { targetSpeciesId: 'vespike', level: 14 }, habitat: 'Bogveil Marsh', desc: 'Builds glossy amber hives high in swamp cypresses and guards them fiercely.' },
  { n: 34, id: 'vespike', name: 'Vespike', title: 'Lancer Hornet Kin', el: ['Poison', 'Wind'], stats: [68, 96, 66, 70, 62, 108], catchRate: 75, exp: 165, habitat: 'Bogveil Marsh', desc: 'Armored in hardened resin, Vespike darts through bog mist with dual venomous stingers.' },
  { n: 35, id: 'mudhop', name: 'Mudhop', title: 'Pond Frog Kin', el: ['Water', 'Earth'], stats: [60, 54, 56, 54, 54, 44], catchRate: 190, exp: 64, evo: { targetSpeciesId: 'croakmire', level: 15 }, habitat: 'Bogveil Marsh', desc: 'Inflates its muddy throat sac to bounce cleanly over bog lilypads.' },
  { n: 36, id: 'croakmire', name: 'Croakmire', title: 'Swamp Titan Toad Kin', el: ['Water', 'Earth'], stats: [102, 86, 88, 84, 82, 54], catchRate: 70, exp: 170, habitat: 'Bogveil Marsh', desc: 'A single booming croak sends mud waves rippling across the entire marsh.' },

  // === 037-050: ZONE 3 RUSTCANYON & MESA ===
  { n: 37, id: 'cragmite', name: 'Cragmite', title: 'Quartz Beetle Kin', el: ['Earth'], stats: [58, 62, 74, 32, 46, 34], catchRate: 180, exp: 68, evo: { targetSpeciesId: 'shaleback', level: 14 }, habitat: 'Rustcanyon Trail', desc: 'Crystalline quartz formations sprout across its shell, refracting scorching canyon sunlight.' },
  { n: 38, id: 'shaleback', name: 'Shaleback', title: 'Geode Shell Kin', el: ['Earth'], stats: [78, 82, 96, 42, 60, 38], catchRate: 100, exp: 132, evo: { targetSpeciesId: 'basaltitan', level: 22 }, habitat: 'Rustcanyon Trail', desc: 'Hollow amethyst chambers inside its armor ring like a bell when struck.' },
  { n: 39, id: 'basaltitan', name: 'Basaltitan', title: 'Canyon Colossus Kin', el: ['Earth'], stats: [104, 106, 120, 50, 74, 42], catchRate: 50, exp: 215, habitat: 'Rustcanyon Trail', desc: 'An immovable sentinel of quartz and basalt whose footsteps shake canyon walls.' },
  { n: 40, id: 'flarebat', name: 'Flarebat', title: 'Sulfur Wing Kin', el: ['Fire', 'Wind'], stats: [54, 64, 46, 68, 50, 84], catchRate: 140, exp: 82, evo: { targetSpeciesId: 'singewing', level: 18 }, habitat: 'Rustcanyon Trail', desc: 'Roosts in warm canyon overhangs and swoops through desert drafts trailing sulfur sparks.' },
  { n: 41, id: 'singewing', name: 'Singewing', title: 'Inferno Wyvern-Bat Kin', el: ['Fire', 'Wind'], stats: [76, 88, 66, 98, 72, 112], catchRate: 60, exp: 182, habitat: 'Cinderpeak Wastes', desc: 'Ignites canyon updrafts with ember-lined wings to dive at blistering speeds.' },
  { n: 42, id: 'rustling', name: 'Rustling', title: 'Scrap Crab Kin', el: ['Metal', 'Fighting'], stats: [54, 68, 72, 34, 44, 48], catchRate: 165, exp: 70, evo: { targetSpeciesId: 'ferroclaw', level: 16 }, habitat: 'Rustcanyon Trail', desc: 'Scavenges old mining rails to forge razor-sharp iron pincers.' },
  { n: 43, id: 'ferroclaw', name: 'Ferroclaw', title: 'Iron Mantis Kin', el: ['Metal', 'Fighting'], stats: [78, 104, 98, 48, 66, 82], catchRate: 65, exp: 176, habitat: 'Rustcanyon Trail', desc: 'Twin forged steel scythe-claws can cleave straight through solid granite.' },
  { n: 44, id: 'sandskink', name: 'Sandskink', title: 'Frilled Lizard Kin', el: ['Earth', 'Fire'], stats: [52, 64, 52, 58, 48, 70], catchRate: 160, exp: 72, evo: { targetSpeciesId: 'dunedrake', level: 18 }, habitat: 'Rustcanyon Trail', desc: 'Spreads a blazing solar frill to absorb midday heat and sprint over hot mesa stone.' },
  { n: 45, id: 'dunedrake', name: 'Dunedrake', title: 'Sunscorch Drake Kin', el: ['Earth', 'Fire'], stats: [82, 98, 82, 90, 74, 94], catchRate: 60, exp: 186, habitat: 'Cinderpeak Wastes', desc: 'Swims effortlessly through shifting dunes before erupting in a whirlwind of searing sand.' },
  { n: 46, id: 'glimwisp', name: 'Glimwisp', title: 'Mine Flame Kin', el: ['Shadow', 'Fire'], stats: [46, 36, 44, 68, 58, 56], catchRate: 165, exp: 66, evo: { targetSpeciesId: 'lanterneer', level: 15 }, habitat: 'Bogveil Marsh', desc: 'A gentle flicker born from forgotten miner lamps deep beneath Solara.' },
  { n: 47, id: 'lanterneer', name: 'Lanterneer', title: 'Guide Spirit Kin', el: ['Shadow', 'Fire'], stats: [66, 48, 64, 92, 82, 72], catchRate: 90, exp: 138, evo: { targetSpeciesId: 'soulhearth', level: 24 }, habitat: 'Cinderpeak Wastes', desc: 'Swings an iron spirit-lantern that warms allies while chilling trespassers.' },
  { n: 48, id: 'soulhearth', name: 'Soulhearth', title: 'Beacon Wraith Kin', el: ['Shadow', 'Fire'], stats: [86, 62, 84, 122, 104, 82], catchRate: 45, exp: 224, habitat: 'Cinderpeak Wastes', desc: 'Its blazing violet hearth burns without fuel, guiding lost souls across eclipse nights.' },
  { n: 49, id: 'cactusk', name: 'Cactusk', title: 'Thorn Hoglet Kin', el: ['Grass', 'Fighting'], stats: [62, 68, 60, 40, 48, 52], catchRate: 160, exp: 72, evo: { targetSpeciesId: 'thornboar', level: 17 }, habitat: 'Rustcanyon Trail', desc: 'Stores gallons of sweet canyon water inside its spiky cactus coat.' },
  { n: 50, id: 'thornboar', name: 'Thornboar', title: 'Bramble Boar Kin', el: ['Grass', 'Fighting'], stats: [94, 106, 92, 54, 70, 74], catchRate: 65, exp: 178, habitat: 'Rustcanyon Trail', desc: 'Charges down mesas like an armored battering ram crowned in blooming cactus spines.' },

  // === 051-059: ZONE 4 BOGVEIL MARSH ===
  { n: 51, id: 'boggart', name: 'Boggart', title: 'Tar Snapper Kin', el: ['Poison', 'Earth'], stats: [66, 64, 66, 52, 54, 38], catchRate: 150, exp: 76, evo: { targetSpeciesId: 'sludgemaw', level: 18 }, habitat: 'Bogveil Marsh', desc: 'Lurks just beneath bubbling peat pools with only its gleaming amber eyes visible.' },
  { n: 52, id: 'sludgemaw', name: 'Sludgemaw', title: 'Mire Gator Kin', el: ['Poison', 'Earth'], stats: [104, 98, 96, 78, 82, 52], catchRate: 60, exp: 184, habitat: 'Bogveil Marsh', desc: 'An ancient swamp apex coated in mineral-rich tar that corrodes enemy armor.' },
  { n: 53, id: 'vialet', name: 'Vialet', title: 'Flask Ooze Kin', el: ['Poison', 'Aether'], stats: [54, 36, 50, 70, 66, 52], catchRate: 155, exp: 72, evo: { targetSpeciesId: 'alchemix', level: 15 }, habitat: 'Bogveil Marsh', desc: 'Bubbles merrily inside a self-grown glass flask, brewing sparkling marsh tonics.' },
  { n: 54, id: 'alchemix', name: 'Alchemix', title: 'Brew Spirit Kin', el: ['Poison', 'Aether'], stats: [74, 48, 68, 94, 88, 68], catchRate: 85, exp: 142, evo: { targetSpeciesId: 'elixira', level: 24 }, habitat: 'Bogveil Marsh', desc: 'Mixes toxic reagents with arcane starlight to craft dazzling battlefield concoctions.' },
  { n: 55, id: 'elixira', name: 'Elixira', title: 'Grand Alchemist Kin', el: ['Poison', 'Aether'], stats: [94, 60, 84, 122, 114, 78], catchRate: 45, exp: 226, habitat: 'Bogveil Marsh', desc: 'Legends claim a single drop of Elixira’s radiant potion can cure any blight in Solara.' },
  { n: 56, id: 'reedstalk', name: 'Reedstalk', title: 'Marsh Crane Kin', el: ['Water', 'Fighting'], stats: [58, 72, 50, 52, 52, 74], catchRate: 145, exp: 80, evo: { targetSpeciesId: 'heronblade', level: 18 }, habitat: 'Bogveil Marsh', desc: 'Balances patiently on one leg among cattails, practicing crisp martial strikes.' },
  { n: 57, id: 'heronblade', name: 'Heronblade', title: 'Bamboo Crane Kin', el: ['Water', 'Fighting'], stats: [80, 108, 72, 74, 74, 106], catchRate: 60, exp: 186, habitat: 'Bogveil Marsh', desc: 'Slices through rushing swamp rapids with razor-sharp wing feathers and disciplined kicks.' },
  { n: 58, id: 'wickermoth', name: 'Wickermoth', title: 'Mist Weaver Kin', el: ['Shadow', 'Poison'], stats: [56, 48, 52, 72, 68, 66], catchRate: 145, exp: 82, evo: { targetSpeciesId: 'dreadloom', level: 18 }, habitat: 'Bogveil Marsh', desc: 'Spins violet silk webs between swamp lanterns to trap wandering dusk-spores.' },
  { n: 59, id: 'dreadloom', name: 'Dreadloom', title: 'Nightmare Loom Kin', el: ['Shadow', 'Poison'], stats: [80, 68, 76, 108, 98, 92], catchRate: 60, exp: 188, habitat: 'Bogveil Marsh', desc: 'Its shimmering cloak of woven shadow mist disorients even veteran Wayfarers.' },

  // === 060-068: ZONE 5 SUNKEN COAST ===
  { n: 60, id: 'coralyn', name: 'Coralyn', title: 'Reef Pony Kin', el: ['Water', 'Grass'], stats: [58, 44, 56, 66, 66, 54], catchRate: 160, exp: 74, evo: { targetSpeciesId: 'reefguard', level: 16 }, habitat: 'Sunken Coast', desc: 'Blooming coral fronds sway along its crest as it glides over turquoise tidepools.' },
  { n: 61, id: 'reefguard', name: 'Reefguard', title: 'Coral Dragonet Kin', el: ['Water', 'Grass'], stats: [78, 64, 78, 88, 86, 68], catchRate: 85, exp: 144, evo: { targetSpeciesId: 'leviacoral', level: 25 }, habitat: 'Sunken Coast', desc: 'Defends coastal sanctuaries with living coral shields and healing sea-breezes.' },
  { n: 62, id: 'leviacoral', name: 'Leviacoral', title: 'Reef Serpent Kin', el: ['Water', 'Grass'], stats: [106, 84, 98, 114, 110, 78], catchRate: 45, exp: 230, habitat: 'Sunken Coast', desc: 'A majestic living reef serpent whose scales harbor glowing miniature sea gardens.' },
  { n: 63, id: 'zapray', name: 'Zapray', title: 'Spark Manta Kin', el: ['Water', 'Electric'], stats: [60, 52, 54, 74, 68, 76], catchRate: 140, exp: 84, evo: { targetSpeciesId: 'tempestray', level: 20 }, habitat: 'Sunken Coast', desc: 'Bioluminescent blue rings pulse along its wings as it skims beneath coastal waves.' },
  { n: 64, id: 'tempestray', name: 'Tempestray', title: 'Storm Manta Kin', el: ['Water', 'Electric'], stats: [86, 70, 74, 110, 96, 102], catchRate: 55, exp: 192, habitat: 'Sunken Coast', desc: 'Leaps above stormy seas trailing arcs of brilliant cyan lightning.' },
  { n: 65, id: 'anchorite', name: 'Anchorite', title: 'Barnacle Hermit Kin', el: ['Metal', 'Shadow'], stats: [62, 70, 84, 54, 68, 32], catchRate: 135, exp: 84, evo: { targetSpeciesId: 'dreadhull', level: 21 }, habitat: 'Sunken Coast', desc: 'Makes its home inside rusted ship bells washed ashore along Sunken Coast.' },
  { n: 66, id: 'dreadhull', name: 'Dreadhull', title: 'Ghost Galleon Crab Kin', el: ['Metal', 'Shadow'], stats: [92, 106, 118, 76, 94, 44], catchRate: 50, exp: 196, habitat: 'Sunken Coast', desc: 'Carries an entire haunted ship’s prow as its shell, swinging a colossal iron anchor.' },
  { n: 67, id: 'galekite', name: 'Galekite', title: 'Surf Glider Kin', el: ['Wind', 'Water'], stats: [58, 64, 52, 68, 58, 86], catchRate: 145, exp: 82, evo: { targetSpeciesId: 'albatron', level: 20 }, habitat: 'Sunken Coast', desc: 'Rides sea spray just inches above crashing waves without flapping its wings once.' },
  { n: 68, id: 'albatron', name: 'Albatron', title: 'Jetstream Albatross Kin', el: ['Wind', 'Water'], stats: [84, 88, 74, 102, 86, 112], catchRate: 55, exp: 194, habitat: 'Sunken Coast', desc: 'Circumnavigates Solara’s oceans on high-altitude jetstreams.' },

  // === 069-077: ZONE 6 FROSTSPIRE PASS ===
  { n: 69, id: 'cubfrost', name: 'Cubfrost', title: 'Snow Cub Kin', el: ['Ice', 'Fighting'], stats: [66, 72, 60, 44, 50, 52], catchRate: 145, exp: 80, evo: { targetSpeciesId: 'glaciursa', level: 18 }, habitat: 'Frostspire Pass', desc: 'Tumbles joyfully down snowy alpine drifts, freezing snowballs onto its paws.' },
  { n: 70, id: 'glaciursa', name: 'Glaciursa', title: 'Glacier Bear Kin', el: ['Ice', 'Fighting'], stats: [88, 96, 82, 58, 68, 62], catchRate: 80, exp: 152, evo: { targetSpeciesId: 'permafrost', level: 27 }, habitat: 'Frostspire Pass', desc: 'Crowned with budding ice antlers, it shatters frozen boulders effortlessly.' },
  { n: 71, id: 'permafrost', name: 'Permafrost', title: 'Alpine Monarch Kin', el: ['Ice', 'Fighting'], stats: [112, 122, 104, 72, 86, 68], catchRate: 40, exp: 238, habitat: 'Frostspire Pass', desc: 'A towering frost-antlered colossus whose roar conjures swirling snowstorms.' },
  { n: 72, id: 'rimeowl', name: 'Rimeowl', title: 'Tundra Owl Kin', el: ['Ice', 'Aether'], stats: [62, 48, 56, 80, 76, 68], catchRate: 135, exp: 88, evo: { targetSpeciesId: 'borealis', level: 22 }, habitat: 'Frostspire Pass', desc: 'Silent snow-white wings shimmer with faint pastel ribbons under winter stars.' },
  { n: 73, id: 'borealis', name: 'Borealis', title: 'Aurora Owl Kin', el: ['Ice', 'Aether'], stats: [86, 66, 78, 118, 108, 92], catchRate: 50, exp: 204, habitat: 'Frostspire Pass', desc: 'Its plumage weaves the living northern lights across Frostspire’s midnight sky.' },
  { n: 74, id: 'hailram', name: 'Hailram', title: 'Alpine Ibex Kin', el: ['Ice', 'Metal'], stats: [64, 74, 80, 50, 62, 66], catchRate: 135, exp: 88, evo: { targetSpeciesId: 'cryosteel', level: 22 }, habitat: 'Frostspire Pass', desc: 'Leaps confidently across sheer glacial cliffs on iron-hard hooves.' },
  { n: 75, id: 'cryosteel', name: 'Cryosteel', title: 'Frost-Iron Ibex Kin', el: ['Ice', 'Metal'], stats: [90, 104, 114, 68, 86, 84], catchRate: 50, exp: 202, habitat: 'Frostspire Pass', desc: 'Horns of frozen steel slice straight through avalanche ice without slowing down.' },
  { n: 76, id: 'shiverfin', name: 'Shiverfin', title: 'Fjord Narwhal Kin', el: ['Water', 'Ice'], stats: [70, 68, 62, 74, 68, 64], catchRate: 130, exp: 90, evo: { targetSpeciesId: 'narwhalance', level: 23 }, habitat: 'Frostspire Pass', desc: 'Carves shimmering ice sculptures along frozen fjords with its crystalline horn.' },
  { n: 77, id: 'narwhalance', name: 'Narwhalance', title: 'Glacier Lancer Kin', el: ['Water', 'Ice'], stats: [100, 98, 88, 106, 94, 84], catchRate: 48, exp: 206, habitat: 'Frostspire Pass', desc: 'Charges through frozen seas like a royal jousting lance of pure glacier crystal.' },

  // === 078-081: SHARD-BRANCHING FAMILY ===
  { n: 78, id: 'morphkin', name: 'Morphkin', title: 'Prism Fox Kin', el: ['Aether'], stats: [58, 54, 54, 64, 62, 64], catchRate: 85, exp: 88, evo: { targetSpeciesId: 'pyrekin', shardItemId: 'ember_shard' }, habitat: 'Whispering Woods (Rare)', desc: 'A luminous Aether creature whose crystalline core reshapes itself with an Ember, Tide, or Volt Shard.' },
  { n: 79, id: 'pyrekin', name: 'Pyrekin', title: 'Solar Prism Kin', el: ['Fire', 'Aether'], stats: [82, 88, 72, 108, 86, 94], catchRate: 45, exp: 195, habitat: 'Ember Shard Evolution', desc: 'Infused with an Ember Shard, Pyrekin’s crystalline tails burn like miniature solar flares.' },
  { n: 80, id: 'tidekin', name: 'Tidekin', title: 'Tidal Prism Kin', el: ['Water', 'Aether'], stats: [96, 68, 82, 104, 104, 76], catchRate: 45, exp: 195, habitat: 'Tide Shard Evolution', desc: 'Infused with a Tide Shard, Tidekin dissolves gracefully into shimmering water mist at will.' },
  { n: 81, id: 'voltkin', name: 'Voltkin', title: 'Storm Prism Kin', el: ['Electric', 'Aether'], stats: [74, 72, 66, 112, 84, 122], catchRate: 45, exp: 195, habitat: 'Volt Shard Evolution', desc: 'Infused with a Volt Shard, Voltkin darts as a streak of iridescent plasma faster than sound.' },

  // === 082-094: ZONE 7-8 VOLCANO, ECLIPSE & ASTRAL RUINS ===
  { n: 82, id: 'magmite', name: 'Magmite', title: 'Obsidian Tortoise Kin', el: ['Fire', 'Earth'], stats: [68, 66, 82, 64, 58, 32], catchRate: 120, exp: 92, evo: { targetSpeciesId: 'calderox', level: 22 }, habitat: 'Cinderpeak Wastes', desc: 'Basks in glowing lava vents until its obsidian shell shimmers cherry-red.' },
  { n: 83, id: 'calderox', name: 'Calderox', title: 'Magma Wyrm-Shell Kin', el: ['Fire', 'Earth'], stats: [88, 86, 104, 88, 76, 42], catchRate: 65, exp: 162, evo: { targetSpeciesId: 'volcanox', level: 30 }, habitat: 'Cinderpeak Wastes', desc: 'Twin vents along its ridged carapace release billowing plumes of volcanic ash.' },
  { n: 84, id: 'volcanox', name: 'Volcanox', title: 'Caldera Wyrm Kin', el: ['Fire', 'Earth'], stats: [110, 108, 122, 112, 92, 50], catchRate: 35, exp: 248, habitat: 'Cinderpeak Wastes', desc: 'A living volcano whose roar awakens dormant magma chambers across Cinderpeak.' },
  { n: 85, id: 'plasmaw', name: 'Plasmaw', title: 'Storm Ridge Drake Kin', el: ['Electric', 'Metal'], stats: [66, 76, 74, 82, 64, 78], catchRate: 95, exp: 105, evo: { targetSpeciesId: 'raildrake', level: 26 }, habitat: 'Cinderpeak Wastes', desc: 'Magnetized scales hover slightly above its hide, crackling with blue plasma.' },
  { n: 86, id: 'raildrake', name: 'Raildrake', title: 'Magneto Wyvern Kin', el: ['Electric', 'Metal'], stats: [90, 104, 102, 114, 86, 98], catchRate: 45, exp: 232, habitat: 'Cinderpeak Wastes', desc: 'Accelerates electromagnetic bolts along its twin chrome wings like a living railgun.' },
  { n: 87, id: 'grimveil', name: 'Grimveil', title: 'Eclipse Raven Kin', el: ['Shadow', 'Wind'], stats: [64, 78, 58, 78, 66, 88], catchRate: 95, exp: 104, evo: { targetSpeciesId: 'reapwing', level: 26 }, habitat: 'Cinderpeak Wastes', desc: 'Perches atop obsidian spires watching over Solara’s twilight borders.' },
  { n: 88, id: 'reapwing', name: 'Reapwing', title: 'Dusk Sovereign Kin', el: ['Shadow', 'Wind'], stats: [86, 108, 78, 106, 88, 114], catchRate: 45, exp: 230, habitat: 'Astral Summit', desc: 'Silent as an eclipse, its crescent feathers carve ribbons of dark wind.' },
  { n: 89, id: 'stardust', name: 'Stardust', title: 'Comet Cub Kin', el: ['Aether', 'Wind'], stats: [62, 66, 58, 76, 66, 74], catchRate: 60, exp: 108, evo: { targetSpeciesId: 'astralyn', level: 24 }, habitat: 'Astral Summit', desc: 'A rare starlit griffin cub said to have descended from Solara’s highest constellation.' },
  { n: 90, id: 'astralyn', name: 'Astralyn', title: 'Nebula Griffin Kin', el: ['Aether', 'Wind'], stats: [82, 86, 76, 102, 88, 96], catchRate: 40, exp: 185, evo: { targetSpeciesId: 'celestigon', level: 32 }, habitat: 'Astral Summit', desc: 'Leaves trails of glittering cosmic dust as it patrols ancient marble sanctuaries.' },
  { n: 91, id: 'celestigon', name: 'Celestigon', title: 'Apex Cosmic Wyrm Kin', el: ['Aether', 'Wind'], stats: [104, 106, 92, 128, 106, 114], catchRate: 25, exp: 270, habitat: 'Astral Summit (Rare)', desc: 'Solara’s legendary pseudo-apex sovereign of the skies, crowned in living starlight.' },
  { n: 92, id: 'relicore', name: 'Relicore', title: 'Ancient Rune Relic Kin', el: ['Earth', 'Aether'], stats: [74, 72, 92, 82, 84, 42], catchRate: 75, exp: 112, evo: { targetSpeciesId: 'monolithos', level: 26 }, habitat: 'Astral Summit', desc: 'A floating carved stone core awakened by Solara’s ancient leyline resonance.' },
  { n: 93, id: 'monolithos', name: 'Monolithos', title: 'Astral Obelisk Kin', el: ['Earth', 'Aether'], stats: [106, 98, 124, 112, 110, 48], catchRate: 35, exp: 236, habitat: 'Astral Summit', desc: 'An ancient floating obelisk guardian built by Solara’s earliest Wayfarers.' },
  { n: 94, id: 'mimicrest', name: 'Mimicrest', title: 'Gilded Trickster Kin', el: ['Shadow', 'Metal'], stats: [84, 96, 102, 92, 96, 76], catchRate: 55, exp: 198, habitat: 'Astral Summit (Rare)', desc: 'Disguises itself as an ornate golden treasure chest, delighting in startling greedy explorers.' },

  // === 095-100: THE 6 MYTHIC GUARDIANS OF SOLARA ===
  { n: 95, id: 'solarius', name: 'Solarius', title: 'Guardian of Dawn', el: ['Fire', 'Aether'], stats: [104, 108, 92, 132, 102, 112], catchRate: 32, exp: 300, habitat: 'Sun Shrine · Cinderpeak', desc: 'Mythic Phoenix-Lion of Dawn whose blazing mane restores warmth to Solara every morning.', mythic: true, moves: [{ level: 1, moveId: 'caldera_eruption' }, { level: 1, moveId: 'starlight_veil' }, { level: 1, moveId: 'solar_flare' }, { level: 1, moveId: 'astral_meteor' }] },
  { n: 96, id: 'thalassor', name: 'Thalassor', title: 'Guardian of Tides', el: ['Water', 'Ice'], stats: [118, 98, 108, 126, 114, 86], catchRate: 32, exp: 300, habitat: 'Abyssal Shrine · Sunken Coast', desc: 'Mythic Deep-Sea Leviathan whose serene currents govern every ocean and glacier across Solara.', mythic: true, moves: [{ level: 1, moveId: 'abyssal_surge' }, { level: 1, moveId: 'permafrost_nova' }, { level: 1, moveId: 'maelstrom_roar' }, { level: 1, moveId: 'aurora_beam' }] },
  { n: 97, id: 'verdanox', name: 'Verdanox', title: 'Guardian of Roots', el: ['Grass', 'Earth'], stats: [116, 124, 114, 100, 102, 94], catchRate: 32, exp: 300, habitat: 'Heartwood Shrine · Frostspire', desc: 'Mythic World-Stag whose emerald antlers weave life through every forest and mountain valley.', mythic: true, moves: [{ level: 1, moveId: 'timber_crush' }, { level: 1, moveId: 'tectonic_quake' }, { level: 1, moveId: 'world_root' }, { level: 1, moveId: 'sun_bloom' }] },
  { n: 98, id: 'vortexia', name: 'Vortexia', title: 'Guardian of Storms', el: ['Electric', 'Wind'], stats: [98, 104, 88, 130, 98, 132], catchRate: 32, exp: 300, habitat: 'Storm Peak · Cinderpeak', desc: 'Mythic Sky Serpent riding perpetual thunderclouds at the rooftop of the world.', mythic: true, moves: [{ level: 1, moveId: 'volt_overdrive' }, { level: 1, moveId: 'sky_cyclone' }, { level: 1, moveId: 'sky_tempest' }, { level: 1, moveId: 'jet_stream' }] },
  { n: 99, id: 'umbrath', name: 'Umbrath', title: 'Guardian of Eclipse', el: ['Shadow', 'Poison'], stats: [102, 106, 94, 134, 106, 108], catchRate: 32, exp: 300, habitat: 'Eclipse Altar · Cinderpeak', desc: 'Mythic Rift Wraith born in the silence between eclipses, balancing light with tranquil dusk.', mythic: true, moves: [{ level: 1, moveId: 'void_reap' }, { level: 1, moveId: 'bog_cataclysm' }, { level: 1, moveId: 'umbrath_rift' }, { level: 1, moveId: 'focus_mind' }] },
  { n: 100, id: 'aetherion', name: 'Aetherion', title: 'Prime Architect of Solara', el: ['Aether', 'Metal'], stats: [116, 112, 112, 138, 116, 106], catchRate: 28, exp: 350, habitat: 'Celestial Summit · Endgame', desc: 'The #100 Prime Sovereign of Solara. Rings of luminous cosmic alloy orbit its crystalline heart.', mythic: true, moves: [{ level: 1, moveId: 'astral_meteor' }, { level: 1, moveId: 'anchor_crush' }, { level: 1, moveId: 'genesis_ray' }, { level: 1, moveId: 'focus_mind' }] },
];

const MAGMA_CORE_TRAIT = { name: 'Magma Core', description: 'Boosts Fire move power by 30% when below 35% HP.' };

// === NEW STARTER LINES (Blazeling / Finspark / Bramblet) + 3-stage wild candidate & Route 1 evolutions ===
const RAW_V2: CompactSpeciesInput[] = [
  { n: 1, id: 'blazeling', name: 'Blazeling', title: 'Lava Scale Kin', el: ['Fire'], stats: [54, 60, 52, 50, 46, 50], catchRate: 45, exp: 64, trait: MAGMA_CORE_TRAIT, evo: { targetSpeciesId: 'scorchrex', level: 16 }, habitat: 'Wayfarer Guildhall Starter', desc: 'Its obsidian scales are veined with molten cracks that glow brighter when it is excited. The crystal at the tip of its tail stores heat.', moves: [{ level: 1, moveId: 'tackle' }, { level: 1, moveId: 'hush_growl' }, { level: 5, moveId: 'spark_nip' }, { level: 9, moveId: 'scratch' }, { level: 13, moveId: 'ember_spark' }, { level: 17, moveId: 'rally_cry' }, { level: 21, moveId: 'flame_fang' }, { level: 27, moveId: 'magma_charge' }, { level: 34, moveId: 'caldera_eruption' }] },
  { n: 2, id: 'scorchrex', name: 'Scorchrex', title: 'Lava Brute Kin', el: ['Fire', 'Fighting'], stats: [78, 92, 80, 64, 62, 66], catchRate: 45, exp: 142, trait: MAGMA_CORE_TRAIT, evo: { targetSpeciesId: 'infernarch', level: 32 }, habitat: 'Evolved from Blazeling', desc: 'Heat-venting shoulder plates and a molten crystal mace tail make Scorchrex a fearless brawler.', moves: [{ level: 1, moveId: 'spark_nip' }, { level: 1, moveId: 'ember_spark' }, { level: 16, moveId: 'pebble_jab' }, { level: 21, moveId: 'flame_fang' }, { level: 26, moveId: 'boulder_knuckle' }, { level: 30, moveId: 'magma_charge' }, { level: 36, moveId: 'caldera_eruption' }] },
  { n: 3, id: 'infernarch', name: 'Infernarch', title: 'Magma Titan Kin', el: ['Fire', 'Earth'], stats: [102, 118, 110, 80, 76, 70], catchRate: 30, exp: 235, trait: MAGMA_CORE_TRAIT, habitat: 'Evolved from Scorchrex', desc: 'A walking volcano crowned with obsidian horns, rivers of magma flowing between its armor plates.' },
  { n: 4, id: 'finspark', name: 'Finspark', title: 'Reef Shark Kin', el: ['Water'], stats: [52, 58, 48, 50, 46, 62], catchRate: 45, exp: 64, evo: { targetSpeciesId: 'surgefang', level: 16 }, habitat: 'Wayfarer Guildhall Starter', desc: 'A spirited shark pup whose glowing dorsal crest flares brightly whenever it picks a fight.', moves: [{ level: 1, moveId: 'tackle' }, { level: 1, moveId: 'taunt_glare' }, { level: 5, moveId: 'tide_flick' }, { level: 9, moveId: 'nibble' }, { level: 13, moveId: 'aqua_dart' }, { level: 17, moveId: 'swift_step' }, { level: 21, moveId: 'reef_slap' }, { level: 27, moveId: 'coral_whirl' }, { level: 34, moveId: 'abyssal_surge' }] },
  { n: 5, id: 'surgefang', name: 'Surgefang', title: 'Tide Brawler Kin', el: ['Water', 'Fighting'], stats: [74, 90, 70, 66, 62, 90], catchRate: 45, exp: 142, evo: { targetSpeciesId: 'abyssaltusk', level: 32 }, habitat: 'Evolved from Finspark', desc: 'Armored jaw plates and razor cyan forearm fins power its relentless close-range assaults.', moves: [{ level: 1, moveId: 'tide_flick' }, { level: 1, moveId: 'aqua_dart' }, { level: 16, moveId: 'quick_jab' }, { level: 21, moveId: 'reef_slap' }, { level: 26, moveId: 'heron_kick' }, { level: 30, moveId: 'coral_whirl' }, { level: 36, moveId: 'abyssal_surge' }] },
  { n: 6, id: 'abyssaltusk', name: 'Abyssaltusk', title: 'Deep Sea Titan Kin', el: ['Water', 'Shadow'], stats: [96, 114, 88, 80, 76, 98], catchRate: 30, exp: 235, habitat: 'Evolved from Surgefang', desc: 'Bioluminescent stripes trace its armored abyssal hide as it hunts with twin ivory tusks in the deepest trenches.' },
  { n: 7, id: 'bramblet', name: 'Bramblet', title: 'Leaf Raptor Kin', el: ['Grass'], stats: [48, 58, 46, 56, 48, 68], catchRate: 45, exp: 64, evo: { targetSpeciesId: 'canopyrex', level: 16 }, habitat: 'Wayfarer Guildhall Starter', desc: 'A quick forest raptor whose crest of layered leaf-feathers rustles when it senses danger.', moves: [{ level: 1, moveId: 'scratch' }, { level: 1, moveId: 'rally_cry' }, { level: 5, moveId: 'leaf_flick' }, { level: 9, moveId: 'quick_pounce' }, { level: 13, moveId: 'briar_swipe' }, { level: 17, moveId: 'swift_step' }, { level: 21, moveId: 'razor_fern' }, { level: 27, moveId: 'sap_drain' }, { level: 34, moveId: 'sylvan_nova' }] },
  { n: 8, id: 'canopyrex', name: 'Canopyrex', title: 'Jungle Stalker Kin', el: ['Grass', 'Fighting'], stats: [70, 88, 62, 76, 66, 96], catchRate: 45, exp: 142, evo: { targetSpeciesId: 'verdantyr', level: 32 }, habitat: 'Evolved from Bramblet', desc: 'Bark-braced forearms and sickle claws let it vanish into the canopy and strike from above.', moves: [{ level: 1, moveId: 'leaf_flick' }, { level: 1, moveId: 'briar_swipe' }, { level: 16, moveId: 'feral_rend' }, { level: 21, moveId: 'razor_fern' }, { level: 26, moveId: 'heron_kick' }, { level: 30, moveId: 'sap_drain' }, { level: 36, moveId: 'sylvan_nova' }] },
  { n: 9, id: 'verdantyr', name: 'Verdantyr', title: 'Apex Jungle Tyrant Kin', el: ['Grass', 'Earth'], stats: [96, 112, 90, 88, 82, 92], catchRate: 30, exp: 235, habitat: 'Evolved from Canopyrex', desc: 'Hardwood-plated and crowned with amber horns and giant leaf plumes, it rules the deepest jungle.' },

  // Former starter candidates — now full 3-stage wild lines!
  { n: 110, id: 'pyrofox', name: 'Pyrofox', title: 'Cinder Twin-Tail Kin', el: ['Fire'], stats: [50, 58, 46, 62, 50, 72], catchRate: 120, exp: 80, evo: { targetSpeciesId: 'cindervulp', level: 16 }, habitat: 'Rustcanyon Trail', desc: 'Two flickering plume tails scatter golden sparks as it darts across the canyon mesas.' },
  { n: 111, id: 'thornfawn', name: 'Thornfawn', title: 'Rune Antler Kin', el: ['Grass', 'Aether'], stats: [58, 52, 52, 66, 66, 70], catchRate: 120, exp: 80, evo: { targetSpeciesId: 'runestag', level: 16 }, habitat: 'Whispering Woods', desc: 'Glowing runes pulse in its crystalline antlers when travelers enter its grove.' },
  { n: 112, id: 'tidecrest', name: 'Tidecrest', title: 'Halo Axolotl Kin', el: ['Water'], stats: [64, 50, 56, 66, 60, 52], catchRate: 120, exp: 80, evo: { targetSpeciesId: 'coralotl', level: 16 }, habitat: 'Sunken Coast', desc: 'A gentle axolotl-like creature whose translucent halo fin ripples in time with the tide.' },
  { n: 113, id: 'cindervulp', name: 'Cindervulp', title: 'Blaze Hunter Kin', el: ['Fire', 'Aether'], stats: [68, 78, 62, 92, 74, 98], catchRate: 65, exp: 155, evo: { targetSpeciesId: 'solakitsune', level: 32 }, habitat: 'Evolved from Pyrofox', desc: 'A glowing ember-rune on its brow focuses searing solar heat into its sweeping twin flame tails.' },
  { n: 114, id: 'solakitsune', name: 'Solakitsune', title: 'Solar Sovereign Kin', el: ['Fire', 'Aether'], stats: [86, 94, 78, 122, 96, 114], catchRate: 30, exp: 245, habitat: 'Evolved from Cindervulp', desc: 'Crowned in a floating ring of solar fire, its five radiant tails can turn midnight into dawn.' },
  { n: 115, id: 'runestag', name: 'Runestag', title: 'Leyline Stag Kin', el: ['Grass', 'Aether'], stats: [78, 72, 72, 94, 92, 90], catchRate: 65, exp: 155, evo: { targetSpeciesId: 'aetherhart', level: 32 }, habitat: 'Evolved from Thornfawn', desc: 'Swift guardian of ancient groves whose branching jade antlers hum with Solara’s forest leylines.' },
  { n: 116, id: 'aetherhart', name: 'Aetherhart', title: 'Forest Monarch Kin', el: ['Grass', 'Aether'], stats: [100, 90, 92, 120, 114, 102], catchRate: 30, exp: 245, habitat: 'Evolved from Runestag', desc: 'An awe-inspiring forest sovereign cradling a luminous Aether orb between its crystalline emerald antlers.' },
  { n: 117, id: 'coralotl', name: 'Coralotl', title: 'Reef Guardian Kin', el: ['Water', 'Aether'], stats: [86, 70, 76, 92, 86, 74], catchRate: 65, exp: 155, evo: { targetSpeciesId: 'astraloth', level: 32 }, habitat: 'Evolved from Tidecrest', desc: 'Twin water-halos hover above its feathered coral crest as it patrols sunken reef sanctuaries.' },
  { n: 118, id: 'astraloth', name: 'Astraloth', title: 'Celestial Reef Dragon Kin', el: ['Water', 'Aether'], stats: [108, 92, 96, 122, 108, 92], catchRate: 30, exp: 245, habitat: 'Evolved from Coralotl', desc: 'Undergoing a miraculous metamorphosis, it ascends into a winged celestial reef-dragon ringed by three aqua halos.' },

  // Stage 3 Route 1 Fan-Favorite Evolutions
  { n: 119, id: 'galvanix', name: 'Galvanix', title: 'Thunder Tempest Kin', el: ['Electric', 'Wind'], stats: [84, 102, 74, 114, 82, 128], catchRate: 35, exp: 235, habitat: 'Evolved from Volthare', desc: 'Cloaked in swirling storm clouds and arcs of cyan lightning, Galvanix outruns the thunder it summons.', rarity: 'Ultra Rare' },
  { n: 120, id: 'nyxveil', name: 'Nyxveil', title: 'Eclipse Phantom Kin', el: ['Shadow', 'Aether'], stats: [86, 94, 76, 118, 96, 114], catchRate: 35, exp: 235, habitat: 'Evolved from Shadefox', desc: 'Draped in a starry cloak of living twilight, Nyxveil commands eclipse flames beneath a floating lunar crest.', rarity: 'Ultra Rare' },

  // === 121-140: 20 NEW ULTRA-BASIC EARLY-GAME COMMON WILDKINS ===
  { n: 121, id: 'pipmouse', name: 'Pipmouse', title: 'Field Mouse Kin', el: ['Normal'], stats: [34, 28, 26, 22, 24, 42], catchRate: 255, exp: 38, evo: { targetSpeciesId: 'burrowrat', level: 12 }, habitat: 'Sunmeadow & Route 1 (Common)', desc: 'A tiny, nimble meadow mouse that scurries through clover gathering fallen seeds.', rarity: 'Common' },
  { n: 122, id: 'burrowrat', name: 'Burrowrat', title: 'Meadow Vole Kin', el: ['Normal', 'Earth'], stats: [62, 66, 56, 36, 48, 72], catchRate: 140, exp: 118, habitat: 'Evolved from Pipmouse', desc: 'Digs cozy burrows beneath Route 1 fences and defends its hoard with quick nibbles.', rarity: 'Uncommon' },
  { n: 123, id: 'cottontuft', name: 'Cottontuft', title: 'Meadow Bunny Kin', el: ['Normal'], stats: [38, 26, 28, 24, 30, 44], catchRate: 255, exp: 40, evo: { targetSpeciesId: 'bramblehare', level: 14 }, habitat: 'Sunmeadow & Route 1 (Common)', desc: 'A gentle floppy-eared field bunny that freezes still in tall grass when startled.', rarity: 'Common' },
  { n: 124, id: 'bramblehare', name: 'Bramblehare', title: 'Field Rabbit Kin', el: ['Normal'], stats: [66, 68, 56, 44, 58, 84], catchRate: 130, exp: 125, habitat: 'Evolved from Cottontuft', desc: 'Leaps effortlessly over hedgerows on powerful hind legs across Sunmeadow’s plains.', rarity: 'Uncommon' },
  { n: 125, id: 'twigsprout', name: 'Twigsprout', title: 'Seedling Bulb Kin', el: ['Grass'], stats: [38, 26, 30, 30, 30, 26], catchRate: 255, exp: 38, evo: { targetSpeciesId: 'hedgebush', level: 12 }, habitat: 'Sunmeadow & Route 1 (Common)', desc: 'A humble little seed-bulb that basks in sunny patches along country paths.', rarity: 'Common' },
  { n: 126, id: 'hedgebush', name: 'Hedgebush', title: 'Berry Hedgehog Kin', el: ['Grass'], stats: [68, 56, 68, 60, 62, 46], catchRate: 135, exp: 122, habitat: 'Evolved from Twigsprout', desc: 'Curls into a leafy meadow bush studded with sweet berries to hide from passing travelers.', rarity: 'Uncommon' },
  { n: 127, id: 'dewsnail', name: 'Dewsnail', title: 'Garden Snail Kin', el: ['Water'], stats: [42, 24, 38, 28, 34, 18], catchRate: 255, exp: 38, evo: { targetSpeciesId: 'mosshell', level: 13 }, habitat: 'Route 1 & Sunlit Clearing (Common)', desc: 'Leaves a cool glistening trail across dewy morning grass and damp garden stones.', rarity: 'Common' },
  { n: 128, id: 'mosshell', name: 'Mosshell', title: 'Pond Snail Kin', el: ['Water', 'Grass'], stats: [76, 50, 78, 64, 70, 30], catchRate: 130, exp: 126, habitat: 'Evolved from Dewsnail', desc: 'Carries a thriving tuft of pond moss on its sturdy shell, soaking up rain showers.', rarity: 'Uncommon' },
  { n: 129, id: 'cloverbug', name: 'Cloverbug', title: 'Garden Beetle Kin', el: ['Grass'], stats: [36, 28, 36, 24, 28, 32], catchRate: 255, exp: 39, evo: { targetSpeciesId: 'shellbeetle', level: 13 }, habitat: 'Route 1 & Sunlit Clearing (Common)', desc: 'A cheerful little beetle spotted with clover markings that naps under oak leaves.', rarity: 'Common', moves: [{ level: 1, moveId: 'bug_bite' }, { level: 1, moveId: 'leaf_flick' }, { level: 1, moveId: 'hush_growl' }, { level: 5, moveId: 'briar_swipe' }, { level: 10, moveId: 'shell_bash' }] },
  { n: 130, id: 'shellbeetle', name: 'Shellbeetle', title: 'Bronze Beetle Kin', el: ['Grass', 'Metal'], stats: [64, 66, 82, 44, 58, 52], catchRate: 125, exp: 128, habitat: 'Evolved from Cloverbug', desc: 'Its hardened bronze-green carapace shrugs off light bumps while foraging in the brush.', rarity: 'Uncommon' },
  { n: 131, id: 'puddletad', name: 'Puddletad', title: 'Pond Tadpole Kin', el: ['Water'], stats: [36, 26, 26, 30, 28, 38], catchRate: 255, exp: 38, evo: { targetSpeciesId: 'creeknewt', level: 12 }, habitat: 'Route 1 & Clearing Ponds (Common)', desc: 'Darts in playful circles through shallow rain puddles and gentle village brooks.', rarity: 'Common' },
  { n: 132, id: 'creeknewt', name: 'Creeknewt', title: 'River Newt Kin', el: ['Water'], stats: [66, 58, 56, 66, 62, 68], catchRate: 135, exp: 124, habitat: 'Evolved from Puddletad', desc: 'Glides calmly along clear woodland streams, sunning itself on smooth riverbanks.', rarity: 'Uncommon' },
  { n: 133, id: 'pebblite', name: 'Pebblite', title: 'Pebble Pillbug Kin', el: ['Earth'], stats: [40, 28, 44, 20, 28, 22], catchRate: 255, exp: 40, evo: { targetSpeciesId: 'cobblebug', level: 14 }, habitat: 'Route 1 & Clearing (Common)', desc: 'Rolls into a perfectly round grey river pebble whenever footsteps approach.', rarity: 'Common' },
  { n: 134, id: 'cobblebug', name: 'Cobblebug', title: 'Cobble Pillbug Kin', el: ['Earth'], stats: [72, 64, 88, 34, 54, 36], catchRate: 125, exp: 128, habitat: 'Evolved from Pebblite', desc: 'Layered smooth river stones form an interlocking shell that tumbles down dirt hills.', rarity: 'Uncommon' },
  { n: 135, id: 'peepchick', name: 'Peepchick', title: 'Meadow Sparrow Kin', el: ['Normal', 'Wind'], stats: [34, 30, 26, 26, 26, 42], catchRate: 255, exp: 38, evo: { targetSpeciesId: 'fieldlark', level: 12 }, habitat: 'Sunmeadow & Route 1 (Common)', desc: 'Hops along fence posts chirping happily every morning at sunrise.', rarity: 'Common', moves: [{ level: 1, moveId: 'quick_peck' }, { level: 1, moveId: 'wing_flutter' }, { level: 1, moveId: 'swift_step' }, { level: 6, moveId: 'wind_peck' }, { level: 10, moveId: 'quick_pounce' }] },
  { n: 136, id: 'fieldlark', name: 'Fieldlark', title: 'Meadow Lark Kin', el: ['Normal', 'Wind'], stats: [64, 66, 54, 52, 54, 82], catchRate: 135, exp: 122, habitat: 'Evolved from Peepchick', desc: 'Swoops low over golden fields catching wind drafts with crisp speckled wings.', rarity: 'Uncommon', moves: [{ level: 1, moveId: 'quick_peck' }, { level: 1, moveId: 'wing_flutter' }, { level: 1, moveId: 'swift_step' }, { level: 5, moveId: 'wind_peck' }, { level: 12, moveId: 'zephyr_pulse' }, { level: 18, moveId: 'tempest_dive' }] },
  { n: 137, id: 'fluffseed', name: 'Fluffseed', title: 'Dandelion Puff Kin', el: ['Grass', 'Wind'], stats: [36, 22, 26, 30, 34, 38], catchRate: 255, exp: 38, evo: { targetSpeciesId: 'breezedown', level: 13 }, habitat: 'Sunmeadow & Route 1 (Common)', desc: 'Drifts lazily on gentle afternoon breezes like a tiny smiling dandelion seed.', rarity: 'Common' },
  { n: 138, id: 'breezedown', name: 'Breezedown', title: 'Cotton Puff Kin', el: ['Grass', 'Wind'], stats: [66, 46, 54, 68, 72, 74], catchRate: 135, exp: 124, habitat: 'Evolved from Fluffseed', desc: 'Bounces lightly across sunny meadows, scattering soft tufts of cotton on the wind.', rarity: 'Uncommon' },
  { n: 139, id: 'loamworm', name: 'Loamworm', title: 'Garden Worm Kin', el: ['Earth'], stats: [40, 26, 28, 22, 26, 28], catchRate: 255, exp: 36, habitat: 'Sunmeadow & Route 1 (Common)', desc: 'Keeps Sunmeadow’s garden soil rich and soft, popping out after spring rain.', rarity: 'Common' },
  { n: 140, id: 'dustmoth', name: 'Dustmoth', title: 'Meadow Moth Kin', el: ['Normal', 'Wind'], stats: [38, 24, 28, 32, 32, 38], catchRate: 255, exp: 39, habitat: 'Route 1 & Sunlit Clearing (Common)', desc: 'A quiet, warm-beige meadow moth that flutters gently around village lanterns at dusk.', rarity: 'Common' },
];

const STARTER_FAMILY_IDS = new Set([
  'blazeling', 'scorchrex', 'infernarch',
  'finspark', 'surgefang', 'abyssaltusk',
  'bramblet', 'canopyrex', 'verdantyr',
]);

function inferRarity(r: CompactSpeciesInput): RarityTier {
  if (r.rarity) return r.rarity;
  if (r.mythic) return 'Mythic';
  if (STARTER_FAMILY_IDS.has(r.id)) return 'Starter';
  const bst = r.stats.reduce((a, b) => a + b, 0);
  if (bst >= 520 || r.catchRate <= 45) return 'Ultra Rare';
  if (bst >= 430 || r.catchRate <= 110) return 'Rare';
  if (bst >= 300 || r.catchRate <= 185) return 'Uncommon';
  return 'Common';
}

export const SPECIES: Record<string, SpeciesDef> = {};
for (const r of [...RAW_100, ...RAW_V2]) {
  const baseStats: BaseStats = {
    hp: r.stats[0], atk: r.stats[1], def: r.stats[2],
    spi: r.stats[3], res: r.stats[4], spd: r.stats[5],
  };
  SPECIES[r.id] = {
    dexNumber: r.n,
    id: r.id,
    name: r.name,
    title: r.title,
    elements: r.el,
    baseStats,
    trait: r.trait ?? ELEMENT_TRAITS[r.el[0]],
    catchRate: r.catchRate,
    baseExpYield: r.exp,
    learnset: buildLearnset(r.el, r.moves),
    evolution: r.evo,
    habitat: r.habitat,
    description: r.desc,
    spriteKey: r.id,
    accentColor: ELEMENT_META[r.el[0]].color,
    implemented: true,
    isMythic: r.mythic,
    rarity: inferRarity(r),
  };
}

// Former starters are now wild Wildkins: renumber and relocate them
const FORMER_STARTERS: Record<string, { dex: number; habitat: string }> = {
  kindlekit: { dex: 101, habitat: 'Rustcanyon Trail' },
  cinderam: { dex: 102, habitat: 'Evolved from Kindlekit' },
  pyrehorn: { dex: 103, habitat: 'Evolved from Cinderam' },
  rippup: { dex: 104, habitat: 'Sunken Coast' },
  torrenter: { dex: 105, habitat: 'Evolved from Rippup' },
  abyssail: { dex: 106, habitat: 'Evolved from Torrenter' },
  sproutlyn: { dex: 107, habitat: 'Whispering Woods' },
  briarclaw: { dex: 108, habitat: 'Evolved from Sproutlyn' },
  sylvanark: { dex: 109, habitat: 'Evolved from Briarclaw' },
};
for (const [id, v] of Object.entries(FORMER_STARTERS)) {
  if (SPECIES[id]) {
    SPECIES[id].dexNumber = v.dex;
    SPECIES[id].habitat = v.habitat;
  }
}

export const SHARD_EVOLUTIONS: Record<string, Record<string, string>> = {
  morphkin: {
    ember_shard: 'pyrekin',
    tide_shard: 'tidekin',
    volt_shard: 'voltkin',
  },
};

export const SPECIES_LIST: SpeciesDef[] = Object.values(SPECIES).sort(
  (a, b) => a.dexNumber - b.dexNumber,
);

export const STARTER_IDS = ['blazeling', 'finspark', 'bramblet'] as const;

import type { MoveDef } from './types';

export const MOVES: Record<string, MoveDef> = {
  // === NEUTRAL / UTILITY ===
  tackle: { id: 'tackle', name: 'Ramming Tackle', element: 'Normal', category: 'Physical', power: 30, accuracy: 100, maxUses: 35, description: 'A sturdy full-body charge into the target.', vfx: 'impact' },
  scratch: { id: 'scratch', name: 'Claw Scratch', element: 'Normal', category: 'Physical', power: 30, accuracy: 100, maxUses: 35, description: 'Rakes the foe with sharp little claws.', vfx: 'slash' },
  nibble: { id: 'nibble', name: 'Quick Nibble', element: 'Normal', category: 'Physical', power: 28, accuracy: 100, maxUses: 35, description: 'A swift, scrappy bite aimed at the opponent.', vfx: 'bite' },
  bug_bite: { id: 'bug_bite', name: 'Bug Bite', element: 'Grass', category: 'Physical', power: 30, accuracy: 100, maxUses: 30, description: 'Nips the target with tiny mandibles.', vfx: 'bite' },
  quick_peck: { id: 'quick_peck', name: 'Quick Peck', element: 'Wind', category: 'Physical', power: 30, accuracy: 100, maxUses: 35, description: 'A darting beak strike favored by avian Wildkins.', vfx: 'peck' },
  wing_flutter: { id: 'wing_flutter', name: 'Wing Gust', element: 'Wind', category: 'Spirit', power: 34, accuracy: 100, maxUses: 30, description: 'Beats wings briskly to send a crisp puff of wind.', vfx: 'gust' },
  // Basic Level-1 Elemental Starters (original Solara moves so fish, embers & sprouts never spam Tackle!)
  tide_flick: { id: 'tide_flick', name: 'Tide Flick', element: 'Water', category: 'Spirit', power: 32, accuracy: 100, maxUses: 35, description: 'Flicks a brisk ribbon of creek water into the foe.', vfx: 'wave' },
  spark_nip: { id: 'spark_nip', name: 'Ember Bite', element: 'Fire', category: 'Physical', power: 34, accuracy: 100, maxUses: 35, description: 'Bites the target with superheated ember-lit fangs.', vfx: 'bite' },
  leaf_flick: { id: 'leaf_flick', name: 'Leaf Flick', element: 'Grass', category: 'Physical', power: 32, accuracy: 100, maxUses: 35, description: 'Whips a crisp forest leaf edge across the foe.', vfx: 'leaf' },
  volt_zap: { id: 'volt_zap', name: 'Volt Zap', element: 'Electric', category: 'Spirit', power: 32, accuracy: 100, maxUses: 35, description: 'Fires a lively dart of harmless-looking static.', statusEffect: { type: 'Jolted', chance: 0.1 }, vfx: 'spark' },
  pebble_flick: { id: 'pebble_flick', name: 'Pebble Flick', element: 'Earth', category: 'Physical', power: 32, accuracy: 100, maxUses: 35, description: 'Kicks a crisp volley of trail gravel at the target.', vfx: 'rock' },
  frost_flake: { id: 'frost_flake', name: 'Frost Flake', element: 'Ice', category: 'Spirit', power: 32, accuracy: 100, maxUses: 35, description: 'Scatters biting winter snow crystals at the foe.', vfx: 'frost' },
  venom_spit: { id: 'venom_spit', name: 'Venom Spit', element: 'Poison', category: 'Spirit', power: 32, accuracy: 100, maxUses: 35, description: 'Spits a stinging drop of bog nectar.', statusEffect: { type: 'Toxified', chance: 0.12 }, vfx: 'spore' },
  clang_tap: { id: 'clang_tap', name: 'Clang Tap', element: 'Metal', category: 'Physical', power: 34, accuracy: 100, maxUses: 35, description: 'Strikes sharply with a hardened metallic edge.', vfx: 'impact' },
  dusk_wisp: { id: 'dusk_wisp', name: 'Dusk Wisp', element: 'Shadow', category: 'Spirit', power: 32, accuracy: 100, maxUses: 35, description: 'Flings a flickering ember of twilight shadow.', vfx: 'shadow' },
  star_gleam: { id: 'star_gleam', name: 'Star Gleam', element: 'Aether', category: 'Spirit', power: 34, accuracy: 100, maxUses: 35, description: 'Emits a bright needle of resonant prism light.', vfx: 'beam' },
  quick_jab: { id: 'quick_jab', name: 'Quick Jab', element: 'Fighting', category: 'Physical', power: 34, accuracy: 100, maxUses: 35, description: 'Delivers a brisk, disciplined martial strike.', vfx: 'impact' },
  quick_pounce: { id: 'quick_pounce', name: 'Quick Pounce', element: 'Normal', category: 'Physical', power: 30, accuracy: 100, maxUses: 30, priority: 1, description: 'Lunges at blinding speed, always striking first.', vfx: 'impact' },
  feral_rend: { id: 'feral_rend', name: 'Feral Rend', element: 'Normal', category: 'Physical', power: 72, accuracy: 100, maxUses: 18, highCrit: true, description: 'A powerful sweeping claw strike. High critical-hit ratio.', vfx: 'slash' },
  rally_cry: { id: 'rally_cry', name: 'Rally Cry', element: 'Normal', category: 'Support', power: 0, accuracy: 100, maxUses: 25, description: 'Boosts Attack with a fierce battle cry.', statChange: { target: 'self', stat: 'atk', stages: 1, chance: 1 }, vfx: 'buff' },
  guard_curl: { id: 'guard_curl', name: 'Guard Curl', element: 'Normal', category: 'Support', power: 0, accuracy: 100, maxUses: 25, description: 'Tightens posture to raise Defense.', statChange: { target: 'self', stat: 'def', stages: 1, chance: 1 }, vfx: 'buff' },
  taunt_glare: { id: 'taunt_glare', name: 'Taunt Glare', element: 'Normal', category: 'Support', power: 0, accuracy: 100, maxUses: 30, description: 'Unnerves the foe with a sharp look, lowering their Defense.', statChange: { target: 'enemy', stat: 'def', stages: -1, chance: 1 }, vfx: 'buff' },
  hush_growl: { id: 'hush_growl', name: 'Hush Growl', element: 'Normal', category: 'Support', power: 0, accuracy: 100, maxUses: 30, description: 'Lets out a low warning rumble that lowers the foe’s Attack.', statChange: { target: 'enemy', stat: 'atk', stages: -1, chance: 1 }, vfx: 'buff' },
  swift_step: { id: 'swift_step', name: 'Swift Step', element: 'Wind', category: 'Support', power: 0, accuracy: 100, maxUses: 25, description: 'Focuses footwork to raise Speed by 1 stage.', statChange: { target: 'self', stat: 'spd', stages: 1, chance: 1 }, vfx: 'buff' },
  focus_mind: { id: 'focus_mind', name: 'Aether Focus', element: 'Aether', category: 'Support', power: 0, accuracy: 100, maxUses: 20, description: 'Calms the spirit to raise Spirit Attack.', statChange: { target: 'self', stat: 'spi', stages: 1, chance: 1 }, vfx: 'buff' },
  war_dance: { id: 'war_dance', name: 'Apex Stance', element: 'Fighting', category: 'Support', power: 0, accuracy: 100, maxUses: 15, description: 'Sharply raises Attack by 2 stages.', statChange: { target: 'self', stat: 'atk', stages: 2, chance: 1 }, vfx: 'buff' },

  // === EMBER ===
  cinder_butt: { id: 'cinder_butt', name: 'Cinder Butt', element: 'Fire', category: 'Physical', power: 48, accuracy: 100, maxUses: 25, description: 'Strikes with heated horns. May Scorch.', statusEffect: { type: 'Scorched', chance: 0.15 }, vfx: 'burst' },
  ember_spark: { id: 'ember_spark', name: 'Ember Flare', element: 'Fire', category: 'Spirit', power: 50, accuracy: 100, maxUses: 25, description: 'Launches glowing coals that may Scorch.', statusEffect: { type: 'Scorched', chance: 0.2 }, vfx: 'burst' },
  flame_fang: { id: 'flame_fang', name: 'Sear Bite', element: 'Fire', category: 'Physical', power: 66, accuracy: 98, maxUses: 18, description: 'Chomps with superheated fangs. May Scorch.', statusEffect: { type: 'Scorched', chance: 0.2 }, vfx: 'bite' },
  magma_charge: { id: 'magma_charge', name: 'Magma Rush', element: 'Fire', category: 'Physical', power: 82, accuracy: 95, maxUses: 15, description: 'Cloaks in molten fire and charges fiercely.', statusEffect: { type: 'Scorched', chance: 0.2 }, vfx: 'burst' },
  caldera_eruption: { id: 'caldera_eruption', name: 'Caldera Burst', element: 'Fire', category: 'Spirit', power: 98, accuracy: 90, maxUses: 10, description: 'Unleashes a volcanic wave of incandescent flame.', statusEffect: { type: 'Scorched', chance: 0.3 }, vfx: 'burst' },
  solar_flare: { id: 'solar_flare', name: 'Dawn Corona', element: 'Fire', category: 'Spirit', power: 112, accuracy: 92, maxUses: 8, description: 'Solarius’s signature flare of blinding dawn fire.', statusEffect: { type: 'Scorched', chance: 0.35 }, vfx: 'burst' },

  // === TIDE ===
  aqua_dart: { id: 'aqua_dart', name: 'Aqua Dart', element: 'Water', category: 'Spirit', power: 48, accuracy: 100, maxUses: 25, description: 'Fires pressurized foam jets at the target.', vfx: 'wave' },
  reef_slap: { id: 'reef_slap', name: 'Reef Tail', element: 'Water', category: 'Physical', power: 58, accuracy: 95, maxUses: 20, description: 'Whips the opponent with a water-slick tail.', vfx: 'wave' },
  coral_whirl: { id: 'coral_whirl', name: 'Coral Vortex', element: 'Water', category: 'Spirit', power: 74, accuracy: 95, maxUses: 16, description: 'Traps the target in a shimmering tidal gyre.', vfx: 'wave' },
  riptide_lance: { id: 'riptide_lance', name: 'Riptide Lance', element: 'Water', category: 'Physical', power: 84, accuracy: 95, maxUses: 15, highCrit: true, description: 'Pierces the foe with a spiraling tidal current. High critical-hit ratio.', vfx: 'peck' },
  abyssal_surge: { id: 'abyssal_surge', name: 'Abyssal Surge', element: 'Water', category: 'Spirit', power: 96, accuracy: 92, maxUses: 10, description: 'Summons a crushing deep-sea torrent.', vfx: 'wave' },
  maelstrom_roar: { id: 'maelstrom_roar', name: 'Trench Maelstrom', element: 'Water', category: 'Spirit', power: 112, accuracy: 92, maxUses: 8, description: 'Thalassor’s signature oceanic abyss wave.', vfx: 'wave' },

  // === VERDANT ===
  briar_swipe: { id: 'briar_swipe', name: 'Briar Swipe', element: 'Grass', category: 'Physical', power: 48, accuracy: 100, maxUses: 25, description: 'Slashes swiftly with thorny forest vines.', vfx: 'slash' },
  razor_fern: { id: 'razor_fern', name: 'Razor Fern', element: 'Grass', category: 'Spirit', power: 58, accuracy: 95, maxUses: 20, highCrit: true, description: 'Hurls spinning sharpened fern fronds. High critical-hit ratio.', vfx: 'leaf' },
  sap_drain: { id: 'sap_drain', name: 'Vital Sap', element: 'Grass', category: 'Spirit', power: 68, accuracy: 100, maxUses: 14, drainFraction: 0.45, description: 'Drains forest vitality to restore 45% of damage dealt.', vfx: 'drain' },
  sun_bloom: { id: 'sun_bloom', name: 'Sun Bloom', element: 'Grass', category: 'Support', power: 0, accuracy: 100, maxUses: 10, description: 'Absorbs sunlight to restore 45% of max HP.', healFraction: 0.45, vfx: 'buff' },
  canopy_storm: { id: 'canopy_storm', name: 'Canopy Rend', element: 'Grass', category: 'Physical', power: 82, accuracy: 95, maxUses: 15, highCrit: true, description: 'A ferocious emerald ambush powered by forest energy. High critical-hit ratio.', vfx: 'slash' },
  timber_crush: { id: 'timber_crush', name: 'Timber Slam', element: 'Grass', category: 'Physical', power: 88, accuracy: 92, maxUses: 12, description: 'Crashes down with ancient oak-hardened bark.', vfx: 'impact' },
  sylvan_nova: { id: 'sylvan_nova', name: 'Sylvan Nova', element: 'Grass', category: 'Spirit', power: 98, accuracy: 92, maxUses: 10, description: 'Unleashes radiant emerald petals charged with Aether.', vfx: 'leaf' },
  world_root: { id: 'world_root', name: 'Heartwood Wrath', element: 'Grass', category: 'Physical', power: 112, accuracy: 92, maxUses: 8, description: 'Verdanox’s signature eruption of living world-roots.', vfx: 'leaf' },

  // === GALE ===
  wind_peck: { id: 'wind_peck', name: 'Gale Peck', element: 'Wind', category: 'Physical', power: 46, accuracy: 100, maxUses: 25, description: 'Dives with wind-sharpened wings.', vfx: 'peck' },
  zephyr_pulse: { id: 'zephyr_pulse', name: 'Zephyr Pulse', element: 'Wind', category: 'Spirit', power: 64, accuracy: 100, maxUses: 20, description: 'Sends a slicing crescent of pressurized air.', vfx: 'gust' },
  jet_stream: { id: 'jet_stream', name: 'Jet Strike', element: 'Wind', category: 'Physical', power: 60, accuracy: 100, maxUses: 18, priority: 1, description: 'Rides a sudden tailwind to strike first.', vfx: 'gust' },
  tempest_dive: { id: 'tempest_dive', name: 'Tempest Dive', element: 'Wind', category: 'Physical', power: 86, accuracy: 92, maxUses: 15, description: 'Plummets from above wrapped in roaring wind.', vfx: 'gust' },
  sky_cyclone: { id: 'sky_cyclone', name: 'Sky Cyclone', element: 'Wind', category: 'Spirit', power: 96, accuracy: 90, maxUses: 10, description: 'Conjures a violent tornado across the arena.', vfx: 'gust' },

  // === VOLT ===
  static_hop: { id: 'static_hop', name: 'Static Jolt', element: 'Electric', category: 'Spirit', power: 48, accuracy: 100, maxUses: 25, description: 'Zaps the foe with lively static. May Jolt.', statusEffect: { type: 'Jolted', chance: 0.2 }, vfx: 'spark' },
  arc_kick: { id: 'arc_kick', name: 'Arc Kick', element: 'Electric', category: 'Physical', power: 68, accuracy: 95, maxUses: 18, description: 'Electrified strike that crackles on impact.', statusEffect: { type: 'Jolted', chance: 0.15 }, vfx: 'spark' },
  thunder_wing: { id: 'thunder_wing', name: 'Thunder Wing', element: 'Electric', category: 'Spirit', power: 80, accuracy: 95, maxUses: 15, description: 'Strikes with storm-charged golden arcs.', statusEffect: { type: 'Jolted', chance: 0.2 }, vfx: 'spark' },
  volt_overdrive: { id: 'volt_overdrive', name: 'Volt Overdrive', element: 'Electric', category: 'Spirit', power: 96, accuracy: 90, maxUses: 10, description: 'Discharges blinding arcs of high-voltage plasma.', statusEffect: { type: 'Jolted', chance: 0.25 }, vfx: 'spark' },
  sky_tempest: { id: 'sky_tempest', name: 'Vortex Thunder', element: 'Electric', category: 'Spirit', power: 112, accuracy: 92, maxUses: 8, description: 'Vortexia’s signature sky-splitting storm bolt.', statusEffect: { type: 'Jolted', chance: 0.35 }, vfx: 'spark' },

  // === BRAWL ===
  pebble_jab: { id: 'pebble_jab', name: 'Pebble Jab', element: 'Fighting', category: 'Physical', power: 50, accuracy: 100, maxUses: 25, description: 'A heavy stone-knuckle punch.', vfx: 'rock' },
  heron_kick: { id: 'heron_kick', name: 'Reed Kick', element: 'Fighting', category: 'Physical', power: 68, accuracy: 98, maxUses: 18, description: 'A sweeping martial arts kick.', vfx: 'impact' },
  boulder_knuckle: { id: 'boulder_knuckle', name: 'Crag Uppercut', element: 'Fighting', category: 'Physical', power: 82, accuracy: 95, maxUses: 15, description: 'A shattering granite-knuckle uppercut.', vfx: 'rock' },
  titan_breaker: { id: 'titan_breaker', name: 'Titan Breaker', element: 'Fighting', category: 'Physical', power: 100, accuracy: 90, maxUses: 10, description: 'An earth-shaking martial slam that crushes armor.', vfx: 'rock' },

  // === TERRA ===
  stone_toss: { id: 'stone_toss', name: 'Quartz Toss', element: 'Earth', category: 'Physical', power: 50, accuracy: 98, maxUses: 25, description: 'Flings jagged canyon quartz shards.', vfx: 'rock' },
  burrow_slam: { id: 'burrow_slam', name: 'Burrow Slam', element: 'Earth', category: 'Physical', power: 72, accuracy: 95, maxUses: 15, description: 'Tunnels briefly then erupts beneath the opponent.', vfx: 'rock' },
  basalt_crash: { id: 'basalt_crash', name: 'Basalt Crash', element: 'Earth', category: 'Physical', power: 82, accuracy: 95, maxUses: 15, description: 'Slams down with volcanic stone plating.', vfx: 'rock' },
  tectonic_quake: { id: 'tectonic_quake', name: 'Tectonic Rift', element: 'Earth', category: 'Physical', power: 98, accuracy: 92, maxUses: 10, description: 'Splits the ground beneath the opponent with immense weight.', vfx: 'rock' },

  // === FROST ===
  frost_shard: { id: 'frost_shard', name: 'Frost Shard', element: 'Ice', category: 'Spirit', power: 52, accuracy: 100, maxUses: 22, description: 'Launches crystalline ice needles. May Chill.', statusEffect: { type: 'Chilled', chance: 0.15 }, vfx: 'frost' },
  glacier_fang: { id: 'glacier_fang', name: 'Glacier Fang', element: 'Ice', category: 'Physical', power: 70, accuracy: 96, maxUses: 16, highCrit: true, description: 'Bites with subzero fangs. High crit ratio; may Chill.', statusEffect: { type: 'Chilled', chance: 0.2 }, vfx: 'bite' },
  aurora_beam: { id: 'aurora_beam', name: 'Aurora Ray', element: 'Ice', category: 'Spirit', power: 84, accuracy: 98, maxUses: 14, description: 'Fires shimmering polar light that lowers Attack.', statChange: { target: 'enemy', stat: 'atk', stages: -1, chance: 0.25 }, vfx: 'beam' },
  permafrost_nova: { id: 'permafrost_nova', name: 'Blizzard Spire', element: 'Ice', category: 'Spirit', power: 100, accuracy: 90, maxUses: 10, description: 'Engulfs the arena in howling alpine frost.', statusEffect: { type: 'Chilled', chance: 0.25 }, vfx: 'frost' },

  // === VENOM ===
  spore_puff: { id: 'spore_puff', name: 'Spore Puff', element: 'Poison', category: 'Spirit', power: 46, accuracy: 100, maxUses: 25, description: 'Scatters glowing purple spores. May Toxify.', statusEffect: { type: 'Toxified', chance: 0.25 }, vfx: 'spore' },
  drowsy_mist: { id: 'drowsy_mist', name: 'Lullaby Spore', element: 'Grass', category: 'Support', power: 0, accuracy: 82, maxUses: 15, description: 'Drifts calming luminescence that puts foes Drowsy.', statusEffect: { type: 'Drowsy', chance: 1 }, vfx: 'spore' },
  acid_vial: { id: 'acid_vial', name: 'Alchemic Acid', element: 'Poison', category: 'Spirit', power: 68, accuracy: 98, maxUses: 18, description: 'Splashes corrosive bog elixir that may lower Defense.', statChange: { target: 'enemy', stat: 'def', stages: -1, chance: 0.3 }, vfx: 'spore' },
  venom_bloom: { id: 'venom_bloom', name: 'Venom Bloom', element: 'Poison', category: 'Spirit', power: 82, accuracy: 95, maxUses: 14, description: 'Detonates toxic fungal pollen around the target.', statusEffect: { type: 'Toxified', chance: 0.3 }, vfx: 'spore' },
  bog_cataclysm: { id: 'bog_cataclysm', name: 'Mire Miasma', element: 'Poison', category: 'Spirit', power: 96, accuracy: 92, maxUses: 10, description: 'Engulfs the foe in concentrated swamp venom.', statusEffect: { type: 'Toxified', chance: 0.4 }, vfx: 'spore' },

  // === ALLOY ===
  cog_bite: { id: 'cog_bite', name: 'Cog Bite', element: 'Metal', category: 'Physical', power: 52, accuracy: 100, maxUses: 24, description: 'Clamps down with clockwork steel jaws.', vfx: 'bite' },
  shell_bash: { id: 'shell_bash', name: 'Shell Guard Bash', element: 'Metal', category: 'Physical', power: 68, accuracy: 100, maxUses: 18, description: 'Armored bash that may raise Defense.', statChange: { target: 'self', stat: 'def', stages: 1, chance: 0.35 }, vfx: 'impact' },
  gear_rush: { id: 'gear_rush', name: 'Clockwork Rush', element: 'Metal', category: 'Physical', power: 84, accuracy: 95, maxUses: 14, description: 'Spins up steel turbines for a high-velocity tackle.', vfx: 'impact' },
  anchor_crush: { id: 'anchor_crush', name: 'Dread Anchor', element: 'Metal', category: 'Physical', power: 98, accuracy: 90, maxUses: 10, description: 'Slams a colossal forged anchor onto the foe.', vfx: 'rock' },

  // === GLOOM ===
  dusk_nip: { id: 'dusk_nip', name: 'Dusk Nip', element: 'Shadow', category: 'Physical', power: 48, accuracy: 100, maxUses: 25, description: 'Bites from the edge of twilight.', vfx: 'bite' },
  lantern_wisp: { id: 'lantern_wisp', name: 'Lantern Wisp', element: 'Shadow', category: 'Spirit', power: 64, accuracy: 98, maxUses: 18, description: 'Eerie violet flame-wisps that may lower Resolve.', statChange: { target: 'enemy', stat: 'res', stages: -1, chance: 0.25 }, vfx: 'shadow' },
  eclipse_pounce: { id: 'eclipse_pounce', name: 'Eclipse Fang', element: 'Shadow', category: 'Physical', power: 84, accuracy: 95, maxUses: 15, highCrit: true, description: 'Strikes silently out of lengthened shadows. High critical-hit ratio.', vfx: 'bite' },
  void_reap: { id: 'void_reap', name: 'Rift Scythe', element: 'Shadow', category: 'Spirit', power: 98, accuracy: 92, maxUses: 10, highCrit: true, description: 'Tears open a crescent of twilight energy. High critical-hit ratio.', vfx: 'slash' },
  umbrath_rift: { id: 'umbrath_rift', name: 'Eclipse Oblivion', element: 'Shadow', category: 'Spirit', power: 112, accuracy: 92, maxUses: 8, description: 'Umbrath’s signature rift of devouring shadow.', vfx: 'shadow' },

  // === AETHER ===
  prism_pulse: { id: 'prism_pulse', name: 'Prism Pulse', element: 'Aether', category: 'Spirit', power: 58, accuracy: 100, maxUses: 22, description: 'Emits a shimmering wave of pure adaptable Aether.', vfx: 'beam' },
  rune_fang: { id: 'rune_fang', name: 'Rune Slash', element: 'Aether', category: 'Spirit', power: 74, accuracy: 100, maxUses: 15, highCrit: true, description: 'Unleashes ancient rune energy in a sweeping arc. High critical-hit ratio.', vfx: 'slash' },
  starlight_veil: { id: 'starlight_veil', name: 'Lunar Beam', element: 'Aether', category: 'Spirit', power: 84, accuracy: 100, maxUses: 14, description: 'Channels luminous moonlight across the field.', vfx: 'beam' },
  astral_meteor: { id: 'astral_meteor', name: 'Astral Comet', element: 'Aether', category: 'Spirit', power: 102, accuracy: 92, maxUses: 10, description: 'Calls down blazing starlight from Solara’s skies.', vfx: 'burst' },
  genesis_ray: { id: 'genesis_ray', name: 'Solara Genesis', element: 'Aether', category: 'Spirit', power: 118, accuracy: 95, maxUses: 8, description: 'Aetherion’s sovereign beam of pure creation.', vfx: 'beam' },
};

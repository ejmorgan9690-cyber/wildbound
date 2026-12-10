import type { InventorySlot, MapId, PlayerProgress } from './types';

export interface KeyItemDef {
  id: string;
  name: string;
  description: string;
  chapter: string;
  accentColor: string;
}

export const KEY_ITEMS: Record<string, KeyItemDef> = {
  wayfarer_charm: {
    id: 'wayfarer_charm',
    name: 'Aunt Clara’s Wayfarer Charm',
    description: 'A warm carved sun-wood talisman passed down in your family to guide Wayfarers home.',
    chapter: 'Chapter 1',
    accentColor: '#fbbf24',
  },
  sunpetal_lens: {
    id: 'sunpetal_lens',
    name: 'Sunpetal Resonance Lens',
    description: 'A golden crystal lens stolen from Blossom Orchard by Syndicate Scout Ronan. Stabilizes local Waystones.',
    chapter: 'Chapter 2',
    accentColor: '#f472b6',
  },
  waystone_cipher: {
    id: 'waystone_cipher',
    name: 'Ancient Waystone Cipher',
    description: 'Lorekeeper Soren’s decoded chart exposing the Syndicate’s Siphon Array targeting Solara’s Mythic Guardians.',
    chapter: 'Chapter 2',
    accentColor: '#38bdf8',
  },
  canopy_warden_crest: {
    id: 'canopy_warden_crest',
    name: 'Master Wren’s Canopy Crest',
    description: 'An old Warden emblem proving you know the truth behind Commander Vex’s fall from the Sanctum.',
    chapter: 'Chapter 3',
    accentColor: '#4ade80',
  },
};

export type QuestObjective =
  | { type: 'catch_species'; speciesId: string; label: string }
  | { type: 'defeat_trainer'; trainerId: string; label: string }
  | { type: 'collect_pickup'; pickupId: string; label: string }
  | { type: 'deliver_item'; itemId: string; quantity: number; label: string }
  | { type: 'earn_sigil'; sigilName: string; label: string }
  | { type: 'visit_map'; mapId: MapId; label: string };

export interface QuestDef {
  id: string;
  category: 'story' | 'side';
  chapterLabel: string;
  title: string;
  giverNpcId: string;
  giverName: string;
  locationLabel: string;
  summary: string;
  objective: QuestObjective;
  offerDialogue: string[];
  inProgressDialogue: string[];
  completeDialogue: string[];
  rewardGold: number;
  rewardItems?: InventorySlot[];
  rewardKeyItemId?: string;
}

export const QUESTS: Record<string, QuestDef> = {
  story_orchard_lens: {
    id: 'story_orchard_lens',
    category: 'story',
    chapterLabel: 'CHAPTER 2 · STORY',
    title: 'Shadows in the Orchard',
    giverNpcId: 'orchard_elder_maeve',
    giverName: 'Elder Maeve',
    locationLabel: 'Blossom Orchard · Hazel’s Cottage',
    summary:
      'A crimson-cloaked Syndicate Scout stole the Sunpetal Resonance Lens from Blossom Orchard. Track down Syndicate Scout Ronan in the orchard glades and recover it!',
    objective: {
      type: 'defeat_trainer',
      trainerId: 'syndicate_ronan',
      label: 'Defeat Syndicate Scout Ronan in Blossom Orchard',
    },
    offerDialogue: [
      'Thank heavens a Wayfarer is here! A crimson-cloaked Syndicate scout named Ronan stormed past our garden and pried the Sunpetal Lens off the orchard shrine!',
      'He’s still lurking in the western paths of Blossom Orchard. Please defeat him and bring our resonance lens back!',
    ],
    inProgressDialogue: [
      'Syndicate Scout Ronan was last seen stalking the northwest path outside in Blossom Orchard. Be careful—his Wildkins looked agitated!',
    ],
    completeDialogue: [
      'You drove off the Syndicate scout and recovered the Sunpetal Resonance Lens! Bless you, young Wayfarer!',
      'Take this Lens with you to the Ranger Outpost in Sunlit Clearing—Lorekeeper Soren needs to know the Syndicate is harvesting Waystone relics this close to Sunmeadow!',
    ],
    rewardGold: 450,
    rewardItems: [{ itemId: 'prime_core', quantity: 3 }],
    rewardKeyItemId: 'sunpetal_lens',
  },

  story_clearing_cipher: {
    id: 'story_clearing_cipher',
    category: 'story',
    chapterLabel: 'CHAPTER 2 · STORY',
    title: 'Echoes of the Waystones',
    giverNpcId: 'outpost_soren',
    giverName: 'Archivist Soren',
    locationLabel: 'Sunlit Clearing · Ranger Outpost',
    summary:
      'The Waystones in Sunlit Clearing are resonating violently. Venture east into Elder Moss Hollow and retrieve the humming Harmonic Stone capsule for Archivist Soren.',
    objective: {
      type: 'collect_pickup',
      pickupId: 'grove_harmonic_stone',
      label: 'Find the Harmonic Stone capsule in Elder Moss Hollow',
    },
    offerDialogue: [
      'If Commander Vex’s scouts are already looting Sunmeadow’s side glades, we have less time than I feared.',
      'My instruments picked up an ancient Harmonic Stone resonating inside Elder Moss Hollow—just east of Sunlit Clearing. Retrieve it so I can finish decoding their Siphon Array!',
    ],
    inProgressDialogue: [
      'Head out the eastern trail of Sunlit Clearing into Elder Moss Hollow and look for the glowing capsule near the ancient shrine!',
    ],
    completeDialogue: [
      'Incredible—the Harmonic Stone matches the exact frequency of the violet rift over Celestial Summit!',
      'Here—take my decoded Waystone Cipher. Carry it north through Whispering Woods and show it to retired Warden Master Wren in the Canopy Hermit’s Cabin!',
    ],
    rewardGold: 550,
    rewardItems: [
      { itemId: 'dusk_core', quantity: 3 },
      { itemId: 'super_tonic', quantity: 2 },
    ],
    rewardKeyItemId: 'waystone_cipher',
  },

  story_hermit_truth: {
    id: 'story_hermit_truth',
    category: 'story',
    chapterLabel: 'CHAPTER 3 · STORY',
    title: 'The Fallen Warden',
    giverNpcId: 'hermit_wren',
    giverName: 'Master Wren',
    locationLabel: 'Whispering Woods · Hermit’s Cabin',
    summary:
      'Retired Warden Master Wren believes you have the heart to confront Commander Vex—first prove your mastery by earning the Millbrook Verdant Sigil from Warden Lyra.',
    objective: {
      type: 'earn_sigil',
      sigilName: 'Millbrook Verdant Sigil',
      label: 'Earn the Millbrook Verdant Sigil from Warden Lyra',
    },
    offerDialogue: [
      'Vex was my brightest student twenty years ago... until the great tremor shook the mountain shrines and he lost faith in the Sanctums.',
      'If you truly intend to stop him before he forces Aetherion awake, earn Warden Lyra’s Millbrook Verdant Sigil north of here and return to me.',
    ],
    inProgressDialogue: [
      'Warden Lyra awaits inside Millbrook Town’s Verdant Sanctum just north of Whispering Woods. Return once you’ve earned her Sigil!',
    ],
    completeDialogue: [
      'You defeated Lyra and earned the Verdant Sigil! Your bond with your Wildkins is the very thing Vex forgot exists.',
      'Take my Canopy Warden Crest and this Ember Shard. Follow Kael and the Syndicate east into Rustcanyon—Solara is counting on you!',
    ],
    rewardGold: 750,
    rewardItems: [
      { itemId: 'ember_shard', quantity: 1 },
      { itemId: 'super_tonic', quantity: 3 },
    ],
    rewardKeyItemId: 'canopy_warden_crest',
  },

  side_meadow_bunny: {
    id: 'side_meadow_bunny',
    category: 'side',
    chapterLabel: 'SIDE QUEST',
    title: 'Fluffy Orchard Friend',
    giverNpcId: 'orchard_keeper',
    giverName: 'Orchardist Hazel',
    locationLabel: 'Blossom Orchard',
    summary:
      'Orchardist Hazel adores Cottontuft, but they hop away before she can get close! Bind a Cottontuft in Route 1 or Blossom Orchard and bring it by to show her.',
    objective: {
      type: 'catch_species',
      speciesId: 'cottontuft',
      label: 'Bind a Cottontuft and show it to Orchardist Hazel',
    },
    offerDialogue: [
      'Oh, hello young Wayfarer! I’ve been trying to see a Cottontuft up close all spring, but the shy little bunnies dart away the moment I step near the tall grass.',
      'If you bind a Cottontuft and bring it by to show me, I’ll gladly reward you with Gold and fresh supplies!',
    ],
    inProgressDialogue: [
      'Have you bound a Cottontuft yet? They love hopping through the tall grass right here in Blossom Orchard and along Dewdrop Trail!',
    ],
    completeDialogue: [
      'Aww, look at those floppy ears!! Your Cottontuft is even cuter up close than I dreamed! Thank you so much for bringing it by—here’s your reward!',
    ],
    rewardGold: 320,
    rewardItems: [
      { itemId: 'herb_tonic', quantity: 3 },
      { itemId: 'prime_core', quantity: 2 },
    ],
  },

  side_lost_lure: {
    id: 'side_lost_lure',
    category: 'side',
    chapterLabel: 'SIDE QUEST · FISHING',
    title: 'Catch a Creek Minnow',
    giverNpcId: 'r1_villager_toby',
    giverName: 'Fisher Toby',
    locationLabel: 'Route 1: Dewdrop Trail',
    summary:
      'Fisher Toby wants to see a real Nibblefin caught out of the creeks! Once you get a Fishing Rod from Old Angler Finn in Dewdrop Brook Hollow, reel in and bind a Nibblefin to show Toby.',
    objective: {
      type: 'catch_species',
      speciesId: 'nibblefin',
      label: 'Bind a Nibblefin (fish in brooks/ponds or Dewdrop Brook) and show Fisher Toby',
    },
    offerDialogue: [
      'Hey kid! Have you visited Old Angler Finn’s cabin east in Dewdrop Brook Hollow yet? He’ll set you up with a real Fishing Rod!',
      'Once you’ve got a rod—or if you spot one in the damp reeds—bind a scrappy silver Nibblefin and show it to me! I’ll pay handsomely!',
    ],
    inProgressDialogue: [
      'Stand next to any brook or pond and use your Reed Fishing Rod (or click the water!) to reel in Water Wildkins like Nibblefin!',
    ],
    completeDialogue: [
      'By the brook—look at the shine on that Nibblefin!! You’re already a better angler than half the village! Take this Gold and these Super Tonics!',
    ],
    rewardGold: 380,
    rewardItems: [
      { itemId: 'super_tonic', quantity: 3 },
      { itemId: 'tide_core', quantity: 2 },
    ],
  },

  side_brook_minnow: {
    id: 'side_brook_minnow',
    category: 'side',
    chapterLabel: 'TOOL QUEST · FISHING ROD',
    title: 'The Lost Brass Reel',
    giverNpcId: 'cabin_angler_finn',
    giverName: 'Old Angler Finn',
    locationLabel: 'Dewdrop Brook Hollow · Angler’s Cabin',
    summary:
      'Old Angler Finn dropped his heirloom Brass Fishing Reel in the tall grass of Dewdrop Brook Hollow. Find the glowing capsule and bring it back to earn your very own Reed Fishing Rod!',
    objective: {
      type: 'collect_pickup',
      pickupId: 'brook_lucky_lure',
      label: 'Find Old Angler Finn’s Brass Reel capsule in southeast Dewdrop Brook Hollow',
    },
    offerDialogue: [
      'Well now, a young Wayfarer! Say—a cheeky Puddletad startled me down on the southeast creek bank and I dropped my spare Brass Fishing Reel in the tall grass!',
      'If you fetch that glowing capsule from the southeast grass of Dewdrop Brook Hollow and bring it back to me, I’ll gift you my finest Reed Fishing Rod so you can fish in any water across Solara!',
    ],
    inProgressDialogue: [
      'Check the tall grass on the southeast side of Dewdrop Brook Hollow—my Brass Reel is tucked right inside a glowing capsule there!',
    ],
    completeDialogue: [
      'Aha!! You found my Brass Reel! A promise is a promise—take this Reed Fishing Rod! Open your Bag or simply tap/interact with any pond, brook, or shoreline to cast your line!',
      'The more you fish, the higher your Fishing Level climbs—unlocking rarer aquatic Wildkins and sunken treasure!',
    ],
    rewardGold: 280,
    rewardItems: [
      { itemId: 'reed_rod', quantity: 1 },
      { itemId: 'tide_core', quantity: 2 },
    ],
  },

  side_borin_pickaxe: {
    id: 'side_borin_pickaxe',
    category: 'side',
    chapterLabel: 'TOOL QUEST · PICKAXE',
    title: 'Lanterns in Glimmerstone',
    giverNpcId: 'miner_borin',
    giverName: 'Foreman Borin',
    locationLabel: 'Glimmerstone Cavern',
    summary:
      'Foreman Borin needs help studying the restless Flarebat roosting inside Glimmerstone Cavern. Bind a Flarebat in the cavern and show it to Borin to earn a Wayfarer Pickaxe!',
    objective: {
      type: 'catch_species',
      speciesId: 'flarebat',
      label: 'Bind a Flarebat inside Glimmerstone Cavern and show Foreman Borin',
    },
    offerDialogue: [
      'Watch your step in Glimmerstone Cavern, kid! Ever since that tremor at dawn, wild Flarebat and Cragmite have been swooping right past our lantern beams!',
      'Tell you what—bind a Flarebat down here and bring it by so I can check why they’re agitated, and I’ll hand you my spare Wayfarer Pickaxe so you can mine Ore Veins all across Solara!',
    ],
    inProgressDialogue: [
      'Flarebat swoop out of the dusty cave grass right here in Glimmerstone Cavern! Bring one back to earn your Wayfarer Pickaxe!',
    ],
    completeDialogue: [
      'Well I’ll be—you tamed a Flarebat already! Look at the sulfur sparks on its wings... the cavern’s Aether veins really are humming!',
      'Here’s your Wayfarer Pickaxe! Walk up to any sparkling Ore Vein and swing away—every strike raises your Mining Level so you can unearth Iron, Silver, Sun Quartz, and even Aetherite Ore!',
    ],
    rewardGold: 320,
    rewardItems: [
      { itemId: 'iron_pickaxe', quantity: 1 },
      { itemId: 'terra_core', quantity: 2 },
    ],
  },

  side_ore_copper: {
    id: 'side_ore_copper',
    category: 'side',
    chapterLabel: 'MINING QUEST',
    title: 'Copper for the Forge',
    giverNpcId: 'prospector_tagg',
    giverName: 'Prospector Tagg',
    locationLabel: 'Glimmerstone Cavern',
    summary:
      'Prospector Tagg is short on raw ore for Sunmeadow’s lantern brackets. Mine and deliver 5× Copper Ore from ore veins across Glimmerstone Cavern or the trails!',
    objective: {
      type: 'deliver_item',
      itemId: 'copper_ore',
      quantity: 5,
      label: 'Mine and bring 5× Copper Ore to Prospector Tagg',
    },
    offerDialogue: [
      'Got yourself a Wayfarer Pickaxe from Borin? Perfect! I’m behind on a shipment of lantern brackets for Sunmeadow Village.',
      'Mine 5 chunks of Copper Ore from the sparkling rock veins in this cavern or out along the rocky trails and bring ’em to me—I’ll pay top Gold plus Gilded Prisms!',
    ],
    inProgressDialogue: [
      'Still gathering Copper Ore? Look for sparkling Ore Veins in Glimmerstone Cavern, Dewdrop Trail, and Sunlit Clearing—veins refresh over time too!',
    ],
    completeDialogue: [
      'Five prime chunks of Copper Ore—clean cuts too! You’ve got a natural miner’s swing! Here’s your Gold and Gilded Prisms!',
    ],
    rewardGold: 480,
    rewardItems: [
      { itemId: 'prime_core', quantity: 3 },
      { itemId: 'super_tonic', quantity: 2 },
    ],
  },

  side_ore_iron: {
    id: 'side_ore_iron',
    category: 'side',
    chapterLabel: 'MINING QUEST',
    title: 'Millbrook Iron Shipment',
    giverNpcId: 'millbrook_guide',
    giverName: 'Scout Tessa',
    locationLabel: 'Millbrook Town',
    summary:
      'Millbrook’s waterwheel artisans need fresh Iron Ore! Level up your Mining skill and deliver 4× Iron Ore to Scout Tessa in Millbrook Town.',
    objective: {
      type: 'deliver_item',
      itemId: 'iron_ore',
      quantity: 4,
      label: 'Mine and bring 4× Iron Ore to Scout Tessa in Millbrook Town',
    },
    offerDialogue: [
      'Hey Wayfarer! Our Millbrook waterwheel gears took a beating during that dawn tremor, and our smiths are desperate for Iron Ore.',
      'Once your Mining skill reaches Lv. 2+, Iron Ore turns up in Glimmerstone Cavern, Whispering Woods, and Rustcanyon. Bring me 4× Iron Ore for a handsome reward!',
    ],
    inProgressDialogue: [
      'Need 4× Iron Ore for Millbrook’s smiths! Check Ore Veins in Glimmerstone Cavern, Whispering Woods, or Rustcanyon Trail!',
    ],
    completeDialogue: [
      'Four gleaming chunks of Iron Ore!! Millbrook’s waterwheels will be turning smoothly again by nightfall! Take this Gold and Volt Shard!',
    ],
    rewardGold: 760,
    rewardItems: [
      { itemId: 'volt_shard', quantity: 1 },
      { itemId: 'super_tonic', quantity: 2 },
    ],
  },

  side_twilight_kit: {
    id: 'side_twilight_kit',
    category: 'side',
    chapterLabel: 'SIDE QUEST',
    title: 'A Glimpse of Twilight',
    giverNpcId: 'clearing_scholar',
    giverName: 'Lorekeeper Soren',
    locationLabel: 'Sunlit Clearing',
    summary:
      'Lorekeeper Soren wants to observe a Duskimp near the ancient Waystones. Bind a Duskimp in Sunlit Clearing or Elder Moss Hollow and show it to him!',
    objective: {
      type: 'catch_species',
      speciesId: 'duskimp',
      label: 'Bind a Duskimp and show it to Lorekeeper Soren',
    },
    offerDialogue: [
      'Fascinating... whenever a Duskimp wanders close to these Waystones, the Aether static settles down.',
      'If you manage to bind a Duskimp in Sunlit Clearing or Elder Moss Hollow, bring it here so I can take a reading! I’ll reward you well.',
    ],
    inProgressDialogue: [
      'Duskimp are rarer in Sunlit Clearing, but they appear more often inside Elder Moss Hollow to the east!',
    ],
    completeDialogue: [
      'Astonishing! Look how calmly your Duskimp’s tail-wisp reacts to the stone runes! Thank you, Wayfarer—please take these Dusk Prisms and Revival Dew!',
    ],
    rewardGold: 520,
    rewardItems: [
      { itemId: 'dusk_core', quantity: 3 },
      { itemId: 'revival_dew', quantity: 1 },
    ],
  },

  side_prism_fox: {
    id: 'side_prism_fox',
    category: 'side',
    chapterLabel: 'SIDE QUEST',
    title: 'Legend of the Prism Fox',
    giverNpcId: 'woods_camper',
    giverName: 'Camper Jonas',
    locationLabel: 'Whispering Woods',
    summary:
      'Camper Jonas came all the way to Whispering Woods hoping to witness the ultra-rare Prism Fox Morphkin. Bind a Morphkin and show it to him!',
    objective: {
      type: 'catch_species',
      speciesId: 'morphkin',
      label: 'Bind a rare Morphkin in Whispering Woods',
    },
    offerDialogue: [
      'I’ve been camped under these pines for a week hoping to see a legendary Prism Fox—Morphkin! Rumor says it can evolve with Ember, Tide, or Volt Shards!',
      'If you ever catch a Morphkin in Whispering Woods and bring it by camp to show me, I’ll trade you my prized Elemental Shards and a pouch of Gold!',
    ],
    inProgressDialogue: [
      'Morphkin is super rare in the tall grass of Whispering Woods—don’t give up, it’s worth the hunt!',
    ],
    completeDialogue: [
      'NO WAY!! You actually bound a real Morphkin?! Look at that crystalline glow! Here—take my Tide Shard, Volt Shard, and Gold as promised!',
    ],
    rewardGold: 850,
    rewardItems: [
      { itemId: 'tide_shard', quantity: 1 },
      { itemId: 'volt_shard', quantity: 1 },
    ],
  },
};

export const QUEST_LIST: QuestDef[] = Object.values(QUESTS);

export function isQuestObjectiveMet(quest: QuestDef, progress: PlayerProgress): boolean {
  const obj = quest.objective;
  switch (obj.type) {
    case 'catch_species':
      return (
        progress.caughtSpecies.includes(obj.speciesId) ||
        progress.party.some((k) => k.speciesId === obj.speciesId) ||
        progress.vault.some((k) => k.speciesId === obj.speciesId)
      );
    case 'defeat_trainer':
      return progress.defeatedTrainers.includes(obj.trainerId);
    case 'collect_pickup':
      return progress.collectedPickups.includes(obj.pickupId);
    case 'deliver_item': {
      const owned = progress.inventory.find((s) => s.itemId === obj.itemId)?.quantity ?? 0;
      return owned >= obj.quantity;
    }
    case 'earn_sigil':
      return progress.sigils.includes(obj.sigilName);
    case 'visit_map':
      return progress.visitedMaps.includes(obj.mapId);
  }
}

export function getQuestForNpc(npcId: string): QuestDef | undefined {
  return QUEST_LIST.find((q) => q.giverNpcId === npcId);
}

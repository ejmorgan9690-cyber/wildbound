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
    chapterLabel: 'SIDE QUEST',
    title: 'Toby’s Lucky Brass Lure',
    giverNpcId: 'r1_villager_toby',
    giverName: 'Fisher Toby',
    locationLabel: 'Route 1: Dewdrop Trail',
    summary:
      'Fisher Toby lost his favorite brass fishing lure somewhere in the tall grass of Dewdrop Brook Hollow to the east. Find the capsule and bring it back!',
    objective: {
      type: 'collect_pickup',
      pickupId: 'brook_lucky_lure',
      label: 'Find Toby’s Lucky Lure capsule in Dewdrop Brook Hollow',
    },
    offerDialogue: [
      'Drat it all... a cheeky Puddletad startled me earlier and I dropped my lucky brass lure over in Dewdrop Brook Hollow to the east!',
      'Think you could keep an eye out for a glowing capsule tucked along the creek grass there? I’ll pay handsomely if you bring it back!',
    ],
    inProgressDialogue: [
      'Dewdrop Brook Hollow is straight east from the Route 1 crossroads. Check the tall grass near the south creek bank for my lost lure!',
    ],
    completeDialogue: [
      'By the brook—you actually found my lucky brass lure! You’ve got sharp eyes, kid! Take this Gold and these Super Tonics for your travels!',
    ],
    rewardGold: 360,
    rewardItems: [{ itemId: 'super_tonic', quantity: 3 }],
  },

  side_brook_minnow: {
    id: 'side_brook_minnow',
    category: 'side',
    chapterLabel: 'SIDE QUEST',
    title: 'The Elusive Creek Minnow',
    giverNpcId: 'cabin_angler_finn',
    giverName: 'Old Angler Finn',
    locationLabel: 'Dewdrop Brook Hollow · Angler’s Cabin',
    summary:
      'Old Angler Finn wants to study a real Nibblefin up close. Catch a Nibblefin in the damp grass of Dewdrop Brook Hollow and bring it to his cabin!',
    objective: {
      type: 'catch_species',
      speciesId: 'nibblefin',
      label: 'Bind a Nibblefin and show it to Old Angler Finn',
    },
    offerDialogue: [
      'Hah! Welcome to my brookside cabin, kid! Listen—there’s a silver river Wildkin called Nibblefin darting around the creek banks outside, and it’s too quick for my old boots.',
      'Bind a Nibblefin and bring it in here so I can sketch its fins for my river log—I’ll set you up with Gold and Aether Prisms!',
    ],
    inProgressDialogue: [
      'Nibblefin hide in the tall grass along the banks of Dewdrop Brook Hollow. Keep searching—you’ll spot one!',
    ],
    completeDialogue: [
      'Whoa, look at the silver sheen on that Nibblefin!! What a beauty! You’re a natural Wayfarer—here’s your reward, straight from my tackle stash!',
    ],
    rewardGold: 420,
    rewardItems: [
      { itemId: 'bind_core', quantity: 4 },
      { itemId: 'prime_core', quantity: 2 },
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
    case 'earn_sigil':
      return progress.sigils.includes(obj.sigilName);
    case 'visit_map':
      return progress.visitedMaps.includes(obj.mapId);
  }
}

export function getQuestForNpc(npcId: string): QuestDef | undefined {
  return QUEST_LIST.find((q) => q.giverNpcId === npcId);
}

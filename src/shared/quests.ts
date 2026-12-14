import type { InventorySlot, MapId, PlayerProgress } from './types';

export interface KeyItemDef {
  id: string;
  name: string;
  description: string;
  chapter: string;
  accentColor: string;
}

export const KEY_ITEMS: Record<string, KeyItemDef> = {
  heirloom_shard: {
    id: 'heirloom_shard',
    name: 'Solara Heartshard',
    description: 'A one-of-a-kind ancient crystal passed down silently in your family for generations. Legends say it was chipped from the First Waystone itself—and it awakened only for you.',
    chapter: 'Prologue',
    accentColor: '#38bdf8',
  },
  wayfarer_charm: {
    id: 'wayfarer_charm',
    name: 'Aunt Clara’s Heirloom Charm',
    description: 'A warm carved sun-wood talisman passed down in your family to guide you safely home.',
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
  wayfarer_compass: {
    id: 'wayfarer_compass',
    name: 'Seeker’s Brass Compass',
    description: 'An heirloom Sunmeadow compass recovered from the Sunken Seeker’s Stash after following a trail of maps and ciphers across four glades.',
    chapter: 'Mystery',
    accentColor: '#f59e0b',
  },
  surveyor_seal: {
    id: 'surveyor_seal',
    name: 'Surveyor’s Starlight Seal',
    description: 'An ancient Solaran surveyor’s prism-seal unearthed from the Sealed Vault of Elder Moss Hollow.',
    chapter: 'Mystery',
    accentColor: '#a78bfa',
  },
  excavator_seal: {
    id: 'excavator_seal',
    name: 'Excavator’s Brass Seal',
    description: 'Awarded by Frostspire’s chief archaeologist Garrick upon forging your Relic-Hunter’s Shovel.',
    chapter: 'Expedition',
    accentColor: '#f59e0b',
  },
};

export type QuestObjective =
  | { type: 'catch_species'; speciesId: string; label: string }
  | { type: 'defeat_trainer'; trainerId: string; label: string }
  | { type: 'collect_pickup'; pickupId: string; label: string }
  | { type: 'deliver_item'; itemId: string; quantity: number; label: string }
  | { type: 'deliver_fish'; fishSpeciesIds?: string[]; minWeightLb?: number; label: string }
  | { type: 'earn_sigil'; sigilName: string; label: string }
  | { type: 'visit_map'; mapId: MapId; label: string }
  | { type: 'inspect_spot'; spotId: string; label: string }
  | { type: 'talk_npc'; npcId: string; label: string }
  | { type: 'harvest_fruit'; count: number; label: string };

export interface QuestStageDef {
  /** Journal entry shown in the Wayfarer Chronicle (crossed out once completed!) */
  journalEntry: string;
  /** Optional parchment map or riddle scroll unlocked during this stage */
  clueId?: string;
  /** Optional dialogue shown when talking to the quest giver while on this stage */
  giverReminderDialogue?: string[];
  /** Objective to advance past this stage */
  objective: QuestObjective;
  /** Dialogue played when this stage is cracked (e.g. inspecting a clue spot or questioning a witness NPC) */
  discoverySpeaker: string;
  discoveryDialogue: string[];
  /** Toast banner shown when advancing to the next stage */
  advanceToast: string;
}

export interface QuestDef {
  id: string;
  category: 'story' | 'side' | 'mystery';
  chapterLabel: string;
  title: string;
  giverNpcId: string;
  giverName: string;
  locationLabel: string;
  summary: string;
  /** Standard single-step objective (used when `stages` is omitted) */
  objective: QuestObjective;
  /** Optional OSRS-style multi-stage clue & investigation trail! */
  stages?: QuestStageDef[];
  offerDialogue: string[];
  inProgressDialogue: string[];
  completeDialogue: string[];
  rewardGold: number;
  rewardItems?: InventorySlot[];
  rewardKeyItemId?: string;
  /** Optional bonus Treasure Map tier granted upon completing the quest! */
  rewardTreasureMapTier?: 'common' | 'uncommon' | 'rare' | 'mythic';
  /** Optional minimum Wildbound Order rank tier required to accept this quest (0..6) */
  minRankTier?: number;
  /** Dialogue spoken if the player tries to take the quest before reaching minRankTier */
  rankLockedDialogue?: string[];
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
    chapterLabel: 'CHAPTER 2 · STORY MYSTERY',
    title: 'Echoes of the Waystones',
    giverNpcId: 'outpost_soren',
    giverName: 'Archivist Soren',
    locationLabel: 'Sunlit Clearing · Ranger Outpost',
    summary:
      'The Waystones in Sunlit Clearing are humming erratically. Follow Archivist Soren’s Resonance Survey map into Elder Moss Hollow to uncover a Syndicate relay, then trace its cipher to the Harmonic Stone.',
    objective: {
      type: 'collect_pickup',
      pickupId: 'grove_harmonic_stone',
      label: 'Recover the Harmonic Stone capsule in Elder Moss Hollow',
    },
    stages: [
      {
        journalEntry:
          'Archivist Soren handed me a Resonance Survey map marking an anomaly beside the western stones of Elder Moss Hollow’s shrine. I should inspect the marked spot.',
        clueId: 'clue_map_elder_relay',
        giverReminderDialogue: [
          'Check the Resonance Survey parchment I gave you in your Quest Log—the crimson ✕ marks where my instruments detected a Syndicate relay inside Elder Moss Hollow.',
        ],
        objective: {
          type: 'inspect_spot',
          spotId: 'clue_elder_relay',
          label: 'Use Soren’s Resonance Survey map to locate and inspect the Syndicate Relay',
        },
        discoverySpeaker: 'Syndicate Listening Relay',
        discoveryDialogue: [
          'Hidden behind the mossy boulders sits a humming crimson copper relay wired toward the Waystone!',
          'You pry open its hatch and find a coded frequency slip: “Harmonic Stone capsule stashed along the far eastern moss bank — secure before Wardens arrive.”',
        ],
        advanceToast: 'Clue Uncovered! Search Elder Moss Hollow for the Harmonic Stone capsule!',
      },
      {
        journalEntry:
          'The Syndicate relay’s coded log revealed they hid a Harmonic Stone capsule inside Elder Moss Hollow. I need to find the glowing capsule and return to Archivist Soren.',
        giverReminderDialogue: [
          'You found a Syndicate relay right beside the shrine?! Grab that Harmonic Stone capsule before their scouts double back, then bring it straight here!',
        ],
        objective: {
          type: 'collect_pickup',
          pickupId: 'grove_harmonic_stone',
          label: 'Find the Harmonic Stone capsule in Elder Moss Hollow',
        },
        discoverySpeaker: 'Harmonic Stone Found',
        discoveryDialogue: [
          'The Harmonic Stone hums in sync with your Wayfarer seal! Bring it back to Archivist Soren inside the Ranger Outpost.',
        ],
        advanceToast: 'Harmonic Stone recovered! Return to Archivist Soren!',
      },
    ],
    offerDialogue: [
      'If Commander Vex’s scouts are already looting Sunmeadow’s side glades, we have less time than I feared.',
      'My instruments picked up an unnatural signal inside Elder Moss Hollow—just east of Sunlit Clearing. Take this Resonance Survey map, track down the spot marked with an ✕, and find out what the Syndicate left behind!',
    ],
    inProgressDialogue: [
      'Open Soren’s Resonance Survey in your Quest Log and search Elder Moss Hollow east of Sunlit Clearing!',
    ],
    completeDialogue: [
      'A crimson Syndicate relay AND the Harmonic Stone?! Incredible work—the frequency matches the violet rift over Celestial Summit!',
      'Here—take my decoded Waystone Cipher. Carry it north through Whispering Woods and show it to retired Warden Master Wren in the Canopy Hermit’s Cabin!',
    ],
    rewardGold: 620,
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

  side_orchard_harvest: {
    id: 'side_orchard_harvest',
    category: 'side',
    chapterLabel: 'SIDE QUEST · HARVESTING',
    title: 'First Orchard Harvest',
    giverNpcId: 'cidermaker_bramwell',
    giverName: 'Cidermaker Bramwell',
    locationLabel: 'Blossom Orchard · Cider House',
    summary:
      'Cidermaker Bramwell unlocked your Harvesting skill! Shake the Sunapple Trees outside in Blossom Orchard until you harvest 1 fresh fruit, then report back to him.',
    objective: {
      type: 'harvest_fruit',
      count: 1,
      label: 'Harvest 1 fruit from a fruit tree outside in Blossom Orchard',
    },
    offerDialogue: [
      'Ah, welcome to the Orchard Cider House! If you want to gather fruit and wild mushrooms across Solara, you’ll need to learn proper Harvesting first—let me teach you the ropes!',
      'There are five kinds of fruit trees growing across Solara—Sunapples, Blossom Peaches, Golden Pears, Honeyed Sunfigs, and the rare Starfruit. Each variety takes a sharper hand and deeper skill to harvest, so start with the red Sunapple Trees—walk right up to a tree and give it a good shake, then wander on to the next while it rests!',
      'Also keep your eyes peeled for rare Wild Mushrooms sprouting in shady woodland corners! Tuck one in your Wildkin’s gear before a tough fight and they’ll eat it right as battle begins for a lasting boost to Speed, Defense, Attack, or focus—or sell extra caps to Mycologist Fern out at her stand in the square!',
      'There—I’ve shown you the basics of Harvesting! Head outside, shake the red Sunapple Trees until you gather a fresh Crisp Sunapple, and bring it back to show me!',
    ],
    inProgressDialogue: [
      'Walk right up to the red Sunapple Trees outside and give them a good shake! If nothing drops from one tree, wander over to another while it rests—you’ll have a fresh Sunapple in no time!',
    ],
    completeDialogue: [
      'Ha! Look at that crisp, gleaming Sunapple—you’re a natural Harvester! As your skill grows sharper with practice, more fruit will fall from every shake and you’ll be able to harvest Blossom Peaches, Golden Pears, Sunfigs, and even rare Starfruit!',
      'Here’s your reward—plus a Swiftcap Mushroom to try giving your Wildkin before your next tough battle!',
    ],
    rewardGold: 300,
    rewardItems: [
      { itemId: 'swiftcap_mushroom', quantity: 1 },
      { itemId: 'crisp_sunapple', quantity: 2 },
    ],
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

  side_talia_fish_stew: {
    id: 'side_talia_fish_stew',
    category: 'side',
    chapterLabel: 'SIDE QUEST · COOKING',
    title: 'Hearthside Fish Chowder',
    giverNpcId: 'village_baker_talia',
    giverName: 'Baker Talia',
    locationLabel: 'Sunmeadow Village · East Lane',
    summary:
      'Baker Talia is simmering a big pot of village chowder and needs a fresh caught Silver Trout or Largemouth Bass weighing at least 2.0 lb! Cast your rod in any pond or brook and bring her the catch.',
    objective: {
      type: 'deliver_fish',
      fishSpeciesIds: ['silver_trout', 'largemouth_bass'],
      minWeightLb: 2.0,
      label: 'Catch & deliver a Silver Trout or Largemouth Bass (2.0+ lb) to Baker Talia',
    },
    offerDialogue: [
      'Oh, perfect timing, Wayfarer! I’ve got sweet onions and meadow herbs simmering on the hearth for tonight’s village fish chowder—but I’m short one hearty catch!',
      'Once you get your hands on a Fishing Rod, could you reel in a fresh Silver Trout or Largemouth Bass—at least 2 pounds—and bring it straight to me? I’ll pay you well and pack some trail supplies!',
    ],
    inProgressDialogue: [
      'Still fishing for that 2-pound Silver Trout or Largemouth Bass? Cast your line in Sunmeadow Pond or Dewdrop Brook—the big ones bite when you least expect it!',
    ],
    completeDialogue: [
      'Oh my goodness—look at the size of that fresh catch!! That’ll make the richest, creamiest fish chowder Sunmeadow has tasted all year!',
      'Thank you so much, dear! Take this Gold and these fresh supplies for the road!',
    ],
    rewardGold: 260,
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

  mystery_sunken_stash: {
    id: 'mystery_sunken_stash',
    category: 'mystery',
    chapterLabel: 'TREASURE TRAIL · MYSTERY',
    title: 'The Sunken Wayfarer’s Stash',
    giverNpcId: 'village_elder',
    giverName: 'Keeper Orin',
    locationLabel: 'Sunmeadow Village Square',
    summary:
      'Keeper Orin preserved a faded parchment sketch left behind by a legendary Sunmeadow Wayfarer. Follow the trail of hand-drawn maps, witnesses, and cryptic riddles to unearth their hidden treasure stash!',
    objective: {
      type: 'inspect_spot',
      spotId: 'clue_brook_lockbox',
      label: 'Follow the trail of maps and riddles to uncover the Sunken Wayfarer’s Stash',
    },
    stages: [
      {
        journalEntry:
          'Keeper Orin handed me a faded parchment map of a bridge, pond, and cottage with a crimson ✕ on the eastern shore. I should study the map and inspect the marked spot.',
        clueId: 'clue_map_village_pond',
        giverReminderDialogue: [
          'Take another look at that faded sketch in your Quest Log—match the wooden bridge and red-roofed cottage right here in Sunmeadow, and check the old stone on the southeast bank!',
        ],
        objective: {
          type: 'inspect_spot',
          spotId: 'clue_village_mooring',
          label: 'Use Orin’s Faded Village Sketch to find the marked spot',
        },
        discoverySpeaker: 'Weathered Mooring Stone',
        discoveryDialogue: [
          'You kneel beside the old mooring stone and notice a loose cap fitted cleanly into its base!',
          'Inside isn’t gold—just a sealed brass tube containing a salt-stained riddle scroll!',
        ],
        advanceToast: 'New Clue Found: Salt-Stained Brass Tube Riddle!',
      },
      {
        journalEntry:
          'Inside the mooring stone I found a riddle speaking of “three wooden spans” and a wanderer camped where four roads meet. I need to figure out who saw the lantern pass and question them.',
        clueId: 'clue_riddle_crossroads',
        giverReminderDialogue: [
          'A riddle inside the mooring stone? “Where four roads meet” sounds like the big cobblestone crossroads up on Route 1—ask whoever is camped there!',
        ],
        objective: {
          type: 'talk_npc',
          npcId: 'r1_villager_mara',
          label: 'Decipher the Salt-Stained Riddle and question the witness it describes',
        },
        discoverySpeaker: 'Traveler Mara · Clue Lead',
        discoveryDialogue: [
          'Wait—let me see that brass tube riddle! Haha, no way!! That’s about the old Sunmeadow Wayfarer’s lantern trail!',
          'Years back I spotted a mossy stone cairn tucked behind a little garden pond on the west side of Blossom Orchard. Here—I’ll sketch what I remember onto parchment for you!',
        ],
        advanceToast: 'New Map Received: Mara’s Charcoal Orchard Sketch!',
      },
      {
        journalEntry:
          'Traveler Mara sketched a hand-drawn map of Blossom Orchard marking a hidden cairn near a western pond. I should find and inspect the cairn.',
        clueId: 'clue_map_orchard_pond',
        giverReminderDialogue: [
          'Traveler Mara drew you an orchard map? Open it from your Quest Log and look for the garden pond in Blossom Orchard!',
        ],
        objective: {
          type: 'inspect_spot',
          spotId: 'clue_orchard_cairn',
          label: 'Follow Mara’s Orchard Sketch to locate the hidden cairn',
        },
        discoverySpeaker: 'Mossy Orchard Cairn',
        discoveryDialogue: [
          'Lifting the top stone of the mossy cairn reveals a tarnished brass key wrapped in oiled linen!',
          'Inked across the linen is one final verse — The Brookside Cipher!',
        ],
        advanceToast: 'Final Clue Found: The Brookside Cipher!',
      },
      {
        journalEntry:
          'Beneath the orchard cairn I found a tarnished brass key and The Brookside Cipher, hinting at three pine bridges, an angler’s blue roof, and a quiet eastern back-pool.',
        clueId: 'clue_riddle_brook_pool',
        giverReminderDialogue: [
          'A brass key and a final cipher about an angler’s blue roof and three bridges?! You’re one step away from the real stash—bring word back once you open it!',
        ],
        objective: {
          type: 'inspect_spot',
          spotId: 'clue_brook_lockbox',
          label: 'Solve The Brookside Cipher and unlock the Sunken Wayfarer’s Stash',
        },
        discoverySpeaker: 'Sunken Wayfarer Lockbox',
        discoveryDialogue: [
          'The tarnished brass key slides cleanly into the mossy lockbox half-buried beside the quiet eastern pool — CLICK!',
          'Inside rests the legendary Wayfarer’s Brass Compass, a glittering Tide Shard, and a pouch of ancient gold coins! Return to Keeper Orin in Sunmeadow Village to share the discovery!',
        ],
        advanceToast: 'Stash Unlocked! Return to Keeper Orin in Sunmeadow Village!',
      },
    ],
    offerDialogue: [
      'Say, young Wayfarer—now that you’ve got a partner at your side, have you got a sharp eye for riddles and old maps?',
      'A famed Sunmeadow Wayfarer hid an heirloom stash before setting off into Solara, leaving behind a chain of maps and ciphers. Here—take this faded sketch and see if you can crack the trail!',
    ],
    inProgressDialogue: [
      'Keep checking your Quest Log to unfold your current Clue Map or Riddle Scroll—every clue leads straight to the next!',
    ],
    completeDialogue: [
      'BY THE WAYSTONES!! You actually solved the entire Wayfarer’s trail and recovered the Brass Compass?!',
      'Nobody in Sunmeadow has cracked that cipher in forty years! Keep the Brass Compass, the Tide Shard, the Gilded Prisms, and this pouch of Gold—you earned every coin!',
    ],
    rewardGold: 1200,
    rewardItems: [
      { itemId: 'prime_core', quantity: 3 },
      { itemId: 'tide_shard', quantity: 1 },
      { itemId: 'revival_dew', quantity: 2 },
    ],
    rewardKeyItemId: 'wayfarer_compass',
  },

  mystery_prospector_vault: {
    id: 'mystery_prospector_vault',
    category: 'mystery',
    chapterLabel: 'SEEKER MYSTERY · TREASURE TRAIL',
    title: 'The Prospector’s Lost Vault',
    giverNpcId: 'clearing_cartographer',
    giverName: 'Cartographer Hal',
    locationLabel: 'Sunlit Clearing',
    minRankTier: 2,
    rankLockedDialogue: [
      'Hold on, {name}—my Lost Vault trail runs deep into Glimmerstone Cavern and Elder Moss Hollow.',
      'Prove yourself against Warden Apprentice Vance right here in Sunlit Clearing to earn Seeker rank, then come back and I’ll hand you my Surveyor Field Note!',
    ],
    summary:
      'Retired Cartographer Hal spent decades chasing rumors of a Sealed Surveyor’s Vault hidden beneath the hills around Sunlit Clearing. Piece together field notes, subterranean maps, and cavern witnesses to open it!',
    objective: {
      type: 'inspect_spot',
      spotId: 'clue_elder_vault',
      label: 'Piece together the Surveyor’s clues and unseal the Lost Vault',
    },
    stages: [
      {
        journalEntry:
          'Cartographer Hal gave me a Surveyor Field Note pointing toward a still reflection pool northwest of the cobbled trial circle where twin Waystones hum.',
        clueId: 'clue_riddle_clearing_pool',
        giverReminderDialogue: [
          'Re-read my Surveyor Field Note in your Quest Log—look around the northwest reflection pool right here in Sunlit Clearing!',
        ],
        objective: {
          type: 'inspect_spot',
          spotId: 'clue_clearing_marker',
          label: 'Decipher Hal’s Surveyor Note and find the carved survey marker',
        },
        discoverySpeaker: 'Runed Survey Marker',
        discoveryDialogue: [
          'Brushing moss off the carved survey marker reveals a recessed slate plate etched with underground tunnels!',
          'You press a sheet of parchment over the etching and lift a crisp charcoal map: Subterranean Pool Sketch!',
        ],
        advanceToast: 'New Map Rubbing: Subterranean Pool Sketch!',
      },
      {
        journalEntry:
          'The charcoal rubbing shows rocky cavern pillars and a glowing blue underground lake with a crimson ✕ on its southern edge. I should explore the cavern west of Sunlit Clearing.',
        clueId: 'clue_map_cavern_lake',
        giverReminderDialogue: [
          'A rubbing of an underground crystal lake?! That has to be inside Glimmerstone Cavern just west of this clearing!',
        ],
        objective: {
          type: 'inspect_spot',
          spotId: 'clue_cavern_plinth',
          label: 'Follow the Subterranean Pool Sketch inside Glimmerstone Cavern',
        },
        discoverySpeaker: 'Cracked Crystal Plinth',
        discoveryDialogue: [
          'You find the crystal plinth right where the charcoal map marked it—but half the inscription has been freshly chiseled onto a slate copy!',
          'Snagged on a quartz splinter is a torn lantern ribbon monogrammed “—B. (Foreman)”. Someone from the cavern crew must have copied the final map!',
        ],
        advanceToast: 'New Lead: Question Foreman Borin inside Glimmerstone Cavern!',
      },
      {
        journalEntry:
          'A lantern ribbon signed “—B. (Foreman)” was snagged on the cracked crystal plinth. I should question Foreman Borin near the entrance of Glimmerstone Cavern.',
        giverReminderDialogue: [
          'Foreman Borin’s lantern ribbon on the plinth? Go ask Borin near the cavern entrance what he copied off that stone!',
        ],
        objective: {
          type: 'talk_npc',
          npcId: 'miner_borin',
          label: 'Question Foreman Borin in Glimmerstone Cavern about the plinth rubbing',
        },
        discoverySpeaker: 'Foreman Borin · Clue Lead',
        discoveryDialogue: [
          'Hah! Busted!! Yeah, that was my ribbon—I copied those runes onto slate last week before a cave-in cracked the plinth!',
          'Never could spare time to chase it myself, though it clearly maps out Elder Moss Hollow east of Sunlit Clearing. Here—take my Slate Rubbing and see what’s sealed out there!',
        ],
        advanceToast: 'Final Map Received: Borin’s Slate Rubbing!',
      },
      {
        journalEntry:
          'Foreman Borin handed me his Slate Rubbing showing a moss shrine, an eastern spring pond, and a crimson ✕ tucked just north of the spring. Time to unseal the vault!',
        clueId: 'clue_map_elder_vault',
        giverReminderDialogue: [
          'Open Borin’s Slate Rubbing in your Quest Log—follow the east trail out of Sunlit Clearing into Elder Moss Hollow and inspect the spot north of the eastern spring pond!',
        ],
        objective: {
          type: 'inspect_spot',
          spotId: 'clue_elder_vault',
          label: 'Use Borin’s Slate Rubbing to locate and open the Sealed Surveyor’s Vault',
        },
        discoverySpeaker: 'Sealed Surveyor’s Vault',
        discoveryDialogue: [
          'Pressing the carved capstone north of the spring pond triggers an ancient counterweight — the mossy vault lid slides open!',
          'Inside gleams raw Aetherite Ore, elemental Evolution Shards, and the Surveyor’s Starlight Seal! Bring word back to Cartographer Hal in Sunlit Clearing!',
        ],
        advanceToast: 'Vault Unsealed! Return to Cartographer Hal in Sunlit Clearing!',
      },
    ],
    offerDialogue: [
      'Ah, a sharp-eyed Wayfarer! Tell me—do you enjoy puzzles that make you actually think?',
      'Old Solaran surveyors sealed a treasure vault somewhere in these hills and split its location across stone markers, cavern rubbings, and riddles. Take my first Field Note—if you crack it, the vault’s riches are yours!',
    ],
    inProgressDialogue: [
      'Check your Quest Log anytime to re-read your notes or unfold your parchment maps!',
    ],
    completeDialogue: [
      'INCREDIBLE!! You traced the survey stone, the crystal plinth, Borin’s slate rubbing, AND unsealed the Surveyor’s Vault?!',
      'Take every bit of this hoard—1,650 Gold, two chunks of pure Aetherite Ore, Ember & Volt Shards, Dusk Prisms, and the Surveyor’s Starlight Seal! True Wayfarer legend!',
    ],
    rewardGold: 1650,
    rewardItems: [
      { itemId: 'aetherite_ore', quantity: 2 },
      { itemId: 'ember_shard', quantity: 1 },
      { itemId: 'volt_shard', quantity: 1 },
      { itemId: 'dusk_core', quantity: 3 },
    ],
    rewardKeyItemId: 'surveyor_seal',
  },

  tool_frost_shovel: {
    id: 'tool_frost_shovel',
    category: 'mystery',
    chapterLabel: 'VANGUARD EXPEDITION · SHOVEL',
    title: 'Buried Beneath the Frost & Ash',
    giverNpcId: 'frost_excavator',
    giverName: 'Excavator Garrick',
    locationLabel: 'Frostspire Pass',
    minRankTier: 4,
    rankLockedDialogue: [
      'Easy there, {name}—forging a Relic-Hunter’s Shovel means braving both Sunken Coast and Cinderpeak’s lava ridges.',
      'Earn Vanguard rank (4 Sigils) with the Wildbound Order first, then come back and we’ll launch the expedition!',
    ],
    summary:
      'Master archaeologist Excavator Garrick can forge you a Relic-Hunter’s Shovel capable of digging up Solara’s buried Treasure Maps—but first help him trace his lost glacier ledger, recover his coastal survey key, and temper the blade with volcanic Magmite heat!',
    objective: {
      type: 'catch_species',
      speciesId: 'magmite',
      label: 'Complete Garrick’s 4-stage Frostspire expedition to earn the Relic-Hunter’s Shovel',
    },
    stages: [
      {
        journalEntry:
          'Excavator Garrick lost his expedition ledger in the Frostspire blizzards. He gave me a Frostspire Survey Note pointing to an Icebound Survey Stone east of the frozen lake.',
        clueId: 'clue_riddle_frost_ledger',
        giverReminderDialogue: [
          'Read my Frostspire Survey Note in your Quest Log—look northeast past the frozen glacier lake right here in Frostspire Pass for the Icebound Survey Stone!',
        ],
        objective: {
          type: 'inspect_spot',
          spotId: 'frost_clue_marker',
          label: 'Use Garrick’s Survey Note to inspect the Icebound Survey Stone in Frostspire Pass',
        },
        discoverySpeaker: 'Icebound Survey Stone',
        discoveryDialogue: [
          'Scraping frost off the etched compass plate reveals Garrick’s waterproof ledger tube tucked inside!',
          'The final entry reads: “Blizzard closing in — left our locked obsidian tool crate with Quartermaster Jin down at Sunken Coast until the pass clears.”',
        ],
        advanceToast: 'Lead Uncovered! Question Quartermaster Jin down in Sunken Coast!',
      },
      {
        journalEntry:
          'Garrick’s ledger revealed his crew left their locked survey crate with Quartermaster Jin down at Sunken Coast. I should travel south to Sunken Coast and question Jin.',
        giverReminderDialogue: [
          'So my crew stashed the survey key with Quartermaster Jin down at Port Tidewatch?! Head south to Sunken Coast and ask Jin where he hid it!',
        ],
        objective: {
          type: 'talk_npc',
          npcId: 'coast_merchant',
          label: 'Travel south to Sunken Coast and question Quartermaster Jin',
        },
        discoverySpeaker: 'Quartermaster Jin · Expedition Lead',
        discoveryDialogue: [
          'Garrick finally sent someone for his obsidian survey crate?! Smart move—Syndicate scavengers were sniffing around the docks last week, so I buried it dry under the beach sand!',
          'Here—I sketched the spot onto parchment for you. Look south of the western boardwalk pier before the tidepool reeds!',
        ],
        advanceToast: 'New Map Received: Jin’s Tidal Smuggler Sketch!',
      },
      {
        journalEntry:
          'Quartermaster Jin handed me a Tidal Smuggler Sketch marking where he buried Garrick’s expedition crate on the western sands of Sunken Coast.',
        clueId: 'clue_map_coast_crate',
        giverReminderDialogue: [
          'Open Jin’s Tidal Smuggler Sketch in your Quest Log and inspect the buried survey crate on Sunken Coast’s western beach!',
        ],
        objective: {
          type: 'inspect_spot',
          spotId: 'coast_clue_crate',
          label: 'Follow Jin’s Tidal Sketch to uncover the Buried Survey Crate in Sunken Coast',
        },
        discoverySpeaker: 'Buried Survey Crate',
        discoveryDialogue: [
          'Brushing away the warm coastal sand reveals Garrick’s heavy iron-bound survey crate — inside rests the Obsidian Spade Head & Survey Key!',
          'A forged note inside reads: “Final tempering requires volcanic heat from a caldera Magmite in Cinderpeak & Eclipse Wastes before the shovel edge will hold!”',
        ],
        advanceToast: 'Obsidian Spade Head recovered! Bind a Magmite in Cinderpeak Wastes!',
      },
      {
        journalEntry:
          'I recovered Garrick’s Obsidian Spade Head from Sunken Coast! Now I must head north of Frostspire into Cinderpeak & Eclipse Wastes, bind a volcanic Magmite to temper the blade, and return to Excavator Garrick.',
        giverReminderDialogue: [
          'You’ve got the Obsidian Spade Head! Just bind a wild Magmite north in Cinderpeak & Eclipse Wastes so we can temper the obsidian edge, then come right back!',
        ],
        objective: {
          type: 'catch_species',
          speciesId: 'magmite',
          label: 'Bind a wild Magmite in Cinderpeak & Eclipse Wastes and return to Excavator Garrick',
        },
        discoverySpeaker: 'Volcanic Temper Ready',
        discoveryDialogue: [
          'Your Magmite’s molten core is hot enough to temper the obsidian blade! Return to Excavator Garrick in Frostspire Pass!',
        ],
        advanceToast: 'Magmite bound! Return to Excavator Garrick in Frostspire Pass!',
      },
    ],
    offerDialogue: [
      'Hold up, Wayfarer! Ever stumbled across one of those rare Treasure Maps dropped by wild Wildkins or washed up along Solara’s trails?',
      'Regular spades shatter on Solara’s hardened leyline soil—you need a tempered Relic-Hunter’s Shovel! Help me track down my glacier survey ledger, recover my cached obsidian spade head from Sunken Coast, and temper it with Cinderpeak heat, and I’ll forge one just for you!',
    ],
    inProgressDialogue: [
      'Check your Quest Log for your active expedition step—this Relic-Hunter’s Shovel is worth every mile!',
    ],
    completeDialogue: [
      'MAGNIFICENT!! With your Magmite’s volcanic heat, the obsidian blade tempered clean as glass!!',
      'Here’s your Relic-Hunter’s Shovel — open any Treasure Map in your Bag, match the hand-drawn landmarks, stand right on the crimson ✕, and dig (from your Bag or by pressing G)! I’ve even tucked a Gilded Treasure Map into your pack for your very first dig!',
    ],
    rewardGold: 2400,
    rewardItems: [
      { itemId: 'iron_shovel', quantity: 1 },
      { itemId: 'apex_core', quantity: 2 },
    ],
    rewardKeyItemId: 'excavator_seal',
    rewardTreasureMapTier: 'uncommon',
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

export function isObjectiveSatisfied(obj: QuestObjective, progress: PlayerProgress): boolean {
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
    case 'deliver_fish': {
      const fishList = progress.caughtFish ?? [];
      return fishList.some((f) => {
        const matchSpecies = !obj.fishSpeciesIds || obj.fishSpeciesIds.includes(f.speciesId);
        const matchWeight = !obj.minWeightLb || f.weightLb >= obj.minWeightLb;
        return matchSpecies && matchWeight;
      });
    }
    case 'earn_sigil':
      return progress.sigils.includes(obj.sigilName);
    case 'visit_map':
      return progress.visitedMaps.includes(obj.mapId);
    case 'inspect_spot':
      return progress.inspectedClues.includes(obj.spotId);
    case 'talk_npc':
      // Handled via stage progression in questStages
      return false;
    case 'harvest_fruit':
      return (progress.harvestedFruitsCount ?? 0) >= obj.count;
  }
}

export function getQuestStageIndex(quest: QuestDef, progress: PlayerProgress): number {
  if (!quest.stages || quest.stages.length === 0) return 0;
  const raw = progress.questStages[quest.id] ?? 0;
  // Auto-advance if the current stage objective is passively satisfied (e.g. pickup/trainer/species already met)
  let idx = Math.max(0, Math.min(raw, quest.stages.length));
  while (idx < quest.stages.length) {
    const st = quest.stages[idx];
    if (st.objective.type !== 'talk_npc' && isObjectiveSatisfied(st.objective, progress)) {
      idx++;
    } else {
      break;
    }
  }
  return idx;
}

export function getCurrentQuestStage(quest: QuestDef, progress: PlayerProgress): QuestStageDef | undefined {
  if (!quest.stages || quest.stages.length === 0) return undefined;
  const idx = getQuestStageIndex(quest, progress);
  return idx < quest.stages.length ? quest.stages[idx] : undefined;
}

export function isQuestObjectiveMet(quest: QuestDef, progress: PlayerProgress): boolean {
  if (quest.stages && quest.stages.length > 0) {
    return getQuestStageIndex(quest, progress) >= quest.stages.length;
  }
  return isObjectiveSatisfied(quest.objective, progress);
}

export function getQuestForNpc(npcId: string): QuestDef | undefined {
  return QUEST_LIST.find((q) => q.giverNpcId === npcId);
}

/** Find if talking to `npcId` currently advances a `talk_npc` stage of an active multi-stage quest! */
export function getActiveNpcLead(
  npcId: string,
  progress: PlayerProgress,
): { quest: QuestDef; stageIndex: number; stage: QuestStageDef; nextClueId?: string } | undefined {
  for (const q of QUEST_LIST) {
    if (!q.stages || !progress.activeQuests.includes(q.id) || progress.completedQuests.includes(q.id)) {
      continue;
    }
    const idx = getQuestStageIndex(q, progress);
    const st = q.stages[idx];
    if (st && st.objective.type === 'talk_npc' && st.objective.npcId === npcId) {
      return {
        quest: q,
        stageIndex: idx,
        stage: st,
        nextClueId: q.stages[idx + 1]?.clueId,
      };
    }
  }
  return undefined;
}

/** Find if inspecting `spotId` advances an active multi-stage quest! */
export function getActiveClueSpotMatch(
  spotId: string,
  progress: PlayerProgress,
): { quest: QuestDef; stageIndex: number; stage: QuestStageDef; nextClueId?: string } | undefined {
  for (const q of QUEST_LIST) {
    if (!q.stages || !progress.activeQuests.includes(q.id) || progress.completedQuests.includes(q.id)) {
      continue;
    }
    const idx = getQuestStageIndex(q, progress);
    const st = q.stages[idx];
    if (st && st.objective.type === 'inspect_spot' && st.objective.spotId === spotId) {
      return {
        quest: q,
        stageIndex: idx,
        stage: st,
        nextClueId: q.stages[idx + 1]?.clueId,
      };
    }
  }
  return undefined;
}

/** All hidden clue spot IDs currently active on the player's current quest stages */
export function getActiveClueSpotIds(progress: PlayerProgress): string[] {
  const ids: string[] = [];
  for (const q of QUEST_LIST) {
    if (!q.stages || !progress.activeQuests.includes(q.id) || progress.completedQuests.includes(q.id)) {
      continue;
    }
    const st = getCurrentQuestStage(q, progress);
    if (st && st.objective.type === 'inspect_spot') {
      ids.push(st.objective.spotId);
    }
  }
  return ids;
}

/** All witness NPC IDs currently waiting to be questioned for a multi-stage quest */
export function getActiveLeadNpcIds(progress: PlayerProgress): string[] {
  const ids: string[] = [];
  for (const q of QUEST_LIST) {
    if (!q.stages || !progress.activeQuests.includes(q.id) || progress.completedQuests.includes(q.id)) {
      continue;
    }
    const st = getCurrentQuestStage(q, progress);
    if (st && st.objective.type === 'talk_npc') {
      ids.push(st.objective.npcId);
    }
  }
  return ids;
}

/** All Clue Scroll / Parchment Map IDs unlocked so far by the player */
export function getDiscoveredClueIds(progress: PlayerProgress): string[] {
  const out: string[] = [];
  for (const q of QUEST_LIST) {
    if (!q.stages) continue;
    const isActive = progress.activeQuests.includes(q.id);
    const isDone = progress.completedQuests.includes(q.id);
    if (!isActive && !isDone) continue;
    const maxStage = isDone ? q.stages.length - 1 : Math.min(getQuestStageIndex(q, progress), q.stages.length - 1);
    for (let i = 0; i <= maxStage; i++) {
      const cid = q.stages[i]?.clueId;
      if (cid && !out.includes(cid)) out.push(cid);
    }
  }
  return out;
}

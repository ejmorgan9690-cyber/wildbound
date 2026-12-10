export type ClueMapSceneId =
  | 'village_pond'
  | 'orchard_pond'
  | 'cavern_lake'
  | 'elder_vault'
  | 'elder_relay'
  | 'coast_crate';

export interface ClueScrollDef {
  id: string;
  kind: 'map' | 'riddle';
  title: string;
  subtitle: string;
  waxColor: string;
  /** Short handwritten margin note or flavor stamp */
  marginNote: string;
  /** For 'riddle' scrolls: poetic verse or cryptic note */
  riddleLines?: string[];
  /** For 'map' scrolls: which hand-drawn SVG parchment map to render */
  mapScene?: ClueMapSceneId;
  /** Optional subtle nudge hidden behind a toggle if a player gets stumped */
  optionalHint: string;
}

export const CLUE_SCROLLS: Record<string, ClueScrollDef> = {
  clue_map_village_pond: {
    id: 'clue_map_village_pond',
    kind: 'map',
    title: 'Orin’s Faded Village Sketch',
    subtitle: 'Hand-Drawn Treasure Map · Step 1',
    waxColor: '#b91c1c',
    marginNote: '“Look where the planks span calm water, then pace to the eastern shore’s old mooring stone.”',
    mapScene: 'village_pond',
    optionalHint:
      'Match the red-roofed cottage and wooden bridge over the southeast pond right here in Sunmeadow Village — check the weathered stone on the southeast bank.',
  },

  clue_riddle_crossroads: {
    id: 'clue_riddle_crossroads',
    kind: 'riddle',
    title: 'Salt-Stained Brass Tube Riddle',
    subtitle: 'Cryptic Clue Scroll · Step 2',
    waxColor: '#0369a1',
    marginNote: 'Rolled tightly inside a hollow mooring stone. Smells faintly of creek water and meadow grass.',
    riddleLines: [
      'Three wooden spans cross Dewdrop’s flow,',
      'Where red-roofed petals drift like snow.',
      'Seek the wanderer camped where four roads meet,',
      'Who watched the lantern pass on quiet feet.',
    ],
    optionalHint:
      'Head north onto Route 1 (Dewdrop Trail) and speak with Traveler Mara at the central four-way cobblestone crossroads.',
  },

  clue_map_orchard_pond: {
    id: 'clue_map_orchard_pond',
    kind: 'map',
    title: 'Mara’s Charcoal Orchard Sketch',
    subtitle: 'Hand-Drawn Treasure Map · Step 3',
    waxColor: '#be185d',
    marginNote: '“Past the petal court and wooden fence, tucked just south of the quiet garden pond.”',
    mapScene: 'orchard_pond',
    optionalHint:
      'Take the west trail from Route 1 into Blossom Orchard. Look just south of the small rectangular pond on the west side of the orchard.',
  },

  clue_riddle_brook_pool: {
    id: 'clue_riddle_brook_pool',
    kind: 'riddle',
    title: 'The Brookside Cipher',
    subtitle: 'Final Clue Verse · Step 4',
    waxColor: '#15803d',
    marginNote: 'Found wrapped around a tarnished brass key beneath the mossy orchard cairn.',
    riddleLines: [
      'Where silver waters split beneath three planks of pine,',
      'And an old angler’s blue roof greets the morning shine,',
      'Cross east across the creek where the quiet back-pool bends—',
      'Beside the lone mossy stone, the Wayfarer’s trail ends.',
    ],
    optionalHint:
      'Go east from Route 1 into Dewdrop Brook Hollow, cross the wooden bridge east over the creek, and inspect the mossy lockbox on the west edge of the southeast pool.',
  },

  clue_riddle_clearing_pool: {
    id: 'clue_riddle_clearing_pool',
    kind: 'riddle',
    title: 'Hal’s Surveyor Field Note',
    subtitle: 'Surveyor’s Mystery · Step 1',
    waxColor: '#b45309',
    marginNote: 'Sketched on weathered surveyor’s linen in fading ochre ink.',
    riddleLines: [
      'Begin beneath the ancient pines where twin Waystones hum,',
      'Turn northwest past the cobbled ring where trial tamers come.',
      'Where still reflections mirror sky beside the woodland trail,',
      'A carved survey stone guards the path beneath the mountain’s veil.',
    ],
    optionalHint:
      'In Sunlit Clearing, walk northwest toward the upper-left reflection pool and inspect the runed survey stone at its southeast edge.',
  },

  clue_map_cavern_lake: {
    id: 'clue_map_cavern_lake',
    kind: 'map',
    title: 'Subterranean Pool Sketch',
    subtitle: 'Charcoal Cavern Map · Step 2',
    waxColor: '#4338ca',
    marginNote: 'Rubbed from the clearing marker stone. Shows underground pillars and a glowing blue lake.',
    mapScene: 'cavern_lake',
    optionalHint:
      'Enter Glimmerstone Cavern via the west trail of Sunlit Clearing. Walk to the northwest underground crystal lake and inspect the cracked crystal plinth on its southern edge.',
  },

  clue_map_elder_vault: {
    id: 'clue_map_elder_vault',
    kind: 'map',
    title: 'Borin’s Slate Rubbing',
    subtitle: 'Final Vault Map · Step 4',
    waxColor: '#0f766e',
    marginNote: '“Copied straight off the deep plinth before the miners sealed the seam. Look where fireflies dance east of the clearing.”',
    mapScene: 'elder_vault',
    optionalHint:
      'Head east from Sunlit Clearing into Elder Moss Hollow. Walk east past the central Waystone shrine and inspect the sealed vault just north of the eastern spring pond.',
  },

  clue_map_elder_relay: {
    id: 'clue_map_elder_relay',
    kind: 'map',
    title: 'Soren’s Resonance Survey',
    subtitle: 'Syndicate Relay Chart · Step 1',
    waxColor: '#7c3aed',
    marginNote: '“Triangulated from our Outpost instruments — look beside the mossy shrine’s western stones.”',
    mapScene: 'elder_relay',
    optionalHint:
      'Take the east trail from Sunlit Clearing into Elder Moss Hollow and inspect the Syndicate Listening Relay tucked just northwest of the central cobblestone shrine.',
  },

  clue_riddle_frost_ledger: {
    id: 'clue_riddle_frost_ledger',
    kind: 'riddle',
    title: 'Garrick’s Frostspire Survey Note',
    subtitle: 'Expedition Trail · Step 1',
    waxColor: '#0284c7',
    marginNote: 'Frost-stiffened expedition note torn from Excavator Garrick’s field book.',
    riddleLines: [
      'East of the frosted Waystone, past the frozen lake’s bright rim,',
      'Where aurora winds blow softly and the pine shadows grow dim,',
      'Between the sheet of glacier ice and the Mythic glade up north,',
      'Our icebound survey stone still holds the crate’s true heading forth.',
    ],
    optionalHint:
      'Right here in Frostspire Pass, walk northeast past the eastern end of the frozen ice lake and inspect the Icebound Survey Stone.',
  },

  clue_map_coast_crate: {
    id: 'clue_map_coast_crate',
    kind: 'map',
    title: 'Jin’s Tidal Smuggler Sketch',
    subtitle: 'Coastal Dig Map · Step 3',
    waxColor: '#0e7490',
    marginNote: '“Buried dry beneath the beach sand right south of the western pier, north of the tide reeds!”',
    mapScene: 'coast_crate',
    optionalHint:
      'In Sunken Coast, walk west along the main pier toward the Bogveil Marsh bridge and inspect the buried survey crate just south of the western boardwalk.',
  },
};

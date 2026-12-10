export type PortraitKey = 'aldric' | 'kael' | 'vex' | 'vance' | 'lyra' | 'hero' | 'none';
export type CutsceneBgKey =
  | 'sunmeadow_peaceful'
  | 'sunmeadow_dawn'
  | 'wayfarer_lab'
  | 'rift_clearing'
  | 'sanctum_hall';

export interface CutsceneBeat {
  speaker: string;
  speakerTitle?: string;
  accentColor?: string;
  leftPortrait?: PortraitKey;
  rightPortrait?: PortraitKey;
  activeSide?: 'left' | 'right' | 'center';
  backdrop?: CutsceneBgKey;
  showcaseSprites?: string[];
  shake?: boolean;
  flash?: boolean;
  blackout?: boolean;
  sfxCue?: 'blip' | 'confirm' | 'encounter' | 'heal' | 'evolve';
  text: string;
}

export interface StoryCutscene {
  id: string;
  chapterLabel: string;
  title: string;
  defaultBackdrop: CutsceneBgKey;
  beats: CutsceneBeat[];
}

export const STORY_CUTSCENES: Record<string, StoryCutscene> = {
  prologue_fracture: {
    id: 'prologue_fracture',
    chapterLabel: 'PROLOGUE',
    title: 'THE FRACTURE OF SOLARA',
    defaultBackdrop: 'sunmeadow_dawn',
    beats: [
      {
        speaker: 'Narrator',
        activeSide: 'center',
        backdrop: 'sunmeadow_peaceful',
        sfxCue: 'heal',
        text: 'For centuries, the continent of Solara lived in quiet harmony—humans and elemental creatures called Wildkins bound together by resonant crystals known as Aether Prisms.',
      },
      {
        speaker: 'Narrator',
        activeSide: 'center',
        backdrop: 'sunmeadow_dawn',
        blackout: true,
        flash: true,
        shake: true,
        sfxCue: 'encounter',
        text: 'Until last night... when a violet rift tore open above the Celestial Summit, sending shockwaves across every ancient Waystone on the continent.',
      },
      {
        speaker: 'Kael',
        speakerTitle: 'Sunmeadow Wayfarer',
        accentColor: '#818cf8',
        rightPortrait: 'kael',
        leftPortrait: 'hero',
        activeSide: 'right',
        sfxCue: 'blip',
        text: 'Hey! You finally made it outside! Did you feel the ground shudder just before sunrise? The Waystone in the village square has been humming non-stop!',
      },
      {
        speaker: 'Kael',
        speakerTitle: 'Sunmeadow Wayfarer',
        accentColor: '#818cf8',
        rightPortrait: 'kael',
        leftPortrait: 'hero',
        activeSide: 'right',
        text: 'Professor Aldric sent an urgent runner—he’s opening the Wayfarer Lab vault early for both of us. Rumor says he’s trusting us with three rare young Wildkins!',
      },
      {
        speaker: 'Kael',
        speakerTitle: 'Sunmeadow Wayfarer',
        accentColor: '#818cf8',
        rightPortrait: 'kael',
        leftPortrait: 'hero',
        activeSide: 'right',
        sfxCue: 'confirm',
        text: 'I’m heading inside the blue-roofed Wayfarer Lab right now—don’t make the Professor wait!',
      },
    ],
  },

  chapter1_lab_bonding: {
    id: 'chapter1_lab_bonding',
    chapterLabel: 'CHAPTER 1',
    title: 'THE AETHER PRISMS',
    defaultBackdrop: 'wayfarer_lab',
    beats: [
      {
        speaker: 'Prof. Aldric',
        speakerTitle: 'Chief Wayfarer Researcher',
        accentColor: '#34d399',
        leftPortrait: 'aldric',
        rightPortrait: 'kael',
        activeSide: 'left',
        sfxCue: 'confirm',
        text: 'Thank goodness you’re both here. Please, step close to the resonance table—what I’m about to show you cannot leave these walls.',
      },
      {
        speaker: 'Prof. Aldric',
        speakerTitle: 'Chief Wayfarer Researcher',
        accentColor: '#34d399',
        leftPortrait: 'aldric',
        rightPortrait: 'kael',
        activeSide: 'left',
        text: 'Every ancient Waystone from Sunmeadow to Frostspire Pass just spiked in Aether energy. Wildkins in the tall grass are agitated—and I believe someone triggered it deliberately.',
      },
      {
        speaker: 'Commander Vex',
        speakerTitle: 'Syndicate of Cinders · Holo-Transmission',
        accentColor: '#f43f5e',
        leftPortrait: 'aldric',
        rightPortrait: 'vex',
        activeSide: 'right',
        flash: true,
        shake: true,
        sfxCue: 'encounter',
        text: 'Heh... Still clinging to dusty folklore, Aldric? The Syndicate of Cinders doesn’t wait for Mythic Guardians to bless us—we will siphon their Leyline power ourselves.',
      },
      {
        speaker: 'Commander Vex',
        speakerTitle: 'Syndicate of Cinders · Holo-Transmission',
        accentColor: '#f43f5e',
        leftPortrait: 'aldric',
        rightPortrait: 'vex',
        activeSide: 'right',
        text: 'Tell your little Wayfarer apprentices to stay off the trails. By the time they collect their precious Sigils, Aetherion’s throne will already belong to us.',
      },
      {
        speaker: 'Kael',
        speakerTitle: 'Sunmeadow Wayfarer',
        accentColor: '#818cf8',
        leftPortrait: 'aldric',
        rightPortrait: 'kael',
        activeSide: 'right',
        sfxCue: 'blip',
        text: 'Who the heck was that?! Hacking straight into the Lab’s Waystone relay?! Professor, we can’t just sit around in Sunmeadow while the Syndicate hunts the Guardians!',
      },
      {
        speaker: 'Prof. Aldric',
        speakerTitle: 'Chief Wayfarer Researcher',
        accentColor: '#34d399',
        leftPortrait: 'aldric',
        rightPortrait: 'hero',
        activeSide: 'left',
        sfxCue: 'heal',
        showcaseSprites: ['blazeling', 'finspark', 'bramblet'],
        text: 'That is why I called you today. On this pedestal rest three newly resonated Aether Prisms—each bonded to a rare young Wildkin waiting for a partner they can trust.',
      },
      {
        speaker: 'Prof. Aldric',
        speakerTitle: 'Chief Wayfarer Researcher',
        accentColor: '#34d399',
        leftPortrait: 'aldric',
        rightPortrait: 'hero',
        activeSide: 'left',
        showcaseSprites: ['blazeling', 'finspark', 'bramblet'],
        text: 'Blazeling of the volcanic ridges, Finspark of the reef shallows, and Bramblet of the ancient canopy. Step forward—choose the Wildkin whose spirit calls to yours!',
      },
    ],
  },

  chapter1_after_starter: {
    id: 'chapter1_after_starter',
    chapterLabel: 'CHAPTER 1',
    title: 'A BOND FORGED',
    defaultBackdrop: 'wayfarer_lab',
    beats: [
      {
        speaker: 'Prof. Aldric',
        speakerTitle: 'Chief Wayfarer Researcher',
        accentColor: '#34d399',
        leftPortrait: 'aldric',
        rightPortrait: 'hero',
        activeSide: 'left',
        sfxCue: 'evolve',
        text: 'Look at that crystal glow! Your Aether Prism resonated immediately—your new partner is already eager to walk right beside you.',
      },
      {
        speaker: 'Prof. Aldric',
        speakerTitle: 'Chief Wayfarer Researcher',
        accentColor: '#34d399',
        leftPortrait: 'aldric',
        rightPortrait: 'hero',
        activeSide: 'left',
        text: 'I’ve packed your satchel with six blank Aether Prisms and healing Herb Tonics. When you encounter Wildkins in tall grass, weaken them first, then cast an Aether Prism to form a bond!',
      },
      {
        speaker: 'Kael',
        speakerTitle: 'Sunmeadow Wayfarer',
        accentColor: '#818cf8',
        leftPortrait: 'hero',
        rightPortrait: 'kael',
        activeSide: 'right',
        sfxCue: 'confirm',
        text: 'Awesome partner! Before we chase the Syndicate across all eight biomes, come talk to me right here if you want a warm-up spar—or race me north onto Route 1: Dewdrop Trail!',
      },
    ],
  },

  chapter2_vance_clearing: {
    id: 'chapter2_vance_clearing',
    chapterLabel: 'CHAPTER 2',
    title: 'TRIAL OF THE SUNLIT GROVE',
    defaultBackdrop: 'rift_clearing',
    beats: [
      {
        speaker: 'Warden Apprentice Vance',
        speakerTitle: 'Sunmeadow Trial Guardian',
        accentColor: '#38bdf8',
        leftPortrait: 'hero',
        rightPortrait: 'vance',
        activeSide: 'right',
        sfxCue: 'confirm',
        text: 'Hold there, Wayfarer. The ancient Waystones in this clearing haven’t hummed this loudly in fifty years—and I spotted Syndicate scouts fleeing north into Whispering Woods.',
      },
      {
        speaker: 'Warden Apprentice Vance',
        speakerTitle: 'Sunmeadow Trial Guardian',
        accentColor: '#38bdf8',
        leftPortrait: 'hero',
        rightPortrait: 'vance',
        activeSide: 'right',
        shake: true,
        sfxCue: 'encounter',
        text: 'If you intend to pursue Commander Vex across Solara, prove your bond right here! Defeat my team and earn the Sunmeadow Gale Sigil!',
      },
    ],
  },

  chapter3_lyra_sanctum: {
    id: 'chapter3_lyra_sanctum',
    chapterLabel: 'CHAPTER 3',
    title: 'WHISPERS OF THE CANOPY',
    defaultBackdrop: 'sanctum_hall',
    beats: [
      {
        speaker: 'Warden Lyra',
        speakerTitle: 'Millbrook Verdant Sanctum Warden',
        accentColor: '#4ade80',
        leftPortrait: 'hero',
        rightPortrait: 'lyra',
        activeSide: 'right',
        sfxCue: 'heal',
        text: 'Welcome to Millbrook’s Verdant Sanctum. The forest roots told me a young Wayfarer from Sunmeadow was already pushing back against the Syndicate of Cinders.',
      },
      {
        speaker: 'Warden Lyra',
        speakerTitle: 'Millbrook Verdant Sanctum Warden',
        accentColor: '#4ade80',
        leftPortrait: 'hero',
        rightPortrait: 'lyra',
        activeSide: 'right',
        sfxCue: 'encounter',
        text: 'Commander Vex’s crew marched east toward Rustcanyon’s quartz veins. Before you follow them into the mesa, show me the harmony of your team for the Millbrook Verdant Sigil!',
      },
    ],
  },
};

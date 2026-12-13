import type { MusicTrackId } from '../game/music';

export type PortraitKey =
  | 'aldric'
  | 'kael'
  | 'vex'
  | 'vance'
  | 'lyra'
  | 'maeve'
  | 'clara'
  | 'soren'
  | 'wren'
  | 'hero'
  | 'none';
export type PortraitMood = 'neutral' | 'shocked' | 'thinking' | 'serious';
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
  leftMood?: PortraitMood;
  rightMood?: PortraitMood;
  activeSide?: 'left' | 'right' | 'center';
  backdrop?: CutsceneBgKey;
  showcaseSprites?: string[];
  shake?: boolean;
  flash?: boolean;
  blackout?: boolean;
  sfxCue?: 'blip' | 'confirm' | 'encounter' | 'heal' | 'evolve';
  /** Optional dynamic music switch when this beat begins (e.g. calm -> intense crisis -> calm) */
  musicCue?: MusicTrackId;
  /** Optional explicit voice clip ID override (or empty string to skip audio when a beat has no clip yet) */
  voiceClipId?: string;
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
        musicCue: 'village',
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
        musicCue: 'crisis',
        text: 'Until last night... when a violet rift tore open above the Celestial Summit, sending shockwaves across every ancient Waystone on the continent.',
      },
      {
        speaker: 'Kael',
        speakerTitle: 'Sunmeadow Wayfarer',
        accentColor: '#818cf8',
        rightPortrait: 'kael',
        leftPortrait: 'hero',
        rightMood: 'shocked',
        leftMood: 'shocked',
        activeSide: 'right',
        shake: true,
        sfxCue: 'encounter',
        text: 'Whoa—did you just see that?! The sky literally tore open over the northern peaks!! Half the village just ran outside—what on earth was that shockwave?!',
      },
      {
        speaker: 'Kael',
        speakerTitle: 'Sunmeadow Wayfarer',
        accentColor: '#818cf8',
        rightPortrait: 'kael',
        leftPortrait: 'hero',
        rightMood: 'shocked',
        leftMood: 'shocked',
        activeSide: 'right',
        sfxCue: 'blip',
        text: 'Look at the old Waystone Obelisk in the square—it’s humming so loud you can feel it in your boots! I’ve never seen the runes flare like that in my entire life.',
      },
      {
        speaker: 'Kael',
        speakerTitle: 'Sunmeadow Wayfarer',
        accentColor: '#818cf8',
        rightPortrait: 'kael',
        leftPortrait: 'hero',
        rightMood: 'shocked',
        leftMood: 'shocked',
        activeSide: 'right',
        flash: true,
        sfxCue: 'heal',
        text: 'Wait a second... hold on—look down at your pocket! Isn’t that the ancient stone your family has passed down for generations? It’s never done anything before—and now it’s glowing bright blue!',
      },
      {
        speaker: 'Kael',
        speakerTitle: 'Sunmeadow Wayfarer',
        accentColor: '#818cf8',
        rightPortrait: 'kael',
        leftPortrait: 'hero',
        activeSide: 'right',
        sfxCue: 'confirm',
        musicCue: 'mystic',
        text: 'Today’s our Bonding Rite anyway, and if your shard is reacting to whatever just split the sky open, Guildmaster Aldric needs to see it immediately. Come on—let’s get to the Wayfarer Guildhall!',
      },
    ],
  },

  chapter1_lab_bonding: {
    id: 'chapter1_lab_bonding',
    chapterLabel: 'CHAPTER 1',
    title: 'THE BONDING RITE',
    defaultBackdrop: 'wayfarer_lab',
    beats: [
      {
        speaker: 'Guildmaster Aldric',
        speakerTitle: 'Sunmeadow Wayfarer Guild',
        accentColor: '#34d399',
        leftPortrait: 'aldric',
        rightPortrait: 'kael',
        activeSide: 'left',
        sfxCue: 'confirm',
        musicCue: 'mystic',
        text: 'Welcome to the Wayfarer Guildhall, you two. I know today is your Bonding Rite, and I’m relieved you both made it inside safely after that shockwave—',
      },
      {
        speaker: 'Kael',
        speakerTitle: 'Sunmeadow Wayfarer',
        accentColor: '#818cf8',
        leftPortrait: 'aldric',
        rightPortrait: 'kael',
        rightMood: 'shocked',
        activeSide: 'right',
        sfxCue: 'blip',
        text: 'Guildmaster, wait—you have to see this first! Right when the sky split open, that old family stone they’ve carried for generations suddenly came alive and started glowing!',
      },
      {
        speaker: 'Narrator',
        activeSide: 'center',
        leftPortrait: 'aldric',
        rightPortrait: 'hero',
        leftMood: 'thinking',
        rightMood: 'shocked',
        flash: true,
        sfxCue: 'heal',
        text: 'You pull the ancient heirloom crystal from your pocket and hold it up. A wave of pure azure light ripples across the Guildhall floor, making every chandelier chime in resonance.',
      },
      {
        speaker: 'Guildmaster Aldric',
        speakerTitle: 'Sunmeadow Wayfarer Guild',
        accentColor: '#34d399',
        leftPortrait: 'aldric',
        rightPortrait: 'hero',
        leftMood: 'thinking',
        rightMood: 'shocked',
        activeSide: 'left',
        sfxCue: 'confirm',
        text: 'Impossible... That isn’t any ordinary shard—that is the Solara Heartshard, a one-of-a-kind relic chipped from the First Waystone centuries ago! Everyone thought it was lost to legend, yet it awakened in your hand at the exact moment the sky tore open!',
      },
      {
        speaker: 'Commander Vex',
        speakerTitle: 'Syndicate of Cinders · Holo-Transmission',
        accentColor: '#f43f5e',
        leftPortrait: 'aldric',
        rightPortrait: 'vex',
        leftMood: 'shocked',
        activeSide: 'right',
        flash: true,
        shake: true,
        sfxCue: 'encounter',
        musicCue: 'crisis',
        text: 'Heh... Still clinging to dusty folklore, Aldric? The Syndicate of Cinders doesn’t wait for Mythic Guardians to bless us—we will siphon their Leyline power ourselves.',
      },
      {
        speaker: 'Commander Vex',
        speakerTitle: 'Syndicate of Cinders · Holo-Transmission',
        accentColor: '#f43f5e',
        leftPortrait: 'aldric',
        rightPortrait: 'vex',
        leftMood: 'shocked',
        activeSide: 'right',
        text: 'Tell your little Wayfarer initiates to stay off the trails. By the time they collect their precious Sigils, Aetherion’s throne will already belong to us.',
      },
      {
        speaker: 'Kael',
        speakerTitle: 'Sunmeadow Wayfarer',
        accentColor: '#818cf8',
        leftPortrait: 'aldric',
        rightPortrait: 'kael',
        leftMood: 'serious',
        rightMood: 'shocked',
        activeSide: 'right',
        sfxCue: 'blip',
        musicCue: 'mystic',
        text: 'Who the heck was that?! Hacking straight into the Guildhall’s Waystone relay?! Guildmaster, we can’t just sit around in Sunmeadow while the Syndicate hunts the Guardians!',
      },
      {
        speaker: 'Guildmaster Aldric',
        speakerTitle: 'Sunmeadow Wayfarer Guild',
        accentColor: '#34d399',
        leftPortrait: 'aldric',
        rightPortrait: 'kael',
        leftMood: 'serious',
        rightMood: 'shocked',
        activeSide: 'left',
        sfxCue: 'blip',
        voiceClipId: '',
        text: 'That was Commander Vex—once a brilliant researcher of our own Order, now leader of the Syndicate of Cinders. If he can hijack the Guildhall’s Waystone relay from across Solara, their Siphon Array is already far further along than we feared.',
      },
      {
        speaker: 'Guildmaster Aldric',
        speakerTitle: 'Sunmeadow Wayfarer Guild',
        accentColor: '#34d399',
        leftPortrait: 'aldric',
        rightPortrait: 'kael',
        leftMood: 'serious',
        rightMood: 'neutral',
        activeSide: 'left',
        sfxCue: 'confirm',
        voiceClipId: '',
        text: 'You’re right, Kael—we can’t simply hide behind Sunmeadow’s walls. Every Warden across Solara will need help, and neither of you can face the Syndicate alone. That makes today’s Bonding Rite more vital than ever.',
      },
      {
        speaker: 'Guildmaster Aldric',
        speakerTitle: 'Sunmeadow Wayfarer Guild',
        accentColor: '#34d399',
        leftPortrait: 'aldric',
        rightPortrait: 'hero',
        leftMood: 'neutral',
        activeSide: 'left',
        sfxCue: 'heal',
        musicCue: 'mystic',
        voiceClipId: 'chapter1_lab_bonding_7',
        showcaseSprites: ['blazeling', 'finspark', 'bramblet'],
        text: 'Kael, your Aether Prism is ready on the side pedestal for your Bonding Rite. And look—the Solara Heartshard in your hand is still pulsing, and the three young Wildkins on the pedestals are all answering its call!',
      },
      {
        speaker: 'Guildmaster Aldric',
        speakerTitle: 'Sunmeadow Wayfarer Guild',
        accentColor: '#34d399',
        leftPortrait: 'aldric',
        rightPortrait: 'hero',
        activeSide: 'left',
        voiceClipId: 'chapter1_lab_bonding_8',
        showcaseSprites: ['blazeling', 'finspark', 'bramblet'],
        text: 'Remarkable... Blazeling, Finspark, and Bramblet have never reacted like this for anyone before. Hold the Heartshard close—whichever Wildkin answers your call chooses you as its partner!',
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
        speaker: 'Guildmaster Aldric',
        speakerTitle: 'Sunmeadow Wayfarer Guild',
        accentColor: '#34d399',
        leftPortrait: 'aldric',
        rightPortrait: 'hero',
        activeSide: 'left',
        sfxCue: 'evolve',
        musicCue: 'village',
        text: 'Look at that crystal glow! The Solara Heartshard forged an instant Resonance Bond—your new partner is already eager to walk right beside you.',
      },
      {
        speaker: 'Guildmaster Aldric',
        speakerTitle: 'Sunmeadow Wayfarer Guild',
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
        text: 'Whoa—your shard actually lit up for it?! I just bonded with my partner too! Come talk to me right here if you want a warm-up spar before we race north up Dewdrop Trail!',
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

  chapter1_home_sendoff: {
    id: 'chapter1_home_sendoff',
    chapterLabel: 'CHAPTER 1 · HOME',
    title: 'BEFORE THE LONG ROAD',
    defaultBackdrop: 'wayfarer_lab',
    beats: [
      {
        speaker: 'Aunt Clara',
        speakerTitle: 'Sunmeadow Homemaker',
        accentColor: '#f59e0b',
        leftPortrait: 'hero',
        rightPortrait: 'clara',
        activeSide: 'right',
        sfxCue: 'heal',
        text: 'Look at you standing there with your very own Wildkin partner! I knew the Waystone’s hum meant your journey across Solara was finally beginning.',
      },
      {
        speaker: 'Aunt Clara',
        speakerTitle: 'Sunmeadow Homemaker',
        accentColor: '#f59e0b',
        leftPortrait: 'hero',
        rightPortrait: 'clara',
        activeSide: 'right',
        text: 'Before you cross Dewdrop Trail, take your grandfather’s carved Wayfarer Charm—and be careful out there. Travelers saw red-cloaked strangers slipping off Route 1 into Blossom Orchard this morning.',
      },
      {
        speaker: 'Aunt Clara',
        speakerTitle: 'Sunmeadow Homemaker',
        accentColor: '#f59e0b',
        leftPortrait: 'hero',
        rightPortrait: 'clara',
        activeSide: 'right',
        sfxCue: 'confirm',
        text: 'Whenever your team needs rest, you’re always welcome right back at home. Go make Sunmeadow proud!',
      },
    ],
  },

  chapter2_orchard_syndicate: {
    id: 'chapter2_orchard_syndicate',
    chapterLabel: 'CHAPTER 2 · BLOSSOM ORCHARD',
    title: 'THE STOLEN SUNPETAL LENS',
    defaultBackdrop: 'rift_clearing',
    beats: [
      {
        speaker: 'Elder Maeve',
        speakerTitle: 'Blossom Orchard Caretaker',
        accentColor: '#f472b6',
        leftPortrait: 'hero',
        rightPortrait: 'maeve',
        activeSide: 'right',
        sfxCue: 'blip',
        voiceClipId: 'chapter2_orchard_syndicate_0',
        text: 'Oh, thank goodness! A real Wayfarer! Just an hour ago, a crimson-cloaked scout from the Syndicate of Cinders forced open the orchard shrine!',
      },
      {
        speaker: 'Elder Maeve',
        speakerTitle: 'Blossom Orchard Caretaker',
        accentColor: '#f472b6',
        leftPortrait: 'hero',
        rightPortrait: 'maeve',
        activeSide: 'right',
        sfxCue: 'blip',
        voiceClipId: '',
        text: 'When I ran out to stop him, he fled into the western trees—and dropped this cracked Syndicate relay crystal in the petals. Look, his commander’s orders are still replaying inside it...',
      },
      {
        speaker: 'Commander Vex',
        speakerTitle: 'Cracked Relay Crystal · Recorded Orders',
        accentColor: '#f43f5e',
        leftPortrait: 'hero',
        rightPortrait: 'vex',
        activeSide: 'right',
        flash: true,
        shake: true,
        sfxCue: 'encounter',
        voiceClipId: 'chapter2_orchard_syndicate_1',
        text: '“Strip every minor Waystone lens from Sunmeadow to Millbrook, Ronan. Once the Siphon Array locks onto the six Mythic Shrines, the Wardens won’t be able to stop us.”',
      },
      {
        speaker: 'Elder Maeve',
        speakerTitle: 'Blossom Orchard Caretaker',
        accentColor: '#f472b6',
        leftPortrait: 'hero',
        rightPortrait: 'maeve',
        activeSide: 'right',
        sfxCue: 'confirm',
        voiceClipId: 'chapter2_orchard_syndicate_2',
        text: 'That scout—Ronan—is still stalking the outer paths of Blossom Orchard! Please stop him and recover our Sunpetal Resonance Lens before he escapes north!',
      },
    ],
  },

  chapter2_outpost_leyline: {
    id: 'chapter2_outpost_leyline',
    chapterLabel: 'CHAPTER 2 · RANGER OUTPOST',
    title: 'THE SIPHON ARRAY',
    defaultBackdrop: 'rift_clearing',
    beats: [
      {
        speaker: 'Archivist Soren',
        speakerTitle: 'Solara Leyline Cartographer',
        accentColor: '#38bdf8',
        leftPortrait: 'hero',
        rightPortrait: 'soren',
        activeSide: 'right',
        sfxCue: 'confirm',
        voiceClipId: 'chapter2_outpost_leyline_0',
        text: 'Step inside and look at these Waystone readings! Every resonance spike from Sunmeadow to Rustcanyon points straight toward Celestial Summit.',
      },
      {
        speaker: 'Narrator',
        activeSide: 'center',
        leftPortrait: 'hero',
        rightPortrait: 'soren',
        sfxCue: 'blip',
        voiceClipId: '',
        text: 'The Outpost door swings open with a gust of clearing wind—Warden Apprentice Vance steps inside from the ridge, brushing mist from his blue cloak.',
      },
      {
        speaker: 'Warden Apprentice Vance',
        speakerTitle: 'Sunmeadow Trial Guardian',
        accentColor: '#38bdf8',
        leftPortrait: 'hero',
        rightPortrait: 'vance',
        activeSide: 'right',
        sfxCue: 'blip',
        voiceClipId: 'chapter2_outpost_leyline_1',
        text: 'Sorry to barge in, Soren—I saw you head down from the Waystone terrace and followed right behind. Kael tore past the north gate twenty minutes ago chasing a Syndicate courier into Whispering Woods, and Vex’s crew isn’t playing by Trial rules.',
      },
      {
        speaker: 'Archivist Soren',
        speakerTitle: 'Solara Leyline Cartographer',
        accentColor: '#38bdf8',
        leftPortrait: 'hero',
        rightPortrait: 'soren',
        activeSide: 'right',
        voiceClipId: 'chapter2_outpost_leyline_2',
        text: 'Then we have no time to waste! There’s a humming Harmonic Stone hidden in Elder Moss Hollow just east of this clearing. Retrieve it for me—together we can decode Vex’s Siphon Array before he reaches the next shrine!',
      },
    ],
  },

  chapter2_kael_clearing: {
    id: 'chapter2_kael_clearing',
    chapterLabel: 'CHAPTER 2 · SUNLIT CLEARING',
    title: 'RIVALS ON THE TRAIL',
    defaultBackdrop: 'rift_clearing',
    beats: [
      {
        speaker: 'Kael',
        speakerTitle: 'Sunmeadow Wayfarer',
        accentColor: '#818cf8',
        leftPortrait: 'hero',
        rightPortrait: 'kael',
        activeSide: 'right',
        sfxCue: 'blip',
        text: 'Whoa—there you are! I figured you’d still be catching meadow bugs back on Dewdrop Trail! Did you hear the Waystones humming out here?!',
      },
      {
        speaker: 'Kael',
        speakerTitle: 'Sunmeadow Wayfarer',
        accentColor: '#818cf8',
        leftPortrait: 'hero',
        rightPortrait: 'kael',
        activeSide: 'right',
        text: 'I spotted crimson Syndicate scouts sneaking west into Glimmerstone Cavern AND north into Whispering Woods. They’re hauling crystal gear everywhere—whatever Commander Vex is building, I’m not waiting around for the Sanctums to catch up.',
      },
      {
        speaker: 'Kael',
        speakerTitle: 'Sunmeadow Wayfarer',
        accentColor: '#818cf8',
        leftPortrait: 'hero',
        rightPortrait: 'kael',
        activeSide: 'right',
        shake: true,
        sfxCue: 'encounter',
        text: 'Before I push ahead into Whispering Woods, show me how much stronger your partner’s gotten since the Lab! Don’t hold back—let’s see who’s stronger!',
      },
    ],
  },

  chapter3_hermit_vex_past: {
    id: 'chapter3_hermit_vex_past',
    chapterLabel: 'CHAPTER 3 · CANOPY HERMIT',
    title: 'WHISPERS IN THE ROOTS',
    defaultBackdrop: 'sanctum_hall',
    beats: [
      {
        speaker: 'Master Wren',
        speakerTitle: 'Retired Sanctum Keeper',
        accentColor: '#4ade80',
        leftPortrait: 'hero',
        rightPortrait: 'wren',
        activeSide: 'right',
        sfxCue: 'heal',
        text: 'Come in out of the canopy mist, young Wayfarer. Your spiky-haired friend Kael hurried past my porch less than an hour ago—fired up, impatient, and chasing Syndicate footprints north toward Millbrook.',
      },
      {
        speaker: 'Master Wren',
        speakerTitle: 'Retired Sanctum Keeper',
        accentColor: '#4ade80',
        leftPortrait: 'hero',
        rightPortrait: 'wren',
        activeSide: 'right',
        shake: true,
        sfxCue: 'encounter',
        text: 'Look closely at this crimson badge I pulled off a fallen Syndicate cloak in the woods. Most young Tamers don’t recognize it—but that fractured crest is a broken Sanctum Warden seal. Whatever drove Commander Vex down this path began long before last night’s rift...',
      },
      {
        speaker: 'Master Wren',
        speakerTitle: 'Retired Sanctum Keeper',
        accentColor: '#4ade80',
        leftPortrait: 'hero',
        rightPortrait: 'wren',
        activeSide: 'right',
        sfxCue: 'confirm',
        text: 'You’ll learn the whole truth deeper into Solara—out toward Rustcanyon and beyond. First, earn Warden Lyra’s Millbrook Verdant Sigil and catch up to Kael before his temper lands him in trouble!',
      },
    ],
  },
};

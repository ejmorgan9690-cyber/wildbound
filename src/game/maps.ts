import type { BattleBgType, MapId } from '../shared/types';

export const TILES = {
  GRASS: 0,
  FLOWERS: 1,
  DIRT: 2,
  COBBLE: 3,
  TALL_GRASS_A: 4,
  TALL_GRASS_B: 5,
  WATER_A: 6,
  WATER_B: 7,
  TREE: 8,
  PINE: 9,
  BRIDGE: 10,
  FENCE: 11,
  SIGN: 12,
  ROOF_RED: 13,
  ROOF_BLUE: 14,
  WALL_WIN: 15,
  DOOR: 16,
  FLOOR_WOOD: 17,
  FLOOR_LAB: 18,
  WALL_INT: 19,
  FOUNTAIN: 20,
  STARTER_TABLE: 21,
  WAYSTONE: 22,
  PICKUP: 23,
  EXIT_RUG: 24,
  VAULT_PC: 25,
  BOOKSHELF: 26,
  ROCK: 27,
  ROOF_GREEN: 28,
  MOSS_FLOOR: 29,
  // Phase 3 Biome Tiles (Row 5: 32..39)
  MARSH_FLOOR: 32,
  BEACH_SAND: 33,
  SNOW_FLOOR: 34,
  ICE_FLOOR: 35,
  VOLCANO_FLOOR: 36,
  LAVA_A: 37,
  LAVA_B: 38,
  ASTRAL_FLOOR: 39,
} as const;

export const SOLID_TILES = new Set<number>([
  TILES.WATER_A,
  TILES.WATER_B,
  TILES.LAVA_A,
  TILES.LAVA_B,
  TILES.TREE,
  TILES.PINE,
  TILES.FENCE,
  TILES.SIGN,
  TILES.ROOF_RED,
  TILES.ROOF_BLUE,
  TILES.ROOF_GREEN,
  TILES.WALL_WIN,
  TILES.WALL_INT,
  TILES.FOUNTAIN,
  TILES.STARTER_TABLE,
  TILES.WAYSTONE,
  TILES.VAULT_PC,
  TILES.BOOKSHELF,
  TILES.ROCK,
]);

export interface WarpZone {
  x: number;
  y: number;
  targetMap: MapId;
  targetX: number;
  targetY: number;
  targetFacing?: 'up' | 'down' | 'left' | 'right';
}

export interface MapNpc {
  id: string;
  name: string;
  role: 'professor' | 'healer' | 'merchant' | 'rival' | 'trainer' | 'villager' | 'warden';
  spriteRow: number; // 0..5 in characters.png
  x: number;
  y: number;
  facing: 'up' | 'down' | 'left' | 'right';
  dialogue: string[];
  afterDefeatDialogue?: string[];
  trainerTeam?: Array<{ speciesId: string; level: number }>;
  rewardGold?: number;
  sigilReward?: string;
}

export interface MapSign {
  x: number;
  y: number;
  text: string;
}

export interface MapPickup {
  id: string;
  x: number;
  y: number;
  itemId: string;
  quantity: number;
}

export interface EncounterEntry {
  speciesId: string;
  minLevel: number;
  maxLevel: number;
  weight: number;
}

export interface MapMythicBoss {
  id: string;
  speciesId: string;
  level: number;
  x: number;
  y: number;
  introLine: string;
}

export interface GameMapDef {
  id: MapId;
  name: string;
  subtitle: string;
  width: number;
  height: number;
  battleBg: BattleBgType;
  weather?: 'none' | 'pollen' | 'fireflies' | 'mist' | 'snow' | 'embers' | 'stars';
  isInterior: boolean;
  ambientTint?: number;
  grid: number[][];
  warps: WarpZone[];
  npcs: MapNpc[];
  mythics?: MapMythicBoss[];
  signs: MapSign[];
  pickups: MapPickup[];
  encounters: EncounterEntry[];
}

function makeGrid(w: number, h: number, fill: number): number[][] {
  return Array.from({ length: h }, () => Array.from({ length: w }, () => fill));
}

function fillRect(g: number[][], x: number, y: number, w: number, h: number, tile: number) {
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      if (g[y + dy] && g[y + dy][x + dx] !== undefined) g[y + dy][x + dx] = tile;
    }
  }
}

function buildSunmeadowVillage(): GameMapDef {
  const w = 26, h = 22;
  const g = makeGrid(w, h, TILES.GRASS);

  // Lush tree borders
  fillRect(g, 0, 0, w, 2, TILES.TREE);
  fillRect(g, 0, h - 2, w, 2, TILES.TREE);
  fillRect(g, 0, 0, 2, h, TILES.TREE);
  fillRect(g, w - 2, 0, 2, h, TILES.TREE);

  // North exit road to Route 1!
  fillRect(g, 11, 0, 4, 2, TILES.DIRT);

  // Central village cobblestone plaza & dirt paths
  fillRect(g, 11, 2, 4, 14, TILES.COBBLE);
  fillRect(g, 5, 10, 16, 3, TILES.COBBLE);
  fillRect(g, 6, 13, 2, 3, TILES.DIRT);
  fillRect(g, 18, 13, 2, 3, TILES.DIRT);

  // Wildflower meadows
  fillRect(g, 3, 14, 7, 5, TILES.FLOWERS);
  fillRect(g, 3, 15, 5, 3, TILES.GRASS);
  g[16][4] = TILES.FLOWERS; g[16][6] = TILES.FLOWERS; g[15][8] = TILES.FLOWERS;

  // Wayfarer Lab (Northwest building: blue roof!)
  fillRect(g, 4, 4, 6, 2, TILES.ROOF_BLUE);
  fillRect(g, 4, 6, 6, 2, TILES.WALL_WIN);
  g[7][6] = TILES.DOOR;
  g[7][7] = TILES.DOOR; // Centered 2-tile doorway at (6..7, 7)
  fillRect(g, 6, 8, 2, 2, TILES.COBBLE);

  // Sanctuary Lodge (Northeast building: terracotta roof!)
  fillRect(g, 16, 4, 6, 2, TILES.ROOF_RED);
  fillRect(g, 16, 6, 6, 2, TILES.WALL_WIN);
  g[7][18] = TILES.DOOR;
  g[7][19] = TILES.DOOR; // Centered 2-tile doorway at (18..19, 7)
  fillRect(g, 18, 8, 2, 2, TILES.COBBLE);

  // Outfitter Supply Shop (Southwest: door at x=6, y=17!)
  fillRect(g, 4, 15, 5, 2, TILES.ROOF_BLUE);
  fillRect(g, 4, 17, 5, 1, TILES.WALL_WIN);
  g[17][6] = TILES.DOOR;
  fillRect(g, 6, 18, 6, 1, TILES.COBBLE);
  fillRect(g, 11, 16, 2, 3, TILES.COBBLE);

  // Village Brook & Pond (Southeast) with wooden bridge!
  fillRect(g, 16, 15, 7, 4, TILES.WATER_A);
  fillRect(g, 18, 15, 2, 4, TILES.BRIDGE);

  // Decorative fences & signs
  fillRect(g, 3, 13, 3, 1, TILES.FENCE);
  fillRect(g, 16, 13, 2, 1, TILES.FENCE);
  fillRect(g, 20, 13, 3, 1, TILES.FENCE);
  g[8][9] = TILES.SIGN;
  g[8][16] = TILES.SIGN;
  g[3][10] = TILES.SIGN;

  // Waystone monument in village square
  g[11][12] = TILES.WAYSTONE;

  // Starter-friendly tiny practice grass patch in southeast corner
  fillRect(g, 21, 9, 3, 3, TILES.TALL_GRASS_A);

  return {
    id: 'sunmeadow_village',
    name: 'Sunmeadow Village',
    subtitle: 'Breezy Starter Haven',
    width: w,
    height: h,
    battleBg: 'meadow',
    isInterior: false,
    grid: g,
    warps: [
      { x: 6, y: 7, targetMap: 'wayfarer_lab', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 7, y: 7, targetMap: 'wayfarer_lab', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 18, y: 7, targetMap: 'sanctuary_lodge', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 19, y: 7, targetMap: 'sanctuary_lodge', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 6, y: 17, targetMap: 'outfitter_shop', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 11, y: 0, targetMap: 'route_1', targetX: 13, targetY: 24, targetFacing: 'up' },
      { x: 12, y: 0, targetMap: 'route_1', targetX: 14, targetY: 24, targetFacing: 'up' },
      { x: 13, y: 0, targetMap: 'route_1', targetX: 14, targetY: 24, targetFacing: 'up' },
      { x: 14, y: 0, targetMap: 'route_1', targetX: 15, targetY: 24, targetFacing: 'up' },
    ],
    npcs: [
      {
        id: 'village_guide',
        name: 'Scout Lena',
        role: 'villager',
        spriteRow: 4,
        x: 10,
        y: 12,
        facing: 'right',
        dialogue: [
          'Welcome to Sunmeadow Village, future Tamer!',
          'Head into the blue-roofed Wayfarer Lab to the northwest to choose your first Wildkin from Professor Aldric.',
          'Once you have a partner, step north onto Dewdrop Trail to battle and bind wild creatures!',
        ],
      },
      {
        id: 'village_elder',
        name: 'Keeper Orin',
        role: 'villager',
        spriteRow: 5,
        x: 15,
        y: 12,
        facing: 'left',
        dialogue: [
          'The red-roofed Sanctuary Lodge on the northeast heals your Wildkins for free, and the blue Supply Shop to the southwest sells Prisms & Tonics!',
          'Hold SHIFT while walking to sprint, or just click anywhere to walk and talk!',
        ],
      },
    ],
    signs: [
      { x: 9, y: 8, text: 'WAYFARER LAB — Professor Aldric’s Wildkin Research & Starter Registry.' },
      { x: 16, y: 8, text: 'SANCTUARY LODGE — Free Wildkin Healing, Aether Vault Storage & Tamer Supplies.' },
      { x: 10, y: 3, text: 'NORTH: Route 1 (Dewdrop Trail) -> Sunlit Clearing. Make sure you have a Wildkin first!' },
    ],
    pickups: [
      { id: 'village_free_cores', x: 22, y: 12, itemId: 'bind_core', quantity: 3 },
    ],
    encounters: [
      { speciesId: 'pipmouse', minLevel: 1, maxLevel: 1, weight: 30 },
      { speciesId: 'peepchick', minLevel: 1, maxLevel: 1, weight: 28 },
      { speciesId: 'twigsprout', minLevel: 1, maxLevel: 1, weight: 22 },
      { speciesId: 'fluffseed', minLevel: 1, maxLevel: 1, weight: 20 },
    ],
  };
}

function buildWayfarerLab(): GameMapDef {
  const w = 14, h = 12;
  const g = makeGrid(w, h, TILES.FLOOR_LAB);
  fillRect(g, 0, 0, w, 2, TILES.WALL_INT);
  fillRect(g, 0, h - 1, w, 1, TILES.WALL_INT);
  fillRect(g, 0, 0, 1, h, TILES.WALL_INT);
  fillRect(g, w - 1, 0, 1, h, TILES.WALL_INT);

  // Bookshelves & lab equipment along walls
  fillRect(g, 1, 2, 3, 1, TILES.BOOKSHELF);
  fillRect(g, 10, 2, 3, 1, TILES.BOOKSHELF);
  g[2][4] = TILES.VAULT_PC;

  // Central Starter Pedestal Tables (3 glowing cores!)
  g[5][5] = TILES.STARTER_TABLE;
  g[5][6] = TILES.STARTER_TABLE;
  g[5][7] = TILES.STARTER_TABLE;

  // Exit rug
  g[11][6] = TILES.EXIT_RUG;
  g[11][7] = TILES.EXIT_RUG;

  return {
    id: 'wayfarer_lab',
    name: 'Wayfarer Lab',
    subtitle: 'Professor Aldric’s Research Hall',
    width: w,
    height: h,
    battleBg: 'lab',
    isInterior: true,
    grid: g,
    warps: [
      { x: 6, y: 11, targetMap: 'sunmeadow_village', targetX: 6, targetY: 8, targetFacing: 'down' },
      { x: 7, y: 11, targetMap: 'sunmeadow_village', targetX: 6, targetY: 8, targetFacing: 'down' },
    ],
    npcs: [
      {
        id: 'prof_aldric',
        name: 'Prof. Aldric',
        role: 'professor',
        spriteRow: 1,
        x: 6,
        y: 3,
        facing: 'down',
        dialogue: [
          'Ah, welcome! Today you set out across the continent of Solara as an official Wayfarer Tamer.',
          'Inspect the glowing Aether Prism pedestals or talk to me to pick your partner: Blazeling (Fire), Finspark (Water), or Bramblet (Grass)!',
        ],
      },
      {
        id: 'rival_kael',
        name: 'Kael',
        role: 'rival',
        spriteRow: 3,
        x: 10,
        y: 7,
        facing: 'left',
        dialogue: [
          'We’ve been waiting for this day since we were kids! Now that we both finally have our own Wildkins, let’s have our first real spar!',
          'Don’t hold back — let’s see whose partner comes out on top!',
        ],
        afterDefeatDialogue: [
          'Haha, alright, you got me this time! Your bond with that Wildkin is already legit. I’m heading north to train in Sunlit Clearing—catch up if you can!',
        ],
        trainerTeam: [
          { speciesId: 'finspark', level: 1 },
        ],
        rewardGold: 280,
      },
    ],
    signs: [],
    pickups: [],
    encounters: [],
  };
}

function buildSanctuaryLodge(): GameMapDef {
  const w = 14, h = 12;
  const g = makeGrid(w, h, TILES.FLOOR_WOOD);
  fillRect(g, 0, 0, w, 2, TILES.WALL_INT);
  fillRect(g, 0, h - 1, w, 1, TILES.WALL_INT);
  fillRect(g, 0, 0, 1, h, TILES.WALL_INT);
  fillRect(g, w - 1, 0, 1, h, TILES.WALL_INT);

  // Tile sanctuary alcove around fountain
  fillRect(g, 4, 2, 6, 4, TILES.FLOOR_LAB);
  g[3][6] = TILES.FOUNTAIN;
  g[3][7] = TILES.FOUNTAIN;

  // Aether Vault Terminal
  g[2][11] = TILES.VAULT_PC;
  fillRect(g, 1, 2, 2, 1, TILES.BOOKSHELF);

  // Exit rug
  g[11][6] = TILES.EXIT_RUG;
  g[11][7] = TILES.EXIT_RUG;

  return {
    id: 'sanctuary_lodge',
    name: 'Sanctuary Lodge',
    subtitle: 'Healing Fountain & Aether Vault',
    width: w,
    height: h,
    battleBg: 'indoor',
    isInterior: true,
    grid: g,
    warps: [
      { x: 6, y: 11, targetMap: 'sunmeadow_village', targetX: 18, targetY: 8, targetFacing: 'down' },
      { x: 7, y: 11, targetMap: 'sunmeadow_village', targetX: 18, targetY: 8, targetFacing: 'down' },
    ],
    npcs: [
      {
        id: 'healer_mira',
        name: 'Healer Mira',
        role: 'healer',
        spriteRow: 2,
        x: 6,
        y: 4,
        facing: 'down',
        dialogue: [
          'Welcome to Sunmeadow Sanctuary! Let the Restoration Fountain renew your Wildkins’ spirit and stamina.',
        ],
      },
    ],
    signs: [],
    pickups: [],
    encounters: [],
  };
}

function buildHealingClinic(): GameMapDef {
  const w = 14, h = 12;
  const g = makeGrid(w, h, TILES.FLOOR_LAB);
  fillRect(g, 0, 0, w, 2, TILES.WALL_INT);
  fillRect(g, 0, h - 1, w, 1, TILES.WALL_INT);
  fillRect(g, 0, 0, 1, h, TILES.WALL_INT);
  fillRect(g, w - 1, 0, 1, h, TILES.WALL_INT);

  // Triage Recovery Pods & Aether Vault
  g[3][5] = TILES.FOUNTAIN;
  g[3][6] = TILES.FOUNTAIN;
  g[3][7] = TILES.FOUNTAIN;
  g[2][11] = TILES.VAULT_PC;
  fillRect(g, 1, 2, 2, 1, TILES.BOOKSHELF);
  fillRect(g, 1, 5, 1, 3, TILES.BOOKSHELF);
  fillRect(g, 12, 5, 1, 3, TILES.BOOKSHELF);

  g[11][6] = TILES.EXIT_RUG;
  g[11][7] = TILES.EXIT_RUG;

  return {
    id: 'healing_clinic',
    name: 'Emergency Clinic',
    subtitle: 'Wildkin Urgent Care & Recovery',
    width: w,
    height: h,
    battleBg: 'indoor',
    isInterior: true,
    grid: g,
    warps: [
      { x: 6, y: 11, targetMap: 'millbrook_town', targetX: 18, targetY: 8, targetFacing: 'down' },
      { x: 7, y: 11, targetMap: 'millbrook_town', targetX: 18, targetY: 8, targetFacing: 'down' },
    ],
    npcs: [
      {
        id: 'medic_clara',
        name: 'Medic Clara',
        role: 'healer',
        spriteRow: 2,
        x: 6,
        y: 4,
        facing: 'down',
        dialogue: [
          'Welcome to the Wildkin Emergency Clinic! Place your team in the recovery bay and I’ll restore them to peak condition immediately.',
        ],
      },
    ],
    signs: [],
    pickups: [],
    encounters: [],
  };
}

function buildOutfitterShop(): GameMapDef {
  const w = 14, h = 12;
  const g = makeGrid(w, h, TILES.FLOOR_WOOD);
  fillRect(g, 0, 0, w, 2, TILES.WALL_INT);
  fillRect(g, 0, h - 1, w, 1, TILES.WALL_INT);
  fillRect(g, 0, 0, 1, h, TILES.WALL_INT);
  fillRect(g, w - 1, 0, 1, h, TILES.WALL_INT);

  // Supply shelves & display aisles (open counter in front of Merchant Bram at x=3, y=6!)
  fillRect(g, 1, 2, 4, 1, TILES.BOOKSHELF);
  fillRect(g, 9, 2, 4, 1, TILES.BOOKSHELF);
  fillRect(g, 9, 5, 3, 1, TILES.BOOKSHELF);
  fillRect(g, 9, 8, 3, 1, TILES.BOOKSHELF);
  g[5][2] = TILES.FENCE;
  g[5][4] = TILES.FENCE;

  g[11][6] = TILES.EXIT_RUG;
  g[11][7] = TILES.EXIT_RUG;

  return {
    id: 'outfitter_shop',
    name: 'Outfitter Supply Shop',
    subtitle: 'Capture Prisms, Tonics & Shards',
    width: w,
    height: h,
    battleBg: 'indoor',
    isInterior: true,
    grid: g,
    warps: [
      { x: 6, y: 11, targetMap: 'sunmeadow_village', targetX: 6, targetY: 18, targetFacing: 'down' },
      { x: 7, y: 11, targetMap: 'sunmeadow_village', targetX: 6, targetY: 18, targetFacing: 'down' },
    ],
    npcs: [
      {
        id: 'merchant_bram',
        name: 'Merchant Bram',
        role: 'merchant',
        spriteRow: 5,
        x: 3,
        y: 5,
        facing: 'down',
        dialogue: [
          'Welcome to the Wayfarer Supply Shop! Stock up on Aether Prisms, Gilded Prisms, Healing Tonics, and Evolution Shards!',
        ],
      },
    ],
    signs: [],
    pickups: [],
    encounters: [],
  };
}

function buildRoute1(): GameMapDef {
  const w = 28, h = 26;
  const g = makeGrid(w, h, TILES.GRASS);

  // Lush forest borders
  fillRect(g, 0, 0, w, 2, TILES.TREE);
  fillRect(g, 0, h - 2, w, 2, TILES.TREE);
  fillRect(g, 0, 0, 2, h, TILES.TREE);
  fillRect(g, w - 2, 0, 2, h, TILES.TREE);

  // South entrance from Sunmeadow Village
  fillRect(g, 13, h - 2, 3, 2, TILES.DIRT);
  // North exit to Sunlit Clearing
  fillRect(g, 12, 0, 4, 2, TILES.DIRT);

  // Winding golden dirt trail
  fillRect(g, 13, 18, 3, 7, TILES.DIRT);
  fillRect(g, 6, 17, 10, 3, TILES.DIRT);
  fillRect(g, 6, 9, 3, 9, TILES.DIRT);
  fillRect(g, 6, 8, 14, 3, TILES.DIRT);
  fillRect(g, 17, 3, 3, 7, TILES.DIRT);
  fillRect(g, 12, 2, 8, 3, TILES.DIRT);

  // Dewdrop Brook running horizontally across the route with bridge!
  fillRect(g, 2, 13, 24, 2, TILES.WATER_A);
  fillRect(g, 6, 13, 3, 2, TILES.BRIDGE);
  fillRect(g, 19, 13, 2, 2, TILES.BRIDGE);

  // Rich patches of Tall Grass (Wild Encounter Zones!)
  fillRect(g, 17, 17, 8, 5, TILES.TALL_GRASS_A);
  fillRect(g, 3, 19, 8, 4, TILES.TALL_GRASS_A);
  fillRect(g, 10, 15, 8, 2, TILES.TALL_GRASS_A);
  fillRect(g, 10, 5, 6, 3, TILES.TALL_GRASS_A);
  fillRect(g, 3, 4, 5, 4, TILES.TALL_GRASS_A);
  fillRect(g, 21, 5, 4, 6, TILES.TALL_GRASS_A);

  // Scenic trees, rocks, wildflowers & wooden fences
  g[21][11] = TILES.TREE; g[20][11] = TILES.TREE;
  g[16][18] = TILES.ROCK; g[16][22] = TILES.TREE;
  g[6][9] = TILES.TREE; g[11][14] = TILES.FLOWERS; g[11][15] = TILES.FLOWERS;
  g[4][10] = TILES.FLOWERS; g[22][17] = TILES.FLOWERS;
  fillRect(g, 17, 22, 4, 1, TILES.FENCE);
  g[23][12] = TILES.SIGN;
  g[3][11] = TILES.SIGN;

  return {
    id: 'route_1',
    name: 'Route 1: Dewdrop Trail',
    subtitle: 'Sunlit Meadow & Brook',
    width: w,
    height: h,
    battleBg: 'meadow',
    isInterior: false,
    grid: g,
    warps: [
      { x: 13, y: 25, targetMap: 'sunmeadow_village', targetX: 12, targetY: 1, targetFacing: 'down' },
      { x: 14, y: 25, targetMap: 'sunmeadow_village', targetX: 12, targetY: 1, targetFacing: 'down' },
      { x: 15, y: 25, targetMap: 'sunmeadow_village', targetX: 13, targetY: 1, targetFacing: 'down' },
      { x: 12, y: 0, targetMap: 'sunlit_clearing', targetX: 11, targetY: 20, targetFacing: 'up' },
      { x: 13, y: 0, targetMap: 'sunlit_clearing', targetX: 11, targetY: 20, targetFacing: 'up' },
      { x: 14, y: 0, targetMap: 'sunlit_clearing', targetX: 12, targetY: 20, targetFacing: 'up' },
      { x: 15, y: 0, targetMap: 'sunlit_clearing', targetX: 12, targetY: 20, targetFacing: 'up' },
    ],
    npcs: [
      {
        id: 'trainer_milo',
        name: 'Scout Milo',
        role: 'trainer',
        spriteRow: 4,
        x: 9,
        y: 11,
        facing: 'left',
        dialogue: [
          'Hey, another rookie Wayfarer! My Pebblit and Zephyret are itching for a real battle!',
        ],
        afterDefeatDialogue: [
          'Nice battle! Pro tip: weaken wild Wildkins and inflict Drowsy or Jolted before throwing a Bind Core!',
        ],
        trainerTeam: [
          { speciesId: 'pebblit', level: 2 },
          { speciesId: 'zephyret', level: 2 },
        ],
        rewardGold: 220,
      },
      {
        id: 'trainer_fern',
        name: 'Botanist Fern',
        role: 'trainer',
        spriteRow: 2,
        x: 16,
        y: 7,
        facing: 'right',
        dialogue: [
          'Dewgrub evolves super fast at Level 7 into the dazzling Lumimoth! Let me show you our woodland synergy!',
        ],
        afterDefeatDialogue: [
          'Splendidly fought! Just north lies the Sunlit Clearing where Duskimp, Fungaloo, and Sparkit dwell.',
        ],
        trainerTeam: [
          { speciesId: 'dewgrub', level: 3 },
          { speciesId: 'fungaloo', level: 3 },
        ],
        rewardGold: 260,
      },
    ],
    signs: [
      { x: 12, y: 23, text: 'ROUTE 1: DEWDROP TRAIL — Wild Dewgrub, Zephyret & Pebblit inhabit the tall grass.' },
      { x: 11, y: 3, text: 'NORTH: SUNLIT CLEARING — Home to twilight Wildkins and Trial Apprentice Vance!' },
    ],
    pickups: [
      { id: 'r1_tonic', x: 23, y: 20, itemId: 'herb_tonic', quantity: 2 },
      { id: 'r1_prime_core', x: 4, y: 5, itemId: 'prime_core', quantity: 2 },
    ],
    encounters: [
      { speciesId: 'pipmouse', minLevel: 1, maxLevel: 2, weight: 22 },
      { speciesId: 'cottontuft', minLevel: 1, maxLevel: 2, weight: 20 },
      { speciesId: 'peepchick', minLevel: 1, maxLevel: 2, weight: 18 },
      { speciesId: 'cloverbug', minLevel: 1, maxLevel: 2, weight: 16 },
      { speciesId: 'loamworm', minLevel: 1, maxLevel: 2, weight: 12 },
      { speciesId: 'dewgrub', minLevel: 1, maxLevel: 2, weight: 12 },
    ],
  };
}

function buildSunlitClearing(): GameMapDef {
  const w = 24, h = 22;
  const g = makeGrid(w, h, TILES.MOSS_FLOOR);

  // Ancient Pine forest perimeter
  fillRect(g, 0, 0, w, 2, TILES.PINE);
  fillRect(g, 0, h - 2, w, 2, TILES.PINE);
  fillRect(g, 0, 0, 2, h, TILES.PINE);
  fillRect(g, w - 2, 0, 2, h, TILES.PINE);

  // North exit to Whispering Woods!
  fillRect(g, 10, 0, 4, 6, TILES.DIRT);
  // South exit back to Route 1
  fillRect(g, 10, h - 2, 4, 2, TILES.DIRT);

  // Sacred stone circle & mossy paths
  fillRect(g, 10, 6, 4, 14, TILES.DIRT);
  fillRect(g, 6, 7, 12, 6, TILES.COBBLE);
  fillRect(g, 8, 8, 8, 4, TILES.MOSS_FLOOR);

  // Glowing Ancient Waystone Pillars flanking the northern gate
  g[5][9] = TILES.WAYSTONE;
  g[5][14] = TILES.WAYSTONE;

  // Mystical reflection pools
  fillRect(g, 3, 4, 4, 3, TILES.WATER_A);
  fillRect(g, 17, 4, 4, 3, TILES.WATER_A);

  // Deep wild clearing grass
  fillRect(g, 3, 13, 6, 6, TILES.TALL_GRASS_A);
  fillRect(g, 15, 13, 6, 6, TILES.TALL_GRASS_A);
  fillRect(g, 3, 8, 3, 4, TILES.TALL_GRASS_A);
  fillRect(g, 18, 8, 3, 4, TILES.TALL_GRASS_A);

  // Ancient rocks & flowers
  g[12][5] = TILES.ROCK; g[12][18] = TILES.ROCK;
  g[16][11] = TILES.FLOWERS; g[16][12] = TILES.FLOWERS;
  g[18][9] = TILES.SIGN;

  return {
    id: 'sunlit_clearing',
    name: 'Sunlit Clearing',
    subtitle: 'Ancient Grove & First Trial',
    width: w,
    height: h,
    battleBg: 'clearing',
    isInterior: false,
    ambientTint: 0x0b2a2f,
    grid: g,
    warps: [
      { x: 10, y: 21, targetMap: 'route_1', targetX: 13, targetY: 1, targetFacing: 'down' },
      { x: 11, y: 21, targetMap: 'route_1', targetX: 13, targetY: 1, targetFacing: 'down' },
      { x: 12, y: 21, targetMap: 'route_1', targetX: 14, targetY: 1, targetFacing: 'down' },
      { x: 13, y: 21, targetMap: 'route_1', targetX: 14, targetY: 1, targetFacing: 'down' },
      { x: 10, y: 0, targetMap: 'whispering_woods', targetX: 12, targetY: 22, targetFacing: 'up' },
      { x: 11, y: 0, targetMap: 'whispering_woods', targetX: 12, targetY: 22, targetFacing: 'up' },
      { x: 12, y: 0, targetMap: 'whispering_woods', targetX: 13, targetY: 22, targetFacing: 'up' },
      { x: 13, y: 0, targetMap: 'whispering_woods', targetX: 13, targetY: 22, targetFacing: 'up' },
    ],
    npcs: [
      {
        id: 'warden_vance',
        name: 'Warden Apprentice Vance',
        role: 'warden',
        spriteRow: 3,
        x: 11,
        y: 8,
        facing: 'down',
        dialogue: [
          'So you made it to the Sunlit Clearing! I am Vance, guardian of the Sunmeadow Trial.',
          'Show me the strength of the Wildkins you raised and bound—defeat my team to earn the Sunmeadow Gale Sigil!',
        ],
        afterDefeatDialogue: [
          'Incredible battle! You truly have the spark of a Grand Wayfarer. Wear the Sunmeadow Gale Sigil with pride!',
        ],
        trainerTeam: [
          { speciesId: 'zephyret', level: 5 },
          { speciesId: 'duskimp', level: 5 },
          { speciesId: 'fungaloo', level: 6 },
        ],
        rewardGold: 650,
        sigilReward: 'Sunmeadow Gale Sigil',
      },
    ],
    signs: [
      { x: 9, y: 18, text: 'SUNLIT CLEARING — Duskimp, Fungaloo & Sparkit gather beneath the Waystones.' },
    ],
    pickups: [
      { id: 'clearing_dusk_cores', x: 4, y: 9, itemId: 'dusk_core', quantity: 3 },
      { id: 'clearing_super_tonic', x: 19, y: 9, itemId: 'super_tonic', quantity: 2 },
    ],
    encounters: [
      { speciesId: 'dewsnail', minLevel: 1, maxLevel: 2, weight: 18 },
      { speciesId: 'puddletad', minLevel: 1, maxLevel: 2, weight: 18 },
      { speciesId: 'pebblite', minLevel: 1, maxLevel: 2, weight: 16 },
      { speciesId: 'dustmoth', minLevel: 1, maxLevel: 2, weight: 16 },
      { speciesId: 'zephyret', minLevel: 1, maxLevel: 2, weight: 14 },
      { speciesId: 'acornip', minLevel: 1, maxLevel: 2, weight: 10 },
      { speciesId: 'fungaloo', minLevel: 1, maxLevel: 2, weight: 8 },
    ],
  };
}

function buildWhisperingWoods(): GameMapDef {
  const w = 26, h = 24;
  const g = makeGrid(w, h, TILES.MOSS_FLOOR);

  fillRect(g, 0, 0, w, 2, TILES.PINE);
  fillRect(g, 0, h - 2, w, 2, TILES.PINE);
  fillRect(g, 0, 0, 2, h, TILES.PINE);
  fillRect(g, w - 2, 0, 2, h, TILES.PINE);

  // South entrance from Sunlit Clearing & North exit to Millbrook Town
  fillRect(g, 11, h - 2, 4, 2, TILES.DIRT);
  fillRect(g, 11, 0, 4, 2, TILES.DIRT);

  // Winding forest paths
  fillRect(g, 11, 16, 4, 7, TILES.DIRT);
  fillRect(g, 5, 15, 10, 3, TILES.DIRT);
  fillRect(g, 5, 7, 3, 10, TILES.DIRT);
  fillRect(g, 5, 6, 15, 3, TILES.DIRT);
  fillRect(g, 17, 6, 3, 8, TILES.DIRT);
  fillRect(g, 11, 2, 4, 6, TILES.DIRT);

  // Woodland creek & bridge
  fillRect(g, 2, 11, 22, 2, TILES.WATER_A);
  fillRect(g, 5, 11, 3, 2, TILES.BRIDGE);
  fillRect(g, 17, 11, 3, 2, TILES.BRIDGE);

  // Rich tall grass patches
  fillRect(g, 16, 16, 7, 5, TILES.TALL_GRASS_A);
  fillRect(g, 3, 18, 6, 4, TILES.TALL_GRASS_A);
  fillRect(g, 9, 8, 7, 3, TILES.TALL_GRASS_A);
  fillRect(g, 3, 3, 6, 3, TILES.TALL_GRASS_A);
  fillRect(g, 18, 3, 5, 3, TILES.TALL_GRASS_A);

  g[20][10] = TILES.SIGN;
  g[3][10] = TILES.SIGN;

  return {
    id: 'whispering_woods',
    name: 'Whispering Woods',
    subtitle: 'Zone 2 · Deep Canopy Trail',
    width: w,
    height: h,
    battleBg: 'woods',
    isInterior: false,
    grid: g,
    warps: [
      { x: 11, y: 23, targetMap: 'sunlit_clearing', targetX: 11, targetY: 1, targetFacing: 'down' },
      { x: 12, y: 23, targetMap: 'sunlit_clearing', targetX: 11, targetY: 1, targetFacing: 'down' },
      { x: 13, y: 23, targetMap: 'sunlit_clearing', targetX: 12, targetY: 1, targetFacing: 'down' },
      { x: 14, y: 23, targetMap: 'sunlit_clearing', targetX: 12, targetY: 1, targetFacing: 'down' },
      { x: 11, y: 0, targetMap: 'millbrook_town', targetX: 12, targetY: 20, targetFacing: 'up' },
      { x: 12, y: 0, targetMap: 'millbrook_town', targetX: 12, targetY: 20, targetFacing: 'up' },
      { x: 13, y: 0, targetMap: 'millbrook_town', targetX: 13, targetY: 20, targetFacing: 'up' },
      { x: 14, y: 0, targetMap: 'millbrook_town', targetX: 13, targetY: 20, targetFacing: 'up' },
    ],
    npcs: [
      {
        id: 'trainer_rowan',
        name: 'Ranger Rowan',
        role: 'trainer',
        spriteRow: 4,
        x: 8,
        y: 14,
        facing: 'down',
        dialogue: [
          'Deep inside Whispering Woods you can catch Acornip, clockwork Tinklet, and even the rare prism fox Morphkin!',
          'Show me if your team can handle the deep woods!',
        ],
        afterDefeatDialogue: [
          'Well fought! If you find a Morphkin, try using an Ember, Tide, or Volt Shard from your Party screen to evolve it!',
        ],
        trainerTeam: [
          { speciesId: 'acornip', level: 8 },
          { speciesId: 'tinklet', level: 9 },
        ],
        rewardGold: 360,
      },
      {
        id: 'trainer_nyx',
        name: 'Mystic Nyx',
        role: 'trainer',
        spriteRow: 3,
        x: 16,
        y: 6,
        facing: 'left',
        dialogue: [
          'Shadows stretch long beneath these pines... Let’s test your resolve against twilight Wildkins!',
        ],
        afterDefeatDialogue: [
          'Impressive! Millbrook Town and its Verdant Trial Sanctum lie just ahead to the north.',
        ],
        trainerTeam: [
          { speciesId: 'duskimp', level: 9 },
          { speciesId: 'morphkin', level: 10 },
          { speciesId: 'shadefox', level: 11 },
        ],
        rewardGold: 480,
      },
    ],
    signs: [
      { x: 10, y: 20, text: 'WHISPERING WOODS — Home to Acornip, Tinklet, Fungaloo, Shadefox & rare Morphkin!' },
      { x: 10, y: 3, text: 'NORTH: MILLBROOK TOWN — Watermill Hub, Elemental Shard Mart & Verdant Trial Sanctum!' },
    ],
    pickups: [
      { id: 'woods_ember_shard', x: 21, y: 19, itemId: 'ember_shard', quantity: 1 },
      { id: 'woods_prime_cores', x: 4, y: 4, itemId: 'prime_core', quantity: 3 },
    ],
    encounters: [
      { speciesId: 'acornip', minLevel: 5, maxLevel: 8, weight: 22 },
      { speciesId: 'fungaloo', minLevel: 6, maxLevel: 8, weight: 20 },
      { speciesId: 'pebblit', minLevel: 6, maxLevel: 8, weight: 16 },
      { speciesId: 'tinklet', minLevel: 7, maxLevel: 9, weight: 12 },
      { speciesId: 'sparkit', minLevel: 7, maxLevel: 9, weight: 10 },
      { speciesId: 'duskimp', minLevel: 7, maxLevel: 9, weight: 8 },
      { speciesId: 'thornfawn', minLevel: 8, maxLevel: 10, weight: 5 },
      { speciesId: 'sproutlyn', minLevel: 8, maxLevel: 10, weight: 4 },
      { speciesId: 'morphkin', minLevel: 8, maxLevel: 10, weight: 3 },
      { speciesId: 'gustwing', minLevel: 10, maxLevel: 12, weight: 4 },
      { speciesId: 'lumimoth', minLevel: 10, maxLevel: 12, weight: 4 },
      { speciesId: 'barkbrute', minLevel: 11, maxLevel: 12, weight: 3 },
    ],
  };
}

function buildMillbrookTown(): GameMapDef {
  const w = 26, h = 22;
  const g = makeGrid(w, h, TILES.GRASS);

  fillRect(g, 0, 0, w, 2, TILES.TREE);
  fillRect(g, 0, h - 2, w, 2, TILES.TREE);
  fillRect(g, 0, 0, 2, h, TILES.TREE);
  fillRect(g, w - 2, 0, 2, h, TILES.TREE);

  // South entrance from Whispering Woods & East exit to Rustcanyon Trail!
  fillRect(g, 11, h - 2, 4, 2, TILES.DIRT);
  fillRect(g, w - 2, 10, 2, 3, TILES.DIRT);

  // Sandstone Millbrook town square
  fillRect(g, 11, 8, 4, 12, TILES.COBBLE);
  fillRect(g, 5, 10, 19, 3, TILES.COBBLE);
  fillRect(g, 6, 8, 2, 2, TILES.COBBLE);
  fillRect(g, 18, 8, 2, 2, TILES.COBBLE);

  // Verdant Trial Sanctum (Northwest: centered 2-tile door at x=6..7, y=7)
  fillRect(g, 4, 4, 6, 2, TILES.ROOF_GREEN);
  fillRect(g, 4, 6, 6, 2, TILES.WALL_WIN);
  g[7][6] = TILES.DOOR;
  g[7][7] = TILES.DOOR;

  // Millbrook Emergency Clinic (Northeast: ER-style healing center, centered 2-tile door at x=18..19, y=7!)
  fillRect(g, 16, 4, 6, 2, TILES.ROOF_RED);
  fillRect(g, 16, 6, 6, 2, TILES.WALL_WIN);
  g[7][18] = TILES.DOOR;
  g[7][19] = TILES.DOOR;

  // Millbrook Outfitter Supply Shop (Southwest: door at x=6, y=17!)
  fillRect(g, 4, 15, 5, 2, TILES.ROOF_BLUE);
  fillRect(g, 4, 17, 5, 1, TILES.WALL_WIN);
  g[17][6] = TILES.DOOR;
  fillRect(g, 6, 18, 6, 1, TILES.COBBLE);

  // Millbrook Canal & Bridge (South-East)
  fillRect(g, 16, 15, 7, 4, TILES.WATER_A);
  fillRect(g, 18, 15, 2, 4, TILES.BRIDGE);

  // Plaza Waystone & Vault Terminal right outdoors for fast MMO convenience!
  g[11][12] = TILES.WAYSTONE;
  g[9][15] = TILES.VAULT_PC;
  g[8][9] = TILES.SIGN;
  g[9][22] = TILES.SIGN;

  return {
    id: 'millbrook_town',
    name: 'Millbrook Town',
    subtitle: 'Zone 2 Hub · Verdant Sanctum',
    width: w,
    height: h,
    battleBg: 'meadow',
    isInterior: false,
    grid: g,
    warps: [
      { x: 11, y: 21, targetMap: 'whispering_woods', targetX: 12, targetY: 1, targetFacing: 'down' },
      { x: 12, y: 21, targetMap: 'whispering_woods', targetX: 12, targetY: 1, targetFacing: 'down' },
      { x: 13, y: 21, targetMap: 'whispering_woods', targetX: 13, targetY: 1, targetFacing: 'down' },
      { x: 14, y: 21, targetMap: 'whispering_woods', targetX: 13, targetY: 1, targetFacing: 'down' },
      { x: 6, y: 7, targetMap: 'millbrook_sanctum', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 7, y: 7, targetMap: 'millbrook_sanctum', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 18, y: 7, targetMap: 'healing_clinic', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 19, y: 7, targetMap: 'healing_clinic', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 6, y: 17, targetMap: 'outfitter_shop', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 25, y: 10, targetMap: 'rustcanyon_trail', targetX: 1, targetY: 10, targetFacing: 'right' },
      { x: 25, y: 11, targetMap: 'rustcanyon_trail', targetX: 1, targetY: 11, targetFacing: 'right' },
      { x: 25, y: 12, targetMap: 'rustcanyon_trail', targetX: 1, targetY: 12, targetFacing: 'right' },
    ],
    npcs: [
      {
        id: 'millbrook_guide',
        name: 'Scout Tessa',
        role: 'villager',
        spriteRow: 4,
        x: 10,
        y: 13,
        facing: 'right',
        dialogue: [
          'Welcome to Millbrook Town! Heal up at the Emergency Clinic to the northeast, or stock up on Prisms and Shards at the Supply Shop to the southwest!',
        ],
      },
    ],
    signs: [
      { x: 9, y: 8, text: 'MILLBROOK VERDANT SANCTUM — Challenge Warden Lyra for the Millbrook Verdant Sigil!' },
      { x: 22, y: 9, text: 'EAST: RUSTCANYON TRAIL — Home to Cragmite, Flarebat, Burrowmaw, Gearhound & Warden Brockton!' },
    ],
    pickups: [
      { id: 'millbrook_tide_shard', x: 22, y: 14, itemId: 'tide_shard', quantity: 1 },
    ],
    encounters: [],
  };
}

function buildMillbrookSanctum(): GameMapDef {
  const w = 14, h = 12;
  const g = makeGrid(w, h, TILES.FLOOR_LAB);
  fillRect(g, 0, 0, w, 2, TILES.WALL_INT);
  fillRect(g, 0, h - 1, w, 1, TILES.WALL_INT);
  fillRect(g, 0, 0, 1, h, TILES.WALL_INT);
  fillRect(g, w - 1, 0, 1, h, TILES.WALL_INT);

  fillRect(g, 2, 3, 2, 7, TILES.MOSS_FLOOR);
  fillRect(g, 10, 3, 2, 7, TILES.MOSS_FLOOR);
  g[3][3] = TILES.FOUNTAIN;
  g[3][10] = TILES.FOUNTAIN;
  g[11][6] = TILES.EXIT_RUG;
  g[11][7] = TILES.EXIT_RUG;

  return {
    id: 'millbrook_sanctum',
    name: 'Verdant Trial Sanctum',
    subtitle: 'Warden Lyra’s Arena',
    width: w,
    height: h,
    battleBg: 'sanctum',
    isInterior: true,
    grid: g,
    warps: [
      { x: 6, y: 11, targetMap: 'millbrook_town', targetX: 6, targetY: 8, targetFacing: 'down' },
      { x: 7, y: 11, targetMap: 'millbrook_town', targetX: 6, targetY: 8, targetFacing: 'down' },
    ],
    npcs: [
      {
        id: 'warden_lyra',
        name: 'Warden Lyra',
        role: 'warden',
        spriteRow: 2,
        x: 6,
        y: 3,
        facing: 'down',
        dialogue: [
          'Welcome to Millbrook’s Verdant Sanctum, Wayfarer! I am Warden Lyra, keeper of Solara’s living canopy.',
          'Fire and Wind strike deep against my woodland guardians—show me your mastery to earn the Millbrook Verdant Sigil!',
        ],
        afterDefeatDialogue: [
          'Magnificent! Your bond with your Wildkins shines like sunlight through ancient oaks. Next, head east into Rustcanyon Trail!',
        ],
        trainerTeam: [
          { speciesId: 'fungaloo', level: 11 },
          { speciesId: 'lumimoth', level: 12 },
          { speciesId: 'barkbrute', level: 14 },
        ],
        rewardGold: 950,
        sigilReward: 'Millbrook Verdant Sigil',
      },
    ],
    signs: [],
    pickups: [],
    encounters: [],
  };
}

function buildRustcanyonTrail(): GameMapDef {
  const w = 26, h = 22;
  const g = makeGrid(w, h, TILES.DIRT);

  // Canyon Red-Rock Spires & Cliffs Perimeter
  fillRect(g, 0, 0, w, 2, TILES.ROCK);
  fillRect(g, 0, h - 2, w, 2, TILES.ROCK);
  fillRect(g, 0, 0, 2, h, TILES.ROCK);
  fillRect(g, w - 2, 0, 2, h, TILES.ROCK);

  // West entrance from Millbrook Town & East exit to Bogveil Marsh!
  fillRect(g, 0, 10, 3, 3, TILES.DIRT);
  fillRect(g, w - 3, 10, 3, 3, TILES.DIRT);

  // Canyon Cobblestone Outpost Plaza (East side)
  fillRect(g, 16, 7, 7, 8, TILES.COBBLE);
  g[7][19] = TILES.WAYSTONE;

  // Tall Canyon Brush Encounter Zones
  fillRect(g, 4, 3, 8, 5, TILES.TALL_GRASS_A);
  fillRect(g, 4, 14, 9, 5, TILES.TALL_GRASS_A);
  fillRect(g, 13, 3, 6, 3, TILES.TALL_GRASS_A);
  fillRect(g, 15, 16, 7, 3, TILES.TALL_GRASS_A);

  // Canyon Boulders & Landmarks
  g[10][8] = TILES.ROCK; g[11][8] = TILES.ROCK;
  g[8][12] = TILES.ROCK; g[13][13] = TILES.ROCK;
  g[9][4] = TILES.SIGN;

  return {
    id: 'rustcanyon_trail',
    name: 'Rustcanyon Trail',
    subtitle: 'Zone 3 · Quartz Mesa & Outpost',
    width: w,
    height: h,
    battleBg: 'canyon',
    isInterior: false,
    grid: g,
    warps: [
      { x: 0, y: 10, targetMap: 'millbrook_town', targetX: 24, targetY: 10, targetFacing: 'left' },
      { x: 0, y: 11, targetMap: 'millbrook_town', targetX: 24, targetY: 11, targetFacing: 'left' },
      { x: 0, y: 12, targetMap: 'millbrook_town', targetX: 24, targetY: 12, targetFacing: 'left' },
      { x: 25, y: 10, targetMap: 'bogveil_marsh', targetX: 1, targetY: 10, targetFacing: 'right' },
      { x: 25, y: 11, targetMap: 'bogveil_marsh', targetX: 1, targetY: 11, targetFacing: 'right' },
      { x: 25, y: 12, targetMap: 'bogveil_marsh', targetX: 1, targetY: 12, targetFacing: 'right' },
    ],
    npcs: [
      {
        id: 'trainer_cole',
        name: 'Miner Cole',
        role: 'trainer',
        spriteRow: 5,
        x: 11,
        y: 11,
        facing: 'left',
        dialogue: [
          'Rustcanyon’s quartz air makes our Earth and Metal Wildkins tough as bedrock! Ready to rumble?',
        ],
        afterDefeatDialogue: [
          'Whew, you cracked my armor wide open! Warden Brockton is waiting over at the eastern Canyon Outpost.',
        ],
        trainerTeam: [
          { speciesId: 'cragmite', level: 13 },
          { speciesId: 'gearhound', level: 14 },
        ],
        rewardGold: 540,
      },
      {
        id: 'warden_brockton',
        name: 'Warden Brockton',
        role: 'warden',
        spriteRow: 1,
        x: 19,
        y: 10,
        facing: 'left',
        dialogue: [
          'Ha! You made it all the way to Rustcanyon Outpost! I’m Warden Brockton, Master of Solara’s Mesa.',
          'Bring Water, Grass, or Fighting power—defeat my Canyon team to claim the Rustcanyon Terra Sigil!',
        ],
        afterDefeatDialogue: [
          'Outstanding! Three Sigils earned! You’ve conquered every zone in Phase 2—keep evolving your starters to Lv. 18 and completing the Field Codex!',
        ],
        trainerTeam: [
          { speciesId: 'flarebat', level: 15 },
          { speciesId: 'burrowmaw', level: 16 },
          { speciesId: 'basaltitan', level: 18 },
        ],
        rewardGold: 1400,
        sigilReward: 'Rustcanyon Terra Sigil',
      },
    ],
    signs: [
      { x: 4, y: 9, text: 'RUSTCANYON TRAIL (Lv. 11–16) — Watch out for Cragmite, Flarebat, Burrowmaw, Volthare, Gearhound & rare Basaltitan!' },
    ],
    pickups: [
      { id: 'canyon_volt_shard', x: 6, y: 4, itemId: 'volt_shard', quantity: 1 },
      { id: 'canyon_terra_cores', x: 18, y: 17, itemId: 'terra_core', quantity: 3 },
    ],
    encounters: [
      { speciesId: 'kindlekit', minLevel: 11, maxLevel: 14, weight: 12 },
      { speciesId: 'pyrofox', minLevel: 12, maxLevel: 15, weight: 12 },
      { speciesId: 'cragmite', minLevel: 11, maxLevel: 14, weight: 18 },
      { speciesId: 'flarebat', minLevel: 11, maxLevel: 14, weight: 16 },
      { speciesId: 'rustling', minLevel: 12, maxLevel: 15, weight: 14 },
      { speciesId: 'sandskink', minLevel: 12, maxLevel: 15, weight: 14 },
      { speciesId: 'cactusk', minLevel: 12, maxLevel: 15, weight: 12 },
      { speciesId: 'burrowmaw', minLevel: 13, maxLevel: 15, weight: 10 },
      { speciesId: 'volthare', minLevel: 13, maxLevel: 15, weight: 8 },
      { speciesId: 'gearhound', minLevel: 14, maxLevel: 16, weight: 8 },
    ],
  };
}

function buildBogveilMarsh(): GameMapDef {
  const w = 26, h = 22;
  const g = makeGrid(w, h, TILES.MARSH_FLOOR);
  fillRect(g, 0, 0, w, 2, TILES.PINE);
  fillRect(g, 0, h - 2, w, 2, TILES.PINE);
  fillRect(g, 0, 0, 2, h, TILES.PINE);
  fillRect(g, w - 2, 0, 2, h, TILES.PINE);

  // West entrance from Rustcanyon & East exit to Sunken Coast
  fillRect(g, 0, 10, 3, 3, TILES.DIRT);
  fillRect(g, w - 3, 10, 3, 3, TILES.DIRT);

  // Wooden marsh boardwalk & swamp waterways
  fillRect(g, 2, 10, 22, 3, TILES.COBBLE);
  fillRect(g, 11, 4, 4, 15, TILES.COBBLE);
  fillRect(g, 3, 5, 7, 4, TILES.WATER_A);
  fillRect(g, 16, 14, 7, 5, TILES.WATER_A);
  fillRect(g, 18, 14, 2, 5, TILES.BRIDGE);

  // Swamp Tall Grass Encounter Patches
  fillRect(g, 3, 14, 7, 5, TILES.TALL_GRASS_A);
  fillRect(g, 16, 3, 7, 6, TILES.TALL_GRASS_A);
  fillRect(g, 4, 3, 6, 2, TILES.TALL_GRASS_A);

  g[6][12] = TILES.WAYSTONE;
  g[6][13] = TILES.FOUNTAIN;
  g[9][4] = TILES.SIGN;

  return {
    id: 'bogveil_marsh',
    name: 'Bogveil Marsh',
    subtitle: 'Zone 4 · Alchespire Mire (Lv. 16–22)',
    width: w,
    height: h,
    battleBg: 'marsh',
    weather: 'mist',
    isInterior: false,
    grid: g,
    warps: [
      { x: 0, y: 10, targetMap: 'rustcanyon_trail', targetX: 24, targetY: 10, targetFacing: 'left' },
      { x: 0, y: 11, targetMap: 'rustcanyon_trail', targetX: 24, targetY: 11, targetFacing: 'left' },
      { x: 0, y: 12, targetMap: 'rustcanyon_trail', targetX: 24, targetY: 12, targetFacing: 'left' },
      { x: 25, y: 10, targetMap: 'sunken_coast', targetX: 1, targetY: 10, targetFacing: 'right' },
      { x: 25, y: 11, targetMap: 'sunken_coast', targetX: 1, targetY: 11, targetFacing: 'right' },
      { x: 25, y: 12, targetMap: 'sunken_coast', targetX: 1, targetY: 12, targetFacing: 'right' },
    ],
    npcs: [
      {
        id: 'marsh_healer',
        name: 'Alchemist Faye',
        role: 'healer',
        spriteRow: 2,
        x: 10,
        y: 9,
        facing: 'down',
        dialogue: ['The bog air is thick with spores—let my herbal mist heal your whole party!'],
      },
      {
        id: 'warden_vespera',
        name: 'Warden Vespera',
        role: 'warden',
        spriteRow: 3,
        x: 12,
        y: 4,
        facing: 'down',
        dialogue: [
          'Welcome to Bogveil Marsh, Wayfarer! I am Warden Vespera, mistress of alchemy and venom.',
          'Survive my toxic symphony and claim the Bogveil Venom Sigil!',
        ],
        afterDefeatDialogue: [
          'Masterful! You neutralized my marsh concoctions. Head east to Sunken Coast next!',
        ],
        trainerTeam: [
          { speciesId: 'alchemix', level: 20 },
          { speciesId: 'heronblade', level: 21 },
          { speciesId: 'dreadloom', level: 23 },
        ],
        rewardGold: 1750,
        sigilReward: 'Bogveil Venom Sigil',
      },
    ],
    signs: [
      { x: 4, y: 9, text: 'BOGVEIL MARSH (Lv. 16–22) — Wild Boggart, Vialet, Reedstalk, Wickermoth, Mudhop, Stinglet & Sporecap dwell here!' },
    ],
    pickups: [
      { id: 'marsh_dusk_cores', x: 5, y: 17, itemId: 'dusk_core', quantity: 4 },
      { id: 'marsh_hyper_tonic', x: 21, y: 4, itemId: 'hyper_tonic', quantity: 2 },
    ],
    encounters: [
      { speciesId: 'boggart', minLevel: 16, maxLevel: 20, weight: 16 },
      { speciesId: 'vialet', minLevel: 16, maxLevel: 20, weight: 16 },
      { speciesId: 'reedstalk', minLevel: 17, maxLevel: 20, weight: 15 },
      { speciesId: 'wickermoth', minLevel: 17, maxLevel: 20, weight: 15 },
      { speciesId: 'mudhop', minLevel: 16, maxLevel: 19, weight: 12 },
      { speciesId: 'stinglet', minLevel: 16, maxLevel: 19, weight: 10 },
      { speciesId: 'sporecap', minLevel: 18, maxLevel: 21, weight: 8 },
      { speciesId: 'glimwisp', minLevel: 16, maxLevel: 19, weight: 8 },
    ],
  };
}

function buildSunkenCoast(): GameMapDef {
  const w = 26, h = 22;
  const g = makeGrid(w, h, TILES.BEACH_SAND);
  fillRect(g, 0, 0, w, 2, TILES.WATER_A);
  fillRect(g, 0, h - 2, w, 2, TILES.WATER_A);
  fillRect(g, 0, 0, 2, h, TILES.WATER_A);
  fillRect(g, w - 2, 0, 2, h, TILES.WATER_A);

  // West entrance from Bogveil Marsh & North bridge exit to Frostspire Pass!
  fillRect(g, 0, 10, 3, 3, TILES.BRIDGE);
  fillRect(g, 11, 0, 4, 3, TILES.BRIDGE);

  // Boardwalk pier & coastal lagoons
  fillRect(g, 3, 10, 18, 3, TILES.COBBLE);
  fillRect(g, 11, 3, 4, 15, TILES.COBBLE);
  fillRect(g, 17, 3, 6, 6, TILES.WATER_A);
  fillRect(g, 15, 5, 4, 2, TILES.BRIDGE); // Bridge leading to Mythic Thalassor's Abyssal Shrine!
  fillRect(g, 18, 4, 4, 4, TILES.COBBLE); // Shrine Island!

  // Coastal tall reeds / tidepool encounter zones
  fillRect(g, 3, 3, 7, 6, TILES.TALL_GRASS_A);
  fillRect(g, 3, 14, 7, 5, TILES.TALL_GRASS_A);
  fillRect(g, 16, 14, 7, 5, TILES.TALL_GRASS_A);

  g[11][12] = TILES.WAYSTONE;
  g[11][13] = TILES.FOUNTAIN;
  g[9][4] = TILES.SIGN;

  return {
    id: 'sunken_coast',
    name: 'Sunken Coast',
    subtitle: 'Zone 5 · Port Tidewatch & Abyssal Shrine (Lv. 22–28)',
    width: w,
    height: h,
    battleBg: 'coast',
    weather: 'pollen',
    isInterior: false,
    grid: g,
    warps: [
      { x: 0, y: 10, targetMap: 'bogveil_marsh', targetX: 24, targetY: 10, targetFacing: 'left' },
      { x: 0, y: 11, targetMap: 'bogveil_marsh', targetX: 24, targetY: 11, targetFacing: 'left' },
      { x: 0, y: 12, targetMap: 'bogveil_marsh', targetX: 24, targetY: 12, targetFacing: 'left' },
      { x: 11, y: 0, targetMap: 'frostspire_pass', targetX: 12, targetY: 20, targetFacing: 'up' },
      { x: 12, y: 0, targetMap: 'frostspire_pass', targetX: 12, targetY: 20, targetFacing: 'up' },
      { x: 13, y: 0, targetMap: 'frostspire_pass', targetX: 13, targetY: 20, targetFacing: 'up' },
      { x: 14, y: 0, targetMap: 'frostspire_pass', targetX: 13, targetY: 20, targetFacing: 'up' },
    ],
    npcs: [
      {
        id: 'coast_merchant',
        name: 'Quartermaster Jin',
        role: 'merchant',
        spriteRow: 5,
        x: 10,
        y: 13,
        facing: 'up',
        dialogue: ['Need Tide Cores or Apex Cores before approaching the Abyssal Shrine? Step right up!'],
      },
      {
        id: 'warden_marina',
        name: 'Warden Marina',
        role: 'warden',
        spriteRow: 2,
        x: 12,
        y: 16,
        facing: 'up',
        dialogue: [
          'Ahoy, Wayfarer! I’m Warden Marina of Port Tidewatch!',
          'Ride the surf against my coral and storm crew to win the Tidewatch Coast Sigil!',
        ],
        afterDefeatDialogue: [
          'Smooth sailing! You’ve earned the Tidewatch Coast Sigil. North across the bridge lies Frostspire Pass!',
        ],
        trainerTeam: [
          { speciesId: 'tempestray', level: 26 },
          { speciesId: 'dreadhull', level: 27 },
          { speciesId: 'leviacoral', level: 29 },
        ],
        rewardGold: 2200,
        sigilReward: 'Tidewatch Coast Sigil',
      },
    ],
    mythics: [
      {
        id: 'mythic_thalassor',
        speciesId: 'thalassor',
        level: 32,
        x: 20,
        y: 5,
        introLine: 'The ocean swells with ancient serenity! Mythic Guardian THALASSOR rises from the Abyssal Shrine!',
      },
    ],
    signs: [
      { x: 4, y: 9, text: 'SUNKEN COAST (Lv. 22–28) — Coralyn, Zapray, Anchorite, Galekite & Nibblefin! Northeast Shrine: Mythic Thalassor.' },
    ],
    pickups: [
      { id: 'coast_tide_cores', x: 5, y: 5, itemId: 'tide_core', quantity: 4 },
      { id: 'coast_apex_cores', x: 21, y: 17, itemId: 'apex_core', quantity: 2 },
    ],
    encounters: [
      { speciesId: 'rippup', minLevel: 22, maxLevel: 26, weight: 12 },
      { speciesId: 'tidecrest', minLevel: 22, maxLevel: 26, weight: 12 },
      { speciesId: 'coralyn', minLevel: 22, maxLevel: 26, weight: 18 },
      { speciesId: 'zapray', minLevel: 22, maxLevel: 26, weight: 18 },
      { speciesId: 'anchorite', minLevel: 22, maxLevel: 26, weight: 16 },
      { speciesId: 'galekite', minLevel: 22, maxLevel: 26, weight: 16 },
      { speciesId: 'nibblefin', minLevel: 20, maxLevel: 24, weight: 14 },
      { speciesId: 'ripjaw', minLevel: 24, maxLevel: 28, weight: 10 },
      { speciesId: 'reefguard', minLevel: 24, maxLevel: 28, weight: 8 },
    ],
  };
}

function buildFrostspirePass(): GameMapDef {
  const w = 26, h = 22;
  const g = makeGrid(w, h, TILES.SNOW_FLOOR);
  fillRect(g, 0, 0, w, 2, TILES.PINE);
  fillRect(g, 0, h - 2, w, 2, TILES.PINE);
  fillRect(g, 0, 0, 2, h, TILES.PINE);
  fillRect(g, w - 2, 0, 2, h, TILES.PINE);

  // South from Sunken Coast & North to Cinderpeak Wastes
  fillRect(g, 11, h - 2, 4, 2, TILES.COBBLE);
  fillRect(g, 11, 0, 4, 2, TILES.COBBLE);

  // Shimmering frozen lake & snow paths (like PokeNexus Image 8!)
  fillRect(g, 11, 2, 4, 18, TILES.COBBLE);
  fillRect(g, 5, 9, 16, 4, TILES.ICE_FLOOR);

  // Snowy tall brush patches
  fillRect(g, 3, 14, 7, 5, TILES.TALL_GRASS_A);
  fillRect(g, 16, 14, 7, 5, TILES.TALL_GRASS_A);
  fillRect(g, 3, 3, 7, 5, TILES.TALL_GRASS_A);

  g[10][12] = TILES.WAYSTONE;
  g[10][13] = TILES.FOUNTAIN;
  g[18][10] = TILES.SIGN;

  return {
    id: 'frostspire_pass',
    name: 'Frostspire Pass',
    subtitle: 'Zone 6 · Aurora Glacier & Heartwood Shrine (Lv. 28–35)',
    width: w,
    height: h,
    battleBg: 'frost',
    weather: 'snow',
    isInterior: false,
    grid: g,
    warps: [
      { x: 11, y: 21, targetMap: 'sunken_coast', targetX: 12, targetY: 1, targetFacing: 'down' },
      { x: 12, y: 21, targetMap: 'sunken_coast', targetX: 12, targetY: 1, targetFacing: 'down' },
      { x: 13, y: 21, targetMap: 'sunken_coast', targetX: 13, targetY: 1, targetFacing: 'down' },
      { x: 14, y: 21, targetMap: 'sunken_coast', targetX: 13, targetY: 1, targetFacing: 'down' },
      { x: 11, y: 0, targetMap: 'cinderpeak_wastes', targetX: 12, targetY: 20, targetFacing: 'up' },
      { x: 12, y: 0, targetMap: 'cinderpeak_wastes', targetX: 12, targetY: 20, targetFacing: 'up' },
      { x: 13, y: 0, targetMap: 'cinderpeak_wastes', targetX: 13, targetY: 20, targetFacing: 'up' },
      { x: 14, y: 0, targetMap: 'cinderpeak_wastes', targetX: 13, targetY: 20, targetFacing: 'up' },
    ],
    npcs: [
      {
        id: 'warden_boreas',
        name: 'Warden Boreas',
        role: 'warden',
        spriteRow: 1,
        x: 12,
        y: 5,
        facing: 'down',
        dialogue: [
          'Only Wayfarers with burning spirit endure Frostspire’s aurora winds! I am Warden Boreas.',
          'Break through my glacier fortress to claim the Frostspire Glacier Sigil!',
        ],
        afterDefeatDialogue: [
          'A blaze of courage! Carry the Frostspire Glacier Sigil north into Cinderpeak & Eclipse Wastes!',
        ],
        trainerTeam: [
          { speciesId: 'borealis', level: 33 },
          { speciesId: 'cryosteel', level: 34 },
          { speciesId: 'permafrost', level: 36 },
        ],
        rewardGold: 2700,
        sigilReward: 'Frostspire Glacier Sigil',
      },
    ],
    mythics: [
      {
        id: 'mythic_verdanox',
        speciesId: 'verdanox',
        level: 38,
        x: 20,
        y: 5,
        introLine: 'Emerald blossoms burst straight through the snow! Mythic Guardian VERDANOX steps forward!',
      },
    ],
    signs: [
      { x: 10, y: 18, text: 'FROSTSPIRE PASS (Lv. 28–35) — Cubfrost, Rimeowl, Hailram & Shiverfin! Northeast Glade: Mythic Verdanox.' },
    ],
    pickups: [
      { id: 'frost_apex_cores', x: 5, y: 16, itemId: 'apex_core', quantity: 3 },
      { id: 'frost_revival', x: 20, y: 16, itemId: 'revival_dew', quantity: 2 },
    ],
    encounters: [
      { speciesId: 'cubfrost', minLevel: 28, maxLevel: 32, weight: 20 },
      { speciesId: 'rimeowl', minLevel: 28, maxLevel: 32, weight: 20 },
      { speciesId: 'hailram', minLevel: 28, maxLevel: 32, weight: 20 },
      { speciesId: 'shiverfin', minLevel: 28, maxLevel: 32, weight: 20 },
      { speciesId: 'glaciursa', minLevel: 32, maxLevel: 35, weight: 10 },
      { speciesId: 'narwhalance', minLevel: 32, maxLevel: 35, weight: 10 },
    ],
  };
}

function buildCinderpeakWastes(): GameMapDef {
  const w = 26, h = 22;
  const g = makeGrid(w, h, TILES.VOLCANO_FLOOR);
  fillRect(g, 0, 0, w, 2, TILES.LAVA_A);
  fillRect(g, 0, h - 2, w, 2, TILES.LAVA_A);
  fillRect(g, 0, 0, 2, h, TILES.LAVA_A);
  fillRect(g, w - 2, 0, 2, h, TILES.LAVA_A);

  // South from Frostspire & North to Astral Summit!
  fillRect(g, 11, h - 2, 4, 2, TILES.COBBLE);
  fillRect(g, 11, 0, 4, 2, TILES.COBBLE);

  // Obsidian volcanic bridgeways
  fillRect(g, 11, 2, 4, 18, TILES.COBBLE);
  fillRect(g, 4, 9, 18, 3, TILES.COBBLE);

  // Volcanic encounter zones
  fillRect(g, 3, 13, 7, 6, TILES.TALL_GRASS_A);
  fillRect(g, 16, 13, 7, 6, TILES.TALL_GRASS_A);

  g[10][12] = TILES.WAYSTONE;
  g[10][13] = TILES.FOUNTAIN;
  g[18][10] = TILES.SIGN;

  return {
    id: 'cinderpeak_wastes',
    name: 'Cinderpeak & Eclipse Wastes',
    subtitle: 'Zone 7 · Trials 7 & 8 + 3 Mythic Shrines (Lv. 36–46)',
    width: w,
    height: h,
    battleBg: 'volcano',
    weather: 'embers',
    isInterior: false,
    grid: g,
    warps: [
      { x: 11, y: 21, targetMap: 'frostspire_pass', targetX: 12, targetY: 1, targetFacing: 'down' },
      { x: 12, y: 21, targetMap: 'frostspire_pass', targetX: 12, targetY: 1, targetFacing: 'down' },
      { x: 13, y: 21, targetMap: 'frostspire_pass', targetX: 13, targetY: 1, targetFacing: 'down' },
      { x: 14, y: 21, targetMap: 'frostspire_pass', targetX: 13, targetY: 1, targetFacing: 'down' },
      { x: 11, y: 0, targetMap: 'astral_summit', targetX: 12, targetY: 20, targetFacing: 'up' },
      { x: 12, y: 0, targetMap: 'astral_summit', targetX: 12, targetY: 20, targetFacing: 'up' },
      { x: 13, y: 0, targetMap: 'astral_summit', targetX: 13, targetY: 20, targetFacing: 'up' },
      { x: 14, y: 0, targetMap: 'astral_summit', targetX: 13, targetY: 20, targetFacing: 'up' },
    ],
    npcs: [
      {
        id: 'warden_ignis',
        name: 'Warden Ignis',
        role: 'warden',
        spriteRow: 5,
        x: 6,
        y: 10,
        facing: 'right',
        dialogue: [
          'Feel the heat of Solara’s forge! I am Warden Ignis—defeat my caldera titans for the Cinderpeak Ember Sigil!',
        ],
        afterDefeatDialogue: [
          'Unstoppable! Now test your spirit against Warden Moros on the eastern Eclipse ridge!',
        ],
        trainerTeam: [
          { speciesId: 'singewing', level: 40 },
          { speciesId: 'dunedrake', level: 41 },
          { speciesId: 'volcanox', level: 43 },
        ],
        rewardGold: 3200,
        sigilReward: 'Cinderpeak Ember Sigil',
      },
      {
        id: 'warden_moros',
        name: 'Warden Moros',
        role: 'warden',
        spriteRow: 3,
        x: 19,
        y: 10,
        facing: 'left',
        dialogue: [
          'I guard the eighth and final Trial before the Celestial Summit. Face my eclipse shadows for the Eclipse Gloom Sigil!',
        ],
        afterDefeatDialogue: [
          'All eight Sigils stand within your grasp! Ascend north to the Astral Summit and challenge Grand Champion Aurelia!',
        ],
        trainerTeam: [
          { speciesId: 'soulhearth', level: 43 },
          { speciesId: 'raildrake', level: 44 },
          { speciesId: 'reapwing', level: 46 },
        ],
        rewardGold: 3600,
        sigilReward: 'Eclipse Gloom Sigil',
      },
    ],
    mythics: [
      {
        id: 'mythic_solarius',
        speciesId: 'solarius',
        level: 48,
        x: 5,
        y: 5,
        introLine: 'A blazing solar corona splits the ash! Mythic Guardian SOLARIUS descends upon the Sun Shrine!',
      },
      {
        id: 'mythic_vortexia',
        speciesId: 'vortexia',
        level: 48,
        x: 12,
        y: 4,
        introLine: 'Thunder cracks overhead! Mythic Sky Serpent VORTEXIA coils down from the Storm Spire!',
      },
      {
        id: 'mythic_umbrath',
        speciesId: 'umbrath',
        level: 48,
        x: 20,
        y: 5,
        introLine: 'A violet eclipse dims the caldera! Mythic Guardian UMBRATH materializes at the Eclipse Altar!',
      },
    ],
    signs: [
      { x: 10, y: 18, text: 'CINDERPEAK & ECLIPSE WASTES (Lv. 36–46) — Trials 7 & 8 + Shrines of Solarius, Vortexia & Umbrath!' },
    ],
    pickups: [
      { id: 'volcano_apex_cores', x: 5, y: 16, itemId: 'apex_core', quantity: 4 },
      { id: 'volcano_hyper_elixirs', x: 20, y: 16, itemId: 'hyper_tonic', quantity: 3 },
    ],
    encounters: [
      { speciesId: 'magmite', minLevel: 36, maxLevel: 42, weight: 20 },
      { speciesId: 'plasmaw', minLevel: 36, maxLevel: 42, weight: 20 },
      { speciesId: 'grimveil', minLevel: 36, maxLevel: 42, weight: 20 },
      { speciesId: 'lanterneer', minLevel: 36, maxLevel: 41, weight: 14 },
      { speciesId: 'calderox', minLevel: 40, maxLevel: 45, weight: 14 },
      { speciesId: 'singewing', minLevel: 40, maxLevel: 45, weight: 12 },
    ],
  };
}

function buildAstralSummit(): GameMapDef {
  const w = 24, h = 22;
  const g = makeGrid(w, h, TILES.ASTRAL_FLOOR);
  fillRect(g, 0, 0, w, 2, TILES.ROCK);
  fillRect(g, 0, h - 2, w, 2, TILES.ROCK);
  fillRect(g, 0, 0, 2, h, TILES.ROCK);
  fillRect(g, w - 2, 0, 2, h, TILES.ROCK);

  fillRect(g, 10, h - 2, 4, 2, TILES.COBBLE);
  fillRect(g, 10, 4, 4, 16, TILES.COBBLE);
  fillRect(g, 6, 6, 12, 6, TILES.COBBLE);

  // Starlit Ruin Grass (Pseudo-Apex Stardust, Relicore & Mimicrest!)
  fillRect(g, 3, 13, 6, 6, TILES.TALL_GRASS_A);
  fillRect(g, 15, 13, 6, 6, TILES.TALL_GRASS_A);

  g[14][10] = TILES.WAYSTONE;
  g[14][13] = TILES.FOUNTAIN;
  g[14][9] = TILES.VAULT_PC;

  return {
    id: 'astral_summit',
    name: 'Astral Ruins & Celestial Summit',
    subtitle: 'Zone 8 · Endgame Champion & #100 Aetherion (Lv. 46–60)',
    width: w,
    height: h,
    battleBg: 'astral',
    weather: 'stars',
    isInterior: false,
    grid: g,
    warps: [
      { x: 10, y: 21, targetMap: 'cinderpeak_wastes', targetX: 12, targetY: 1, targetFacing: 'down' },
      { x: 11, y: 21, targetMap: 'cinderpeak_wastes', targetX: 12, targetY: 1, targetFacing: 'down' },
      { x: 12, y: 21, targetMap: 'cinderpeak_wastes', targetX: 13, targetY: 1, targetFacing: 'down' },
      { x: 13, y: 21, targetMap: 'cinderpeak_wastes', targetX: 13, targetY: 1, targetFacing: 'down' },
    ],
    npcs: [
      {
        id: 'summit_merchant',
        name: 'Astral Keeper',
        role: 'merchant',
        spriteRow: 1,
        x: 15,
        y: 11,
        facing: 'left',
        dialogue: ['You stand atop the Celestial Summit! Stock up on Apex Cores, Hyper Elixirs, or a legendary Relic Core before facing the Champion!'],
      },
      {
        id: 'champion_aurelia',
        name: 'Grand Champion Aurelia',
        role: 'warden',
        spriteRow: 2,
        x: 11,
        y: 9,
        facing: 'down',
        dialogue: [
          'At last, a Wayfarer worthy of the Celestial Summit! I am Grand Champion Aurelia.',
          'Show me everything you and your Wildkins learned across all eight biomes of Solara!',
        ],
        afterDefeatDialogue: [
          'Unbelievable! You are Solara’s new Grand Champion! Step north to the Prime Sanctum — #100 Aetherion awaits your challenge!',
        ],
        trainerTeam: [
          { speciesId: 'pyrehorn', level: 52 },
          { speciesId: 'abyssail', level: 53 },
          { speciesId: 'sylvanark', level: 54 },
          { speciesId: 'celestigon', level: 56 },
        ],
        rewardGold: 6000,
        sigilReward: 'Celestial Summit Crown',
      },
    ],
    mythics: [
      {
        id: 'mythic_aetherion',
        speciesId: 'aetherion',
        level: 58,
        x: 11,
        y: 4,
        introLine: 'Starlight converges into radiant rings of alloy and crystal! #100 Prime Architect AETHERION awakens!',
      },
    ],
    signs: [],
    pickups: [
      { id: 'summit_relic_core', x: 7, y: 8, itemId: 'relic_core', quantity: 1 },
      { id: 'summit_hyper_elixir', x: 16, y: 8, itemId: 'hyper_tonic', quantity: 3 },
    ],
    encounters: [
      { speciesId: 'stardust', minLevel: 44, maxLevel: 48, weight: 22 },
      { speciesId: 'relicore', minLevel: 44, maxLevel: 48, weight: 22 },
      { speciesId: 'mimicrest', minLevel: 45, maxLevel: 50, weight: 18 },
      { speciesId: 'astralyn', minLevel: 48, maxLevel: 52, weight: 14 },
      { speciesId: 'monolithos', minLevel: 48, maxLevel: 52, weight: 14 },
      { speciesId: 'celestigon', minLevel: 52, maxLevel: 55, weight: 10 },
    ],
  };
}

export const MAPS: Record<MapId, GameMapDef> = {
  sunmeadow_village: buildSunmeadowVillage(),
  wayfarer_lab: buildWayfarerLab(),
  sanctuary_lodge: buildSanctuaryLodge(),
  healing_clinic: buildHealingClinic(),
  outfitter_shop: buildOutfitterShop(),
  route_1: buildRoute1(),
  sunlit_clearing: buildSunlitClearing(),
  whispering_woods: buildWhisperingWoods(),
  millbrook_town: buildMillbrookTown(),
  millbrook_sanctum: buildMillbrookSanctum(),
  rustcanyon_trail: buildRustcanyonTrail(),
  bogveil_marsh: buildBogveilMarsh(),
  sunken_coast: buildSunkenCoast(),
  frostspire_pass: buildFrostspirePass(),
  cinderpeak_wastes: buildCinderpeakWastes(),
  astral_summit: buildAstralSummit(),
};

import type { RankId } from '../shared/ranks';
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
  // Organic Elevation Tiles (Phase 2/3)
  CLIFF: 40,
  STAIRS: 41,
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
  TILES.CLIFF,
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
  spriteRow: number; // Legacy fallback 0..5
  /** Explicit 4-directional HD character sprite archetype (1..12) */
  spriteId?: number;
  x: number;
  y: number;
  facing: 'up' | 'down' | 'left' | 'right';
  dialogue: string[];
  /** Dynamic rank-reactive dialogue lines; highest rank <= player rank is selected */
  dialogueByRank?: Partial<Record<RankId, string[]>>;
  /** Optional world-reactive dialogue once a specific story antagonist/trainer has been defeated */
  afterDefeatedTrainerDialogue?: { trainerId: string; lines: string[] };
  afterDefeatDialogue?: string[];
  rematchDialogue?: string[];
  trainerTeam?: Array<{ speciesId: string; level: number }>;
  rewardGold?: number;
  sigilReward?: string;
  /** Optional story cutscene triggered on first conversation */
  cutsceneId?: string;
  /** Optional key item granted on first conversation / cutscene */
  grantKeyItemId?: string;
  /** If > 0, this NPC smoothly strolls within this tile radius of home (x, y). */
  wanderRadius?: number;
  /** If true, NPC stays in place and periodically looks around in different directions. */
  lookAround?: boolean;
  /** Optional waypoint patrol path (NPC smoothly walks along these tiles back & forth). */
  patrolPath?: Array<{ x: number; y: number }>;
  /** Line-of-sight challenge distance in tiles for field trainers (default 4). */
  sightRange?: number;
  /** Probability (0..1) of approaching when player walks in front of them. */
  challengeChance?: number;
  /** If set, renders this NPC as a living companion Wildkin pet inside a house/town! */
  petSpeciesId?: string;
  /** Optional one-time Wildkin trade offer (tracked via claimedPickups `trade_<id>`) */
  tradeOffer?: {
    id: string;
    wantSpeciesId: string;
    giveSpeciesId: string;
    giveLevel: number;
    giveNickname?: string;
    introLines: string[];
    missingLines: string[];
    completedLines: string[];
  };
  /** Optional one-time friendly item gift from a resident (tracked via claimedPickups `gift_<id>`) */
  giftItem?: {
    id: string;
    itemId: string;
    quantity: number;
    introLines: string[];
    afterLines: string[];
  };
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

export interface WaterEncounterEntry extends EncounterEntry {
  /** Minimum Fishing skill level required to hook this Wildkin (default 1) */
  minFishingLevel?: number;
}

export interface MapOreNode {
  id: string;
  x: number;
  y: number;
  /** Controls ore rarity pool & Mining XP */
  tier: 'surface' | 'cavern' | 'deep' | 'apex';
}

export interface MapClueSpot {
  id: string;
  x: number;
  y: number;
  name: string;
  style: 'stone' | 'cairn' | 'plinth' | 'lockbox' | 'relay';
  /** Flavor text when inspected before holding the matching quest clue */
  dormantText: string;
  /** Flavor text if re-inspected after already uncovering its secret */
  completedText: string;
}

export interface MapMythicBoss {
  id: string;
  speciesId: string;
  level: number;
  x: number;
  y: number;
  introLine: string;
}

export interface WorldRegionZone {
  id: string;
  name: string;
  subtitle: string;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  encounters?: EncounterEntry[];
  battleBg?: BattleBgType;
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
  oreNodes?: MapOreNode[];
  clueSpots?: MapClueSpot[];
  encounters: EncounterEntry[];
  waterEncounters?: WaterEncounterEntry[];
  /** Seamless open-world sub-regions for live region banners & per-region wild encounters */
  regionZones?: WorldRegionZone[];
  /** Tilled farm crop plots rendered directly into the organic terrain */
  farmPlots?: Array<{ x: number; y: number; w: number; h: number }>;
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

/** Paint a natural wavy perimeter forest border so maps don't look like rigid square boxes */
function paintOrganicBorder(g: number[][], treeTile: number, seed: number) {
  const h = g.length;
  const w = g[0].length;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const wave =
        Math.sin(x * 0.42 + seed) * 0.9 + Math.cos(y * 0.47 + seed * 1.7) * 0.9;
      const edgeDist = Math.min(x, y, w - 1 - x, h - 1 - y);
      if (edgeDist < 2 || (edgeDist === 2 && wave > 0.25) || (edgeDist === 3 && wave > 1.15)) {
        g[y][x] = treeTile;
      }
    }
  }
}

/** Carve a smooth, organic winding trail/stream through control waypoints */
function carveWindingPath(
  g: number[][],
  points: Array<[number, number]>,
  radius: number,
  tile: number,
) {
  const h = g.length;
  const w = g[0].length;
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[i + 1];
    const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 3));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      const rCeil = Math.ceil(radius);
      for (let dy = -rCeil; dy <= rCeil; dy++) {
        for (let dx = -rCeil; dx <= rCeil; dx++) {
          const tx = Math.round(cx + dx);
          const ty = Math.round(cy + dy);
          if (tx < 1 || ty < 1 || tx >= w - 1 || ty >= h - 1) continue;
          if (Math.hypot(tx - cx, ty - cy) <= radius + 0.18) {
            g[ty][tx] = tile;
          }
        }
      }
    }
  }
}

/** Carve an irregular, organic meadow / tall-grass / pond blob (zero rectangular boxes!) */
function carveOrganicBlob(
  g: number[][],
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  tile: number,
  seed: number,
  onlyOn?: Set<number>,
) {
  const h = g.length;
  const w = g[0].length;
  const xMin = Math.max(2, Math.floor(cx - rx - 2));
  const xMax = Math.min(w - 3, Math.ceil(cx + rx + 2));
  const yMin = Math.max(2, Math.floor(cy - ry - 2));
  const yMax = Math.min(h - 3, Math.ceil(cy + ry + 2));
  for (let y = yMin; y <= yMax; y++) {
    for (let x = xMin; x <= xMax; x++) {
      if (onlyOn && !onlyOn.has(g[y][x])) continue;
      const nx = (x - cx) / rx;
      const ny = (y - cy) / ry;
      const ang = Math.atan2(ny, nx);
      const wobble = 1 + 0.22 * Math.sin(ang * 3 + seed) + 0.14 * Math.cos(ang * 5 - seed * 1.4);
      if (nx * nx + ny * ny <= wobble * wobble) {
        g[y][x] = tile;
      }
    }
  }
}

/** Build a terraced grassy rock cliff ridge across [x1..x2] with carved stone stair openings */
function buildCliffRidge(
  g: number[][],
  yStart: number,
  rows: number,
  x1: number,
  x2: number,
  stairRanges: Array<[number, number]>,
) {
  for (let dy = 0; dy < rows; dy++) {
    const y = yStart + dy;
    if (!g[y]) continue;
    for (let x = x1; x <= x2; x++) {
      if (g[y][x] === undefined) continue;
      const isStair = stairRanges.some(([sx1, sx2]) => x >= sx1 && x <= sx2);
      g[y][x] = isStair ? TILES.STAIRS : TILES.CLIFF;
    }
  }
}

function buildSunmeadowVillage(): GameMapDef {
  const w = 54, h = 48;
  const g = makeGrid(w, h, TILES.GRASS);

  // Rolling organic hillside treelines framing Concept 1 Riverbend Storybook Valley
  for (let x = 0; x < w; x++) {
    g[0][x] = TILES.TREE;
    g[h - 1][x] = TILES.TREE;
    if (x < 29 || x > 34) {
      if ((x * 5) % 4 === 0 || x < 3 || x > 50) g[1][x] = TILES.TREE;
      if ((x * 7) % 6 === 0 && (x < 14 || x > 40)) g[2][x] = TILES.TREE;
    }
    if (x < 6 || x > 47 || (x * 5) % 4 === 0) {
      g[h - 2][x] = TILES.TREE;
    }
  }
  for (let y = 0; y < h; y++) {
    g[y][0] = TILES.TREE;
    g[y][w - 1] = TILES.TREE;
    // West exit gap at y=20..22 -> West Meadow Lane
    if (y < 20 || y > 22) {
      g[y][1] = TILES.TREE;
      if ((y * 3) % 5 === 0 && (y < 12 || y > 33)) g[y][2] = TILES.TREE;
    }
    // East exit gap at y=20..22 -> Dewdrop Trail
    if (y < 20 || y > 22) {
      g[y][w - 2] = TILES.TREE;
      if ((y * 7) % 5 === 0 && (y < 12 || y > 33)) g[y][w - 3] = TILES.TREE;
    }
  }
  for (const [gx, gy] of [
    [4, 4], [5, 5], [7, 4], [46, 4], [48, 5], [50, 6],
    [3, 40], [4, 42], [49, 41], [50, 43],
  ]) {
    if (g[gy]?.[gx] !== undefined) g[gy][gx] = TILES.TREE;
  }

  // 1. Wide Circular Cobblestone Market Square (x=26..37, y=15..25) + Waystone Peninsula (x=28..34, y=24..27)!
  carveOrganicBlob(g, 31.5, 20.0, 5.8, 5.2, TILES.COBBLE, 0.0);
  fillRect(g, 27, 16, 9, 8, TILES.COBBLE); // Solid core guarantee (zero grass holes!)
  fillRect(g, 28, 24, 7, 4, TILES.COBBLE); // Waystone Riverside Peninsula

  // 2. Concept 1 Winding Dirt Roads:
  // North Hilltop Road (from plaza y=15 winding gently north to y=1)
  fillRect(g, 30, 9, 3, 6, TILES.DIRT);
  fillRect(g, 31, 4, 3, 6, TILES.DIRT);
  fillRect(g, 31, 1, 3, 4, TILES.DIRT);

  // West Village Road (from west plaza x=26 out to x=0, y=20..22)
  fillRect(g, 16, 20, 11, 2, TILES.DIRT);
  fillRect(g, 0, 20, 17, 3, TILES.DIRT);
  fillRect(g, 17, 16, 2, 5, TILES.DIRT); // -> Home Cottage doorstep (x=17..18, y=15)
  fillRect(g, 11, 21, 2, 1, TILES.DIRT); // -> Rowan's Brown-Shingle Cottage door (x=11..12, y=20)
  fillRect(g, 13, 22, 2, 5, TILES.DIRT); // -> Kael's Lower-West Cottage door (x=13..14, y=26)
  g[22][23] = TILES.DIRT; g[22][24] = TILES.DIRT; // -> Outfitter Shop doorstep (x=23..24, y=21)
  fillRect(g, 26, 16, 2, 2, TILES.DIRT); // -> Guildhall doorstep (x=26..27, y=15)

  // East Village Road (from east plaza x=36 out to x=53, y=20..22)
  fillRect(g, 36, 20, 11, 2, TILES.DIRT);
  fillRect(g, 45, 20, 9, 3, TILES.DIRT);
  fillRect(g, 43, 13, 3, 8, TILES.DIRT); // -> Orin's Upper-East Cottage (x=44..45, y=12)
  fillRect(g, 46, 19, 5, 1, TILES.DIRT); // -> Fern's Mid-East Cottage (x=49..50, y=18)
  fillRect(g, 47, 22, 2, 4, TILES.DIRT); // -> Pip's Lower-East Cottage (x=47..48, y=25)
  g[22][40] = TILES.DIRT; g[22][41] = TILES.DIRT; // -> Talia's Bakery doorstep (x=40..41, y=21)
  fillRect(g, 36, 16, 2, 2, TILES.DIRT); // -> Sanctuary Lodge doorstep (x=36..37, y=15)

  // 3. Concept 1 Continuous Winding Southern River (S-curve matching visual Bezier river!) & Twin Arched Stone Bridges
  const riverPts: Array<[number, number]> = [
    [0, 30.2],
    [10, 29.8],
    [17, 29.2],
    [20.6, 26.6],
    [24.0, 29.3],
    [27.5, 31.4],
    [31.5, 31.8],
    [35.5, 31.4],
    [39.0, 29.3],
    [42.4, 26.6],
    [46.0, 29.2],
    [54, 29.4],
  ];
  for (let i = 0; i < riverPts.length - 1; i++) {
    const [x0, y0] = riverPts[i];
    const [x1, y1] = riverPts[i + 1];
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 6);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const tx = Math.round(cx + dx);
          const ty = Math.round(cy + dy);
          if (tx >= 0 && tx < w && ty >= 0 && ty < h) {
            if (Math.hypot(tx - cx, ty - cy) <= 1.1) {
              g[ty][tx] = TILES.WATER_A;
            }
          }
        }
      }
    }
  }
  // Twin Arched Stone Bridges (walkable ONLY along the wooden deck at y=28; y=29 stays WATER_A under the arch!)
  fillRect(g, 22, 28, 4, 1, TILES.BRIDGE);
  fillRect(g, 37, 28, 4, 1, TILES.BRIDGE);
  // Approach paths connecting Market Square & Peninsula to both bridge decks (strictly on dry banks!)
  fillRect(g, 26, 26, 2, 3, TILES.DIRT); // -> SW Bridge east landing (Peninsula)
  fillRect(g, 20, 28, 2, 5, TILES.DIRT); // -> SW Bridge west landing (Farmlands)
  fillRect(g, 35, 26, 2, 3, TILES.DIRT); // -> SE Bridge west landing (Peninsula)
  fillRect(g, 41, 28, 2, 5, TILES.DIRT); // -> SE Bridge east landing (Farmlands)

  // 4. Southern Farmlands Winding Dirt Roads (Strictly South of River: y=31..46)
  fillRect(g, 21, 32, 2, 2, TILES.DIRT);
  fillRect(g, 21, 32, 12, 2, TILES.DIRT); // Cross-farm road
  fillRect(g, 30, 33, 3, 14, TILES.DIRT); // South valley trailhead road
  fillRect(g, 32, 36, 11, 2, TILES.DIRT); // -> East to Crop Plots & Carpenter Yard
  fillRect(g, 40, 32, 3, 5, TILES.DIRT);  // -> North-south lane from SE Bridge past Carpenter Shed
  fillRect(g, 21, 39, 3, 1, TILES.DIRT);  // -> Red Barn doorstep spur
  fillRect(g, 23, 34, 2, 6, TILES.DIRT);  // -> Connects Red Barn cleanly up to farm road

  // 5. Wildflower Meadows & Cottage Gardens
  fillRect(g, 6, 25, 4, 3, TILES.FLOWERS);
  g[16][13] = TILES.FLOWERS; g[16][14] = TILES.FLOWERS;
  g[25][42] = TILES.FLOWERS; g[26][44] = TILES.FLOWERS;
  g[35][12] = TILES.FLOWERS; g[37][10] = TILES.FLOWERS;

  // =========================================================================
  // ALL 11 ENTERABLE BUILDINGS (Tightly Framing Concept 1 Plaza!)
  // =========================================================================
  // 1. Wildbound Guildhall (NW Plaza: doors at 26..27, 15)
  fillRect(g, 23, 11, 6, 3, TILES.ROOF_BLUE);
  fillRect(g, 23, 14, 6, 2, TILES.WALL_WIN);
  g[15][26] = TILES.DOOR; g[15][27] = TILES.DOOR;

  // 2. Sanctuary Lodge (NE Plaza: doors at 36..37, 15)
  fillRect(g, 35, 11, 6, 3, TILES.ROOF_RED);
  fillRect(g, 35, 14, 6, 2, TILES.WALL_WIN);
  g[15][36] = TILES.DOOR; g[15][37] = TILES.DOOR;

  // 3. Outfitter Supply Shop (West Plaza Blue Cottage: doors at 23..24, 21)
  fillRect(g, 20, 18, 5, 2, TILES.ROOF_BLUE);
  fillRect(g, 20, 20, 5, 2, TILES.WALL_WIN);
  g[21][23] = TILES.DOOR; g[21][24] = TILES.DOOR;

  // 4. Baker Talia's Hearth Bakery (East Plaza Red Cottage: doors at 40..41, 21)
  fillRect(g, 39, 18, 5, 2, TILES.ROOF_RED);
  fillRect(g, 39, 20, 5, 2, TILES.WALL_WIN);
  g[21][40] = TILES.DOOR; g[21][41] = TILES.DOOR;

  // 5. Your Home Cottage (Upper-West Thatch Cottage: doors at 17..18, 15)
  fillRect(g, 15, 12, 5, 2, TILES.ROOF_RED);
  fillRect(g, 15, 14, 5, 2, TILES.WALL_WIN);
  g[15][17] = TILES.DOOR; g[15][18] = TILES.DOOR;

  // 6. Carpenter Rowan's Cottage (Mid-West Brown-Shingle Cottage: doors at 11..12, 20)
  fillRect(g, 9, 17, 5, 2, TILES.ROOF_RED);
  fillRect(g, 9, 19, 5, 2, TILES.WALL_WIN);
  g[20][11] = TILES.DOOR; g[20][12] = TILES.DOOR;

  // 7. Kael's Family Cottage (Lower-West Thatch Cottage: doors at 13..14, 26 — dry yard above river!)
  fillRect(g, 11, 23, 5, 2, TILES.ROOF_BLUE);
  fillRect(g, 11, 25, 5, 2, TILES.WALL_WIN);
  g[26][13] = TILES.DOOR; g[26][14] = TILES.DOOR;

  // 8. Keeper Orin's Lore Cottage (Upper-East Thatch Cottage: doors at 44..45, 12)
  fillRect(g, 43, 9, 5, 2, TILES.ROOF_RED);
  fillRect(g, 43, 11, 5, 2, TILES.WALL_WIN);
  g[12][44] = TILES.DOOR; g[12][45] = TILES.DOOR;

  // 9. Herbalist Fern's Cottage (Mid-East Thatch Cottage: doors at 49..50, 18)
  fillRect(g, 48, 15, 5, 2, TILES.ROOF_RED);
  fillRect(g, 48, 17, 5, 2, TILES.WALL_WIN);
  g[18][49] = TILES.DOOR; g[18][50] = TILES.DOOR;

  // 10. Miller Pip's Cottage (Lower-East Moss-Stone Cottage: doors at 47..48, 25)
  fillRect(g, 46, 22, 5, 2, TILES.ROOF_BLUE);
  fillRect(g, 46, 24, 5, 2, TILES.WALL_WIN);
  g[25][47] = TILES.DOOR; g[25][48] = TILES.DOOR;

  // 11. Sunmeadow Red Farm Barn (SW Farmlands: doors at 21..22, 38)
  fillRect(g, 18, 34, 6, 3, TILES.ROOF_RED);
  fillRect(g, 18, 37, 6, 2, TILES.WALL_WIN);
  g[38][21] = TILES.DOOR; g[38][22] = TILES.DOOR;

  // =========================================================================
  // FARMLANDS PADDOCKS & WAYSTONE PENINSULA
  // =========================================================================
  // Horse Pasture Wooden Paddock Fences (x=15..26, y=40..45, open east entrance gate at x=26, y=42..43!)
  fillRect(g, 15, 40, 12, 1, TILES.FENCE);
  fillRect(g, 15, 45, 12, 1, TILES.FENCE);
  fillRect(g, 15, 40, 1, 6, TILES.FENCE);
  fillRect(g, 26, 40, 1, 2, TILES.FENCE);
  fillRect(g, 26, 44, 1, 2, TILES.FENCE);

  // Waystone Obelisk on the Central Riverside Peninsula between the Twin Bridges!
  g[26][31] = TILES.WAYSTONE;

  // Notice Board & Directional Signs
  g[16][28] = TILES.SIGN;
  g[24][29] = TILES.SIGN;
  g[26][39] = TILES.SIGN;

  // Starter-friendly wild meadow tall grass glades in the outskirts & south meadows
  fillRect(g, 4, 6, 5, 4, TILES.TALL_GRASS_A);
  fillRect(g, 46, 4, 5, 4, TILES.TALL_GRASS_A);
  fillRect(g, 6, 36, 6, 5, TILES.TALL_GRASS_A);
  fillRect(g, 46, 38, 5, 5, TILES.TALL_GRASS_A);

  return {
    id: 'sunmeadow_village',
    name: 'Sunmeadow Valley',
    subtitle: 'Riverbend Village & Farmlands',
    width: w,
    height: h,
    battleBg: 'meadow',
    isInterior: false,
    grid: g,
    regionZones: [
      {
        id: 'sunmeadow_village',
        name: 'Sunmeadow Village',
        subtitle: 'Riverbend Market Haven',
        minX: 0,
        maxX: 53,
        minY: 0,
        maxY: 28,
      },
      {
        id: 'sunmeadow_farmlands',
        name: 'Sunmeadow Farmlands',
        subtitle: 'Red Barn, Pastures & Crops',
        minX: 0,
        maxX: 53,
        minY: 29,
        maxY: 47,
      },
    ],
    farmPlots: [
      { x: 34, y: 39, w: 5, h: 3 },
      { x: 40, y: 39, w: 5, h: 3 },
      { x: 34, y: 43, w: 5, h: 3 },
      { x: 40, y: 43, w: 5, h: 3 },
    ],
    warps: [
      { x: 26, y: 15, targetMap: 'wayfarer_lab', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 27, y: 15, targetMap: 'wayfarer_lab', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 36, y: 15, targetMap: 'sanctuary_lodge', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 37, y: 15, targetMap: 'sanctuary_lodge', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 23, y: 21, targetMap: 'outfitter_shop', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 24, y: 21, targetMap: 'outfitter_shop', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 40, y: 21, targetMap: 'talia_cottage', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 41, y: 21, targetMap: 'talia_cottage', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 17, y: 15, targetMap: 'sunmeadow_home', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 18, y: 15, targetMap: 'sunmeadow_home', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 11, y: 20, targetMap: 'rowan_cottage', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 12, y: 20, targetMap: 'rowan_cottage', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 13, y: 26, targetMap: 'kael_home', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 14, y: 26, targetMap: 'kael_home', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 44, y: 12, targetMap: 'orin_cottage', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 45, y: 12, targetMap: 'orin_cottage', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 49, y: 18, targetMap: 'fern_cottage', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 50, y: 18, targetMap: 'fern_cottage', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 47, y: 25, targetMap: 'pip_cottage', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 48, y: 25, targetMap: 'pip_cottage', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 21, y: 38, targetMap: 'sunmeadow_barn', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 22, y: 38, targetMap: 'sunmeadow_barn', targetX: 7, targetY: 10, targetFacing: 'up' },
      // West exit -> West Meadow Lane
      { x: 0, y: 20, targetMap: 'orchard_trail', targetX: 34, targetY: 9, targetFacing: 'left' },
      { x: 0, y: 21, targetMap: 'orchard_trail', targetX: 34, targetY: 10, targetFacing: 'left' },
      { x: 0, y: 22, targetMap: 'orchard_trail', targetX: 34, targetY: 11, targetFacing: 'left' },
      // East exit -> Route 1: Dewdrop Trail
      { x: 53, y: 20, targetMap: 'route_1', targetX: 1, targetY: 21, targetFacing: 'right' },
      { x: 53, y: 21, targetMap: 'route_1', targetX: 1, targetY: 22, targetFacing: 'right' },
      { x: 53, y: 22, targetMap: 'route_1', targetX: 1, targetY: 23, targetFacing: 'right' },
    ],
    npcs: [
      {
        id: 'village_guide',
        name: 'Scout Lena',
        role: 'villager',
        spriteRow: 4,
        spriteId: 11,
        x: 28,
        y: 22,
        facing: 'right',
        lookAround: true,
        dialogue: [
          'Easy there, {name}—the trails outside Sunmeadow aren’t safe for an Unbound.',
          'Head into the blue-roofed Wildbound Guildhall on the northwest corner of the square for your Bonding Rite with Guildmaster Aldric!',
        ],
        dialogueByRank: {
          unbound: [
            'Easy there, {name}—the trails north of Sunmeadow aren’t safe for an Unbound.',
            'Step inside the Wildbound Guildhall to the northwest for your Bonding Rite with Guildmaster Aldric first!',
          ],
          initiate: [
            'Freshly sworn Initiate, huh? Try not to trip over a Pipmouse on your first mile up Dewdrop Trail!',
            'Check out Blossom Orchard to the west and Brook Hollow to the east once you’re on Route 1—good hunting grounds for a new Initiate.',
          ],
          seeker: [
            'Wait—you actually beat Vance and earned Seeker rank already, {name}?!',
            'Alright, I take back every rookie joke! The northern Waystone Barrier past Sunlit Clearing will answer your crest now—Whispering Woods and Millbrook await!',
          ],
          binder: [
            'Look at that Binder crest gleaming, {name}! Half of Sunmeadow is already bragging that you trained right here in our square.',
            'The Rustcanyon Waystone Barrier east of Millbrook will open for a Binder—stay sharp against the Syndicate!',
          ],
          vanguard: [
            'Vanguard {name}! Word reached Sunmeadow that you broke through Bogveil and Sunken Coast!',
            'Never thought I’d see a Sunmeadow kid climb to Vanguard so fast. Even the Frostspire glaciers won’t hold you back now!',
          ],
          warden: [
            'Warden {name}—it’s an honor to see you back in Sunmeadow Square.',
            'Guildmaster Aldric himself talks about you as an equal now. The whole village is rooting for you atop Celestial Summit!',
          ],
          grand_warden: [
            'Grand Warden {name}!! A living legend walking right through Sunmeadow Square!',
            'Every kid in town wants to take the Bonding Rite because of what you accomplished across Solara!',
          ],
        },
      },
      {
        id: 'village_elder',
        name: 'Keeper Orin',
        role: 'villager',
        spriteRow: 5,
        spriteId: 5,
        x: 34,
        y: 22,
        facing: 'left',
        lookAround: true,
        dialogue: [
          'The red-roofed Sanctuary Lodge on the northeast heals your Wildkins for free, and the blue Supply Shop to the southwest sells Prisms & Tonics!',
          'That Waystone in the square hasn’t hummed this loud since the old Wardens rode through... something big is stirring north of Sunmeadow.',
        ],
        dialogueByRank: {
          unbound: [
            'The red-roofed Sanctuary Lodge heals bonded Wildkins for free, and the Supply Shop to the southwest stocks Prisms & Tonics.',
            'Once you complete your Bonding Rite inside the Wildbound Guildhall, come back and see me—I’ve an old treasure sketch for a sharp-eyed Initiate!',
          ],
          seeker: [
            'A true Seeker of the Wildbound, {name}! That Waystone in the square hums calmer whenever your crest passes by.',
          ],
          binder: [
            'Binder {name}... I haven’t seen an Order badge shine that brightly in Sunmeadow in thirty winters!',
          ],
          warden: [
            'Warden {name}! To think the child from down the lane now stands as a full Warden of Solara—may the Leylines watch over you.',
          ],
          grand_warden: [
            'Grand Warden {name}—Solara’s songs will remember your name for centuries to come.',
          ],
        },
      },
      {
        id: 'village_kid',
        name: 'Apprentice Leo',
        role: 'villager',
        spriteRow: 4,
        spriteId: 10,
        x: 31,
        y: 24,
        facing: 'down',
        patrolPath: [
          { x: 31, y: 24 },
          { x: 33, y: 24 },
          { x: 33, y: 25 },
          { x: 31, y: 25 },
        ],
        dialogue: [
          'I heard there’s a secret Blossom Orchard west of Dewdrop Trail and a sparkling Brook Hollow to the east—complete with cozy cabins you can walk right inside!',
          'Careful around patrolling duelists out on the trails — sometimes they’ll spot you and walk right up for a duel!',
        ],
        dialogueByRank: {
          unbound: [
            'Pfft, still Unbound, {name}? Hurry up and get into the Guildhall already—Kael’s gonna beat you to Route 1!',
          ],
          initiate: [
            'Ooh, look out everyone—a big scary Initiate! Don’t let a Cottontuft chase you back to the Sanctuary!',
            'Seriously though, check out Blossom Orchard west of Route 1 and Brook Hollow to the east—there are cabins you can walk right inside!',
          ],
          seeker: [
            'WAIT A SECOND—you actually beat Vance and made Seeker?! No way, {name}!!',
            'Okay, okay, maybe you’re NOT just another rookie! Don’t forget to check out Glimmerstone Cavern west of Sunlit Clearing!',
          ],
          binder: [
            'Whoa, Binder {name}! Sorry for teasing you earlier... my friends don’t even believe I grew up in the same village as a real Binder!',
          ],
          vanguard: [
            'Vanguard {name}!! Teach me your duel strategy sometime, please?! I promise I’ll never joke about Pipmouse again!',
          ],
          warden: [
            'A REAL WARDEN right here in Sunmeadow?! {name}, can I get your autograph on my Prism case?!',
          ],
          grand_warden: [
            'GRAND WARDEN {name}!! You beat Champion Aurelia?! You’re literally the strongest Wildbound in Solara history!!',
          ],
        },
      },
      {
        id: 'village_baker_talia',
        name: 'Baker Talia',
        role: 'villager',
        spriteRow: 2,
        spriteId: 8,
        x: 36,
        y: 22,
        facing: 'left',
        patrolPath: [
          { x: 36, y: 22 },
          { x: 38, y: 22 },
          { x: 38, y: 23 },
          { x: 36, y: 23 },
        ],
        dialogue: [
          'Fresh Sunberry Tarts just came out of the oven! Stop by my cottage down East Lane anytime you want a breather.',
          'Between Kael racing through the lanes and the Waystone humming, Sunmeadow hasn’t been this lively in years!',
        ],
      },
      {
        id: 'village_carpenter_rowan',
        name: 'Carpenter Rowan',
        role: 'villager',
        spriteRow: 1,
        spriteId: 4,
        x: 40,
        y: 35,
        facing: 'right',
        lookAround: true,
        dialogue: [
          'Moved my woodworking shed down here by the southeast stone bridge so I’ve got proper room to stack timber and saw beams!',
          'Built half the roofs in Sunmeadow with these two hands—stop by the horse paddock or crop beds while you’re down here!',
        ],
      },
      {
        id: 'farm_milo',
        name: 'Farmhand Milo',
        role: 'villager',
        spriteRow: 4,
        spriteId: 6,
        x: 24,
        y: 38,
        facing: 'left',
        lookAround: true,
        dialogue: [
          'Welcome to Sunmeadow Farmlands! Our horses love stretching their legs out here in the south pasture.',
          'Feel free to step inside the Red Barn if you want to check the hayloft!',
        ],
      },
      {
        id: 'farm_greta',
        name: 'Farmer Greta',
        role: 'villager',
        spriteRow: 2,
        spriteId: 7,
        x: 33,
        y: 38,
        facing: 'down',
        wanderRadius: 1,
        dialogue: [
          'The spring soil down here in the valley grows the sweetest pumpkins, cabbages, and sunberries in all of Solara!',
          'We keep the chicken coop right beside the red barn—much quieter for the hens than the busy Market Square.',
        ],
      },
      {
        id: 'market_vendor_claire',
        name: 'Grocer Claire',
        role: 'villager',
        spriteRow: 2,
        spriteId: 11,
        x: 28,
        y: 18,
        facing: 'down',
        lookAround: true,
        dialogue: [
          'Crisp apples, fresh meadow greens, and warm loaves straight from Baker Talia’s hearth!',
          'Nothing beats the sound of the Market Square fountain on a sunny morning.',
        ],
      },
      {
        id: 'market_vendor_finn',
        name: 'Herbalist Bram',
        role: 'villager',
        spriteRow: 1,
        spriteId: 8,
        x: 35,
        y: 18,
        facing: 'down',
        lookAround: true,
        dialogue: [
          'Wildflower honey and dried orchard herbs—best remedies in Sunmeadow!',
        ],
      },
    ],
    signs: [
      { x: 28, y: 16, text: '✦ SUNMEADOW NOTICE BOARD ✦  • "Bounty: Sightings of Shadow Syndicate scouts near Blossom Orchard — report to Elder Maeve!"  • "Talia’s Hearth Bakery: Fresh Sunberry Tarts every dawn!"  • "Order Registry: Complete your Bonding Rite at the Guildhall to earn Initiate rank."' },
      { x: 29, y: 24, text: 'WAYSTONE PENINSULA — Attune to the Ancient Waystone Obelisk between Sunmeadow’s Twin Stone Bridges!' },
      { x: 39, y: 26, text: 'SOUTHEAST STONE BRIDGE — ▼ SOUTH: Sunmeadow Farmlands (Red Barn, Horse Paddock, Crops & Timber Yard) | ▶ EAST: Dewdrop Trail.' },
    ],
    pickups: [
      { id: 'village_free_cores', x: 33, y: 25, itemId: 'bind_core', quantity: 3 },
    ],
    clueSpots: [
      {
        id: 'clue_village_mooring',
        x: 20,
        y: 31,
        name: 'Weathered Mooring Stone',
        style: 'stone',
        dormantText:
          'An old weathered mooring stone sits half-sunk in the grass beside Sunmeadow’s riverbend. Faint initials are carved into its cap, though you aren’t sure what they mean yet.',
        completedText:
          'The hollow base of the mooring stone is empty now—you already retrieved the brass riddle tube hidden inside.',
      },
    ],
    encounters: [
      { speciesId: 'pipmouse', minLevel: 1, maxLevel: 1, weight: 26 },
      { speciesId: 'peepchick', minLevel: 1, maxLevel: 1, weight: 24 },
      { speciesId: 'cottontuft', minLevel: 1, maxLevel: 1, weight: 20 },
      { speciesId: 'twigsprout', minLevel: 1, maxLevel: 1, weight: 16 },
      { speciesId: 'fluffseed', minLevel: 1, maxLevel: 1, weight: 14 },
    ],
    waterEncounters: [
      { speciesId: 'puddletad', minLevel: 1, maxLevel: 2, weight: 45, minFishingLevel: 1 },
      { speciesId: 'dewsnail', minLevel: 1, maxLevel: 2, weight: 35, minFishingLevel: 1 },
      { speciesId: 'nibblefin', minLevel: 2, maxLevel: 3, weight: 20, minFishingLevel: 2 },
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
    name: 'Wildbound Guildhall',
    subtitle: 'Guildmaster Aldric’s Bonding Hall',
    width: w,
    height: h,
    battleBg: 'lab',
    isInterior: true,
    grid: g,
    warps: [
      { x: 6, y: 11, targetMap: 'sunmeadow_village', targetX: 26, targetY: 16, targetFacing: 'down' },
      { x: 7, y: 11, targetMap: 'sunmeadow_village', targetX: 27, targetY: 16, targetFacing: 'down' },
    ],
    npcs: [
      {
        id: 'prof_aldric',
        name: 'Guildmaster Aldric',
        role: 'professor',
        spriteRow: 1,
        spriteId: 13,
        x: 6,
        y: 3,
        facing: 'down',
        dialogue: [
          'Welcome to the Wildbound Guildhall, {name}. Today you take your first step into the Wildbound Order.',
          'Inspect the glowing Resonance Pedestals or speak with me to begin your Bonding Rite with Blazeling, Finspark, or Bramblet.',
        ],
      },
      {
        id: 'rival_kael',
        name: 'Kael',
        role: 'rival',
        spriteRow: 3,
        spriteId: 14,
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
      { x: 6, y: 11, targetMap: 'sunmeadow_village', targetX: 36, targetY: 16, targetFacing: 'down' },
      { x: 7, y: 11, targetMap: 'sunmeadow_village', targetX: 37, targetY: 16, targetFacing: 'down' },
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
      { x: 6, y: 11, targetMap: 'millbrook_town', targetX: 30, targetY: 11, targetFacing: 'down' },
      { x: 7, y: 11, targetMap: 'millbrook_town', targetX: 31, targetY: 11, targetFacing: 'down' },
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

  // Clean Merchant Shop floor — custom mahogany shop counter, Prism showcases & potion racks rendered in decorateInteriorProps!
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
      { x: 6, y: 11, targetMap: 'sunmeadow_village', targetX: 23, targetY: 22, targetFacing: 'down' },
      { x: 7, y: 11, targetMap: 'sunmeadow_village', targetX: 24, targetY: 22, targetFacing: 'down' },
    ],
    npcs: [
      {
        id: 'merchant_bram',
        name: 'Merchant Bram',
        role: 'merchant',
        spriteRow: 5,
        x: 6,
        y: 4,
        facing: 'down',
        dialogue: [
          'Welcome to the Outfitter Supply Shop! Stock up on Aether Prisms, Gilded Prisms, Healing Tonics, and Evolution Shards!',
        ],
        dialogueByRank: {
          unbound: [
            'Browsing before your Bonding Rite, {name}? Feel free to look around—you’ll need Prisms and Tonics once you’re sworn in!',
          ],
          initiate: [
            'Welcome, young Initiate! Stock up on Aether Prisms and Tonics—and bring me any mined Ore for quick Gold or a bigger Pack!',
          ],
          seeker: [
            'Seeker {name}! Business is booming since you cleared Sunlit Clearing. Let’s get your Pack outfitted for Whispering Woods!',
          ],
          binder: [
            'Binder {name}, always a pleasure! Check out the upgraded Packs and Evolution Shards if you’re heading into Rustcanyon!',
          ],
          vanguard: [
            'Vanguard {name} himself—err, yourself—shopping right here in Sunmeadow! Only my finest Obsidian Prisms and Hyper Elixirs for you!',
          ],
          warden: [
            'Warden {name}! My shop is honored whenever a full Warden steps through the door. Everything in stock is at your command!',
          ],
          grand_warden: [
            'Grand Warden {name}!! Having Solara’s Champion as a regular customer is the proudest boast in Sunmeadow!',
          ],
        },
      },
    ],
    signs: [],
    pickups: [],
    encounters: [],
  };
}

function buildRoute1(): GameMapDef {
  const w = 54, h = 44;
  const g = makeGrid(w, h, TILES.GRASS);
  const grassOnly = new Set<number>([TILES.GRASS]);

  // Natural wavy forest border (no rigid square frame!)
  paintOrganicBorder(g, TILES.TREE, 1.3);

  // Sculpt sweeping organic tall-grass meadows FIRST so winding trails & brooks carve naturally through them!
  carveOrganicBlob(g, 11, 35, 7.5, 4.2, TILES.TALL_GRASS_A, 1.1, grassOnly);
  carveOrganicBlob(g, 41, 35, 7.8, 4.2, TILES.TALL_GRASS_A, 2.4, grassOnly);
  carveOrganicBlob(g, 18, 31, 4.2, 2.4, TILES.TALL_GRASS_A, 3.2, grassOnly);
  carveOrganicBlob(g, 35, 31, 4.4, 2.5, TILES.TALL_GRASS_A, 4.1, grassOnly);
  carveOrganicBlob(g, 7, 17, 3.8, 3.6, TILES.TALL_GRASS_A, 5.5, grassOnly);
  carveOrganicBlob(g, 46, 17, 3.8, 3.6, TILES.TALL_GRASS_A, 6.2, grassOnly);
  carveOrganicBlob(g, 18, 15, 4.4, 3.0, TILES.TALL_GRASS_A, 7.1, grassOnly);
  carveOrganicBlob(g, 36, 15, 4.5, 3.0, TILES.TALL_GRASS_A, 8.3, grassOnly);
  carveOrganicBlob(g, 10, 6, 5.2, 2.6, TILES.TALL_GRASS_A, 9.4, grassOnly);
  carveOrganicBlob(g, 43, 6, 5.2, 2.6, TILES.TALL_GRASS_A, 10.6, grassOnly);

  // Gently curving Dewdrop Brook meandering across the southern meadow!
  carveWindingPath(
    g,
    [
      [2, 28],
      [12, 29],
      [26, 27],
      [40, 26],
      [51, 28],
    ],
    1.05,
    TILES.WATER_A,
  );

  // Terraced northern meadow cliff ridge with 3 carved stone staircases ascending toward Sunlit Clearing!
  buildCliffRidge(g, 10, 1, 4, w - 5, [
    [11, 13],
    [25, 28],
    [40, 42],
  ]);

  // Sweeping organic winding dirt trails connecting all 4 exits & scenic loops
  carveWindingPath(
    g,
    [
      [26.5, 42],
      [23.5, 35],
      [26.5, 29],
      [26.5, 21],
      [29.5, 15],
      [26.5, 11],
      [26.5, 1],
    ],
    1.55,
    TILES.DIRT,
  );
  // West & East cross-meadow trails to Blossom Orchard and Dewdrop Brook
  carveWindingPath(
    g,
    [
      [1, 22],
      [11, 21],
      [26.5, 21.5],
      [41, 21],
      [52, 22],
    ],
    1.35,
    TILES.DIRT,
  );
  // Scenic western & eastern curved loops
  carveWindingPath(
    g,
    [
      [12, 35],
      [11.5, 22],
      [12, 11],
      [12, 7],
      [26.5, 7],
    ],
    1.15,
    TILES.DIRT,
  );
  carveWindingPath(
    g,
    [
      [41, 35],
      [41, 21],
      [41, 11],
      [41, 7],
      [26.5, 7],
    ],
    1.15,
    TILES.DIRT,
  );

  // Re-assert crisp terraced cliff stairs & solid cliff walls where paths cross y=10
  buildCliffRidge(g, 10, 1, 4, w - 5, [
    [11, 13],
    [25, 28],
    [40, 42],
  ]);

  // Clean 4-tile N (Dewdrop Brook) and 3-tile W (Sunmeadow Village) / E (Sunlit Clearing) trail exit mouths!
  fillRect(g, 25, 0, 4, 3, TILES.DIRT);
  fillRect(g, 0, 21, 3, 3, TILES.DIRT);
  fillRect(g, w - 3, 21, 3, 3, TILES.DIRT);

  // Central Wayfarer Crossroads Cobblestone Plaza
  carveOrganicBlob(g, 26.5, 21.2, 4.2, 2.8, TILES.COBBLE, 4.2);

  // Three sturdy wooden footbridges spanning Dewdrop Brook cleanly!
  for (let y = 25; y <= 31; y++) {
    for (const [bx1, bx2] of [
      [10, 12],
      [25, 28],
      [40, 42],
    ]) {
      for (let x = bx1; x <= bx2; x++) {
        if (g[y]?.[x] === TILES.WATER_A) g[y][x] = TILES.BRIDGE;
      }
    }
  }

  // Natural scenic boulders, wildflower bushes, scattered oak clusters & trail fences
  g[37][20] = TILES.TREE;
  g[38][32] = TILES.TREE;
  g[24][17] = TILES.ROCK;
  g[24][34] = TILES.ROCK;
  g[14][22] = TILES.ROCK;
  g[18][22] = TILES.FLOWERS;
  g[18][31] = TILES.FLOWERS;
  g[34][20] = TILES.FLOWERS;
  g[35][30] = TILES.FLOWERS;
  g[8][23] = TILES.FLOWERS;
  g[8][30] = TILES.FLOWERS;

  // Helpful trail signposts
  g[40][24] = TILES.SIGN;
  g[19][22] = TILES.SIGN;
  g[3][24] = TILES.SIGN;

  return {
    id: 'route_1',
    name: 'Route 1: Dewdrop Trail',
    subtitle: 'Rolling Meadows & Brook Crossings',
    width: w,
    height: h,
    battleBg: 'meadow',
    isInterior: false,
    grid: g,
    warps: [
      // West -> Sunmeadow Valley (seamless eastern road edge!)
      { x: 0, y: 21, targetMap: 'sunmeadow_village', targetX: 52, targetY: 20, targetFacing: 'left' },
      { x: 0, y: 22, targetMap: 'sunmeadow_village', targetX: 52, targetY: 21, targetFacing: 'left' },
      { x: 0, y: 23, targetMap: 'sunmeadow_village', targetX: 52, targetY: 22, targetFacing: 'left' },
      // North -> Dewdrop Brook Hollow (matching Solara Atlas!)
      { x: 25, y: 0, targetMap: 'dewdrop_brook', targetX: 12, targetY: 22, targetFacing: 'up' },
      { x: 26, y: 0, targetMap: 'dewdrop_brook', targetX: 13, targetY: 22, targetFacing: 'up' },
      { x: 27, y: 0, targetMap: 'dewdrop_brook', targetX: 13, targetY: 22, targetFacing: 'up' },
      { x: 28, y: 0, targetMap: 'dewdrop_brook', targetX: 14, targetY: 22, targetFacing: 'up' },
      // East -> Sunlit Clearing Foothills (matching Solara Atlas!)
      { x: 53, y: 21, targetMap: 'sunlit_clearing', targetX: 1, targetY: 41, targetFacing: 'right' },
      { x: 53, y: 22, targetMap: 'sunlit_clearing', targetX: 1, targetY: 42, targetFacing: 'right' },
      { x: 53, y: 23, targetMap: 'sunlit_clearing', targetX: 1, targetY: 43, targetFacing: 'right' },
    ],
    npcs: [
      {
        id: 'trainer_pip',
        name: 'Squire Pip',
        role: 'trainer',
        spriteRow: 4,
        spriteId: 10,
        x: 24,
        y: 36,
        facing: 'left',
        patrolPath: [
          { x: 24, y: 36 },
          { x: 24, y: 33 },
          { x: 24, y: 36 },
        ],
        sightRange: 4,
        challengeChance: 0.72,
        dialogue: [
          'Whoa, another rookie Tamer! Did you feel the ground rumble before dawn? Even my Pipmouse has been super hyped to battle!',
        ],
        afterDefeatDialogue: [
          'Aw man, your partner hits hard! Try exploring the side paths at the crossroads up ahead—there’s a Blossom Orchard to the west and a Brook Hollow to the east!',
        ],
        rematchDialogue: [
          'Hey, you’re back on Dewdrop Trail! My Wildkins have been training—want a quick rematch?',
        ],
        trainerTeam: [{ speciesId: 'pipmouse', level: 1 }],
        rewardGold: 120,
      },
      {
        id: 'trainer_milo',
        name: 'Scout Milo',
        role: 'trainer',
        spriteRow: 4,
        spriteId: 4,
        x: 12,
        y: 24,
        facing: 'right',
        patrolPath: [
          { x: 12, y: 24 },
          { x: 12, y: 20 },
          { x: 12, y: 24 },
        ],
        sightRange: 4,
        challengeChance: 0.78,
        dialogue: [
          'Hey there! I just saw a shady guy in a crimson coat sneak west toward Blossom Orchard—let’s make sure your team is sharp first!',
        ],
        afterDefeatDialogue: [
          'Nice battle! If you head west into Blossom Orchard, stop by Elder Maeve’s cottage—she might need a hand!',
        ],
        rematchDialogue: [
          'Perfect timing! Pebblit and Zephyret were just begging for another round—let’s spar!',
        ],
        trainerTeam: [
          { speciesId: 'pebblit', level: 2 },
          { speciesId: 'zephyret', level: 3 },
        ],
        rewardGold: 220,
      },
      {
        id: 'trainer_fern',
        name: 'Botanist Fern',
        role: 'trainer',
        spriteRow: 2,
        spriteId: 8,
        x: 41,
        y: 16,
        facing: 'left',
        lookAround: true,
        sightRange: 4,
        challengeChance: 0.72,
        dialogue: [
          'Ever since that violet flash over Celestial Summit, the meadow Wildkins have been restless! Let me show you our woodland synergy!',
        ],
        afterDefeatDialogue: [
          'Splendidly fought! Climb the northern stone steps ahead to reach Sunlit Clearing, or explore Dewdrop Brook Hollow to the east.',
        ],
        rematchDialogue: [
          'Our paths cross again! Let’s see how much your meadow team has blossomed since last time!',
        ],
        trainerTeam: [
          { speciesId: 'dewgrub', level: 3 },
          { speciesId: 'twigsprout', level: 3 },
        ],
        rewardGold: 250,
      },
      {
        id: 'trainer_bren',
        name: 'Mountaineer Bren',
        role: 'trainer',
        spriteRow: 5,
        spriteId: 5,
        x: 18,
        y: 7,
        facing: 'down',
        patrolPath: [
          { x: 16, y: 7 },
          { x: 21, y: 7 },
        ],
        sightRange: 4,
        challengeChance: 0.68,
        dialogue: [
          'Nothing beats a brisk hike up the terraced northern ridge—though the Waystones up in Sunlit Clearing are humming louder than thunder! Ready to spar?',
        ],
        afterDefeatDialogue: [
          'Hah! Solid footwork! You’re definitely ready for the Sunlit Clearing—and don’t miss the Ranger Outpost tucked along its western knoll.',
        ],
        rematchDialogue: [
          'Still trekking these ridges? Let’s warm up with another sturdy spar!',
        ],
        trainerTeam: [
          { speciesId: 'loamworm', level: 3 },
          { speciesId: 'pebblite', level: 3 },
        ],
        rewardGold: 260,
      },
      {
        id: 'r1_villager_mara',
        name: 'Traveler Mara',
        role: 'villager',
        spriteRow: 2,
        spriteId: 11,
        x: 25,
        y: 21,
        facing: 'down',
        wanderRadius: 2,
        dialogue: [
          'This crossroads camp is my favorite resting spot! Take the western trail to visit Blossom Orchard and Elder Maeve’s cottage, or head east into Dewdrop Brook Hollow.',
          'Rumors say crimson-cloaked Syndicate scouts have been poking around Solara’s side glades ever since sunrise...',
        ],
        dialogueByRank: {
          initiate: [
            'Fresh off the Bonding Rite? Take the west fork to Blossom Orchard or the east fork to Dewdrop Brook Hollow before climbing north to Sunlit Clearing.',
            'Careful out there—crimson-cloaked Syndicate scouts have been skulking around the side glades since sunrise.',
          ],
          seeker: [
            'Word travels fast on the crossroads, Seeker {name}! Beating Vance up on the sanctuary terrace already has the local duelists talking!',
          ],
          binder: [
            'Binder {name}! Folks along the trail say you drove the Syndicate right out of Millbrook’s backyard. Safe roads ahead!',
          ],
          vanguard: [
            'I heard Syndicate scouts literally pack up camp when they hear Vanguard {name} is on the trail!',
          ],
          warden: [
            'Warden {name} passing through our humble crossroads! The Leylines feel steadier already.',
          ],
          grand_warden: [
            'Grand Warden {name}! I’ll tell every traveler who camps here that I spoke with the hero of Celestial Summit!',
          ],
        },
      },
      {
        id: 'r1_villager_toby',
        name: 'Riverfolk Toby',
        role: 'villager',
        spriteRow: 5,
        spriteId: 9,
        x: 33,
        y: 25,
        facing: 'down',
        lookAround: true,
        dialogue: [
          'The water in Dewdrop Brook winds straight down from the eastern hollow. If you want Water Wildkins like Puddletad, Dewsnail, or Nibblefin, check out Dewdrop Brook Hollow to the east!',
        ],
      },
    ],
    signs: [
      { x: 24, y: 40, text: 'ROUTE 1: DEWDROP TRAIL — Wild Pipmouse, Cottontuft, Peepchick, Cloverbug & Dewgrub inhabit the tall meadow grass.' },
      { x: 22, y: 19, text: 'CROSSROADS — ◀ WEST: Sunmeadow Village & Blossom Orchard | ▲ NORTH: Dewdrop Brook Hollow | ▶ EAST: Sunlit Clearing!' },
      { x: 24, y: 3, text: 'NORTH: DEWDROP BROOK HOLLOW — Sparkling creek, Old Angler Finn’s Cabin & Water Wildkins!' },
    ],
    pickups: [
      { id: 'r1_tonic', x: 46, y: 37, itemId: 'herb_tonic', quantity: 2 },
      { id: 'r1_prime_core', x: 7, y: 6, itemId: 'prime_core', quantity: 2 },
      { id: 'r1_bind_cores', x: 6, y: 37, itemId: 'bind_core', quantity: 3 },
      { id: 'r1_salve', x: 46, y: 6, itemId: 'purity_salve', quantity: 2 },
    ],
    oreNodes: [
      { id: 'r1_ore_1', x: 19, y: 24, tier: 'surface' },
      { id: 'r1_ore_2', x: 33, y: 23, tier: 'surface' },
    ],
    encounters: [
      { speciesId: 'pipmouse', minLevel: 1, maxLevel: 2, weight: 15 },
      { speciesId: 'cottontuft', minLevel: 1, maxLevel: 2, weight: 14 },
      { speciesId: 'peepchick', minLevel: 1, maxLevel: 2, weight: 13 },
      { speciesId: 'cloverbug', minLevel: 1, maxLevel: 3, weight: 12 },
      { speciesId: 'twigsprout', minLevel: 1, maxLevel: 2, weight: 11 },
      { speciesId: 'fluffseed', minLevel: 1, maxLevel: 2, weight: 10 },
      { speciesId: 'loamworm', minLevel: 1, maxLevel: 3, weight: 10 },
      { speciesId: 'dewgrub', minLevel: 1, maxLevel: 3, weight: 10 },
      { speciesId: 'zephyret', minLevel: 2, maxLevel: 3, weight: 8 },
      { speciesId: 'pebblit', minLevel: 2, maxLevel: 3, weight: 7 },
    ],
    waterEncounters: [
      { speciesId: 'puddletad', minLevel: 2, maxLevel: 3, weight: 36, minFishingLevel: 1 },
      { speciesId: 'dewsnail', minLevel: 2, maxLevel: 3, weight: 30, minFishingLevel: 1 },
      { speciesId: 'nibblefin', minLevel: 2, maxLevel: 4, weight: 24, minFishingLevel: 1 },
      { speciesId: 'mudhop', minLevel: 3, maxLevel: 4, weight: 12, minFishingLevel: 2 },
      { speciesId: 'rippup', minLevel: 3, maxLevel: 5, weight: 6, minFishingLevel: 3 },
    ],
  };
}

function buildSunmeadowOrchard(): GameMapDef {
  const w = 34, h = 28;
  const g = makeGrid(w, h, TILES.GRASS);

  // Outer woodland rim (north, east, south)
  fillRect(g, 0, 0, w, 2, TILES.TREE);
  fillRect(g, 0, h - 2, w, 2, TILES.TREE);
  fillRect(g, w - 2, 0, 2, h, TILES.TREE);

  // Sparkling western coastal ocean & headland inlets (matching the Atlas SW Blossom Headland!)
  fillRect(g, 0, 0, 2, h, TILES.WATER_A);
  fillRect(g, 2, 2, 1, 3, TILES.WATER_A);
  fillRect(g, 2, 20, 1, 8, TILES.WATER_A);
  fillRect(g, 3, 25, 2, 3, TILES.WATER_A);

  // Winding eastern orchard river curving north-to-south into a wide southern river mouth (shifted east for spacious hamlet!)
  for (let y = 0; y < h; y++) {
    const center =
      y < 7
        ? 27.5
        : y < 17
          ? 27.0 - Math.sin(((y - 7) / 10) * Math.PI) * 0.8
          : 27.0 - ((y - 17) / 11) * 1.6;
    const halfWidth = y >= 22 ? 2.5 : y >= 18 ? 1.9 : 1.4;
    for (let x = Math.floor(center - halfWidth); x <= Math.ceil(center + halfWidth); x++) {
      if (x >= 2 && x < w - 2) {
        g[y][x] = TILES.WATER_A;
      }
    }
  }

  // East exit back to Route 1 (x=32..33, y=13..15) & rustic wooden entrance bridge across the river!
  fillRect(g, 29, 13, 5, 3, TILES.DIRT);
  fillRect(g, 25, 13, 5, 3, TILES.BRIDGE);

  // Organic winding dirt lanes & spacious central Market Square (zero rigid square grid!)
  carveWindingPath(
    g,
    [
      [24, 14],
      [20, 14],
      [14, 14],
    ],
    1.45,
    TILES.DIRT,
  );
  carveOrganicBlob(g, 14, 14, 4.3, 3.0, TILES.COBBLE, 4.2);

  // Winding lane NW to Elder Maeve's Farmhouse
  carveWindingPath(
    g,
    [
      [12, 11],
      [11, 8],
      [10, 6],
    ],
    1.2,
    TILES.DIRT,
  );
  // Winding lane NE to Sapling Keeper's Cottage overlooking the river (generous green yard between house & plaza!)
  carveWindingPath(
    g,
    [
      [18, 12],
      [20, 10],
      [20, 7],
    ],
    1.15,
    TILES.DIRT,
  );
  // Winding lane SW to The Orchard Cider House & south dig clearing (13, 20)
  carveWindingPath(
    g,
    [
      [13, 17],
      [13, 20],
      [12, 22],
      [10, 22],
    ],
    1.2,
    TILES.DIRT,
  );
  // Winding west blossom grove trail to Ronan & (4, 15) Mossy Orchard Cairn
  carveWindingPath(
    g,
    [
      [9, 14],
      [7, 14],
      [5, 15],
      [4, 15],
    ],
    1.1,
    TILES.DIRT,
  );
  carveWindingPath(
    g,
    [
      [7, 14],
      [7, 10],
      [8, 7],
      [10, 6],
    ],
    1.05,
    TILES.DIRT,
  );

  // Cultivated organic wildflower & tall-grass Wildkin meadows nestled between the groves
  carveOrganicBlob(g, 16.0, 4.2, 2.3, 1.4, TILES.TALL_GRASS_A, 1.7);
  carveOrganicBlob(g, 4.8, 7.6, 1.6, 2.2, TILES.TALL_GRASS_A, 2.4);
  carveOrganicBlob(g, 20.5, 19.5, 2.7, 2.2, TILES.TALL_GRASS_A, 3.1);
  carveOrganicBlob(g, 5.8, 23.2, 2.0, 1.4, TILES.TALL_GRASS_A, 5.3);

  // Re-ensure key trails, clue spot (4,15), and dig spot (13,20) are crisp & walkable
  g[15][4] = TILES.DIRT;
  g[20][13] = TILES.DIRT;
  g[23][5] = TILES.TALL_GRASS_A;

  // 3 Well-Spaced, Staggered Atlas-Faithful Orchard Hamlet Buildings (plenty of breathing room!)
  // 1) NW Ridge: Hazel & Elder Maeve's Orchard Farmhouse (doors at x=10..11, y=5 -> orchard_cottage)
  fillRect(g, 8, 3, 5, 2, TILES.ROOF_RED);
  fillRect(g, 8, 5, 5, 1, TILES.WALL_WIN);
  g[5][10] = TILES.DOOR;
  g[5][11] = TILES.DOOR;
  fillRect(g, 9, 6, 3, 1, TILES.DIRT);

  // 2) NE Riverbank: Sapling Keeper's Cottage (3/4 front-left door at x=20, y=6 -> orchard_grower_cottage)
  fillRect(g, 19, 4, 5, 2, TILES.ROOF_GREEN);
  fillRect(g, 19, 6, 5, 1, TILES.WALL_WIN);
  g[6][20] = TILES.DOOR;
  fillRect(g, 19, 7, 3, 1, TILES.DIRT);

  // 3) SW Grove: The Orchard Cider House (3/4 front-right door at x=10, y=21 -> orchard_cider_house)
  fillRect(g, 7, 19, 5, 2, TILES.ROOF_RED);
  fillRect(g, 7, 21, 5, 1, TILES.WALL_WIN);
  g[21][10] = TILES.DOOR;
  fillRect(g, 9, 22, 3, 1, TILES.DIRT);

  // Rustic wooden bridgehead railings, wildflowers & welcome sign
  g[12][29] = TILES.SIGN;
  g[12][30] = TILES.FENCE;
  g[16][29] = TILES.FENCE;
  g[16][30] = TILES.FENCE;
  g[11][11] = TILES.FLOWERS;
  g[11][17] = TILES.FLOWERS;
  g[17][11] = TILES.FLOWERS;
  g[17][17] = TILES.FLOWERS;
  g[12][22] = TILES.FLOWERS;
  g[16][22] = TILES.FLOWERS;

  return {
    id: 'sunmeadow_orchard',
    name: 'Blossom Orchard',
    subtitle: 'West of Sunmeadow Village · Riverbank Hamlet & Orchard',
    width: w,
    height: h,
    battleBg: 'meadow',
    weather: 'pollen',
    isInterior: false,
    grid: g,
    warps: [
      // East exit -> West Meadow Lane (scenic country route leading straight East to Sunmeadow Village!)
      { x: 33, y: 13, targetMap: 'orchard_trail', targetX: 1, targetY: 9, targetFacing: 'right' },
      { x: 33, y: 14, targetMap: 'orchard_trail', targetX: 1, targetY: 10, targetFacing: 'right' },
      { x: 33, y: 15, targetMap: 'orchard_trail', targetX: 1, targetY: 11, targetFacing: 'right' },
      { x: 10, y: 5, targetMap: 'orchard_cottage', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 11, y: 5, targetMap: 'orchard_cottage', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 20, y: 6, targetMap: 'orchard_grower_cottage', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 10, y: 21, targetMap: 'orchard_cider_house', targetX: 6, targetY: 10, targetFacing: 'up' },
    ],
    npcs: [
      {
        id: 'orchard_keeper',
        name: 'Orchardist Hazel',
        role: 'villager',
        spriteRow: 2,
        spriteId: 8,
        x: 16,
        y: 15,
        facing: 'left',
        wanderRadius: 1,
        dialogue: [
          'Welcome across the river to Blossom Orchard! Elder Maeve is inside the northwest farmhouse right now—she’s terribly rattled after a red-cloaked stranger ran past the orchard groves!',
        ],
        afterDefeatedTrainerDialogue: {
          trainerId: 'syndicate_ronan',
          lines: [
            'I saw that whole battle from the plaza, {name}—you sent that red-cloaked Syndicate scout running for the hills!',
            'Thank you for protecting Blossom Orchard! Stop inside Elder Maeve’s farmhouse up the northwest lane—she’ll want to thank you personally!',
          ],
        },
      },
      {
        id: 'orchard_merchant_pippin',
        name: 'Orchardist Pippin',
        role: 'merchant',
        spriteRow: 4,
        spriteId: 5,
        x: 14,
        y: 12,
        facing: 'down',
        dialogue: [
          'Fresh-picked Sunapples, Blossom Peaches, and Golden Pears! Equip them on your Wildkins in your Pack—they’ll eat them automatically in battle when low on HP!',
        ],
      },
      {
        id: 'orchard_mushroom_fern',
        name: 'Mycologist Fern',
        role: 'merchant',
        spriteRow: 2,
        spriteId: 7,
        x: 10,
        y: 14,
        facing: 'right',
        dialogue: [
          'Welcome to my Mushroom Stand! Equip a rare Woodland Mushroom on your Wildkin before a tough fight—they’ll eat it at battle start for a whole-battle Speed, Defense, Attack, or Crit boost!',
          'You can also sell any wild mushrooms you forage in shady woodland corners right here for Gold!',
        ],
      },
      {
        id: 'syndicate_ronan',
        name: 'Syndicate Scout Ronan',
        role: 'trainer',
        spriteRow: 3,
        spriteId: 12,
        x: 7,
        y: 10,
        facing: 'down',
        patrolPath: [
          { x: 7, y: 8 },
          { x: 7, y: 12 },
        ],
        sightRange: 4,
        challengeChance: 0.9,
        dialogue: [
          'Tch! One of Aldric’s little Sunmeadow brats tracked me all the way across the orchard bridge?!',
          'Commander Vex ordered us to collect every Sunpetal Lens before the Wardens catch on—you’re not taking it back without a fight!',
        ],
        afterDefeatDialogue: [
          'Gah!! Take the stupid Sunpetal Lens back to the old woman! The Syndicate already has scouts moving on Sunlit Clearing and Whispering Woods—you’ll never catch Commander Vex!',
        ],
        rematchDialogue: [
          'Still patrolling this orchard, Wayfarer? Fine—let’s settle the score for the Syndicate of Cinders!',
        ],
        trainerTeam: [
          { speciesId: 'duskimp', level: 3 },
          { speciesId: 'pebblit', level: 4 },
        ],
        rewardGold: 340,
      },
      {
        id: 'trainer_claire',
        name: 'Herbalist Claire',
        role: 'trainer',
        spriteRow: 2,
        spriteId: 2,
        x: 20,
        y: 18,
        facing: 'left',
        lookAround: true,
        sightRange: 4,
        challengeChance: 0.72,
        dialogue: [
          'Nothing like a sunny riverside orchard picnic—though that red-cloaked guy near the northwest grove gave me the creeps! Let’s lift the mood with a battle!',
        ],
        afterDefeatDialogue: [
          'That was so fun! Don’t forget to step inside Elder Maeve’s farmhouse up the northwest lane!',
        ],
        afterDefeatedTrainerDialogue: {
          trainerId: 'syndicate_ronan',
          lines: [
            'Whoa, {name}, I can’t believe you actually drove that Syndicate creep right out of the orchard!',
            'He bolted straight past the blossom trees without even looking back—you and your Wildkins have serious talent!',
          ],
        },
        rematchDialogue: [
          'Back for another orchard picnic battle? My fluffy team is rested and ready!',
        ],
        trainerTeam: [
          { speciesId: 'cottontuft', level: 3 },
          { speciesId: 'fluffseed', level: 3 },
        ],
        rewardGold: 240,
      },
      {
        id: 'trainer_theo',
        name: 'Forager Theo',
        role: 'trainer',
        spriteRow: 4,
        spriteId: 4,
        x: 16,
        y: 23,
        facing: 'left',
        patrolPath: [
          { x: 15, y: 23 },
          { x: 19, y: 23 },
        ],
        sightRange: 4,
        challengeChance: 0.7,
        dialogue: [
          'I’ve been collecting Cloverbug and Dustmoth specimens by the Cider House all morning! Wanna see how strong they are?',
        ],
        afterDefeatedTrainerDialogue: {
          trainerId: 'syndicate_ronan',
          lines: [
            'Word travels fast around Blossom Orchard, {name}! Everyone’s talking about how you routed that Shadow Syndicate scout up by the farmhouse!',
            'The whole hamlet feels peaceful again thanks to you!',
          ],
        },
        afterDefeatDialogue: [
          'Whoa, nicely battled! Check the coastal headland and northern riverbank for dropped supplies.',
        ],
        rematchDialogue: [
          'Hey, want to see how my orchard bugs have grown since our last match?',
        ],
        trainerTeam: [
          { speciesId: 'cloverbug', level: 3 },
          { speciesId: 'dewgrub', level: 3 },
          { speciesId: 'dustmoth', level: 4 },
        ],
        rewardGold: 280,
      },
    ],
    signs: [
      { x: 29, y: 12, text: 'SUNMEADOW BLOSSOM ORCHARD — Riverbank hamlet, cider press & western blossom headland. ▶ EAST: Sunmeadow Village.' },
    ],
    pickups: [
      { id: 'orchard_super_tonic', x: 5, y: 23, itemId: 'super_tonic', quantity: 2 },
      { id: 'orchard_prime_cores', x: 23, y: 10, itemId: 'prime_core', quantity: 2 },
    ],
    clueSpots: [
      {
        id: 'clue_orchard_cairn',
        x: 4,
        y: 15,
        name: 'Mossy Orchard Cairn',
        style: 'cairn',
        dormantText:
          'A neat little stack of mossy orchard stones rests along the western coastal headland. Without a clue, you see no reason to disturb it.',
        completedText:
          'You already lifted the capstone here and recovered the tarnished brass key and Brookside Cipher.',
      },
    ],
    encounters: [
      { speciesId: 'cottontuft', minLevel: 2, maxLevel: 3, weight: 15 },
      { speciesId: 'fluffseed', minLevel: 2, maxLevel: 3, weight: 14 },
      { speciesId: 'peepchick', minLevel: 2, maxLevel: 3, weight: 12 },
      { speciesId: 'cloverbug', minLevel: 2, maxLevel: 4, weight: 12 },
      { speciesId: 'twigsprout', minLevel: 2, maxLevel: 3, weight: 11 },
      { speciesId: 'dewgrub', minLevel: 2, maxLevel: 4, weight: 10 },
      { speciesId: 'dustmoth', minLevel: 2, maxLevel: 4, weight: 10 },
      { speciesId: 'acornip', minLevel: 2, maxLevel: 4, weight: 9 },
      { speciesId: 'zephyret', minLevel: 2, maxLevel: 4, weight: 7 },
      { speciesId: 'sparkit', minLevel: 3, maxLevel: 4, weight: 4 },
    ],
    waterEncounters: [
      { speciesId: 'puddletad', minLevel: 2, maxLevel: 4, weight: 32, minFishingLevel: 1 },
      { speciesId: 'nibblefin', minLevel: 2, maxLevel: 4, weight: 32, minFishingLevel: 1 },
      { speciesId: 'mudhop', minLevel: 3, maxLevel: 5, weight: 20, minFishingLevel: 2 },
      { speciesId: 'creeknewt', minLevel: 3, maxLevel: 5, weight: 16, minFishingLevel: 3 },
    ],
  };
}

function buildOrchardCiderHouse(): GameMapDef {
  return buildCozyInterior({
    id: 'orchard_cider_house',
    name: 'Orchard Cider House',
    subtitle: 'Blossom Orchard · Pressing Barn & Cellar',
    floorTile: TILES.FLOOR_WOOD,
    returnMap: 'sunmeadow_orchard',
    returnX: 10,
    returnY: 22,
    npcs: [
      {
        id: 'cidermaker_bramwell',
        name: 'Cidermaker Bramwell',
        role: 'villager',
        spriteRow: 4,
        spriteId: 5,
        x: 5,
        y: 5,
        facing: 'down',
        dialogue: [
          'Smell that sweet spiced apple press? Every barrel of Sunmeadow Cider starts right here in Blossom Orchard!',
          'Try shaking the pink blossom trees outside—with a bit of Harvesting skill, you can shake loose Crisp Sunapples, Blossom Peaches, and even Golden Pears!',
        ],
      },
      {
        id: 'cider_apprentice_mira',
        name: 'Press-Hand Calla',
        role: 'villager',
        spriteRow: 2,
        spriteId: 9,
        x: 9,
        y: 6,
        facing: 'left',
        dialogue: [
          'Orchardist Pippin out at the Fruit Stand will buy any extra fruit you harvest from the groves—or you can equip them on your Wildkins in your Pack!',
        ],
      },
      {
        id: 'cider_pet_cottontuft',
        name: 'Puff (Barn Pet)',
        role: 'villager',
        spriteRow: 2,
        petSpeciesId: 'cottontuft',
        x: 3,
        y: 8,
        facing: 'right',
        dialogue: ['Puff sniffs a basket of warm apples and lets out a cozy chirp!'],
      },
    ],
  });
}

function buildOrchardGrowerCottage(): GameMapDef {
  return buildCozyInterior({
    id: 'orchard_grower_cottage',
    name: 'Sapling Keeper’s Cottage',
    subtitle: 'Blossom Orchard · Tree Nursery Home',
    floorTile: TILES.FLOOR_WOOD,
    returnMap: 'sunmeadow_orchard',
    returnX: 20,
    returnY: 7,
    npcs: [
      {
        id: 'sapling_keeper_alder',
        name: 'Sapling Keeper Alder',
        role: 'villager',
        spriteRow: 1,
        spriteId: 3,
        x: 6,
        y: 5,
        facing: 'down',
        dialogue: [
          'Every fruit tree in this hamlet started as one of those staked saplings out front! Takes patience and a steady hand to master the craft of Harvesting.',
          'Once your Harvesting skill grows sharper, you’ll be able to gather Sweet Blossom Peaches, Golden Pears—and legends say true master harvesters can even shake loose a Sovereign Starfruit!',
        ],
      },
      {
        id: 'grower_kid_tobi',
        name: 'Little Tobi',
        role: 'villager',
        spriteRow: 0,
        spriteId: 4,
        x: 9,
        y: 7,
        facing: 'left',
        dialogue: [
          'I watched a sparkling Starlight Wildkin glide right over our orchard roof last night! My dad says they love the blossom petals!',
        ],
      },
      {
        id: 'grower_pet_fluffseed',
        name: 'Sprout (House Pet)',
        role: 'villager',
        spriteRow: 2,
        petSpeciesId: 'fluffseed',
        x: 4,
        y: 8,
        facing: 'right',
        dialogue: ['Sprout wiggles its tiny leaf-ears happily beside the hearth!'],
      },
    ],
  });
}

function buildDewdropBrook(): GameMapDef {
  const w = 28, h = 24;
  const g = makeGrid(w, h, TILES.GRASS);

  fillRect(g, 0, 0, w, 2, TILES.TREE);
  fillRect(g, 0, h - 2, w, 2, TILES.TREE);
  fillRect(g, 0, 0, 2, h, TILES.TREE);
  fillRect(g, w - 2, 0, 2, h, TILES.TREE);

  // South entrance from Route 1: Dewdrop Trail (matching the Solara Atlas!)
  fillRect(g, 12, 19, 3, 5, TILES.DIRT);

  // Brookside trails
  fillRect(g, 2, 11, 20, 3, TILES.DIRT);
  fillRect(g, 6, 5, 3, 14, TILES.DIRT);
  fillRect(g, 17, 5, 3, 14, TILES.DIRT);
  fillRect(g, 6, 6, 14, 2, TILES.DIRT);
  fillRect(g, 6, 17, 14, 2, TILES.DIRT);

  // Sparkling Dewdrop Creek & Eastern Pool with 3 wooden bridges (leaving south approach open!)
  fillRect(g, 12, 2, 3, 18, TILES.WATER_A);
  fillRect(g, 22, 15, 4, 6, TILES.WATER_A);
  fillRect(g, 12, 6, 3, 2, TILES.BRIDGE);
  fillRect(g, 12, 11, 3, 3, TILES.BRIDGE);
  fillRect(g, 12, 17, 3, 3, TILES.BRIDGE);
  fillRect(g, 12, 20, 3, 4, TILES.DIRT);

  // Old Angler Finn's Brookside Cabin (North-West bank: centered 2-tile doorway at x=8..9, y=4!)
  fillRect(g, 6, 2, 5, 2, TILES.ROOF_BLUE);
  fillRect(g, 6, 4, 5, 1, TILES.WALL_WIN);
  g[4][8] = TILES.DOOR;
  g[4][9] = TILES.DOOR;

  // Tall grass along damp creek banks
  fillRect(g, 3, 3, 2, 7, TILES.TALL_GRASS_A);
  fillRect(g, 3, 15, 2, 6, TILES.TALL_GRASS_A);
  fillRect(g, 6, 19, 5, 3, TILES.TALL_GRASS_A);
  fillRect(g, 20, 4, 5, 6, TILES.TALL_GRASS_A);
  fillRect(g, 16, 19, 5, 3, TILES.TALL_GRASS_A);

  g[10][4] = TILES.SIGN;
  g[9][10] = TILES.ROCK; g[15][16] = TILES.ROCK;
  g[10][18] = TILES.FLOWERS; g[14][18] = TILES.FLOWERS;

  return {
    id: 'dewdrop_brook',
    name: 'Dewdrop Brook Hollow',
    subtitle: 'North of Dewdrop Trail · Sparkling Creek',
    width: w,
    height: h,
    battleBg: 'meadow',
    weather: 'pollen',
    isInterior: false,
    grid: g,
    warps: [
      { x: 12, y: 23, targetMap: 'route_1', targetX: 25, targetY: 1, targetFacing: 'down' },
      { x: 13, y: 23, targetMap: 'route_1', targetX: 26, targetY: 1, targetFacing: 'down' },
      { x: 14, y: 23, targetMap: 'route_1', targetX: 27, targetY: 1, targetFacing: 'down' },
      { x: 8, y: 4, targetMap: 'brook_cabin', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 9, y: 4, targetMap: 'brook_cabin', targetX: 7, targetY: 10, targetFacing: 'up' },
    ],
    npcs: [
      {
        id: 'brook_traveler',
        name: 'Trailhand Sam',
        role: 'villager',
        spriteRow: 4,
        spriteId: 10,
        x: 10,
        y: 11,
        facing: 'right',
        lookAround: true,
        dialogue: [
          'Old Angler Finn is inside his blue-roofed riverside cabin just northwest of here—he dropped his Brass Fishing Reel out in the hollow and is rewarding whoever finds it with a real Fishing Rod!',
        ],
      },
      {
        id: 'trainer_wade',
        name: 'Angler Wade',
        role: 'trainer',
        spriteRow: 5,
        spriteId: 9,
        x: 18,
        y: 13,
        facing: 'left',
        patrolPath: [
          { x: 18, y: 11 },
          { x: 18, y: 15 },
        ],
        sightRange: 4,
        challengeChance: 0.75,
        dialogue: [
          'You crossed the bridge onto my fishing bank! Ever since the sky shook last night, the creek Water Wildkins have been biting nonstop—let’s battle!',
        ],
        afterDefeatDialogue: [
          'Splash-tastic battle! Water and Earth types make a great balance early on.',
        ],
        rematchDialogue: [
          'The fish aren’t biting right now—how about a rematch by the brook instead?',
        ],
        trainerTeam: [
          { speciesId: 'puddletad', level: 3 },
          { speciesId: 'dewsnail', level: 3 },
        ],
        rewardGold: 250,
      },
      {
        id: 'trainer_cora',
        name: 'Scout Cora',
        role: 'trainer',
        spriteRow: 2,
        spriteId: 11,
        x: 17,
        y: 6,
        facing: 'left',
        lookAround: true,
        sightRange: 4,
        challengeChance: 0.7,
        dialogue: [
          'I just bound a feisty Nibblefin right here in the hollow! Care to test your skills?',
        ],
        afterDefeatDialogue: [
          'Whoa, your strategy is crisp! You’re going to breeze through Sunlit Clearing.',
        ],
        rematchDialogue: [
          'Hey! Ready for another brookside clash? Nibblefin is fired up!',
        ],
        trainerTeam: [
          { speciesId: 'pebblite', level: 3 },
          { speciesId: 'nibblefin', level: 4 },
        ],
        rewardGold: 270,
      },
    ],
    signs: [
      { x: 4, y: 10, text: 'DEWDROP BROOK HOLLOW — Home to Puddletad, Dewsnail, Pebblite & brookside Nibblefin. Visit Angler Finn’s cabin to the north!' },
    ],
    pickups: [
      { id: 'brook_bind_cores', x: 23, y: 5, itemId: 'bind_core', quantity: 4 },
      { id: 'brook_herb_tonics', x: 7, y: 20, itemId: 'herb_tonic', quantity: 3 },
      { id: 'brook_lucky_lure', x: 19, y: 20, itemId: 'prime_core', quantity: 1 },
    ],
    oreNodes: [
      { id: 'brook_ore_1', x: 9, y: 9, tier: 'surface' },
      { id: 'brook_ore_2', x: 15, y: 15, tier: 'surface' },
    ],
    clueSpots: [
      {
        id: 'clue_brook_lockbox',
        x: 21,
        y: 16,
        name: 'Mossy Bank Lockbox',
        style: 'lockbox',
        dormantText:
          'A heavy iron-banded lockbox is half-buried in the quiet moss bank beside the eastern pool. Its brass keyhole is sealed tight—you’d need the matching key and cipher to open it.',
        completedText:
          'The weathered Wayfarer lockbox stands unlatched and empty beside the sparkling pool.',
      },
    ],
    encounters: [
      { speciesId: 'puddletad', minLevel: 2, maxLevel: 4, weight: 15 },
      { speciesId: 'dewsnail', minLevel: 2, maxLevel: 4, weight: 14 },
      { speciesId: 'pipmouse', minLevel: 2, maxLevel: 3, weight: 13 },
      { speciesId: 'loamworm', minLevel: 2, maxLevel: 3, weight: 12 },
      { speciesId: 'dewgrub', minLevel: 2, maxLevel: 3, weight: 11 },
      { speciesId: 'pebblite', minLevel: 2, maxLevel: 4, weight: 11 },
      { speciesId: 'pebblit', minLevel: 2, maxLevel: 4, weight: 10 },
      { speciesId: 'nibblefin', minLevel: 2, maxLevel: 4, weight: 9 },
      { speciesId: 'mudhop', minLevel: 3, maxLevel: 4, weight: 5 },
    ],
    waterEncounters: [
      { speciesId: 'puddletad', minLevel: 2, maxLevel: 4, weight: 30, minFishingLevel: 1 },
      { speciesId: 'nibblefin', minLevel: 2, maxLevel: 4, weight: 32, minFishingLevel: 1 },
      { speciesId: 'dewsnail', minLevel: 2, maxLevel: 4, weight: 22, minFishingLevel: 1 },
      { speciesId: 'mudhop', minLevel: 3, maxLevel: 5, weight: 16, minFishingLevel: 2 },
      { speciesId: 'rippup', minLevel: 4, maxLevel: 5, weight: 10, minFishingLevel: 3 },
      { speciesId: 'creeknewt', minLevel: 4, maxLevel: 6, weight: 8, minFishingLevel: 4 },
    ],
  };
}

function buildSunlitClearing(): GameMapDef {
  const w = 56, h = 48;
  const g = makeGrid(w, h, TILES.GRASS);
  const openGrass = new Set<number>([TILES.GRASS, TILES.MOSS_FLOOR]);

  // Natural wavy alpine pine perimeter
  paintOrganicBorder(g, TILES.PINE, 3.7);

  // Lush mossy woodland pockets across the upper sanctuary & eastern hollow approach
  carveOrganicBlob(g, 27.5, 13.5, 13, 6.5, TILES.MOSS_FLOOR, 2.1, openGrass);
  carveOrganicBlob(g, 45, 29, 8, 6, TILES.MOSS_FLOOR, 4.3, openGrass);

  // Irregular organic tall-grass meadows nestled naturally across foothills & upper glades
  carveOrganicBlob(g, 13, 42, 7.2, 3.6, TILES.TALL_GRASS_A, 1.5, openGrass);
  carveOrganicBlob(g, 42, 42, 7.2, 3.6, TILES.TALL_GRASS_A, 2.6, openGrass);
  carveOrganicBlob(g, 17, 34, 4.8, 2.8, TILES.TALL_GRASS_A, 3.4, openGrass);
  carveOrganicBlob(g, 41, 33, 5.2, 3.2, TILES.TALL_GRASS_A, 4.7, openGrass);
  carveOrganicBlob(g, 8, 14, 4.5, 3.4, TILES.TALL_GRASS_A, 5.2, openGrass);
  carveOrganicBlob(g, 48, 22, 4.2, 3.0, TILES.TALL_GRASS_A, 6.3, openGrass);
  carveOrganicBlob(g, 17, 7, 5.0, 2.6, TILES.TALL_GRASS_A, 7.4, openGrass);
  carveOrganicBlob(g, 39, 7, 5.0, 2.6, TILES.TALL_GRASS_A, 8.5, openGrass);

  // Sparkling curved foothill brook meandering across the lower valley!
  carveWindingPath(
    g,
    [
      [3, 36],
      [15, 38],
      [27.5, 38.5],
      [39, 37],
      [52, 39],
    ],
    1.05,
    TILES.WATER_A,
  );

  // Serene Western & Upper-East Reflection Pools (organic oval ponds!)
  carveOrganicBlob(g, 8, 33, 2.8, 2.2, TILES.WATER_A, 1.8);
  carveOrganicBlob(g, 46, 14, 3.0, 2.3, TILES.WATER_A, 2.9);

  // Winding trails across lower foothills, Ranger Outpost knoll, cavern & hollow forks, and up to the Elevated Sanctuary!
  carveWindingPath(
    g,
    [
      [27.5, 46],
      [25.5, 41],
      [27.5, 35],
      [27.5, 27],
      [27.5, 19],
      [27.5, 12],
      [27.5, 1],
    ],
    1.55,
    TILES.DIRT,
  );
  // West fork leads straight into the east-facing Glimmerstone Cavern mountain entrance; East fork leads to Elder Moss Hollow
  carveWindingPath(
    g,
    [
      [5, 27],
      [11, 27],
      [18, 27],
      [27.5, 27],
      [39, 27],
      [54, 27],
    ],
    1.35,
    TILES.DIRT,
  );
  // Scenic foothill loops & upper terrace side approaches
  carveWindingPath(
    g,
    [
      [11, 27],
      [11, 18],
      [11, 13],
      [21, 13],
    ],
    1.15,
    TILES.DIRT,
  );
  carveWindingPath(
    g,
    [
      [44, 27],
      [44, 18],
      [40, 14],
      [34, 13],
    ],
    1.15,
    TILES.DIRT,
  );

  // GRAND TERRACED CLIFF RIDGE separating the Foothills from Warden Vance's Elevated Waystone Sanctuary!
  // Starts at x=8 so it joins seamlessly into the towering western granite mountain range!
  buildCliffRidge(g, 20, 2, 8, w - 5, [
    [10, 12],
    [26, 29],
    [43, 45],
  ]);

  // Clean North (Whispering Woods), East (Elder Moss Hollow), and West Foothill (Route 1: Dewdrop Trail) exit mouths!
  fillRect(g, 26, 0, 4, 3, TILES.DIRT);
  fillRect(g, w - 3, 26, 3, 3, TILES.DIRT);
  // West foothill trail connecting Route 1 (west) cleanly into the main valley road!
  carveWindingPath(
    g,
    [
      [1, 42],
      [12, 42],
      [25.5, 41],
    ],
    1.4,
    TILES.DIRT,
  );
  fillRect(g, 0, 41, 4, 3, TILES.DIRT);

  // Clean sunlit dirt road apron running straight west into the east-facing Glimmerstone Cavern mountain mouth!
  fillRect(g, 5, 26, 5, 3, TILES.DIRT);
  // Dense natural pine forest blending the towering western mountain seamlessly into the upper & lower horizon
  fillRect(g, 0, 12, 7, 4, TILES.PINE);
  fillRect(g, 0, 32, 6, 4, TILES.PINE);

  // Sturdy wooden footbridge crossing the foothill brook
  for (let y = 36; y <= 41; y++) {
    for (let x = 25; x <= 29; x++) {
      if (g[y]?.[x] === TILES.WATER_A) g[y][x] = TILES.BRIDGE;
    }
  }

  // Elevated Sunlit Waystone Sanctuary Terrace (grand circular weathered cobblestone ring + mossy trial core!)
  carveOrganicBlob(g, 27.5, 13.5, 7.2, 4.4, TILES.COBBLE, 5.1);
  carveOrganicBlob(g, 27.5, 13.5, 4.6, 2.8, TILES.MOSS_FLOOR, 5.2);

  // Single Iconic Ancient Waystone Obelisk centered dead-on the Elevated Sanctuary Platform!
  g[13][27] = TILES.WAYSTONE;

  // Waystone Ranger Outpost Cabin nestled peacefully on its own mid-west grassy knoll (door at x=14..15, y=25!)
  fillRect(g, 11, 22, 7, 5, TILES.GRASS);
  fillRect(g, 12, 23, 5, 2, TILES.ROOF_GREEN);
  fillRect(g, 12, 25, 5, 1, TILES.WALL_WIN);
  g[25][14] = TILES.DOOR;
  g[25][15] = TILES.DOOR;
  fillRect(g, 14, 26, 2, 2, TILES.DIRT);
  fillRect(g, 11, 26, 2, 1, TILES.FENCE);
  fillRect(g, 17, 26, 2, 1, TILES.FENCE);

  // Natural mossy boulders, wildflower bushes & trail signposts
  g[35][20] = TILES.ROCK;
  g[35][35] = TILES.ROCK;
  g[16][18] = TILES.ROCK;
  g[16][37] = TILES.ROCK;
  g[18][24] = TILES.FLOWERS;
  g[18][31] = TILES.FLOWERS;
  g[10][26] = TILES.FLOWERS;
  g[10][29] = TILES.FLOWERS;
  g[26][18] = TILES.FLOWERS;
  g[34][25] = TILES.FLOWERS;
  g[43][25] = TILES.SIGN;
  g[25][50] = TILES.SIGN;
  g[25][9] = TILES.SIGN;

  return {
    id: 'sunlit_clearing',
    name: 'Sunlit Clearing',
    subtitle: 'Foothills & Elevated Waystone Sanctuary',
    width: w,
    height: h,
    battleBg: 'clearing',
    weather: 'fireflies',
    isInterior: false,
    ambientTint: 0x0b2a2f,
    grid: g,
    warps: [
      // West foothill road -> Route 1: Dewdrop Trail (matching the Solara Atlas!)
      { x: 0, y: 41, targetMap: 'route_1', targetX: 52, targetY: 21, targetFacing: 'left' },
      { x: 0, y: 42, targetMap: 'route_1', targetX: 52, targetY: 22, targetFacing: 'left' },
      { x: 0, y: 43, targetMap: 'route_1', targetX: 52, targetY: 23, targetFacing: 'left' },
      { x: 26, y: 0, targetMap: 'whispering_woods', targetX: 25, targetY: 42, targetFacing: 'up' },
      { x: 27, y: 0, targetMap: 'whispering_woods', targetX: 26, targetY: 42, targetFacing: 'up' },
      { x: 28, y: 0, targetMap: 'whispering_woods', targetX: 27, targetY: 42, targetFacing: 'up' },
      { x: 29, y: 0, targetMap: 'whispering_woods', targetX: 28, targetY: 42, targetFacing: 'up' },
      { x: 5, y: 26, targetMap: 'glimmer_cavern', targetX: 43, targetY: 16, targetFacing: 'left' },
      { x: 5, y: 27, targetMap: 'glimmer_cavern', targetX: 43, targetY: 17, targetFacing: 'left' },
      { x: 5, y: 28, targetMap: 'glimmer_cavern', targetX: 43, targetY: 18, targetFacing: 'left' },
      { x: 6, y: 26, targetMap: 'glimmer_cavern', targetX: 43, targetY: 16, targetFacing: 'left' },
      { x: 6, y: 27, targetMap: 'glimmer_cavern', targetX: 43, targetY: 17, targetFacing: 'left' },
      { x: 55, y: 26, targetMap: 'elder_grove', targetX: 2, targetY: 14, targetFacing: 'right' },
      { x: 55, y: 27, targetMap: 'elder_grove', targetX: 2, targetY: 15, targetFacing: 'right' },
      { x: 55, y: 28, targetMap: 'elder_grove', targetX: 2, targetY: 16, targetFacing: 'right' },
      { x: 14, y: 25, targetMap: 'clearing_outpost', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 15, y: 25, targetMap: 'clearing_outpost', targetX: 7, targetY: 10, targetFacing: 'up' },
    ],
    npcs: [
      {
        id: 'rival_kael_clearing',
        name: 'Kael',
        role: 'rival',
        spriteRow: 3,
        spriteId: 14,
        x: 27,
        y: 5,
        facing: 'down',
        lookAround: true,
        challengeChance: 0,
        cutsceneId: 'chapter2_kael_clearing',
        dialogue: [
          'Ready for our clearing rematch?! Don’t hold back—let’s see who’s stronger!',
        ],
        afterDefeatDialogue: [
          'Whoa, alright—you’re keeping pace with me! I’m heading north into Whispering Woods to see where those Syndicate scouts went. Catch up if you can!',
        ],
        trainerTeam: [
          { speciesId: 'zephyret', level: 4 },
          { speciesId: 'finspark', level: 5 },
        ],
        rewardGold: 420,
      },
      {
        id: 'warden_vance',
        name: 'Warden Apprentice Vance',
        role: 'warden',
        spriteRow: 3,
        spriteId: 15,
        x: 27,
        y: 15,
        facing: 'down',
        challengeChance: 0,
        dialogue: [
          'Hold there, Wayfarer—this Waystone hasn’t surged like this since the old tremor, and Syndicate scouts were just spotted slipping north into Whispering Woods.',
          'Before I can unlock the northern Waystone Barrier for you, I have to know you can survive what’s waiting past these pines. Show me your full strength for the Sunmeadow Gale Sigil!',
        ],
        afterDefeatDialogue: [
          'You actually brought down my entire Trial team... Guildmaster Aldric wasn’t exaggerating about you! The Waystones north of here are destabilizing fast, and Kael already ran ahead into Whispering Woods alone.',
          'Head down to Archivist Soren inside the green-roofed Ranger Outpost on the western knoll right away—I’ll secure this Waystone and meet you inside. And once we push deeper north, I swear I’ll have your back against the Syndicate!',
        ],
        trainerTeam: [
          { speciesId: 'zephyret', level: 6 },
          { speciesId: 'pebblit', level: 6 },
          { speciesId: 'duskimp', level: 7 },
          { speciesId: 'gustwing', level: 8 },
        ],
        rewardGold: 750,
        sigilReward: 'Sunmeadow Gale Sigil',
      },
      {
        id: 'trainer_elena',
        name: 'Scout Elena',
        role: 'trainer',
        spriteRow: 2,
        spriteId: 11,
        x: 24,
        y: 34,
        facing: 'right',
        patrolPath: [
          { x: 24, y: 34 },
          { x: 24, y: 31 },
        ],
        sightRange: 4,
        challengeChance: 0.75,
        dialogue: [
          'Hey! Some spiky-haired kid named Kael just sprinted past the bridge chasing a Syndicate scout! Before you climb up to the Sanctuary, let’s warm up!',
        ],
        afterDefeatDialogue: [
          'Whoa, your Wildkins are sharp! Don’t forget to check out Elder Moss Hollow through the eastern pines—and the Ranger Outpost to the west!',
        ],
        rematchDialogue: [
          'Passing through Sunlit Clearing again? Let’s see if I can top your team this time!',
        ],
        trainerTeam: [
          { speciesId: 'zephyret', level: 4 },
          { speciesId: 'cloverbug', level: 4 },
        ],
        rewardGold: 290,
      },
      {
        id: 'trainer_darius',
        name: 'Acolyte Darius',
        role: 'trainer',
        spriteRow: 4,
        spriteId: 6,
        x: 42,
        y: 27,
        facing: 'left',
        lookAround: true,
        sightRange: 4,
        challengeChance: 0.72,
        dialogue: [
          'The eastern fireflies have been swirling furiously ever since the Syndicate tampered with the Waystones... Show me you can handle Elder Moss Hollow!',
        ],
        afterDefeatDialogue: [
          'Well earned! Elder Moss Hollow is glowing with fireflies and rare twilight Wildkins today.',
        ],
        rematchDialogue: [
          'Hey! Ready for another patrol clash before heading into the hollow?',
        ],
        trainerTeam: [
          { speciesId: 'fungaloo', level: 4 },
          { speciesId: 'acornip', level: 4 },
        ],
        rewardGold: 310,
      },
      {
        id: 'trainer_ivy',
        name: 'Ranger Ivy',
        role: 'trainer',
        spriteRow: 2,
        spriteId: 8,
        x: 19,
        y: 27,
        facing: 'down',
        patrolPath: [
          { x: 17, y: 27 },
          { x: 21, y: 27 },
        ],
        sightRange: 4,
        challengeChance: 0.7,
        dialogue: [
          'The rocky trail past our Ranger Outpost leads straight to Glimmerstone Cavern—care to spar before exploring the cliffs?',
        ],
        afterDefeatDialogue: [
          'Impressive teamwork! Climb the grand stone staircase north of here to meet Warden Apprentice Vance at the Sanctuary Terrace.',
        ],
        rematchDialogue: [
          'Back outside the Outpost? My team’s been itching for a rematch!',
        ],
        trainerTeam: [
          { speciesId: 'pebblite', level: 4 },
          { speciesId: 'dustmoth', level: 5 },
        ],
        rewardGold: 320,
      },
      {
        id: 'clearing_scholar',
        name: 'Lorekeeper Soren',
        role: 'villager',
        spriteRow: 1,
        spriteId: 6,
        x: 34,
        y: 15,
        facing: 'left',
        wanderRadius: 1,
        dialogue: [
          'What a view from this elevated Waystone Terrace! You’ll still spot familiar meadow friends below alongside glowing Fungaloo and rare Duskimp!',
          'Stop inside our green-roofed Ranger Outpost down on the western knoll to look at the Waystone readings!',
        ],
        dialogueByRank: {
          initiate: [
            'Ah, an Initiate climbing to the Elevated Waystone Sanctuary! Challenge Warden Apprentice Vance at the stone circle to earn Seeker rank and unlock the Waystone Barrier north into Whispering Woods.',
          ],
          seeker: [
            'Seeker {name}! Now that you hold Vance’s Sunmeadow Gale Sigil, the northern Waystone Barrier will part for you—and Cartographer Hal down near the brook has a Seeker-grade vault mystery!',
          ],
          binder: [
            'Binder {name}! The Waystones here have quieted ever since you earned Millbrook’s Verdant Sigil. Keep pressing east!',
          ],
          warden: [
            'Warden {name}—the ancient Leylines respond directly to your presence now. Remarkable.',
          ],
        },
      },
      {
        id: 'clearing_cartographer',
        name: 'Cartographer Hal',
        role: 'villager',
        spriteRow: 5,
        spriteId: 5,
        x: 32,
        y: 33,
        facing: 'left',
        lookAround: true,
        dialogue: [
          'Every hill and cavern in Solara hides old surveyor markers if you know how to read a parchment map!',
        ],
        dialogueByRank: {
          initiate: [
            'Easy there, fresh Initiate—my Lost Vault expedition runs through Glimmerstone Cavern and Elder Moss Hollow. Earn Seeker rank from Vance up on the cliff terrace first, then come talk to me!',
          ],
          seeker: [
            'Every hill and cavern in Solara hides old surveyor markers if you know how to read a parchment map, Seeker {name}!',
          ],
          warden: [
            'Warden {name}! To think I got to send a future Warden chasing my old surveyor rubbings—what a story!',
          ],
        },
      },
    ],
    signs: [
      { x: 25, y: 43, text: 'SUNLIT CLEARING — Foothill Trails, Ranger Outpost & the Elevated Waystone Sanctuary (Trial 1: Warden Apprentice Vance).' },
      { x: 50, y: 25, text: '▶ EAST: ELDER MOSS HOLLOW — Firefly-lit side grove with rare Silkpod, Sparkit & Duskimp!' },
      { x: 9, y: 25, text: '◀ WEST: GLIMMERSTONE CAVERN — Enter the east-facing mountain cavern! Home to Flarebat, Cragmite, Glimwisp & rich Ore Veins!' },
    ],
    pickups: [
      { id: 'clearing_dusk_cores', x: 7, y: 14, itemId: 'dusk_core', quantity: 3 },
      { id: 'clearing_super_tonic', x: 47, y: 34, itemId: 'super_tonic', quantity: 2 },
      { id: 'clearing_bind_cores', x: 9, y: 42, itemId: 'bind_core', quantity: 3 },
      { id: 'clearing_salve', x: 41, y: 7, itemId: 'purity_salve', quantity: 2 },
    ],
    oreNodes: [
      { id: 'clearing_ore_1', x: 18, y: 22, tier: 'surface' },
      { id: 'clearing_ore_2', x: 48, y: 18, tier: 'surface' },
    ],
    clueSpots: [
      {
        id: 'clue_clearing_marker',
        x: 12,
        y: 32,
        name: 'Runed Survey Marker',
        style: 'stone',
        dormantText:
          'An ancient Solaran surveyor’s stone stands beside the still western reflection pool, its etched slate face hidden beneath moss.',
        completedText:
          'The moss-cleared survey stone still shows the faint underground tunnel etching you copied onto parchment.',
      },
    ],
    encounters: [
      { speciesId: 'pipmouse', minLevel: 2, maxLevel: 3, weight: 9 },
      { speciesId: 'cottontuft', minLevel: 2, maxLevel: 3, weight: 9 },
      { speciesId: 'peepchick', minLevel: 2, maxLevel: 4, weight: 8 },
      { speciesId: 'cloverbug', minLevel: 2, maxLevel: 4, weight: 9 },
      { speciesId: 'dewgrub', minLevel: 2, maxLevel: 4, weight: 9 },
      { speciesId: 'zephyret', minLevel: 2, maxLevel: 4, weight: 10 },
      { speciesId: 'dewsnail', minLevel: 2, maxLevel: 4, weight: 9 },
      { speciesId: 'puddletad', minLevel: 2, maxLevel: 4, weight: 8 },
      { speciesId: 'pebblite', minLevel: 2, maxLevel: 4, weight: 8 },
      { speciesId: 'dustmoth', minLevel: 3, maxLevel: 5, weight: 8 },
      { speciesId: 'acornip', minLevel: 3, maxLevel: 5, weight: 8 },
      { speciesId: 'fungaloo', minLevel: 3, maxLevel: 5, weight: 7 },
      { speciesId: 'sparkit', minLevel: 3, maxLevel: 5, weight: 4 },
      { speciesId: 'duskimp', minLevel: 3, maxLevel: 5, weight: 3 },
    ],
    waterEncounters: [
      { speciesId: 'puddletad', minLevel: 3, maxLevel: 5, weight: 28, minFishingLevel: 1 },
      { speciesId: 'nibblefin', minLevel: 3, maxLevel: 5, weight: 28, minFishingLevel: 1 },
      { speciesId: 'mudhop', minLevel: 4, maxLevel: 6, weight: 20, minFishingLevel: 2 },
      { speciesId: 'creeknewt', minLevel: 4, maxLevel: 6, weight: 14, minFishingLevel: 3 },
      { speciesId: 'coralyn', minLevel: 5, maxLevel: 7, weight: 10, minFishingLevel: 4 },
    ],
  };
}

function buildGlimmerCavern(): GameMapDef {
  const w = 46, h = 36;
  // Solid carved underground rock mass, with winding subterranean mine tunnels & glowing crystal chambers carved inside!
  const g = makeGrid(w, h, TILES.ROCK);

  // Main winding east-west mining drift from the Sunlit Clearing cave mouth (east) into the deep western crystal grotto!
  carveWindingPath(
    g,
    [
      [44, 17],
      [35, 17],
      [23, 18],
      [13, 18],
      [7, 17],
    ],
    2.4,
    TILES.DIRT,
  );
  // Central Grand Crystal Rotunda Chamber
  carveOrganicBlob(g, 23, 18, 6.2, 5.0, TILES.COBBLE, 8.1);
  // Northern Syndicate Crystal Shaft loop
  carveWindingPath(
    g,
    [
      [23, 14],
      [23, 8],
      [14, 7],
      [8, 9],
      [8, 17],
    ],
    2.1,
    TILES.DIRT,
  );
  carveWindingPath(
    g,
    [
      [23, 8],
      [33, 7],
      [37, 10],
      [37, 17],
    ],
    1.9,
    TILES.DIRT,
  );
  // Southern Deep Crystal Gallery & dead-end rich ore alcoves
  carveWindingPath(
    g,
    [
      [23, 22],
      [23, 28],
      [13, 29],
      [8, 26],
      [8, 19],
    ],
    2.1,
    TILES.DIRT,
  );
  carveWindingPath(
    g,
    [
      [23, 28],
      [34, 29],
      [38, 25],
      [37, 19],
    ],
    1.9,
    TILES.DIRT,
  );
  // Cavernous chamber alcoves
  carveOrganicBlob(g, 11, 8, 4.4, 3.2, TILES.DIRT, 8.2);
  carveOrganicBlob(g, 35, 9, 4.0, 3.0, TILES.DIRT, 8.3);
  carveOrganicBlob(g, 11, 28, 4.5, 3.4, TILES.DIRT, 8.4);
  carveOrganicBlob(g, 35, 27, 4.4, 3.2, TILES.DIRT, 8.5);
  carveOrganicBlob(g, 23, 7, 4.8, 2.8, TILES.COBBLE, 8.6);

  // Reinforce outer 2-tile solid cavern rock perimeter
  fillRect(g, 0, 0, w, 2, TILES.ROCK);
  fillRect(g, 0, h - 2, w, 2, TILES.ROCK);
  fillRect(g, 0, 0, 2, h, TILES.ROCK);
  fillRect(g, w - 2, 0, 2, h, TILES.ROCK);

  // Clean East cave mouth exit back out to Sunlit Clearing (enter & exit through the same mountainside mouth!)
  fillRect(g, w - 5, 16, 5, 3, TILES.DIRT);

  // Shimmering underground crystal pools (fishable!)
  carveOrganicBlob(g, 6.2, 12.5, 2.8, 2.6, TILES.WATER_A, 8.7);
  carveOrganicBlob(g, 39.2, 23.5, 2.8, 2.5, TILES.WATER_A, 8.8);

  // Bioluminescent subterranean crystal-lichen encounter beds (Cave Wildkins!)
  const dirtSet = new Set<number>([TILES.DIRT]);
  carveOrganicBlob(g, 10, 6.5, 3.0, 2.0, TILES.TALL_GRASS_A, 8.9, dirtSet);
  carveOrganicBlob(g, 35, 6.8, 3.2, 1.9, TILES.TALL_GRASS_A, 9.0, dirtSet);
  carveOrganicBlob(g, 7, 23.5, 2.5, 3.0, TILES.TALL_GRASS_A, 9.1, dirtSet);
  carveOrganicBlob(g, 13, 30.2, 3.6, 2.0, TILES.TALL_GRASS_A, 9.2, dirtSet);
  carveOrganicBlob(g, 33, 30.0, 3.8, 2.0, TILES.TALL_GRASS_A, 9.3, dirtSet);
  carveOrganicBlob(g, 39, 12.5, 2.4, 2.4, TILES.TALL_GRASS_A, 9.4, dirtSet);

  g[15][40] = TILES.SIGN;

  return {
    id: 'glimmer_cavern',
    name: 'Glimmerstone Cavern',
    subtitle: 'Underground Crystal Mine · Glowing Shafts & Ore Veins',
    width: w,
    height: h,
    battleBg: 'cave',
    weather: 'fireflies',
    isInterior: false,
    ambientTint: 0x070d1f,
    grid: g,
    warps: [
      { x: 45, y: 16, targetMap: 'sunlit_clearing', targetX: 7, targetY: 26, targetFacing: 'right' },
      { x: 45, y: 17, targetMap: 'sunlit_clearing', targetX: 7, targetY: 27, targetFacing: 'right' },
      { x: 45, y: 18, targetMap: 'sunlit_clearing', targetX: 7, targetY: 28, targetFacing: 'right' },
    ],
    npcs: [
      {
        id: 'miner_borin',
        name: 'Foreman Borin',
        role: 'villager',
        spriteRow: 5,
        spriteId: 5,
        x: 37,
        y: 15,
        facing: 'down',
        lookAround: true,
        dialogue: [
          'Keep your Pickaxe sharp, Wayfarer! Every Ore Vein you strike raises your Mining Level—letting you pull Iron, Silver, Sun Quartz, and rare Aetherite out of Solara’s rock!',
        ],
      },
      {
        id: 'prospector_tagg',
        name: 'Prospector Tagg',
        role: 'villager',
        spriteRow: 5,
        spriteId: 9,
        x: 23,
        y: 16,
        facing: 'down',
        wanderRadius: 1,
        dialogue: [
          'Nothing beats the clink of a good pickaxe! Sell extra ores at any Outfitter Shop for steady Gold—and upgrade your Pack there when your slots fill up!',
        ],
        dialogueByRank: {
          initiate: [
            'Whoa, an Initiate already braving Glimmerstone Cavern? Keep your wits sharp around the deeper tunnels, {name}!',
          ],
          seeker: [
            'Seeker {name}! Nothing beats the clink of a good pickaxe—sell extra ores at any Outfitter Shop for steady Gold!',
          ],
          vanguard: [
            'Vanguard {name} still swinging a pickaxe down here with us miners?! You’ve got grit, I’ll give you that!',
          ],
        },
      },
      {
        id: 'trainer_kieran',
        name: 'Spelunker Kieran',
        role: 'trainer',
        spriteRow: 4,
        spriteId: 4,
        x: 23,
        y: 28,
        facing: 'right',
        patrolPath: [
          { x: 19, y: 28 },
          { x: 26, y: 28 },
        ],
        sightRange: 4,
        challengeChance: 0.75,
        dialogue: [
          'Echooo! Didn’t expect another Wayfarer down in the southern gallery! Let’s see how your team handles cave Wildkins!',
        ],
        afterDefeatDialogue: [
          'Whoa, bright sparks! There’s a crimson-cloaked Syndicate guy snooping around the northern crystal vein—watch out for him!',
        ],
        rematchDialogue: [
          'Back for another cavern run? Let’s warm up down in the tunnel!',
        ],
        trainerTeam: [
          { speciesId: 'pebblite', level: 4 },
          { speciesId: 'flarebat', level: 4 },
        ],
        rewardGold: 310,
      },
      {
        id: 'trainer_sable',
        name: 'Gem Hunter Sable',
        role: 'trainer',
        spriteRow: 2,
        spriteId: 11,
        x: 11,
        y: 17,
        facing: 'right',
        lookAround: true,
        sightRange: 4,
        challengeChance: 0.72,
        dialogue: [
          'The quartz veins down here are glowing twice as bright since last night’s sky rift! Care to battle beside the crystal pool?',
        ],
        afterDefeatDialogue: [
          'Crisp battle! Did you know you can even fish in that underground crystal pool if you have a Fishing Rod?',
        ],
        rematchDialogue: [
          'Hunting for rarer ores again? Let’s clash while the veins recharge!',
        ],
        trainerTeam: [
          { speciesId: 'cragmite', level: 4 },
          { speciesId: 'glimwisp', level: 5 },
        ],
        rewardGold: 340,
      },
      {
        id: 'syndicate_kade',
        name: 'Syndicate Excavator Kade',
        role: 'trainer',
        spriteRow: 3,
        spriteId: 12,
        x: 23,
        y: 7,
        facing: 'down',
        patrolPath: [
          { x: 20, y: 7 },
          { x: 26, y: 7 },
        ],
        sightRange: 4,
        challengeChance: 0.85,
        dialogue: [
          'Hands off these crystal seams, kid! Commander Vex needs Solara’s resonant quartz to power the Siphon Array!',
          'You Wayfarers keep getting in our way—time to bury your team in rock!',
        ],
        afterDefeatDialogue: [
          'Tch... Fine, mine your little pebbles! We already hauled out our core shipment north toward Whispering Woods and Rustcanyon!',
        ],
        rematchDialogue: [
          'Still poking around our excavation shaft? Let’s go another round!',
        ],
        trainerTeam: [
          { speciesId: 'duskimp', level: 5 },
          { speciesId: 'cragmite', level: 5 },
        ],
        rewardGold: 410,
      },
    ],
    signs: [
      { x: 40, y: 15, text: 'GLIMMERSTONE CAVERN — Home to Flarebat, Cragmite, Pebblite & Glimwisp. Talk to Foreman Borin for a Pickaxe! ▶ EAST: Sunlit Clearing.' },
    ],
    pickups: [
      { id: 'cavern_terra_cores', x: 11, y: 8, itemId: 'terra_core', quantity: 3 },
      { id: 'cavern_super_tonic', x: 35, y: 9, itemId: 'super_tonic', quantity: 2 },
      { id: 'cavern_revival_dew', x: 11, y: 28, itemId: 'revival_dew', quantity: 1 },
    ],
    oreNodes: [
      { id: 'cavern_ore_1', x: 34, y: 15, tier: 'cavern' },
      { id: 'cavern_ore_2', x: 10, y: 9, tier: 'cavern' },
      { id: 'cavern_ore_3', x: 35, y: 10, tier: 'cavern' },
      { id: 'cavern_ore_4', x: 10, y: 27, tier: 'cavern' },
      { id: 'cavern_ore_5', x: 35, y: 26, tier: 'cavern' },
    ],
    clueSpots: [
      {
        id: 'clue_cavern_plinth',
        x: 9,
        y: 14,
        name: 'Cracked Crystal Plinth',
        style: 'plinth',
        dormantText:
          'A cracked quartz plinth overlooks the glowing northwest crystal pool. Someone recently chiseled around its weathered runes.',
        completedText:
          'The cracked crystal plinth where you found Foreman Borin’s snagged lantern ribbon.',
      },
    ],
    encounters: [
      { speciesId: 'pebblite', minLevel: 3, maxLevel: 5, weight: 18 },
      { speciesId: 'flarebat', minLevel: 3, maxLevel: 5, weight: 18 },
      { speciesId: 'cragmite', minLevel: 3, maxLevel: 6, weight: 16 },
      { speciesId: 'loamworm', minLevel: 3, maxLevel: 5, weight: 12 },
      { speciesId: 'glimwisp', minLevel: 4, maxLevel: 6, weight: 12 },
      { speciesId: 'pebblit', minLevel: 3, maxLevel: 5, weight: 10 },
      { speciesId: 'duskimp', minLevel: 4, maxLevel: 6, weight: 8 },
      { speciesId: 'tinklet', minLevel: 4, maxLevel: 6, weight: 4 },
      { speciesId: 'rustling', minLevel: 4, maxLevel: 6, weight: 4 },
    ],
    waterEncounters: [
      { speciesId: 'puddletad', minLevel: 3, maxLevel: 5, weight: 30, minFishingLevel: 1 },
      { speciesId: 'dewsnail', minLevel: 3, maxLevel: 5, weight: 25, minFishingLevel: 1 },
      { speciesId: 'nibblefin', minLevel: 4, maxLevel: 6, weight: 25, minFishingLevel: 2 },
      { speciesId: 'mudhop', minLevel: 4, maxLevel: 6, weight: 15, minFishingLevel: 3 },
      { speciesId: 'creeknewt', minLevel: 5, maxLevel: 7, weight: 10, minFishingLevel: 4 },
    ],
  };
}

function buildElderGrove(): GameMapDef {
  const w = 40, h = 30;
  const g = makeGrid(w, h, TILES.MOSS_FLOOR);
  const mossOnly = new Set<number>([TILES.MOSS_FLOOR]);

  // Organic deep ancient pine perimeter
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const wobble = Math.sin(x * 0.4 + y * 0.3) * 0.8 + Math.cos(x * 0.22 - y * 0.45) * 0.7;
      if (x < 2.2 + wobble || x > w - 3.2 + wobble || y < 2.2 + wobble || y > h - 3.2 + wobble) {
        g[y][x] = TILES.PINE;
      }
    }
  }
  fillRect(g, 0, 0, w, 2, TILES.PINE);
  fillRect(g, 0, h - 2, w, 2, TILES.PINE);
  fillRect(g, 0, 0, 2, h, TILES.PINE);
  fillRect(g, w - 2, 0, 2, h, TILES.PINE);

  // Winding forest hollow trail looping around the central Ancient Moss Shrine
  carveWindingPath(
    g,
    [
      [0, 15],
      [10, 15],
      [20, 15],
      [28, 15],
    ],
    1.5,
    TILES.DIRT,
  );
  carveWindingPath(
    g,
    [
      [10, 15],
      [10, 8],
      [20, 7],
      [29, 8],
      [29, 15],
    ],
    1.35,
    TILES.DIRT,
  );
  carveWindingPath(
    g,
    [
      [10, 15],
      [10, 22],
      [20, 23],
      [29, 22],
      [29, 15],
    ],
    1.35,
    TILES.DIRT,
  );

  // Clean west exit back to Sunlit Clearing
  fillRect(g, 0, 14, 3, 3, TILES.DIRT);

  // Central Ancient Moss Shrine circular platform & single Waystone Obelisk
  carveOrganicBlob(g, 20, 14.5, 5.2, 4.0, TILES.COBBLE, 6.1);
  carveOrganicBlob(g, 20, 14.5, 3.2, 2.4, TILES.MOSS_FLOOR, 6.2);
  g[14][20] = TILES.WAYSTONE;

  // Lush curving emerald forest spring pond on the eastern side
  carveOrganicBlob(g, 33.5, 15.5, 3.6, 4.8, TILES.WATER_A, 6.3);

  // Organic mossy tall grass groves
  carveOrganicBlob(g, 6.5, 6.5, 3.6, 2.8, TILES.TALL_GRASS_A, 6.4, mossOnly);
  carveOrganicBlob(g, 20, 3.8, 6.5, 1.8, TILES.TALL_GRASS_A, 6.5, mossOnly);
  carveOrganicBlob(g, 6.5, 23.5, 3.6, 3.0, TILES.TALL_GRASS_A, 6.6, mossOnly);
  carveOrganicBlob(g, 20, 26.2, 7.2, 2.0, TILES.TALL_GRASS_A, 6.7, mossOnly);
  carveOrganicBlob(g, 33, 6.5, 3.6, 2.6, TILES.TALL_GRASS_A, 6.8, mossOnly);
  carveOrganicBlob(g, 33, 24.0, 3.6, 2.6, TILES.TALL_GRASS_A, 6.9, mossOnly);

  g[13][5] = TILES.SIGN;
  g[11][14] = TILES.ROCK;
  g[18][14] = TILES.ROCK;
  g[11][26] = TILES.FLOWERS;
  g[18][26] = TILES.FLOWERS;

  return {
    id: 'elder_grove',
    name: 'Elder Moss Hollow',
    subtitle: 'Clearing East · Ancient Firefly Shrine',
    width: w,
    height: h,
    battleBg: 'woods',
    weather: 'fireflies',
    isInterior: false,
    ambientTint: 0x09242a,
    grid: g,
    warps: [
      { x: 0, y: 14, targetMap: 'sunlit_clearing', targetX: 53, targetY: 26, targetFacing: 'left' },
      { x: 0, y: 15, targetMap: 'sunlit_clearing', targetX: 53, targetY: 27, targetFacing: 'left' },
      { x: 0, y: 16, targetMap: 'sunlit_clearing', targetX: 53, targetY: 28, targetFacing: 'left' },
    ],
    npcs: [
      {
        id: 'grove_hermit',
        name: 'Elder Mosskeeper',
        role: 'villager',
        spriteRow: 1,
        spriteId: 5,
        x: 19,
        y: 16,
        facing: 'left',
        lookAround: true,
        dialogue: [
          'Few Wayfarers venture off Sunlit Clearing into Elder Moss Hollow. The fireflies here draw Silkpod, Duskimp, and occasionally even a rare Rune-Antler Thornfawn!',
          'That glowing capsule beside the shrine has been humming ever since the sky rift opened—Archivist Soren in Sunlit Clearing’s outpost would surely want to examine it!',
        ],
      },
      {
        id: 'trainer_sylas',
        name: 'Twilight Tamer Sylas',
        role: 'trainer',
        spriteRow: 3,
        spriteId: 12,
        x: 22,
        y: 23,
        facing: 'up',
        patrolPath: [
          { x: 17, y: 23 },
          { x: 24, y: 23 },
        ],
        sightRange: 4,
        challengeChance: 0.75,
        dialogue: [
          'The shadows grow deep in Elder Moss Hollow... Are you here for the Harmonic Stone too? Show me if you’re worthy of the twilight!',
        ],
        afterDefeatDialogue: [
          'Brilliant! Your Wildkins shine right through the dusk—maybe the Syndicate really did underestimate Sunmeadow’s rookies.',
        ],
        rematchDialogue: [
          'Drawn back to the firefly hollow? Let’s clash beneath the pines once more!',
        ],
        trainerTeam: [
          { speciesId: 'duskimp', level: 5 },
          { speciesId: 'fungaloo', level: 5 },
        ],
        rewardGold: 360,
      },
      {
        id: 'trainer_nora',
        name: 'Forager Nora',
        role: 'trainer',
        spriteRow: 2,
        spriteId: 8,
        x: 15,
        y: 8,
        facing: 'right',
        lookAround: true,
        sightRange: 4,
        challengeChance: 0.7,
        dialogue: [
          'My Dewgrub just evolved into Silkpod right here in this hollow! Wanna see it in action?',
        ],
        afterDefeatDialogue: [
          'Awesome battle! Keep checking the eastern corners for hidden supplies.',
        ],
        rematchDialogue: [
          'Oh, hey again! Silkpod and Sparkit are pumped for a rematch!',
        ],
        trainerTeam: [
          { speciesId: 'silkpod', level: 5 },
          { speciesId: 'sparkit', level: 6 },
        ],
        rewardGold: 380,
      },
    ],
    signs: [
      { x: 5, y: 13, text: 'ELDER MOSS HOLLOW — Ancient side grove where clearing and deep-woods Wildkins mingle. ◀ WEST: Sunlit Clearing.' },
    ],
    pickups: [
      { id: 'grove_dusk_cores', x: 33, y: 5, itemId: 'dusk_core', quantity: 3 },
      { id: 'grove_revival_dew', x: 33, y: 25, itemId: 'revival_dew', quantity: 1 },
      { id: 'grove_harmonic_stone', x: 20, y: 17, itemId: 'dusk_core', quantity: 2 },
    ],
    oreNodes: [
      { id: 'grove_ore_1', x: 13, y: 20, tier: 'cavern' },
      { id: 'grove_ore_2', x: 31, y: 10, tier: 'cavern' },
    ],
    clueSpots: [
      {
        id: 'clue_elder_relay',
        x: 15,
        y: 12,
        name: 'Syndicate Listening Relay',
        style: 'relay',
        dormantText:
          'A strange copper cylinder hums quietly in the moss beside the boulders. Without Archivist Soren’s frequency survey, you aren’t sure how to crack its hatch.',
        completedText:
          'The disabled Syndicate copper relay sits silent in the moss—you already decoded its hidden log.',
      },
      {
        id: 'clue_elder_vault',
        x: 33,
        y: 9,
        name: 'Sealed Surveyor’s Vault',
        style: 'stone',
        dormantText:
          'A carved stone capstone sits flush with the moss just north of the eastern spring pond. Without the surveyor’s rubbing, its concealed latch won’t budge.',
        completedText:
          'The ancient Surveyor’s Vault rests open beneath the whispering pines.',
      },
    ],
    encounters: [
      { speciesId: 'acornip', minLevel: 4, maxLevel: 6, weight: 13 },
      { speciesId: 'fungaloo', minLevel: 4, maxLevel: 6, weight: 13 },
      { speciesId: 'cloverbug', minLevel: 4, maxLevel: 5, weight: 11 },
      { speciesId: 'dewsnail', minLevel: 4, maxLevel: 5, weight: 11 },
      { speciesId: 'dustmoth', minLevel: 4, maxLevel: 6, weight: 10 },
      { speciesId: 'dewgrub', minLevel: 4, maxLevel: 5, weight: 9 },
      { speciesId: 'silkpod', minLevel: 4, maxLevel: 6, weight: 9 },
      { speciesId: 'sparkit', minLevel: 4, maxLevel: 6, weight: 8 },
      { speciesId: 'duskimp', minLevel: 4, maxLevel: 6, weight: 8 },
      { speciesId: 'chirpuff', minLevel: 4, maxLevel: 6, weight: 6 },
      { speciesId: 'thornfawn', minLevel: 5, maxLevel: 7, weight: 4 },
    ],
    waterEncounters: [
      { speciesId: 'puddletad', minLevel: 4, maxLevel: 6, weight: 25, minFishingLevel: 1 },
      { speciesId: 'nibblefin', minLevel: 4, maxLevel: 6, weight: 25, minFishingLevel: 1 },
      { speciesId: 'mudhop', minLevel: 5, maxLevel: 7, weight: 24, minFishingLevel: 2 },
      { speciesId: 'creeknewt', minLevel: 5, maxLevel: 7, weight: 16, minFishingLevel: 3 },
      { speciesId: 'coralyn', minLevel: 6, maxLevel: 8, weight: 10, minFishingLevel: 4 },
    ],
  };
}

function buildWhisperingWoods(): GameMapDef {
  const w = 54, h = 44;
  const g = makeGrid(w, h, TILES.MOSS_FLOOR);
  const mossOnly = new Set<number>([TILES.MOSS_FLOOR]);

  // Deep organic wavy pine forest perimeter
  paintOrganicBorder(g, TILES.PINE, 6.4);

  // Lush irregular canopy tall-grass glades sculpted organically into the woods
  carveOrganicBlob(g, 11, 36, 7.2, 3.8, TILES.TALL_GRASS_A, 1.3, mossOnly);
  carveOrganicBlob(g, 42, 36, 7.4, 3.8, TILES.TALL_GRASS_A, 2.5, mossOnly);
  carveOrganicBlob(g, 18, 28, 4.5, 2.8, TILES.TALL_GRASS_A, 3.6, mossOnly);
  carveOrganicBlob(g, 36, 28, 4.6, 2.8, TILES.TALL_GRASS_A, 4.8, mossOnly);
  carveOrganicBlob(g, 7, 19, 3.8, 4.5, TILES.TALL_GRASS_A, 5.1, mossOnly);
  carveOrganicBlob(g, 46, 18, 3.8, 4.5, TILES.TALL_GRASS_A, 6.7, mossOnly);
  carveOrganicBlob(g, 36, 16, 4.2, 2.6, TILES.TALL_GRASS_A, 7.9, mossOnly);
  carveOrganicBlob(g, 11, 6, 5.5, 2.8, TILES.TALL_GRASS_A, 8.4, mossOnly);
  carveOrganicBlob(g, 42, 6, 5.5, 2.8, TILES.TALL_GRASS_A, 9.2, mossOnly);

  // Curving woodland creek meandering east-west across the canopy
  carveWindingPath(
    g,
    [
      [2, 24],
      [14, 25],
      [26.5, 23.5],
      [39, 25],
      [51, 24],
    ],
    1.05,
    TILES.WATER_A,
  );

  // Winding canopy trails & twin woodland scenic loops
  carveWindingPath(
    g,
    [
      [26.5, 42],
      [23.5, 35],
      [26.5, 27],
      [26.5, 19],
      [29.5, 14],
      [26.5, 10],
      [26.5, 1],
    ],
    1.55,
    TILES.DIRT,
  );
  carveWindingPath(
    g,
    [
      [13, 35],
      [12.5, 25],
      [13, 19],
      [26.5, 19],
      [40.5, 19],
      [40.5, 35],
    ],
    1.2,
    TILES.DIRT,
  );
  carveWindingPath(
    g,
    [
      [13, 19],
      [13.5, 9],
      [26.5, 8],
      [40, 9],
      [40.5, 19],
    ],
    1.2,
    TILES.DIRT,
  );

  // Mossy northern woodland cliff ridge with 3 carved stone staircases leading toward Millbrook Town!
  buildCliffRidge(g, 11, 1, 4, w - 5, [
    [12, 14],
    [25, 28],
    [39, 41],
  ]);

  // Clean 4-tile N/S exit mouths
  fillRect(g, 25, h - 3, 4, 3, TILES.DIRT);
  fillRect(g, 25, 0, 4, 3, TILES.DIRT);

  // Three sturdy wooden bridges spanning the woodland creek
  for (let y = 21; y <= 27; y++) {
    for (const [bx1, bx2] of [
      [11, 14],
      [25, 28],
      [39, 42],
    ]) {
      for (let x = bx1; x <= bx2; x++) {
        if (g[y]?.[x] === TILES.WATER_A) g[y][x] = TILES.BRIDGE;
      }
    }
  }

  // Central mossy cobblestone woodland camp clearing
  carveOrganicBlob(g, 26.5, 19, 4.2, 2.4, TILES.COBBLE, 3.8);

  // Master Wren's Canopy Hermit Cabin tucked into its own peaceful western forest clearing (door at x=15..16, y=17!)
  fillRect(g, 12, 14, 7, 5, TILES.MOSS_FLOOR);
  fillRect(g, 13, 15, 5, 2, TILES.ROOF_RED);
  fillRect(g, 13, 17, 5, 1, TILES.WALL_WIN);
  g[17][15] = TILES.DOOR;
  g[17][16] = TILES.DOOR;
  fillRect(g, 15, 18, 2, 2, TILES.DIRT);

  // Scattered mossy boulders, wildflower bushes & trail signs
  g[40][24] = TILES.SIGN;
  g[3][24] = TILES.SIGN;
  g[21][21] = TILES.ROCK;
  g[21][33] = TILES.ROCK;
  g[16][22] = TILES.FLOWERS;
  g[16][31] = TILES.FLOWERS;
  g[32][21] = TILES.FLOWERS;
  g[32][32] = TILES.FLOWERS;

  return {
    id: 'whispering_woods',
    name: 'Whispering Woods',
    subtitle: 'Deep Canopy & Winding Creek Trails',
    width: w,
    height: h,
    battleBg: 'woods',
    weather: 'fireflies',
    isInterior: false,
    grid: g,
    warps: [
      { x: 25, y: 43, targetMap: 'sunlit_clearing', targetX: 26, targetY: 2, targetFacing: 'down' },
      { x: 26, y: 43, targetMap: 'sunlit_clearing', targetX: 27, targetY: 2, targetFacing: 'down' },
      { x: 27, y: 43, targetMap: 'sunlit_clearing', targetX: 28, targetY: 2, targetFacing: 'down' },
      { x: 28, y: 43, targetMap: 'sunlit_clearing', targetX: 29, targetY: 2, targetFacing: 'down' },
      { x: 25, y: 0, targetMap: 'millbrook_town', targetX: 20, targetY: 32, targetFacing: 'up' },
      { x: 26, y: 0, targetMap: 'millbrook_town', targetX: 21, targetY: 32, targetFacing: 'up' },
      { x: 27, y: 0, targetMap: 'millbrook_town', targetX: 22, targetY: 32, targetFacing: 'up' },
      { x: 28, y: 0, targetMap: 'millbrook_town', targetX: 23, targetY: 32, targetFacing: 'up' },
      { x: 15, y: 17, targetMap: 'woods_hermit_cabin', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 16, y: 17, targetMap: 'woods_hermit_cabin', targetX: 7, targetY: 10, targetFacing: 'up' },
    ],
    npcs: [
      {
        id: 'trainer_rowan',
        name: 'Ranger Rowan',
        role: 'trainer',
        spriteRow: 4,
        spriteId: 4,
        x: 13,
        y: 33,
        facing: 'right',
        patrolPath: [
          { x: 13, y: 33 },
          { x: 13, y: 29 },
        ],
        sightRange: 4,
        challengeChance: 0.78,
        dialogue: [
          'Deep inside Whispering Woods you can catch Acornip, clockwork Tinklet, and even the rare prism fox Morphkin!',
          'Show me if your team can handle the deep woods!',
        ],
        afterDefeatDialogue: [
          'Well fought! Stop by Master Wren’s cabin north of the western creek bridge—the old Warden knows more about Commander Vex than anyone alive.',
        ],
        rematchDialogue: [
          'Hey, back under the canopy! Want to go another round with my woodland squad?',
        ],
        trainerTeam: [
          { speciesId: 'acornip', level: 7 },
          { speciesId: 'tinklet', level: 8 },
        ],
        rewardGold: 360,
      },
      {
        id: 'trainer_garrett',
        name: 'Woodsman Garrett',
        role: 'trainer',
        spriteRow: 5,
        spriteId: 5,
        x: 41,
        y: 31,
        facing: 'left',
        lookAround: true,
        sightRange: 4,
        challengeChance: 0.72,
        dialogue: [
          'Timber! Didn’t expect another Tamer way out on the eastern logging loop—let’s trade blows!',
        ],
        afterDefeatDialogue: [
          'Stout team you’ve raised there! There’s an Ember Shard stashed in the southeast glade if you haven’t grabbed it.',
        ],
        rematchDialogue: [
          'My Wildkins just finished chopping through brush—care for a rematch?',
        ],
        trainerTeam: [
          { speciesId: 'pebblit', level: 7 },
          { speciesId: 'acornip', level: 8 },
        ],
        rewardGold: 390,
      },
      {
        id: 'trainer_celeste',
        name: 'Seeker Celeste',
        role: 'trainer',
        spriteRow: 2,
        spriteId: 11,
        x: 14,
        y: 9,
        facing: 'down',
        patrolPath: [
          { x: 13, y: 9 },
          { x: 18, y: 9 },
        ],
        sightRange: 4,
        challengeChance: 0.72,
        dialogue: [
          'Your friend Kael raced right past me heading for Millbrook! Before you catch up to him, let’s test our Aether resonance!',
        ],
        afterDefeatDialogue: [
          'Your Wildkins move in total harmony! Millbrook Town is just north of here.',
        ],
        rematchDialogue: [
          'Our resonance crossed paths again! Ready for another canopy duel?',
        ],
        trainerTeam: [
          { speciesId: 'chirpuff', level: 8 },
          { speciesId: 'sparkit', level: 8 },
          { speciesId: 'tinklet', level: 9 },
        ],
        rewardGold: 430,
      },
      {
        id: 'trainer_nyx',
        name: 'Mystic Nyx',
        role: 'trainer',
        spriteRow: 3,
        spriteId: 12,
        x: 38,
        y: 9,
        facing: 'left',
        lookAround: true,
        sightRange: 4,
        challengeChance: 0.78,
        dialogue: [
          'Commander Vex’s ideals aren’t as foolish as the Sanctums claim... Prove your bond is stronger than my twilight squad!',
        ],
        afterDefeatDialogue: [
          'Impressive... Maybe Master Wren was right about this new generation of Tamers. Millbrook Town lies just ahead.',
        ],
        rematchDialogue: [
          'The shadows whisper you’ve grown stronger... Prove it in a rematch!',
        ],
        trainerTeam: [
          { speciesId: 'duskimp', level: 9 },
          { speciesId: 'morphkin', level: 10 },
          { speciesId: 'shadefox', level: 11 },
        ],
        rewardGold: 480,
      },
      {
        id: 'woods_camper',
        name: 'Pathfinder Jonas',
        role: 'villager',
        spriteRow: 4,
        spriteId: 10,
        x: 26,
        y: 19,
        facing: 'down',
        wanderRadius: 2,
        dialogue: [
          'Whew, Whispering Woods stretches way further than folks realize! I set up camp right here east of Master Wren’s woodland cabin.',
        ],
      },
    ],
    signs: [
      { x: 24, y: 40, text: 'WHISPERING WOODS — Deep canopy home to Acornip, Fungaloo, Tinklet, Chirpuff, Shadefox & rare Morphkin!' },
      { x: 24, y: 3, text: 'NORTH: MILLBROOK TOWN — Watermill City, Elemental Shard Mart & Verdant Trial Sanctum!' },
    ],
    pickups: [
      { id: 'woods_ember_shard', x: 46, y: 37, itemId: 'ember_shard', quantity: 1 },
      { id: 'woods_prime_cores', x: 7, y: 6, itemId: 'prime_core', quantity: 3 },
      { id: 'woods_super_tonic', x: 46, y: 6, itemId: 'super_tonic', quantity: 2 },
      { id: 'woods_dusk_cores', x: 7, y: 37, itemId: 'dusk_core', quantity: 2 },
    ],
    oreNodes: [
      { id: 'woods_ore_1', x: 10, y: 22, tier: 'cavern' },
      { id: 'woods_ore_2', x: 35, y: 6, tier: 'cavern' },
    ],
    encounters: [
      { speciesId: 'acornip', minLevel: 5, maxLevel: 8, weight: 13 },
      { speciesId: 'fungaloo', minLevel: 5, maxLevel: 8, weight: 12 },
      { speciesId: 'pebblit', minLevel: 5, maxLevel: 8, weight: 9 },
      { speciesId: 'tinklet', minLevel: 6, maxLevel: 9, weight: 9 },
      { speciesId: 'cloverbug', minLevel: 5, maxLevel: 7, weight: 8 },
      { speciesId: 'dustmoth', minLevel: 5, maxLevel: 7, weight: 8 },
      { speciesId: 'zephyret', minLevel: 5, maxLevel: 7, weight: 8 },
      { speciesId: 'silkpod', minLevel: 6, maxLevel: 8, weight: 8 },
      { speciesId: 'dewsnail', minLevel: 5, maxLevel: 7, weight: 7 },
      { speciesId: 'sparkit', minLevel: 6, maxLevel: 9, weight: 7 },
      { speciesId: 'duskimp', minLevel: 6, maxLevel: 9, weight: 7 },
      { speciesId: 'chirpuff', minLevel: 6, maxLevel: 9, weight: 6 },
      { speciesId: 'thornfawn', minLevel: 7, maxLevel: 9, weight: 4 },
      { speciesId: 'sproutlyn', minLevel: 7, maxLevel: 9, weight: 3 },
      { speciesId: 'morphkin', minLevel: 7, maxLevel: 10, weight: 3 },
      { speciesId: 'gustwing', minLevel: 9, maxLevel: 11, weight: 3 },
      { speciesId: 'lumimoth', minLevel: 9, maxLevel: 11, weight: 3 },
      { speciesId: 'barkbrute', minLevel: 10, maxLevel: 12, weight: 2 },
    ],
    waterEncounters: [
      { speciesId: 'nibblefin', minLevel: 6, maxLevel: 9, weight: 30, minFishingLevel: 1 },
      { speciesId: 'mudhop', minLevel: 6, maxLevel: 9, weight: 24, minFishingLevel: 1 },
      { speciesId: 'creeknewt', minLevel: 7, maxLevel: 10, weight: 20, minFishingLevel: 2 },
      { speciesId: 'mosshell', minLevel: 7, maxLevel: 10, weight: 16, minFishingLevel: 3 },
      { speciesId: 'reedstalk', minLevel: 8, maxLevel: 11, weight: 12, minFishingLevel: 4 },
      { speciesId: 'ripjaw', minLevel: 9, maxLevel: 12, weight: 8, minFishingLevel: 5 },
    ],
  };
}

function buildMillbrookTown(): GameMapDef {
  const w = 44, h = 34;
  const g = makeGrid(w, h, TILES.GRASS);

  // Organic lush woodland perimeter hugging Millbrook's river valley
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const wobble = Math.sin(x * 0.35 + y * 0.28) * 0.7;
      if (x < 2 + wobble || x > w - 3 + wobble || y < 2 + wobble || y > h - 3 + wobble) {
        g[y][x] = TILES.TREE;
      }
    }
  }
  fillRect(g, 0, 0, w, 2, TILES.TREE);
  fillRect(g, 0, h - 2, w, 2, TILES.TREE);
  fillRect(g, 0, 0, 2, h, TILES.TREE);
  fillRect(g, w - 2, 0, 2, h, TILES.TREE);

  // Iconic Winding Millbrook River splitting the city cleanly east-to-west (matches Atlas twin-waterwheel river city!)
  carveWindingPath(
    g,
    [
      [0, 22],
      [9, 23],
      [18, 22],
      [27, 23],
      [36, 22],
      [43, 21],
    ],
    2.1,
    TILES.WATER_A,
  );

  // South entrance from Whispering Woods, East road to Rustcanyon Trail & North alpine pass to Frostspire!
  fillRect(g, 20, h - 4, 4, 4, TILES.DIRT);
  fillRect(g, w - 4, 15, 4, 3, TILES.DIRT);
  fillRect(g, 25, 0, 3, 12, TILES.COBBLE);

  // Grand Millbrook Cobblestone Town Square (North Riverfront) & South Market Quay
  carveOrganicBlob(g, 22, 14.5, 13.5, 5.2, TILES.COBBLE, 7.1);
  fillRect(g, 8, 12, 28, 6, TILES.COBBLE);
  fillRect(g, 28, 15, 14, 3, TILES.COBBLE);
  fillRect(g, 11, 26, 22, 4, TILES.COBBLE);
  fillRect(g, 20, 26, 4, 6, TILES.COBBLE);

  // Twin Wide Wooden & Stone Bridges spanning the Millbrook River (flanking the Twin Waterwheels!)
  for (let y = 19; y <= 26; y++) {
    for (let x = 13; x <= 15; x++) {
      if (g[y]?.[x] === TILES.WATER_A) g[y][x] = TILES.BRIDGE;
      else if (y === 19 || y === 26) g[y][x] = TILES.COBBLE;
    }
    for (let x = 28; x <= 30; x++) {
      if (g[y]?.[x] === TILES.WATER_A) g[y][x] = TILES.BRIDGE;
      else if (y === 19 || y === 26) g[y][x] = TILES.COBBLE;
    }
  }
  // Connect both bridges cleanly to the north & south cobblestone boulevards
  fillRect(g, 13, 17, 3, 3, TILES.COBBLE);
  fillRect(g, 28, 17, 3, 3, TILES.COBBLE);
  fillRect(g, 13, 25, 3, 3, TILES.COBBLE);
  fillRect(g, 28, 25, 3, 3, TILES.COBBLE);

  // Verdant Trial Sanctum (Grand domed green-roofed Sanctum on NW terrace: door at x=10..11, y=10)
  fillRect(g, 8, 6, 6, 3, TILES.ROOF_GREEN);
  fillRect(g, 8, 9, 6, 2, TILES.WALL_WIN);
  g[10][10] = TILES.DOOR;
  g[10][11] = TILES.DOOR;
  fillRect(g, 9, 11, 4, 2, TILES.COBBLE);

  // Millbrook Collector's Cottage (North-Center between Sanctum & Clinic: door at x=21..22, y=9)
  fillRect(g, 19, 6, 5, 3, TILES.ROOF_GREEN);
  fillRect(g, 19, 9, 5, 1, TILES.WALL_WIN);
  g[9][21] = TILES.DOOR;
  g[9][22] = TILES.DOOR;
  fillRect(g, 20, 10, 4, 2, TILES.COBBLE);

  // Millbrook Emergency Clinic (Northeast terrace: door at x=30..31, y=10)
  fillRect(g, 28, 6, 6, 3, TILES.ROOF_RED);
  fillRect(g, 28, 9, 6, 2, TILES.WALL_WIN);
  g[10][30] = TILES.DOOR;
  g[10][31] = TILES.DOOR;
  fillRect(g, 29, 11, 4, 2, TILES.COBBLE);

  // Millbrook Outfitter Supply Shop (South-West river bank: door at x=9, y=29)
  fillRect(g, 7, 26, 5, 3, TILES.ROOF_BLUE);
  fillRect(g, 7, 29, 5, 1, TILES.WALL_WIN);
  g[29][9] = TILES.DOOR;
  fillRect(g, 8, 30, 6, 1, TILES.COBBLE);

  // Millbrook Riverside Millhouse Cottage (South-East river bank: door at x=34..35, y=29)
  fillRect(g, 32, 26, 5, 3, TILES.ROOF_GREEN);
  fillRect(g, 32, 29, 5, 1, TILES.WALL_WIN);
  g[29][34] = TILES.DOOR;
  g[29][35] = TILES.DOOR;
  fillRect(g, 31, 30, 6, 1, TILES.COBBLE);

  // Plaza Waystone Obelisk & Vault Terminal right in the grand central river square!
  g[14][22] = TILES.WAYSTONE;
  g[13][26] = TILES.VAULT_PC;
  g[12][15] = TILES.SIGN;
  g[14][38] = TILES.SIGN;
  g[26][18] = TILES.FLOWERS;
  g[26][25] = TILES.FLOWERS;
  g[18][9] = TILES.FLOWERS;
  g[18][34] = TILES.FLOWERS;

  return {
    id: 'millbrook_town',
    name: 'Millbrook Town',
    subtitle: 'Zone 2 River City · Twin Waterwheels & Verdant Sanctum',
    width: w,
    height: h,
    battleBg: 'meadow',
    isInterior: false,
    grid: g,
    warps: [
      { x: 20, y: 33, targetMap: 'whispering_woods', targetX: 25, targetY: 2, targetFacing: 'down' },
      { x: 21, y: 33, targetMap: 'whispering_woods', targetX: 26, targetY: 2, targetFacing: 'down' },
      { x: 22, y: 33, targetMap: 'whispering_woods', targetX: 27, targetY: 2, targetFacing: 'down' },
      { x: 23, y: 33, targetMap: 'whispering_woods', targetX: 28, targetY: 2, targetFacing: 'down' },
      { x: 10, y: 10, targetMap: 'millbrook_sanctum', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 11, y: 10, targetMap: 'millbrook_sanctum', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 30, y: 10, targetMap: 'healing_clinic', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 31, y: 10, targetMap: 'healing_clinic', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 21, y: 9, targetMap: 'millbrook_cottage', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 22, y: 9, targetMap: 'millbrook_cottage', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 9, y: 29, targetMap: 'outfitter_shop', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 34, y: 29, targetMap: 'millbrook_cottage', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 35, y: 29, targetMap: 'millbrook_cottage', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 43, y: 15, targetMap: 'rustcanyon_trail', targetX: 2, targetY: 16, targetFacing: 'right' },
      { x: 43, y: 16, targetMap: 'rustcanyon_trail', targetX: 2, targetY: 17, targetFacing: 'right' },
      { x: 43, y: 17, targetMap: 'rustcanyon_trail', targetX: 2, targetY: 18, targetFacing: 'right' },
      // North mountain pass -> Frostspire Pass (matching the Solara Atlas!)
      { x: 25, y: 0, targetMap: 'frostspire_pass', targetX: 21, targetY: 32, targetFacing: 'up' },
      { x: 26, y: 0, targetMap: 'frostspire_pass', targetX: 22, targetY: 32, targetFacing: 'up' },
      { x: 27, y: 0, targetMap: 'frostspire_pass', targetX: 23, targetY: 32, targetFacing: 'up' },
    ],
    npcs: [
      {
        id: 'millbrook_guide',
        name: 'Scout Tessa',
        role: 'villager',
        spriteRow: 4,
        x: 19,
        y: 16,
        facing: 'right',
        dialogue: [
          'Welcome to Millbrook Town! Heal up at the Emergency Clinic to the northeast, cross the twin waterwheel bridges to the South Market Outfitter, or challenge Warden Lyra in the Verdant Sanctum!',
        ],
        dialogueByRank: {
          seeker: [
            'Welcome to Millbrook, Seeker {name}! Challenge Warden Lyra inside the domed Verdant Sanctum to the northwest to earn Binder rank and open the eastern road to Redmesa & Rustcanyon!',
          ],
          binder: [
            'Binder {name}! Millbrook is buzzing over your duel with Warden Lyra—the eastern canyon pass to Redmesa & Rustcanyon is open for you now!',
          ],
          vanguard: [
            'Vanguard {name}! You’re already a household name from Millbrook all the way to Tideport!',
          ],
          warden: [
            'Warden {name}—Millbrook salutes you! Warden Lyra herself says you’ve surpassed every expectation.',
          ],
          grand_warden: [
            'Grand Warden {name}!! Millbrook’s twin waterwheels practically spin faster when a legend walks through the square!',
          ],
        },
      },
      {
        id: 'millbrook_miller',
        name: 'Miller Owen',
        role: 'villager',
        spriteRow: 5,
        spriteId: 6,
        x: 22,
        y: 19,
        facing: 'down',
        lookAround: true,
        dialogue: [
          'Hear those twin waterwheels turning? Millbrook’s river runs straight down from the Frostspire snowmelt all the way out to the western sea!',
        ],
      },
      {
        id: 'millbrook_angler',
        name: 'Riverfolk Clem',
        role: 'villager',
        spriteRow: 5,
        spriteId: 9,
        x: 34,
        y: 19,
        facing: 'down',
        dialogue: [
          'Cast a line right off Millbrook’s stone riverbank! Big River Bass and even rare Ripjaw swim beneath the waterwheel current.',
        ],
      },
    ],
    signs: [
      { x: 15, y: 12, text: 'MILLBROOK VERDANT SANCTUM — Challenge Warden Lyra for the Millbrook Verdant Sigil!' },
      { x: 38, y: 14, text: 'EAST: REDMESA & RUSTCANYON TRAIL — Home to Cragmite, Flarebat, Burrowmaw, Gearhound & Warden Brockton!' },
    ],
    pickups: [
      { id: 'millbrook_tide_shard', x: 38, y: 28, itemId: 'tide_shard', quantity: 1 },
    ],
    encounters: [],
    waterEncounters: [
      { speciesId: 'nibblefin', minLevel: 7, maxLevel: 10, weight: 32, minFishingLevel: 1 },
      { speciesId: 'creeknewt', minLevel: 8, maxLevel: 11, weight: 26, minFishingLevel: 2 },
      { speciesId: 'mosshell', minLevel: 8, maxLevel: 11, weight: 22, minFishingLevel: 3 },
      { speciesId: 'ripjaw', minLevel: 10, maxLevel: 13, weight: 14, minFishingLevel: 5 },
    ],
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
      { x: 6, y: 11, targetMap: 'millbrook_town', targetX: 10, targetY: 11, targetFacing: 'down' },
      { x: 7, y: 11, targetMap: 'millbrook_town', targetX: 11, targetY: 11, targetFacing: 'down' },
    ],
    npcs: [
      {
        id: 'warden_lyra',
        name: 'Warden Lyra',
        role: 'warden',
        spriteRow: 2,
        spriteId: 16,
        x: 6,
        y: 3,
        facing: 'down',
        dialogue: [
          'Welcome to Millbrook’s Verdant Sanctum, Wayfarer! I am Warden Lyra, keeper of Solara’s living canopy.',
          'Fire and Wind strike deep against my woodland guardians—show me your mastery to earn the Millbrook Verdant Sigil!',
        ],
        afterDefeatDialogue: [
          'Magnificent! Your bond with your Wildkins shines like sunlight through ancient oaks. Next, head east into Redmesa & Rustcanyon Trail!',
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
  const w = 46, h = 34;
  const g = makeGrid(w, h, TILES.GRASS);
  const mesaOnly = new Set<number>([TILES.GRASS]);

  // Organic terracotta red-rock mesa cliffs surrounding the canyon basin
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const wobble = Math.sin(x * 0.32 + y * 0.25) * 0.9;
      if (x < 2.2 + wobble || x > w - 3.2 + wobble || y < 2.2 + wobble || y > h - 3.2 + wobble) {
        g[y][x] = TILES.ROCK;
      }
    }
  }
  fillRect(g, 0, 0, w, 2, TILES.ROCK);
  fillRect(g, 0, h - 2, w, 2, TILES.ROCK);
  fillRect(g, 0, 0, 2, h, TILES.ROCK);
  fillRect(g, w - 2, 0, 2, h, TILES.ROCK);

  // Winding red-sand canyon roads passing beneath natural sandstone arches into Redmesa Adobe Town!
  carveWindingPath(
    g,
    [
      [0, 17],
      [11, 17],
      [21, 16],
      [33, 16],
      [45, 17],
    ],
    1.8,
    TILES.DIRT,
  );
  carveWindingPath(
    g,
    [
      [11, 17],
      [11, 9],
      [21, 8],
      [28, 12],
    ],
    1.5,
    TILES.DIRT,
  );
  carveWindingPath(
    g,
    [
      [11, 17],
      [11, 26],
      [22, 26],
      [31, 22],
    ],
    1.5,
    TILES.DIRT,
  );

  // Clean West (Millbrook), East (Bogveil), and South (Sunken Coast) Canyon Passes!
  fillRect(g, 0, 16, 4, 3, TILES.DIRT);
  fillRect(g, w - 4, 16, 4, 3, TILES.DIRT);
  fillRect(g, 21, 26, 3, 8, TILES.DIRT);

  // Redmesa Adobe Pueblo Town & Sandstone Bazaar Plaza (East Plateau matching Atlas!)
  carveOrganicBlob(g, 33, 16, 8.8, 7.6, TILES.COBBLE, 9.1);
  g[15][33] = TILES.WAYSTONE;

  // Redmesa Adobe Sanctuary (NE Pueblo: door at x=33..34, y=8 -> sanctuary_lodge)
  fillRect(g, 31, 5, 6, 3, TILES.ROOF_RED);
  fillRect(g, 31, 8, 6, 1, TILES.WALL_WIN);
  g[8][33] = TILES.DOOR;
  g[8][34] = TILES.DOOR;
  fillRect(g, 32, 9, 4, 2, TILES.COBBLE);

  // Redmesa Adobe Outfitter (SE Pueblo: door at x=33..34, y=26 -> outfitter_shop)
  fillRect(g, 31, 23, 6, 3, TILES.ROOF_RED);
  fillRect(g, 31, 26, 6, 1, TILES.WALL_WIN);
  g[26][33] = TILES.DOOR;
  g[26][34] = TILES.DOOR;
  fillRect(g, 32, 22, 4, 2, TILES.COBBLE);
  fillRect(g, 31, 27, 6, 2, TILES.COBBLE);

  // Redmesa West Pueblo Villa (NW Bazaar edge: door at x=25..26, y=10 -> sanctuary_lodge)
  fillRect(g, 24, 7, 5, 3, TILES.ROOF_RED);
  fillRect(g, 24, 10, 5, 1, TILES.WALL_WIN);
  g[10][25] = TILES.DOOR;
  g[10][26] = TILES.DOOR;
  fillRect(g, 24, 11, 5, 2, TILES.COBBLE);

  // Golden dry canyon brush encounter patches
  carveOrganicBlob(g, 7, 6.5, 4.2, 3.0, TILES.TALL_GRASS_A, 9.2, mesaOnly);
  carveOrganicBlob(g, 16, 4.8, 5.2, 2.2, TILES.TALL_GRASS_A, 9.3, mesaOnly);
  carveOrganicBlob(g, 7, 27.5, 4.4, 3.0, TILES.TALL_GRASS_A, 9.4, mesaOnly);
  carveOrganicBlob(g, 17, 29.2, 5.8, 2.2, TILES.TALL_GRASS_A, 9.5, mesaOnly);
  carveOrganicBlob(g, 18, 19.5, 3.4, 2.8, TILES.TALL_GRASS_A, 9.6, mesaOnly);

  // Scattered canyon boulders & trail signpost
  g[13][14] = TILES.ROCK;
  g[21][14] = TILES.ROCK;
  g[12][20] = TILES.ROCK;
  g[22][23] = TILES.ROCK;
  g[15][6] = TILES.SIGN;

  return {
    id: 'rustcanyon_trail',
    name: 'Rustcanyon Trail · Redmesa',
    subtitle: 'Zone 3 · Redmesa Adobe Town, Sandstone Arches & Bazaar',
    width: w,
    height: h,
    battleBg: 'canyon',
    isInterior: false,
    grid: g,
    warps: [
      { x: 0, y: 16, targetMap: 'millbrook_town', targetX: 41, targetY: 15, targetFacing: 'left' },
      { x: 0, y: 17, targetMap: 'millbrook_town', targetX: 41, targetY: 16, targetFacing: 'left' },
      { x: 0, y: 18, targetMap: 'millbrook_town', targetX: 41, targetY: 17, targetFacing: 'left' },
      { x: 45, y: 16, targetMap: 'bogveil_marsh', targetX: 2, targetY: 16, targetFacing: 'right' },
      { x: 45, y: 17, targetMap: 'bogveil_marsh', targetX: 2, targetY: 17, targetFacing: 'right' },
      { x: 45, y: 18, targetMap: 'bogveil_marsh', targetX: 2, targetY: 18, targetFacing: 'right' },
      // South coastal canyon road -> Tideport & Sunken Coast (matching the Solara Atlas!)
      { x: 21, y: 33, targetMap: 'sunken_coast', targetX: 21, targetY: 2, targetFacing: 'down' },
      { x: 22, y: 33, targetMap: 'sunken_coast', targetX: 22, targetY: 2, targetFacing: 'down' },
      { x: 23, y: 33, targetMap: 'sunken_coast', targetX: 23, targetY: 2, targetFacing: 'down' },
      { x: 33, y: 8, targetMap: 'sanctuary_lodge', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 34, y: 8, targetMap: 'sanctuary_lodge', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 33, y: 26, targetMap: 'outfitter_shop', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 34, y: 26, targetMap: 'outfitter_shop', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 25, y: 10, targetMap: 'sanctuary_lodge', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 26, y: 10, targetMap: 'sanctuary_lodge', targetX: 7, targetY: 10, targetFacing: 'up' },
    ],
    npcs: [
      {
        id: 'trainer_cole',
        name: 'Miner Cole',
        role: 'trainer',
        spriteRow: 5,
        x: 15,
        y: 17,
        facing: 'left',
        sightRange: 4,
        challengeChance: 0.75,
        dialogue: [
          'Rustcanyon’s quartz air makes our Earth and Metal Wildkins tough as bedrock! Ready to rumble beneath the sandstone arches?',
        ],
        afterDefeatDialogue: [
          'Whew, you cracked my armor wide open! Warden Brockton is waiting ahead in Redmesa’s Sandstone Bazaar.',
        ],
        trainerTeam: [
          { speciesId: 'cragmite', level: 13 },
          { speciesId: 'gearhound', level: 14 },
        ],
        rewardGold: 540,
      },
      {
        id: 'trainer_diego',
        name: 'Mesa Ranger Diego',
        role: 'trainer',
        spriteRow: 4,
        spriteId: 10,
        x: 17,
        y: 8,
        facing: 'down',
        patrolPath: [
          { x: 14, y: 8 },
          { x: 20, y: 8 },
        ],
        sightRange: 4,
        challengeChance: 0.72,
        dialogue: [
          'The upper red-rock arch overlooks the whole Redmesa valley! Let’s see if your team can handle mesa heat!',
        ],
        afterDefeatDialogue: [
          'Solid clash! Check the canyon rim rocks around here—they’re packed with deep quartz veins.',
        ],
        trainerTeam: [
          { speciesId: 'sandskink', level: 13 },
          { speciesId: 'cactusk', level: 14 },
        ],
        rewardGold: 580,
      },
      {
        id: 'warden_brockton',
        name: 'Warden Brockton',
        role: 'warden',
        spriteRow: 1,
        x: 33,
        y: 18,
        facing: 'left',
        dialogue: [
          'Ha! You made it all the way to Redmesa Pueblo! I’m Warden Brockton, Master of Solara’s Mesa.',
          'Bring Water, Grass, or Fighting power—defeat my Canyon team to claim the Rustcanyon Terra Sigil!',
        ],
        afterDefeatDialogue: [
          'Outstanding! You’ve earned the Rustcanyon Terra Sigil! Head east into the mist of Mirehaven & Bogveil Marsh to challenge Warden Vespera next!',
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
      { x: 6, y: 15, text: 'REDMESA & RUSTCANYON TRAIL (Lv. 11–16) — Natural Sandstone Arches, Adobe Bazaar & Deep Quartz Veins!' },
    ],
    pickups: [
      { id: 'canyon_volt_shard', x: 7, y: 7, itemId: 'volt_shard', quantity: 1 },
      { id: 'canyon_terra_cores', x: 22, y: 26, itemId: 'terra_core', quantity: 3 },
    ],
    oreNodes: [
      { id: 'canyon_ore_1', x: 19, y: 12, tier: 'deep' },
      { id: 'canyon_ore_2', x: 14, y: 24, tier: 'deep' },
      { id: 'canyon_ore_3', x: 26, y: 22, tier: 'deep' },
      { id: 'canyon_ore_4', x: 39, y: 22, tier: 'deep' },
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
  const w = 46, h = 34;
  const g = makeGrid(w, h, TILES.MARSH_FLOOR);
  const marshOnly = new Set<number>([TILES.MARSH_FLOOR]);

  // Lush weeping-marsh tree perimeter
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const wobble = Math.sin(x * 0.34 + y * 0.27) * 0.8;
      if (x < 2 + wobble || x > w - 3 + wobble || y < 2 + wobble || y > h - 3 + wobble) {
        g[y][x] = TILES.PINE;
      }
    }
  }
  fillRect(g, 0, 0, w, 2, TILES.PINE);
  fillRect(g, 0, h - 2, w, 2, TILES.PINE);
  fillRect(g, 0, 0, 2, h, TILES.PINE);
  fillRect(g, w - 2, 0, 2, h, TILES.PINE);

  // Sweeping emerald lotus-pad bayou lagoons (matches Mirehaven Stilt Village painted on the Atlas!)
  carveOrganicBlob(g, 13, 11, 7.2, 5.2, TILES.WATER_A, 10.1);
  carveOrganicBlob(g, 33, 11, 7.0, 5.0, TILES.WATER_A, 10.2);
  carveOrganicBlob(g, 32, 24, 7.6, 5.0, TILES.WATER_A, 10.3);
  carveOrganicBlob(g, 14, 24, 6.0, 4.4, TILES.WATER_A, 10.4);

  // Interconnecting raised wooden boardwalk network across the bayou!
  fillRect(g, 2, 16, 42, 3, TILES.BRIDGE);
  fillRect(g, 21, 7, 4, 21, TILES.BRIDGE);
  fillRect(g, 11, 9, 3, 8, TILES.BRIDGE); // NW Boardwalk to Sanctuary Stilt Hut!
  fillRect(g, 32, 9, 3, 8, TILES.BRIDGE); // NE Boardwalk to Alchespire Supply Stilt Hut!
  fillRect(g, 32, 18, 3, 9, TILES.BRIDGE); // SE Boardwalk to Bayou Herb Stilt Hut!

  // Clean West (Rustcanyon) & South (Sunken Coast) boardwalk exits (matching the Solara Atlas!)
  fillRect(g, 0, 16, 4, 3, TILES.DIRT);
  fillRect(g, 21, 27, 4, 7, TILES.BRIDGE);

  // Central Mirehaven Stilt Plaza & Waystone Obelisk
  carveOrganicBlob(g, 22.5, 13.5, 4.4, 3.5, TILES.COBBLE, 10.5);
  g[13][22] = TILES.WAYSTONE;
  g[13][23] = TILES.FOUNTAIN;

  // Mirehaven Sanctuary Stilt Hut (NW Lagoon: door at x=11..12, y=8 -> sanctuary_lodge)
  fillRect(g, 10, 5, 5, 3, TILES.ROOF_GREEN);
  fillRect(g, 10, 8, 5, 1, TILES.WALL_WIN);
  g[8][11] = TILES.DOOR;
  g[8][12] = TILES.DOOR;

  // Mirehaven Alchespire Supply Stilt Hut (NE Lagoon: door at x=32..33, y=8 -> outfitter_shop)
  fillRect(g, 31, 5, 5, 3, TILES.ROOF_GREEN);
  fillRect(g, 31, 8, 5, 1, TILES.WALL_WIN);
  g[8][32] = TILES.DOOR;
  g[8][33] = TILES.DOOR;

  // Mirehaven Bayou Herb Stilt Hut (SE Lagoon: door at x=32..33, y=26 -> sanctuary_lodge)
  fillRect(g, 31, 23, 5, 3, TILES.ROOF_GREEN);
  fillRect(g, 31, 26, 5, 1, TILES.WALL_WIN);
  g[26][32] = TILES.DOOR;
  g[26][33] = TILES.DOOR;
  fillRect(g, 29, 27, 7, 2, TILES.BRIDGE); // Connects porch boardwalk cleanly to western marsh shore!

  // Moody marsh reed encounter islands
  carveOrganicBlob(g, 6.5, 25, 3.6, 3.8, TILES.TALL_GRASS_A, 10.6, marshOnly);
  carveOrganicBlob(g, 18, 28.5, 4.6, 2.2, TILES.TALL_GRASS_A, 10.7, marshOnly);
  carveOrganicBlob(g, 6.5, 6.5, 3.4, 3.2, TILES.TALL_GRASS_A, 10.8, marshOnly);
  carveOrganicBlob(g, 23, 4.2, 5.0, 2.0, TILES.TALL_GRASS_A, 10.9, marshOnly);
  carveOrganicBlob(g, 40.5, 6.5, 3.2, 3.6, TILES.TALL_GRASS_A, 11.0, marshOnly);

  g[15][6] = TILES.SIGN;

  return {
    id: 'bogveil_marsh',
    name: 'Bogveil Marsh · Mirehaven',
    subtitle: 'Zone 4 · Mirehaven Stilt Village & Lantern Boardwalks (Lv. 16–22)',
    width: w,
    height: h,
    battleBg: 'marsh',
    weather: 'mist',
    isInterior: false,
    grid: g,
    warps: [
      { x: 0, y: 16, targetMap: 'rustcanyon_trail', targetX: 43, targetY: 16, targetFacing: 'left' },
      { x: 0, y: 17, targetMap: 'rustcanyon_trail', targetX: 43, targetY: 17, targetFacing: 'left' },
      { x: 0, y: 18, targetMap: 'rustcanyon_trail', targetX: 43, targetY: 18, targetFacing: 'left' },
      // South bayou boardwalk -> Tideport & Sunken Coast (matching the Solara Atlas!)
      { x: 21, y: 33, targetMap: 'sunken_coast', targetX: 44, targetY: 17, targetFacing: 'left' },
      { x: 22, y: 33, targetMap: 'sunken_coast', targetX: 44, targetY: 18, targetFacing: 'left' },
      { x: 23, y: 33, targetMap: 'sunken_coast', targetX: 44, targetY: 18, targetFacing: 'left' },
      { x: 24, y: 33, targetMap: 'sunken_coast', targetX: 44, targetY: 19, targetFacing: 'left' },
      { x: 11, y: 8, targetMap: 'sanctuary_lodge', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 12, y: 8, targetMap: 'sanctuary_lodge', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 32, y: 8, targetMap: 'outfitter_shop', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 33, y: 8, targetMap: 'outfitter_shop', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 32, y: 26, targetMap: 'sanctuary_lodge', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 33, y: 26, targetMap: 'sanctuary_lodge', targetX: 7, targetY: 10, targetFacing: 'up' },
    ],
    npcs: [
      {
        id: 'marsh_healer',
        name: 'Alchemist Faye',
        role: 'healer',
        spriteRow: 2,
        x: 20,
        y: 15,
        facing: 'down',
        dialogue: ['The bog air is thick with spores—let my herbal mist heal your whole party right here on Mirehaven’s boardwalk!'],
      },
      {
        id: 'bait_shop_mirehaven',
        name: 'Bayou Baitmaster Maren',
        role: 'merchant',
        spriteRow: 2,
        spriteId: 11,
        x: 24,
        y: 17,
        facing: 'down',
        dialogue: [
          'Welcome to Mirehaven’s Bait & Tackle dock! Stock up on River Worms, Shimmer Lures, Aether Essence Bait, or upgrade your fishing rod!',
        ],
      },
      {
        id: 'trainer_corin',
        name: 'Bayou Herbalist Corin',
        role: 'trainer',
        spriteRow: 4,
        spriteId: 8,
        x: 15,
        y: 17,
        facing: 'left',
        sightRange: 4,
        challengeChance: 0.72,
        dialogue: [
          'Watch your step on the lotus boardwalks! Mirehaven’s marsh Wildkins thrive in the lantern mist—care to duel?',
        ],
        afterDefeatDialogue: [
          'Sharp tactics! You can fish straight off any Mirehaven boardwalk for rare marsh species.',
        ],
        trainerTeam: [
          { speciesId: 'vialet', level: 18 },
          { speciesId: 'reedstalk', level: 19 },
        ],
        rewardGold: 640,
      },
      {
        id: 'warden_vespera',
        name: 'Warden Vespera',
        role: 'warden',
        spriteRow: 3,
        x: 22,
        y: 9,
        facing: 'down',
        dialogue: [
          'Welcome to Mirehaven & Bogveil Marsh, Wayfarer! I am Warden Vespera, mistress of alchemy and venom.',
          'Survive my toxic symphony and claim the Bogveil Venom Sigil!',
        ],
        afterDefeatDialogue: [
          'Masterful! You neutralized my marsh concoctions. Head east to Tideport & Sunken Coast next!',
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
      { x: 6, y: 15, text: 'MIREHAVEN & BOGVEIL MARSH (Lv. 16–22) — Stilt Huts, Lantern Boardwalks & Spirit Pools!' },
    ],
    pickups: [
      { id: 'marsh_dusk_cores', x: 7, y: 26, itemId: 'dusk_core', quantity: 4 },
      { id: 'marsh_hyper_tonic', x: 40, y: 7, itemId: 'hyper_tonic', quantity: 2 },
    ],
    waterEncounters: [
      { speciesId: 'mudhop', minLevel: 16, maxLevel: 20, weight: 30, minFishingLevel: 1 },
      { speciesId: 'creeknewt', minLevel: 17, maxLevel: 20, weight: 25, minFishingLevel: 2 },
      { speciesId: 'reedstalk', minLevel: 18, maxLevel: 21, weight: 25, minFishingLevel: 3 },
      { speciesId: 'croakmire', minLevel: 19, maxLevel: 22, weight: 20, minFishingLevel: 4 },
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
  const w = 48, h = 36;
  const g = makeGrid(w, h, TILES.BEACH_SAND);
  const sandOnly = new Set<number>([TILES.BEACH_SAND]);

  // Open turquoise ocean border around Tideport's crescent harbor peninsula
  fillRect(g, 0, 0, w, 2, TILES.WATER_A);
  fillRect(g, 0, h - 3, w, 3, TILES.WATER_A);
  fillRect(g, 0, 0, 2, h, TILES.WATER_A);
  fillRect(g, w - 3, 0, 3, h, TILES.WATER_A);

  // Sweeping central-south Tideport Harbor Bay (matches the crescent harbor painted on the Atlas!)
  carveOrganicBlob(g, 24, 28, 12.5, 5.5, TILES.WATER_A, 11.1);
  // Northeast Abyssal Lagoon isolating Mythic Thalassor's Shrine Island
  carveOrganicBlob(g, 38, 8.5, 7.6, 5.4, TILES.WATER_A, 11.2);
  // Scenic wooden harbor piers jutting straight out into the turquoise harbor bay (for moored sailboats!)
  fillRect(g, 16, 22, 2, 7, TILES.BRIDGE);
  fillRect(g, 29, 22, 2, 7, TILES.BRIDGE);
  // Bridge out to Mythic Thalassor's Abyssal Shrine Island!
  fillRect(g, 28, 8, 7, 2, TILES.BRIDGE);
  carveOrganicBlob(g, 38, 8.5, 3.8, 3.2, TILES.COBBLE, 11.3);

  // North causeway to Rustcanyon Trail & East coastal bridge to Bogveil Marsh (matching the Solara Atlas!)
  fillRect(g, 21, 0, 4, 4, TILES.BRIDGE);
  fillRect(g, 40, 17, 8, 3, TILES.BRIDGE);

  // Whitewashed Limestone Tideport Harbor Promenade curving around the bay
  carveOrganicBlob(g, 22, 16.5, 13.5, 5.6, TILES.COBBLE, 11.4);
  fillRect(g, 4, 17, 36, 3, TILES.COBBLE);
  fillRect(g, 21, 4, 4, 18, TILES.COBBLE);
  fillRect(g, 36, 17, 5, 11, TILES.COBBLE); // Promontory road out to the Beacon Lighthouse headland!

  // 4 Whitewashed Blue-Roof Harbor Houses curving along Tideport's crescent waterfront!
  // 1) NW Harbor Outfitter House (door at x=10..11, y=13 -> outfitter_shop)
  fillRect(g, 8, 10, 6, 3, TILES.ROOF_BLUE);
  fillRect(g, 8, 13, 6, 1, TILES.WALL_WIN);
  g[13][10] = TILES.DOOR;
  g[13][11] = TILES.DOOR;
  fillRect(g, 9, 14, 4, 3, TILES.COBBLE);

  // 2) SW Harbor Sanctuary Villa (door at x=9..10, y=25 -> sanctuary_lodge)
  fillRect(g, 7, 22, 6, 3, TILES.ROOF_BLUE);
  fillRect(g, 7, 25, 6, 1, TILES.WALL_WIN);
  g[25][9] = TILES.DOOR;
  g[25][10] = TILES.DOOR;
  fillRect(g, 8, 26, 5, 2, TILES.COBBLE);
  fillRect(g, 9, 20, 3, 2, TILES.COBBLE);

  // 3) North-Center Sea-Captain Villa (door at x=15..16, y=11 -> sanctuary_lodge)
  fillRect(g, 14, 8, 5, 3, TILES.ROOF_BLUE);
  fillRect(g, 14, 11, 5, 1, TILES.WALL_WIN);
  g[11][15] = TILES.DOOR;
  g[11][16] = TILES.DOOR;
  fillRect(g, 14, 12, 5, 2, TILES.COBBLE);

  // 4) East Harborfront Trading House (door at x=31..32, y=15 -> outfitter_shop)
  fillRect(g, 29, 12, 6, 3, TILES.ROOF_BLUE);
  fillRect(g, 29, 15, 6, 1, TILES.WALL_WIN);
  g[15][31] = TILES.DOOR;
  g[15][32] = TILES.DOOR;
  fillRect(g, 30, 16, 4, 2, TILES.COBBLE);

  // SE Beacon Lighthouse Headland (overlooking the entire harbor & sailboats!)
  fillRect(g, 39, 25, 3, 3, TILES.WALL_WIN);

  // Coastal dune grass & tidepool encounter patches
  carveOrganicBlob(g, 7.5, 5.5, 4.4, 2.6, TILES.TALL_GRASS_A, 11.5, sandOnly);
  carveOrganicBlob(g, 16.5, 4.8, 3.6, 2.0, TILES.TALL_GRASS_A, 11.6, sandOnly);
  carveOrganicBlob(g, 7.5, 30.2, 4.0, 2.2, TILES.TALL_GRASS_A, 11.7, sandOnly);
  carveOrganicBlob(g, 41.5, 18.5, 3.0, 3.6, TILES.TALL_GRASS_A, 11.8, sandOnly);

  g[17][22] = TILES.WAYSTONE;
  g[17][23] = TILES.FOUNTAIN;
  g[16][6] = TILES.SIGN;

  return {
    id: 'sunken_coast',
    name: 'Sunken Coast · Tideport',
    subtitle: 'Zone 5 · Tideport Harbor City, Lighthouse & Abyssal Shrine (Lv. 22–28)',
    width: w,
    height: h,
    battleBg: 'coast',
    weather: 'pollen',
    isInterior: false,
    grid: g,
    warps: [
      // North causeway -> Redmesa & Rustcanyon (matching the Solara Atlas!)
      { x: 21, y: 0, targetMap: 'rustcanyon_trail', targetX: 21, targetY: 32, targetFacing: 'up' },
      { x: 22, y: 0, targetMap: 'rustcanyon_trail', targetX: 22, targetY: 32, targetFacing: 'up' },
      { x: 23, y: 0, targetMap: 'rustcanyon_trail', targetX: 22, targetY: 32, targetFacing: 'up' },
      { x: 24, y: 0, targetMap: 'rustcanyon_trail', targetX: 23, targetY: 32, targetFacing: 'up' },
      // East coastal boardwalk -> Mirehaven & Bogveil Marsh (matching the Solara Atlas!)
      { x: 47, y: 17, targetMap: 'bogveil_marsh', targetX: 21, targetY: 32, targetFacing: 'up' },
      { x: 47, y: 18, targetMap: 'bogveil_marsh', targetX: 22, targetY: 32, targetFacing: 'up' },
      { x: 47, y: 19, targetMap: 'bogveil_marsh', targetX: 23, targetY: 32, targetFacing: 'up' },
      { x: 10, y: 13, targetMap: 'outfitter_shop', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 11, y: 13, targetMap: 'outfitter_shop', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 9, y: 25, targetMap: 'sanctuary_lodge', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 10, y: 25, targetMap: 'sanctuary_lodge', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 15, y: 11, targetMap: 'sanctuary_lodge', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 16, y: 11, targetMap: 'sanctuary_lodge', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 31, y: 15, targetMap: 'outfitter_shop', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 32, y: 15, targetMap: 'outfitter_shop', targetX: 7, targetY: 10, targetFacing: 'up' },
    ],
    npcs: [
      {
        id: 'coast_merchant',
        name: 'Quartermaster Jin',
        role: 'merchant',
        spriteRow: 5,
        x: 19,
        y: 19,
        facing: 'up',
        dialogue: ['Need Tide Cores or Apex Cores before approaching the Abyssal Shrine? Step right up to Tideport’s Harbor Market!'],
      },
      {
        id: 'bait_shop_tideport',
        name: 'Harbor Baitmaster Talia',
        role: 'merchant',
        spriteRow: 2,
        spriteId: 9,
        x: 25,
        y: 19,
        facing: 'down',
        dialogue: [
          'Tideport’s finest Bait & Tackle! Grab Fish-only worms, 100% Wildkin Aether Bait, or a high-tier rod for deep coastal lunkers!',
        ],
      },
      {
        id: 'trainer_orso',
        name: 'Harbor Captain Orso',
        role: 'trainer',
        spriteRow: 5,
        spriteId: 7,
        x: 37,
        y: 23,
        facing: 'left',
        sightRange: 4,
        challengeChance: 0.72,
        dialogue: [
          'The Tideport Beacon Lighthouse guides every vessel home! Think your squad can weather a true harbor squall?',
        ],
        afterDefeatDialogue: [
          'Fair winds to you, Wayfarer! That’s the sharpest battling I’ve seen on this quay all season.',
        ],
        trainerTeam: [
          { speciesId: 'anchorite', level: 24 },
          { speciesId: 'galekite', level: 25 },
        ],
        rewardGold: 820,
      },
      {
        id: 'warden_marina',
        name: 'Warden Marina',
        role: 'warden',
        spriteRow: 2,
        x: 22,
        y: 21,
        facing: 'up',
        dialogue: [
          'Ahoy, Wayfarer! I’m Warden Marina of Tideport Harbor!',
          'Ride the surf against my coral and storm crew to win the Tidewatch Coast Sigil!',
        ],
        afterDefeatDialogue: [
          'Smooth sailing! You’ve earned the Tidewatch Coast Sigil. North across the bridge lies Frosthearth & Frostspire Pass!',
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
        x: 38,
        y: 8,
        introLine: 'The ocean swells with ancient serenity! Mythic Guardian THALASSOR rises from the Abyssal Shrine!',
      },
    ],
    signs: [
      { x: 6, y: 16, text: 'TIDEPORT & SUNKEN COAST (Lv. 22–28) — Harbor Piers, Beacon Lighthouse & Northeast Abyssal Shrine of Mythic Thalassor!' },
    ],
    pickups: [
      { id: 'coast_tide_cores', x: 16, y: 5, itemId: 'tide_core', quantity: 4 },
      { id: 'coast_apex_cores', x: 37, y: 29, itemId: 'apex_core', quantity: 2 },
    ],
    clueSpots: [
      {
        id: 'coast_clue_crate',
        x: 6,
        y: 20,
        name: 'Buried Survey Crate',
        style: 'lockbox',
        dormantText:
          'The corner of a salt-crusted expedition crate pokes out of the beach sand south of the western harbor boardwalk. It’s locked tight with a Frostspire survey seal.',
        completedText:
          'The unlatched expedition crate rests half-buried in the sand—you already recovered Garrick’s Obsidian Survey Key from inside.',
      },
    ],
    waterEncounters: [
      { speciesId: 'nibblefin', minLevel: 21, maxLevel: 25, weight: 22, minFishingLevel: 1 },
      { speciesId: 'coralyn', minLevel: 22, maxLevel: 26, weight: 24, minFishingLevel: 2 },
      { speciesId: 'zapray', minLevel: 23, maxLevel: 27, weight: 22, minFishingLevel: 3 },
      { speciesId: 'ripjaw', minLevel: 25, maxLevel: 29, weight: 18, minFishingLevel: 4 },
      { speciesId: 'reefguard', minLevel: 26, maxLevel: 30, weight: 14, minFishingLevel: 5 },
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
  const w = 46, h = 34;
  const g = makeGrid(w, h, TILES.SNOW_FLOOR);
  const snowOnly = new Set<number>([TILES.SNOW_FLOOR]);

  // Organic frosted evergreen forest perimeter
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const wobble = Math.sin(x * 0.36 + y * 0.28) * 0.85;
      if (x < 2.2 + wobble || x > w - 3.2 + wobble || y < 2.2 + wobble || y > h - 3.2 + wobble) {
        g[y][x] = TILES.PINE;
      }
    }
  }
  fillRect(g, 0, 0, w, 2, TILES.PINE);
  fillRect(g, 0, h - 2, w, 2, TILES.PINE);
  fillRect(g, 0, 0, 2, h, TILES.PINE);
  fillRect(g, w - 2, 0, 2, h, TILES.PINE);

  // Winding snow-packed mountain pass & Frosthearth village avenues
  carveWindingPath(
    g,
    [
      [22.5, 33],
      [22.5, 24],
      [22.5, 16],
      [22.5, 8],
      [22.5, 0],
    ],
    2.0,
    TILES.COBBLE,
  );
  carveWindingPath(
    g,
    [
      [9, 24],
      [22.5, 24],
      [35, 24],
    ],
    1.6,
    TILES.COBBLE,
  );
  carveWindingPath(
    g,
    [
      [9, 10],
      [22.5, 10],
      [35, 10],
    ],
    1.6,
    TILES.COBBLE,
  );

  // Shimmering Frozen Glacier Lake flanking Frosthearth's central Waystone Plaza!
  carveOrganicBlob(g, 22.5, 16.5, 12.5, 3.6, TILES.ICE_FLOOR, 12.1);
  carveOrganicBlob(g, 22.5, 15.5, 4.4, 3.2, TILES.COBBLE, 12.2);

  // South pass to Millbrook Town & East alpine ridge to Cinderpeak Wastes (matching the Solara Atlas!)
  fillRect(g, 21, h - 3, 4, 3, TILES.COBBLE);
  fillRect(g, 35, 15, 11, 3, TILES.COBBLE);

  // 4 Frosthearth Alpine Log Cabins (matching the snow-roofed alpine log village on the Atlas!)
  // 1) NW Refuge Lodge (door at x=10..11, y=8 -> sanctuary_lodge)
  fillRect(g, 8, 5, 6, 3, TILES.ROOF_BLUE);
  fillRect(g, 8, 8, 6, 1, TILES.WALL_WIN);
  g[8][10] = TILES.DOOR;
  g[8][11] = TILES.DOOR;
  fillRect(g, 9, 9, 4, 2, TILES.COBBLE);

  // 2) SW Outfitter Cabin (door at x=10..11, y=26 -> outfitter_shop)
  fillRect(g, 8, 23, 6, 3, TILES.ROOF_BLUE);
  fillRect(g, 8, 26, 6, 1, TILES.WALL_WIN);
  g[26][10] = TILES.DOOR;
  g[26][11] = TILES.DOOR;
  fillRect(g, 9, 27, 4, 2, TILES.COBBLE);

  // 3) SE Excavator Garrick's Expedition Cabin (door at x=33..34, y=26 -> sanctuary_lodge)
  fillRect(g, 31, 23, 6, 3, TILES.ROOF_BLUE);
  fillRect(g, 31, 26, 6, 1, TILES.WALL_WIN);
  g[26][33] = TILES.DOOR;
  g[26][34] = TILES.DOOR;
  fillRect(g, 32, 27, 4, 2, TILES.COBBLE);

  // 4) North-Center Hearthside Alpine Inn (door at x=16..17, y=8 -> sanctuary_lodge)
  fillRect(g, 15, 5, 5, 3, TILES.ROOF_BLUE);
  fillRect(g, 15, 8, 5, 1, TILES.WALL_WIN);
  g[8][16] = TILES.DOOR;
  g[8][17] = TILES.DOOR;
  fillRect(g, 15, 9, 5, 2, TILES.COBBLE);

  // Frosted alpine brush encounter drifts
  carveOrganicBlob(g, 15.5, 29, 4.4, 2.2, TILES.TALL_GRASS_A, 12.3, snowOnly);
  carveOrganicBlob(g, 29.5, 29, 4.4, 2.2, TILES.TALL_GRASS_A, 12.4, snowOnly);
  carveOrganicBlob(g, 7, 17, 3.2, 3.6, TILES.TALL_GRASS_A, 12.5, snowOnly);
  carveOrganicBlob(g, 39, 17, 3.2, 3.6, TILES.TALL_GRASS_A, 12.6, snowOnly);
  carveOrganicBlob(g, 30, 5.5, 3.6, 2.2, TILES.TALL_GRASS_A, 12.7, snowOnly);

  // Emerald blooming snow-glade for Mythic Verdanox (NE plateau!)
  carveOrganicBlob(g, 37, 8, 3.8, 3.2, TILES.MOSS_FLOOR, 12.8);

  g[15][22] = TILES.WAYSTONE;
  g[15][23] = TILES.FOUNTAIN;
  g[29][20] = TILES.SIGN;

  return {
    id: 'frostspire_pass',
    name: 'Frostspire Pass · Frosthearth',
    subtitle: 'Zone 6 · Frosthearth Log Village & Frozen Glacier (Lv. 28–35)',
    width: w,
    height: h,
    battleBg: 'frost',
    weather: 'snow',
    isInterior: false,
    grid: g,
    warps: [
      // South pass -> Millbrook Town (matching the Solara Atlas!)
      { x: 21, y: 33, targetMap: 'millbrook_town', targetX: 25, targetY: 2, targetFacing: 'down' },
      { x: 22, y: 33, targetMap: 'millbrook_town', targetX: 26, targetY: 2, targetFacing: 'down' },
      { x: 23, y: 33, targetMap: 'millbrook_town', targetX: 26, targetY: 2, targetFacing: 'down' },
      { x: 24, y: 33, targetMap: 'millbrook_town', targetX: 27, targetY: 2, targetFacing: 'down' },
      // East alpine ridge -> Emberforge & Cinderpeak Wastes (matching the Solara Atlas!)
      { x: 45, y: 15, targetMap: 'cinderpeak_wastes', targetX: 2, targetY: 16, targetFacing: 'right' },
      { x: 45, y: 16, targetMap: 'cinderpeak_wastes', targetX: 2, targetY: 17, targetFacing: 'right' },
      { x: 45, y: 17, targetMap: 'cinderpeak_wastes', targetX: 2, targetY: 18, targetFacing: 'right' },
      { x: 10, y: 8, targetMap: 'sanctuary_lodge', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 11, y: 8, targetMap: 'sanctuary_lodge', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 10, y: 26, targetMap: 'outfitter_shop', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 11, y: 26, targetMap: 'outfitter_shop', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 33, y: 26, targetMap: 'sanctuary_lodge', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 34, y: 26, targetMap: 'sanctuary_lodge', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 16, y: 8, targetMap: 'sanctuary_lodge', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 17, y: 8, targetMap: 'sanctuary_lodge', targetX: 7, targetY: 10, targetFacing: 'up' },
    ],
    npcs: [
      {
        id: 'warden_boreas',
        name: 'Warden Boreas',
        role: 'warden',
        spriteRow: 1,
        x: 22,
        y: 7,
        facing: 'down',
        dialogue: [
          'Only Wayfarers with burning spirit endure Frostspire’s aurora winds! I am Warden Boreas of Frosthearth.',
          'Break through my glacier fortress to claim the Frostspire Glacier Sigil!',
        ],
        afterDefeatDialogue: [
          'A blaze of courage! Carry the Frostspire Glacier Sigil north into Emberforge & Cinderpeak Wastes!',
        ],
        trainerTeam: [
          { speciesId: 'borealis', level: 33 },
          { speciesId: 'cryosteel', level: 34 },
          { speciesId: 'permafrost', level: 36 },
        ],
        rewardGold: 2700,
        sigilReward: 'Frostspire Glacier Sigil',
      },
      {
        id: 'trainer_astrid',
        name: 'Alpine Guide Astrid',
        role: 'trainer',
        spriteRow: 2,
        spriteId: 9,
        x: 16,
        y: 24,
        facing: 'right',
        sightRange: 4,
        challengeChance: 0.72,
        dialogue: [
          'Frosthearth’s hearth-fires stay warm even in the fiercest blizzard! Care to warm up with an alpine battle?',
        ],
        afterDefeatDialogue: [
          'Fiery spirit! Watch for glittering glacial crystals along the frozen lake.',
        ],
        trainerTeam: [
          { speciesId: 'rimeowl', level: 30 },
          { speciesId: 'hailram', level: 31 },
        ],
        rewardGold: 980,
      },
      {
        id: 'frost_excavator',
        name: 'Excavator Garrick',
        role: 'villager',
        spriteRow: 5,
        spriteId: 5,
        x: 26,
        y: 16,
        facing: 'left',
        lookAround: true,
        dialogue: [
          'Keep that Relic-Hunter’s Shovel handy, {name}! Stand right on the crimson ✕ of any Treasure Map you find and dig (or press G) to unearth buried chests across Solara!',
        ],
        dialogueByRank: {
          vanguard: [
            'Vanguard {name}! Keep that Relic-Hunter’s Shovel sharp—digging up Ancient and Sovereign Treasure Maps is the fastest way to fund a Summit ascent!',
          ],
          warden: [
            'Warden {name}! Even the Syndicate stays clear of Frostspire now that you hold six Sigils.',
          ],
          grand_warden: [
            'Grand Warden {name}! My obsidian-edged shovel helped arm Solara’s Champion—best craftwork of my life!',
          ],
        },
      },
    ],
    mythics: [
      {
        id: 'mythic_verdanox',
        speciesId: 'verdanox',
        level: 38,
        x: 37,
        y: 8,
        introLine: 'Emerald blossoms burst straight through the snow! Mythic Guardian VERDANOX steps forward!',
      },
    ],
    signs: [
      { x: 20, y: 29, text: 'FROSTHEARTH & FROSTSPIRE PASS (Lv. 28–35) — Alpine Log Village, Frozen Glacier Lake & Northeast Glade of Mythic Verdanox!' },
    ],
    pickups: [
      { id: 'frost_apex_cores', x: 14, y: 28, itemId: 'apex_core', quantity: 3 },
      { id: 'frost_revival', x: 38, y: 28, itemId: 'revival_dew', quantity: 2 },
    ],
    oreNodes: [
      { id: 'frost_ore_1', x: 12, y: 14, tier: 'deep' },
      { id: 'frost_ore_2', x: 34, y: 15, tier: 'apex' },
      { id: 'frost_ore_3', x: 29, y: 21, tier: 'apex' },
    ],
    clueSpots: [
      {
        id: 'frost_clue_marker',
        x: 31,
        y: 12,
        name: 'Icebound Survey Stone',
        style: 'plinth',
        dormantText:
          'A frost-encrusted survey stone stands north of the frozen glacier lake’s eastern rim. Its etched compass plate is glazed over with snow.',
        completedText:
          'The cleared Icebound Survey Stone where you traced Garrick’s expedition ledger south to Quartermaster Jin at Sunken Coast.',
      },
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
  const w = 46, h = 34;
  const g = makeGrid(w, h, TILES.VOLCANO_FLOOR);
  const volcOnly = new Set<number>([TILES.VOLCANO_FLOOR]);

  // Molten Caldera Lava Rim encircling Emberforge & Cinderpeak!
  fillRect(g, 0, 0, w, 2, TILES.LAVA_A);
  fillRect(g, 0, h - 2, w, 2, TILES.LAVA_A);
  fillRect(g, 0, 0, 2, h, TILES.LAVA_A);
  fillRect(g, w - 2, 0, 2, h, TILES.LAVA_A);

  // Winding Glowing Molten Lava Rivers splitting the obsidian caldera (matches Atlas volcano & lava river!)
  carveWindingPath(
    g,
    [
      [2, 13],
      [11, 12],
      [22.5, 13],
      [34, 12],
      [43, 13],
    ],
    1.5,
    TILES.LAVA_A,
  );
  carveOrganicBlob(g, 38, 25, 4.4, 3.6, TILES.LAVA_A, 13.1);
  carveOrganicBlob(g, 7, 25, 4.0, 3.4, TILES.LAVA_A, 13.2);

  // Grand Obsidian Flagstone Citadel Causeways & West Bridge from Frostspire Pass!
  fillRect(g, 21, 0, 4, h - 2, TILES.COBBLE);
  fillRect(g, 0, 16, 38, 4, TILES.COBBLE);
  carveOrganicBlob(g, 22.5, 17.5, 6.2, 4.2, TILES.COBBLE, 13.3);
  // Twin Obsidian Causeways crossing the northern lava river to the Three Mythic Caldera Altars!
  fillRect(g, 9, 6, 3, 12, TILES.COBBLE);
  fillRect(g, 34, 6, 3, 12, TILES.COBBLE);
  carveOrganicBlob(g, 10.5, 6.5, 3.4, 2.8, TILES.COBBLE, 13.4);
  carveOrganicBlob(g, 22.5, 5.5, 3.8, 2.8, TILES.COBBLE, 13.5);
  carveOrganicBlob(g, 35.5, 6.5, 3.4, 2.8, TILES.COBBLE, 13.6);

  // Emberforge Citadel Basalt Forge Keeps (matching the burning volcanic fortress painted on the Atlas!)
  // 1) West Sanctuary Bastion (door at x=12..13, y=24 -> sanctuary_lodge)
  fillRect(g, 10, 21, 6, 3, TILES.ROOF_RED);
  fillRect(g, 10, 24, 6, 1, TILES.WALL_WIN);
  g[24][12] = TILES.DOOR;
  g[24][13] = TILES.DOOR;
  fillRect(g, 11, 20, 4, 2, TILES.COBBLE);
  fillRect(g, 11, 25, 11, 2, TILES.COBBLE);

  // 2) East Forge Armory Outfitter (door at x=31..32, y=24 -> outfitter_shop)
  fillRect(g, 29, 21, 6, 3, TILES.ROOF_RED);
  fillRect(g, 29, 24, 6, 1, TILES.WALL_WIN);
  g[24][31] = TILES.DOOR;
  g[24][32] = TILES.DOOR;
  fillRect(g, 30, 20, 4, 2, TILES.COBBLE);
  fillRect(g, 24, 25, 11, 2, TILES.COBBLE);

  // Charred Volcanic Ash-Brush encounter pockets
  carveOrganicBlob(g, 14, 29.5, 4.6, 2.0, TILES.TALL_GRASS_A, 13.7, volcOnly);
  carveOrganicBlob(g, 31, 29.5, 4.6, 2.0, TILES.TALL_GRASS_A, 13.8, volcOnly);
  carveOrganicBlob(g, 16, 8.2, 3.2, 2.4, TILES.TALL_GRASS_A, 13.9, volcOnly);
  carveOrganicBlob(g, 29, 8.2, 3.2, 2.4, TILES.TALL_GRASS_A, 14.0, volcOnly);

  g[17][22] = TILES.WAYSTONE;
  g[17][23] = TILES.FOUNTAIN;
  g[29][20] = TILES.SIGN;

  return {
    id: 'cinderpeak_wastes',
    name: 'Cinderpeak · Emberforge',
    subtitle: 'Zone 7 · Emberforge Volcanic Citadel & 3 Mythic Altars (Lv. 36–46)',
    width: w,
    height: h,
    battleBg: 'volcano',
    weather: 'embers',
    isInterior: false,
    grid: g,
    warps: [
      // West obsidian pass -> Frosthearth & Frostspire Pass (matching the Solara Atlas!)
      { x: 0, y: 16, targetMap: 'frostspire_pass', targetX: 43, targetY: 15, targetFacing: 'left' },
      { x: 0, y: 17, targetMap: 'frostspire_pass', targetX: 43, targetY: 16, targetFacing: 'left' },
      { x: 0, y: 18, targetMap: 'frostspire_pass', targetX: 43, targetY: 17, targetFacing: 'left' },
      { x: 21, y: 0, targetMap: 'astral_summit', targetX: 18, targetY: 31, targetFacing: 'up' },
      { x: 22, y: 0, targetMap: 'astral_summit', targetX: 19, targetY: 31, targetFacing: 'up' },
      { x: 23, y: 0, targetMap: 'astral_summit', targetX: 20, targetY: 31, targetFacing: 'up' },
      { x: 24, y: 0, targetMap: 'astral_summit', targetX: 21, targetY: 31, targetFacing: 'up' },
      { x: 12, y: 24, targetMap: 'sanctuary_lodge', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 13, y: 24, targetMap: 'sanctuary_lodge', targetX: 7, targetY: 10, targetFacing: 'up' },
      { x: 31, y: 24, targetMap: 'outfitter_shop', targetX: 6, targetY: 10, targetFacing: 'up' },
      { x: 32, y: 24, targetMap: 'outfitter_shop', targetX: 7, targetY: 10, targetFacing: 'up' },
    ],
    npcs: [
      {
        id: 'warden_ignis',
        name: 'Warden Ignis',
        role: 'warden',
        spriteRow: 5,
        x: 13,
        y: 17,
        facing: 'right',
        dialogue: [
          'Feel the heat of Emberforge’s caldera! I am Warden Ignis—defeat my forge titans for the Cinderpeak Ember Sigil!',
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
        x: 32,
        y: 17,
        facing: 'left',
        dialogue: [
          'I guard the eighth and final Trial before the floating Celestial Summit. Face my eclipse shadows for the Eclipse Gloom Sigil!',
        ],
        afterDefeatDialogue: [
          'All eight Sigils stand within your grasp! Ascend north to the floating Astral Summit and challenge Grand Champion Aurelia!',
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
        x: 10,
        y: 6,
        introLine: 'A blazing solar corona splits the ash! Mythic Guardian SOLARIUS descends upon the Sun Shrine!',
      },
      {
        id: 'mythic_vortexia',
        speciesId: 'vortexia',
        level: 48,
        x: 22,
        y: 5,
        introLine: 'Thunder cracks overhead! Mythic Sky Serpent VORTEXIA coils down from the Storm Spire!',
      },
      {
        id: 'mythic_umbrath',
        speciesId: 'umbrath',
        level: 48,
        x: 35,
        y: 6,
        introLine: 'A violet eclipse dims the caldera! Mythic Guardian UMBRATH materializes at the Eclipse Altar!',
      },
    ],
    signs: [
      { x: 20, y: 29, text: 'EMBERFORGE CITADEL & CINDERPEAK WASTES (Lv. 36–46) — Trials 7 & 8 + Caldera Altars of Solarius, Vortexia & Umbrath!' },
    ],
    pickups: [
      { id: 'volcano_apex_cores', x: 14, y: 29, itemId: 'apex_core', quantity: 4 },
      { id: 'volcano_hyper_elixirs', x: 31, y: 29, itemId: 'hyper_tonic', quantity: 3 },
    ],
    oreNodes: [
      { id: 'volcano_ore_1', x: 15, y: 15, tier: 'apex' },
      { id: 'volcano_ore_2', x: 30, y: 15, tier: 'apex' },
      { id: 'volcano_ore_3', x: 27, y: 21, tier: 'apex' },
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
  const w = 40, h = 34;
  // Floating Starlit Sky-Island suspended in starry cloud-void (TILES.ROCK renders as starry sky abyss!)
  const g = makeGrid(w, h, TILES.ROCK);

  // Sculpt the floating diamond-organic sky-island landmass in the center!
  carveOrganicBlob(g, 19.5, 17, 15.2, 13.2, TILES.ASTRAL_FLOOR, 15.1);

  // Twin Shimmering Sky-Waterfalls streaming off the western & eastern cliff edges (matches Atlas floating island!)
  carveWindingPath(
    g,
    [
      [9, 13],
      [9, 22],
      [9, 32],
    ],
    1.4,
    TILES.WATER_A,
  );
  carveWindingPath(
    g,
    [
      [30, 13],
      [30, 22],
      [30, 32],
    ],
    1.4,
    TILES.WATER_A,
  );

  // South Ascent Sky-Bridge from Cinderpeak Wastes & Grand Celestial Moonstone Promenade
  fillRect(g, 18, h - 5, 4, 5, TILES.COBBLE);
  fillRect(g, 18, 6, 4, 24, TILES.COBBLE);
  carveOrganicBlob(g, 19.5, 13, 7.6, 4.8, TILES.COBBLE, 15.2);
  carveOrganicBlob(g, 19.5, 6.5, 4.8, 3.2, TILES.COBBLE, 15.3);

  // Starlit Ruin Grass (Pseudo-Apex Stardust, Relicore & Mimicrest!)
  const astralOnly = new Set<number>([TILES.ASTRAL_FLOOR]);
  carveOrganicBlob(g, 13.5, 22, 3.2, 4.2, TILES.TALL_GRASS_A, 15.4, astralOnly);
  carveOrganicBlob(g, 25.5, 22, 3.2, 4.2, TILES.TALL_GRASS_A, 15.5, astralOnly);

  g[22][19] = TILES.WAYSTONE;
  g[22][20] = TILES.FOUNTAIN;
  g[22][17] = TILES.VAULT_PC;

  return {
    id: 'astral_summit',
    name: 'Astral Ruins & Celestial Summit',
    subtitle: 'Zone 8 · Floating Sky-Island, Twin Sky-Falls & #100 Aetherion (Lv. 46–60)',
    width: w,
    height: h,
    battleBg: 'astral',
    weather: 'stars',
    isInterior: false,
    grid: g,
    warps: [
      { x: 18, y: 33, targetMap: 'cinderpeak_wastes', targetX: 21, targetY: 2, targetFacing: 'down' },
      { x: 19, y: 33, targetMap: 'cinderpeak_wastes', targetX: 22, targetY: 2, targetFacing: 'down' },
      { x: 20, y: 33, targetMap: 'cinderpeak_wastes', targetX: 23, targetY: 2, targetFacing: 'down' },
      { x: 21, y: 33, targetMap: 'cinderpeak_wastes', targetX: 24, targetY: 2, targetFacing: 'down' },
    ],
    npcs: [
      {
        id: 'summit_merchant',
        name: 'Astral Keeper',
        role: 'merchant',
        spriteRow: 1,
        x: 24,
        y: 16,
        facing: 'left',
        dialogue: ['You stand atop Solara’s floating Celestial Summit! Stock up on Apex Cores, Hyper Elixirs, or a legendary Relic Core before facing the Champion!'],
      },
      {
        id: 'champion_aurelia',
        name: 'Grand Champion Aurelia',
        role: 'warden',
        spriteRow: 2,
        x: 19,
        y: 13,
        facing: 'down',
        dialogue: [
          'At last, a Wayfarer worthy of the floating Celestial Summit! I am Grand Champion Aurelia.',
          'Show me everything you and your Wildkins learned across all eight biomes of Solara!',
        ],
        afterDefeatDialogue: [
          'Unbelievable! You are Solara’s new Grand Champion! Step north across the Starlit Arch to the Prime Sanctum — #100 Aetherion awaits your challenge!',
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
        x: 19,
        y: 6,
        introLine: 'Starlight converges into radiant rings of alloy and crystal! #100 Prime Architect AETHERION awakens!',
      },
    ],
    signs: [],
    pickups: [
      { id: 'summit_relic_core', x: 14, y: 13, itemId: 'relic_core', quantity: 1 },
      { id: 'summit_hyper_elixir', x: 25, y: 13, itemId: 'hyper_tonic', quantity: 3 },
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

function buildCozyInterior(opts: {
  id: MapId;
  name: string;
  subtitle: string;
  floorTile: number;
  returnMap: MapId;
  returnX: number;
  returnY: number;
  npcs: MapNpc[];
  hasFountain?: boolean;
  signs?: MapSign[];
}): GameMapDef {
  const w = 14, h = 12;
  const g = makeGrid(w, h, opts.floorTile);
  fillRect(g, 0, 0, w, 2, TILES.WALL_INT);
  fillRect(g, 0, h - 1, w, 1, TILES.WALL_INT);
  fillRect(g, 0, 0, 1, h, TILES.WALL_INT);
  fillRect(g, w - 1, 0, 1, h, TILES.WALL_INT);

  fillRect(g, 1, 2, 3, 1, TILES.BOOKSHELF);
  fillRect(g, 10, 2, 3, 1, TILES.BOOKSHELF);
  if (opts.hasFountain) {
    g[3][11] = TILES.FOUNTAIN;
  }
  g[11][6] = TILES.EXIT_RUG;
  g[11][7] = TILES.EXIT_RUG;

  return {
    id: opts.id,
    name: opts.name,
    subtitle: opts.subtitle,
    width: w,
    height: h,
    battleBg: 'indoor',
    isInterior: true,
    grid: g,
    warps: [
      { x: 6, y: 11, targetMap: opts.returnMap, targetX: opts.returnX, targetY: opts.returnY, targetFacing: 'down' },
      { x: 7, y: 11, targetMap: opts.returnMap, targetX: opts.returnX, targetY: opts.returnY, targetFacing: 'down' },
    ],
    npcs: opts.npcs,
    signs: opts.signs ?? [],
    pickups: [],
    encounters: [],
  };
}

function buildSunmeadowHome(): GameMapDef {
  return buildCozyInterior({
    id: 'sunmeadow_home',
    name: 'Home Cottage',
    subtitle: 'Aunt Clara’s Sunmeadow Cottage',
    floorTile: TILES.FLOOR_WOOD,
    returnMap: 'sunmeadow_village',
    returnX: 17,
    returnY: 16,
    hasFountain: true,
    npcs: [
      {
        id: 'home_aunt_clara',
        name: 'Aunt Clara',
        role: 'healer',
        spriteRow: 2,
        spriteId: 8,
        x: 5,
        y: 5,
        facing: 'down',
        lookAround: true,
        cutsceneId: 'chapter1_home_sendoff',
        grantKeyItemId: 'wayfarer_charm',
        dialogue: [
          'Welcome home, sweetheart! Sit for a moment and let me patch up your Wildkins with warm meadow tea.',
        ],
      },
      {
        id: 'home_cousin_leo',
        name: 'Cousin Leo',
        role: 'villager',
        spriteRow: 0,
        spriteId: 3,
        x: 9,
        y: 6,
        facing: 'left',
        lookAround: true,
        dialogue: [
          'Hey! I caught a breezy little Zephyret on the ridge—want to make a fair beginner swap?',
        ],
        tradeOffer: {
          id: 'leo_glimwisp',
          wantSpeciesId: 'puddletad',
          giveSpeciesId: 'zephyret',
          giveLevel: 3,
          giveNickname: 'Breeze',
          introLines: [
            'I’ve been hoping to raise a playful Puddletad for our garden pond! If you catch one along Dewdrop Trail or the brook, I’ll swap you my friendly Lv. 3 Zephyret!',
          ],
          missingLines: [
            'Looks like you don’t have a spare Puddletad on hand right now. Try catching one in the tall grass or ponds north on Dewdrop Trail and come right back!',
          ],
          completedLines: [
            'Puddletad is already splashing happily in our rain barrel! Take good care of Breeze the Zephyret!',
          ],
        },
      },
      {
        id: 'home_pet_peepchick',
        name: 'Pip (House Pet)',
        role: 'villager',
        spriteRow: 0,
        petSpeciesId: 'cloverbug',
        x: 3,
        y: 7,
        facing: 'right',
        dialogue: [
          'Bzz-chirp! Pip the Cloverbug wiggles its spotted wings happily by the warm hearth!',
        ],
      },
    ],
    signs: [
      { x: 2, y: 2, text: 'AUNT CLARA’S HERBAL JOURNAL — “Sunleaf tea restores tired Wildkins, and a kind heart draws rare creatures out of hiding.”' },
      { x: 11, y: 2, text: 'SOLARA TRAVEL ATLAS — Pins mark Sunmeadow Village, Blossom Orchard, Dewdrop Brook, and Millbrook Town.' },
    ],
  });
}

function buildKaelHome(): GameMapDef {
  return buildCozyInterior({
    id: 'kael_home',
    name: 'Kael’s Family Cottage',
    subtitle: 'West Lane, Sunmeadow Village',
    floorTile: TILES.FLOOR_WOOD,
    returnMap: 'sunmeadow_village',
    returnX: 13,
    returnY: 27,
    npcs: [
      {
        id: 'kael_mom_mara',
        name: 'Mara (Kael’s Mom)',
        role: 'villager',
        spriteRow: 2,
        spriteId: 7,
        x: 6,
        y: 5,
        facing: 'down',
        lookAround: true,
        dialogue: [
          'Oh, hello {name}! Kael bolted out the door at sunrise talking about nothing but the Bonding Rite and beating you to Sunlit Clearing!',
          'He pretends to be all competitive, you know, but he’s been looking up to you since you two were little. Keep an eye out for each other out there, alright?',
        ],
      },
      {
        id: 'kael_pet_spark',
        name: 'Bramble (House Pet)',
        role: 'villager',
        spriteRow: 0,
        spriteId: 1,
        petSpeciesId: 'cottontuft',
        x: 9,
        y: 7,
        facing: 'left',
        dialogue: [
          'Bramble the Cottontuft puffs up its woolly tail and hops happily around Kael’s old training boots!',
        ],
      },
    ],
    signs: [
      { x: 11, y: 8, text: 'KAEL’S TRAINING JOURNAL — "Goal #1: Beat {name} in our first spar. Goal #2: Make Seeker before autumn. Goal #3: Find out what that rift in the sky really was..."' },
      { x: 11, y: 9, text: 'KAEL’S TRAINING JOURNAL — "Goal #1: Beat {name} in our first spar. Goal #2: Make Seeker before autumn. Goal #3: Find out what that rift in the sky really was..."' },
    ],
  });
}

function buildOrinCottage(): GameMapDef {
  return buildCozyInterior({
    id: 'orin_cottage',
    name: 'Keeper Orin’s Lore Cottage',
    subtitle: 'East Hillside, Sunmeadow Village',
    floorTile: TILES.FLOOR_WOOD,
    returnMap: 'sunmeadow_village',
    returnX: 44,
    returnY: 13,
    npcs: [
      {
        id: 'orin_apprentice_milo',
        name: 'Scribe Milo',
        role: 'villager',
        spriteRow: 1,
        spriteId: 6,
        x: 6,
        y: 5,
        facing: 'down',
        lookAround: true,
        dialogue: [
          'Keeper Orin collects old charts of Solara’s Leylines and forgotten Waystones. He says every town’s Waystone remembers the resonance of whoever attunes it!',
          'If you ever find a faded Treasure Map bottle out in the wilds, read the landmark sketch carefully—the crimson X always lines up with a real spot on the map.',
        ],
      },
    ],
    signs: [
      { x: 11, y: 8, text: 'KEEPER ORIN’S LEYLINE ATLAS — Ancient ink sketches trace glowing Waystones from Sunmeadow all the way north to the Celestial Summit.' },
      { x: 11, y: 9, text: 'KEEPER ORIN’S LEYLINE ATLAS — Ancient ink sketches trace glowing Waystones from Sunmeadow all the way north to the Celestial Summit.' },
    ],
  });
}

function buildTaliaCottage(): GameMapDef {
  return buildCozyInterior({
    id: 'talia_cottage',
    name: 'Talia’s Hearth Bakery',
    subtitle: 'East Market Plaza, Sunmeadow Village',
    floorTile: TILES.FLOOR_WOOD,
    returnMap: 'sunmeadow_village',
    returnX: 40,
    returnY: 22,
    npcs: [
      {
        id: 'talia_daughter_pippa',
        name: 'Pippa',
        role: 'villager',
        spriteRow: 2,
        spriteId: 10,
        x: 7,
        y: 6,
        facing: 'down',
        lookAround: true,
        dialogue: [
          'Mom’s out delivering Sunberry Tarts by the plaza! The whole house smells like cinnamon and honey today.',
        ],
        giftItem: {
          id: 'talia_bakery_tonic',
          itemId: 'herb_tonic',
          quantity: 1,
          introLines: [
            'Wait—are you heading out onto Dewdrop Trail? Here, Mom told me to share a warm Meadow Tonic with any new Wildbound!',
          ],
          afterLines: [
            'Good luck out there! Bring back stories about the giant Wildkins up in Whispering Woods!',
          ],
        },
      },
    ],
    signs: [
      { x: 11, y: 8, text: 'TALIA’S RECIPE BOOK — "Sunberry Meadow Tart: Crushed golden honeyberries, warm hearth butter, and a pinch of orchard blossom sugar."' },
      { x: 11, y: 9, text: 'TALIA’S RECIPE BOOK — "Sunberry Meadow Tart: Crushed golden honeyberries, warm hearth butter, and a pinch of orchard blossom sugar."' },
    ],
  });
}

function buildRowanCottage(): GameMapDef {
  return buildCozyInterior({
    id: 'rowan_cottage',
    name: 'Rowan’s Carpentry Cottage',
    subtitle: 'West Hillside, Sunmeadow Village',
    floorTile: TILES.FLOOR_WOOD,
    returnMap: 'sunmeadow_village',
    returnX: 11,
    returnY: 21,
    npcs: [
      {
        id: 'rowan_wife_bryn',
        name: 'Bryn',
        role: 'villager',
        spriteRow: 2,
        spriteId: 12,
        x: 6,
        y: 6,
        facing: 'right',
        lookAround: true,
        dialogue: [
          'Rowan spends all morning inspecting the village bridge and fences, and all evening carving wooden Wildkin figurines.',
          'Sunmeadow may be small, {name}, but every single roof here has a story!',
        ],
      },
    ],
    signs: [
      { x: 11, y: 8, text: 'ROWAN’S CARVING BENCH — Tiny hand-whittled oak figurines of Blazeling, Finspark, and Bramblet sit neatly beside wood shavings.' },
      { x: 11, y: 9, text: 'ROWAN’S CARVING BENCH — Tiny hand-whittled oak figurines of Blazeling, Finspark, and Bramblet sit neatly beside wood shavings.' },
    ],
  });
}

function buildFernCottage(): GameMapDef {
  return buildCozyInterior({
    id: 'fern_cottage',
    name: 'Herbalist Fern’s Cottage',
    subtitle: 'East Hillside, Sunmeadow Village',
    floorTile: TILES.FLOOR_WOOD,
    returnMap: 'sunmeadow_village',
    returnX: 49,
    returnY: 19,
    npcs: [
      {
        id: 'sunmeadow_herbalist_nora',
        name: 'Herbalist Nora',
        role: 'villager',
        spriteRow: 2,
        spriteId: 6,
        x: 6,
        y: 5,
        facing: 'down',
        lookAround: true,
        dialogue: [
          'Welcome in! I dry sunleaf bundles and lavender petals for the Sanctuary Lodge across the square.',
          'Whenever the wind blows east from Blossom Orchard, our whole hillside smells like apple blossoms!',
        ],
      },
    ],
    signs: [
      { x: 11, y: 8, text: 'HERB DRYING RACK — Bundles of sunleaf, chamomile, and meadow mint hang neatly from twine.' },
    ],
  });
}

function buildPipCottage(): GameMapDef {
  return buildCozyInterior({
    id: 'pip_cottage',
    name: 'Pip’s Moss-Stone Cottage',
    subtitle: 'Lower East Lane, Sunmeadow Village',
    floorTile: TILES.FLOOR_WOOD,
    returnMap: 'sunmeadow_village',
    returnX: 47,
    returnY: 26,
    npcs: [
      {
        id: 'sunmeadow_villager_theo',
        name: 'Weaver Theo',
        role: 'villager',
        spriteRow: 1,
        spriteId: 9,
        x: 6,
        y: 6,
        facing: 'right',
        lookAround: true,
        dialogue: [
          'Listen closely and you can hear the twin arched bridges humming above the riverbend right outside our garden wall!',
          'That old Waystone on the peninsula has watched over Sunmeadow since my grandparents were kids.',
        ],
      },
    ],
    signs: [
      { x: 11, y: 8, text: 'WEAVER’S LOOM — Colorful market stall awnings and woolen travel cloaks sit folded by the hearth.' },
    ],
  });
}

function buildSunmeadowBarn(): GameMapDef {
  return buildCozyInterior({
    id: 'sunmeadow_barn',
    name: 'Sunmeadow Red Barn',
    subtitle: 'Southern Farmlands Hayloft',
    floorTile: TILES.FLOOR_WOOD,
    returnMap: 'sunmeadow_village',
    returnX: 21,
    returnY: 39,
    npcs: [
      {
        id: 'barn_keeper_hal',
        name: 'Stablehand Hal',
        role: 'villager',
        spriteRow: 1,
        spriteId: 7,
        x: 6,
        y: 5,
        facing: 'down',
        lookAround: true,
        dialogue: [
          'Mind your boots—fresh golden hay just came in from the eastern wheat fields!',
          'Our three paddock horses love trotting out south of the twin stone bridges.',
        ],
      },
    ],
    signs: [
      { x: 11, y: 8, text: 'BARN LEDGER — Oats, saddles, and fresh meadow hay for Sunmeadow’s workhorses.' },
    ],
  });
}

function buildOrchardCottage(): GameMapDef {
  return buildCozyInterior({
    id: 'orchard_cottage',
    name: 'Hazel’s Orchard Cottage',
    subtitle: 'Blossom Orchard Sanctuary',
    floorTile: TILES.FLOOR_WOOD,
    returnMap: 'sunmeadow_orchard',
    returnX: 10,
    returnY: 6,
    npcs: [
      {
        id: 'orchard_elder_maeve',
        name: 'Elder Maeve',
        role: 'villager',
        spriteRow: 2,
        spriteId: 2,
        x: 5,
        y: 5,
        facing: 'down',
        cutsceneId: 'chapter2_orchard_syndicate',
        dialogue: [
          'Thank you for saving Blossom Orchard’s Sunpetal Resonance Lens! Keep your eyes sharp up north in Sunlit Clearing.',
        ],
      },
      {
        id: 'orchard_herbalist_hazel',
        name: 'Herbalist Hazel',
        role: 'villager',
        spriteRow: 2,
        spriteId: 10,
        x: 9,
        y: 7,
        facing: 'left',
        wanderRadius: 1,
        dialogue: [
          'Our orchard blossoms brew the sweetest restorative tonics in Solara!',
        ],
        giftItem: {
          id: 'hazel_orchard_tonic',
          itemId: 'herb_tonic',
          quantity: 2,
          introLines: [
            'Welcome into our cottage, Wayfarer! I just bottled a fresh batch of Sunleaf Tonics from the orchard petals—please take two for the road!',
          ],
          afterLines: [
            'Blossom petals smell best right after morning rain. Come rest by our hearth anytime!',
          ],
        },
      },
      {
        id: 'orchard_pet_fungaloo',
        name: 'Petal (House Pet)',
        role: 'villager',
        spriteRow: 0,
        petSpeciesId: 'fungaloo',
        x: 3,
        y: 8,
        facing: 'right',
        dialogue: [
          'Puff-glow! Petal the Fungaloo bounces softly on the woven rug, scattering tiny sparkles!',
        ],
      },
    ],
    signs: [
      { x: 2, y: 2, text: 'ORCHARD LEDGER — “Blossom Honey draws shy Grass Wildkins into the western glades.”' },
    ],
  });
}

function buildBrookCabin(): GameMapDef {
  return buildCozyInterior({
    id: 'brook_cabin',
    name: 'Angler’s Cabin',
    subtitle: 'Dewdrop Brook Lodge',
    floorTile: TILES.FLOOR_WOOD,
    returnMap: 'dewdrop_brook',
    returnX: 8,
    returnY: 5,
    npcs: [
      {
        id: 'cabin_angler_finn',
        name: 'Old Angler Finn',
        role: 'villager',
        spriteRow: 5,
        spriteId: 9,
        x: 5,
        y: 5,
        facing: 'down',
        lookAround: true,
        dialogue: [
          'These river charts go back sixty years! Water Wildkins always gather thickest along the eastern bends after sunrise.',
        ],
      },
      {
        id: 'cabin_deckhand_coral',
        name: 'Deckhand Coral',
        role: 'villager',
        spriteRow: 4,
        spriteId: 4,
        x: 9,
        y: 6,
        facing: 'left',
        lookAround: true,
        dialogue: [
          'I’m studying brook swimmers for Finn’s fishing almanac—got a Nibblefin to trade?',
        ],
        tradeOffer: {
          id: 'coral_creeknewt',
          wantSpeciesId: 'nibblefin',
          giveSpeciesId: 'mudhop',
          giveLevel: 5,
          giveNickname: 'Splash',
          introLines: [
            'I need a feisty Nibblefin for my stream-current study! Reel one in with your rod and trade it to me, and I’ll send you off with my sturdy Lv. 5 Mudhop!',
          ],
          missingLines: [
            'You don’t have a spare Nibblefin yet—try fishing along Dewdrop Brook once you’ve earned your Angler’s Rod from Old Angler Finn!',
          ],
          completedLines: [
            'That Nibblefin loves darting around our wooden water basin! How’s Splash the Mudhop treating you?',
          ],
        },
      },
      {
        id: 'cabin_pet_dewsnail',
        name: 'Shelly (House Pet)',
        role: 'villager',
        spriteRow: 0,
        petSpeciesId: 'dewsnail',
        x: 3,
        y: 7,
        facing: 'right',
        dialogue: [
          'Bloop! Shelly the Dewsnail peeks out of its glistening shell and nudges your boot!',
        ],
      },
    ],
    signs: [
      { x: 2, y: 2, text: 'RIVER FISHING CHARTS — “Higher Fishing skill hooks rarer Water Wildkins—and even sunken Treasure Bottles!”' },
    ],
  });
}

function buildClearingOutpost(): GameMapDef {
  return buildCozyInterior({
    id: 'clearing_outpost',
    name: 'Waystone Ranger Outpost',
    subtitle: 'Sunlit Clearing Research Post',
    floorTile: TILES.FLOOR_LAB,
    returnMap: 'sunlit_clearing',
    returnX: 14,
    returnY: 26,
    hasFountain: true,
    npcs: [
      {
        id: 'outpost_soren',
        name: 'Archivist Soren',
        role: 'villager',
        spriteRow: 1,
        spriteId: 6,
        x: 5,
        y: 5,
        facing: 'down',
        cutsceneId: 'chapter2_outpost_leyline',
        dialogue: [
          'My Waystone Cipher shows Commander Vex’s Siphon Array targeting all six Mythic Shrines across Solara. Head north through Whispering Woods and find Master Wren!',
        ],
      },
      {
        id: 'outpost_scout_wrenley',
        name: 'Scout Wrenley',
        role: 'villager',
        spriteRow: 4,
        spriteId: 5,
        x: 9,
        y: 7,
        facing: 'left',
        wanderRadius: 1,
        dialogue: [
          'We monitor Waystone tremors and buried relic signals from right here!',
        ],
        giftItem: {
          id: 'wrenley_outpost_prisms',
          itemId: 'bind_core',
          quantity: 3,
          introLines: [
            'Good to see a fellow Wayfarer in the Outpost! Take these 3 spare Capture Prisms from our ranger supply crate—Glimmerstone Cavern to the west is full of rare Earth & Shadow Wildkins!',
          ],
          afterLines: [
            'If you ever find a weathered Treasure Map on the trail, open it from your Pack—some spots hide rare Prisms and Shards!',
          ],
        },
      },
      {
        id: 'outpost_pet_zephyret',
        name: 'Breezy (Outpost Messenger)',
        role: 'villager',
        spriteRow: 0,
        petSpeciesId: 'zephyret',
        x: 3,
        y: 7,
        facing: 'right',
        dialogue: [
          'Chirp-wheee! Breezy the Zephyret puffs up its sky-blue feathers proudly on its perch!',
        ],
      },
    ],
    signs: [
      { x: 2, y: 2, text: 'WAYSTONE TELEMETRY LOG — “Six Mythic Shrines anchor Solara’s sky-veins. Unusual readings detected at Sunken Coast and Frostspire Pass.”' },
    ],
  });
}

function buildWoodsHermitCabin(): GameMapDef {
  return buildCozyInterior({
    id: 'woods_hermit_cabin',
    name: 'Canopy Hermit’s Cabin',
    subtitle: 'Master Wren’s Retreat',
    floorTile: TILES.FLOOR_WOOD,
    returnMap: 'whispering_woods',
    returnX: 15,
    returnY: 18,
    hasFountain: true,
    npcs: [
      {
        id: 'hermit_wren',
        name: 'Master Wren',
        role: 'villager',
        spriteRow: 1,
        spriteId: 1,
        x: 5,
        y: 5,
        facing: 'down',
        cutsceneId: 'chapter3_hermit_vex_past',
        dialogue: [
          'Remember what separates a true Wayfarer from the Syndicate: strength born from trust always outlasts power taken by force.',
        ],
      },
      {
        id: 'hermit_disciple_kora',
        name: 'Disciple Kora',
        role: 'villager',
        spriteRow: 4,
        spriteId: 11,
        x: 9,
        y: 6,
        facing: 'left',
        lookAround: true,
        dialogue: [
          'Training under Master Wren taught me patience—and how to befriend rare twilight Wildkins!',
        ],
        tradeOffer: {
          id: 'kora_duskimp',
          wantSpeciesId: 'silkpod',
          giveSpeciesId: 'duskimp',
          giveLevel: 9,
          giveNickname: 'Umbra',
          introLines: [
            'Master Wren asked me to study a luminous Silkpod for our canopy lanterns! If you raise or catch a Silkpod to trade, I’ll entrust you with my Lv. 8 Duskimp!',
          ],
          missingLines: [
            'You’ll need a spare Silkpod in your Party or Vault first—they hang in the mossy brush of Sunlit Clearing and Whispering Woods, or evolve from Dewgrub!',
          ],
          completedLines: [
            'Silkpod’s soft emerald glow lights up the whole cabin at dusk! Train Umbra the Duskimp well—it evolves into Shadefox!',
          ],
        },
      },
      {
        id: 'hermit_pet_glimwisp',
        name: 'Lantern (House Pet)',
        role: 'villager',
        spriteRow: 0,
        petSpeciesId: 'glimwisp',
        x: 3,
        y: 8,
        facing: 'right',
        dialogue: [
          'Fwoosh~ Lantern the Glimwisp hovers gently by the bookshelf, casting warm violet light!',
        ],
      },
    ],
    signs: [
      { x: 2, y: 2, text: 'MASTER WREN’S SCROLLS — “Even the quietest woodland cottage holds stories older than the Wardens.”' },
    ],
  });
}

function buildMillbrookCottage(): GameMapDef {
  return buildCozyInterior({
    id: 'millbrook_cottage',
    name: 'Millbrook Collector’s Cottage',
    subtitle: 'Dorian & Linnea’s Home',
    floorTile: TILES.FLOOR_WOOD,
    returnMap: 'millbrook_town',
    returnX: 21,
    returnY: 10,
    hasFountain: true,
    npcs: [
      {
        id: 'millbrook_collector_dorian',
        name: 'Collector Dorian',
        role: 'villager',
        spriteRow: 5,
        spriteId: 7,
        x: 5,
        y: 5,
        facing: 'down',
        lookAround: true,
        dialogue: [
          'Welcome to our Millbrook cottage! I travel across Solara trading rare Wildkins with promising Wayfarers.',
        ],
        tradeOffer: {
          id: 'dorian_chirpuff',
          wantSpeciesId: 'sparkit',
          giveSpeciesId: 'chirpuff',
          giveLevel: 12,
          giveNickname: 'Chime',
          introLines: [
            'I’m searching for an uncommon Sparkit from Whispering Woods to help test my wind-chime coils! Trade me a Sparkit and I’ll give you my Lv. 12 Chirpuff—it’s a great match for Warden Lyra’s team!',
          ],
          missingLines: [
            'Bring me a spare Sparkit from the deeper tall grass of Whispering Woods south of town and we’ve got an even trade!',
          ],
          completedLines: [
            'Sparkit’s static sparks make my workshop hum! Best of luck at the Verdant Sanctum with Chime!',
          ],
        },
      },
      {
        id: 'millbrook_weaver_linnea',
        name: 'Weaver Linnea',
        role: 'villager',
        spriteRow: 2,
        spriteId: 12,
        x: 9,
        y: 7,
        facing: 'left',
        wanderRadius: 1,
        dialogue: [
          'I weave travel cloaks for Wayfarers heading east toward Rustcanyon Trail!',
        ],
        giftItem: {
          id: 'linnea_super_tonic',
          itemId: 'super_tonic',
          quantity: 1,
          introLines: [
            'Oh, a visitor! Anyone preparing to challenge Warden Lyra at the Verdant Sanctum deserves a proper boost—please take this Super Tonic!',
          ],
          afterLines: [
            'Wind and Fire moves work wonders inside Millbrook’s Verdant Sanctum. Stay safe out on Rustcanyon Trail too!',
          ],
        },
      },
      {
        id: 'millbrook_pet_acornip',
        name: 'Nutmeg (House Pet)',
        role: 'villager',
        spriteRow: 0,
        petSpeciesId: 'acornip',
        x: 3,
        y: 7,
        facing: 'right',
        dialogue: [
          'Tap-tap! Nutmeg the Acornip curls into a happy little ball and rolls against your shoe!',
        ],
      },
    ],
    signs: [
      { x: 2, y: 2, text: 'MILLBROOK SANCTUM NOTES — “Warden Lyra’s Verdant team thrives on Grass-type synergy. Fast Wind or Fire partners shine here!”' },
    ],
  });
}

function buildOrchardTrail(): GameMapDef {
  const w = 36;
  const h = 20;
  const g = makeGrid(w, h, TILES.GRASS);

  // Lush forest perimeter
  fillRect(g, 0, 0, w, 2, TILES.TREE);
  fillRect(g, 0, h - 2, w, 2, TILES.TREE);
  fillRect(g, 0, 0, 2, h, TILES.TREE);
  fillRect(g, w - 2, 0, 2, h, TILES.TREE);

  // Straight East-West scenic country dirt road (y=9..11) from Blossom Orchard (W) to Sunmeadow Village (E)
  fillRect(g, 0, 9, w, 3, TILES.DIRT);

  // Sparkling meadow creek winding North-South with a warm wooden bridge across the road!
  fillRect(g, 16, 2, 3, 16, TILES.WATER_A);
  g[4][15] = TILES.WATER_A;
  g[5][15] = TILES.WATER_A;
  g[14][19] = TILES.WATER_A;
  g[15][19] = TILES.WATER_A;
  fillRect(g, 16, 9, 3, 3, TILES.BRIDGE);

  // Sunlit wildflower patches & gentle starter tall grass glades
  fillRect(g, 4, 4, 8, 4, TILES.TALL_GRASS_A);
  fillRect(g, 22, 13, 9, 4, TILES.TALL_GRASS_A);
  fillRect(g, 5, 13, 7, 3, TILES.FLOWERS);
  fillRect(g, 23, 4, 8, 3, TILES.FLOWERS);

  // Roadside fences & directional signpost
  fillRect(g, 12, 8, 3, 1, TILES.FENCE);
  fillRect(g, 20, 8, 3, 1, TILES.FENCE);
  g[8][29] = TILES.SIGN;
  g[8][6] = TILES.SIGN;

  return {
    id: 'orchard_trail',
    name: 'West Meadow Lane',
    subtitle: 'Sunlit Orchard Road · Lv. 1–3',
    width: w,
    height: h,
    battleBg: 'meadow',
    isInterior: false,
    grid: g,
    warps: [
      // West exit -> Blossom Orchard
      { x: 0, y: 9, targetMap: 'sunmeadow_orchard', targetX: 32, targetY: 13, targetFacing: 'left' },
      { x: 0, y: 10, targetMap: 'sunmeadow_orchard', targetX: 32, targetY: 14, targetFacing: 'left' },
      { x: 0, y: 11, targetMap: 'sunmeadow_orchard', targetX: 32, targetY: 15, targetFacing: 'left' },
      // East exit -> Sunmeadow Village (West Road at y=20..22!)
      { x: 35, y: 9, targetMap: 'sunmeadow_village', targetX: 1, targetY: 20, targetFacing: 'right' },
      { x: 35, y: 10, targetMap: 'sunmeadow_village', targetX: 1, targetY: 21, targetFacing: 'right' },
      { x: 35, y: 11, targetMap: 'sunmeadow_village', targetX: 1, targetY: 22, targetFacing: 'right' },
    ],
    npcs: [
      {
        id: 'lane_traveler_cora',
        name: 'Wanderer Cora',
        role: 'villager',
        spriteRow: 3,
        spriteId: 7,
        x: 21,
        y: 12,
        facing: 'up',
        dialogue: [
          'Nothing beats the smell of warm apples drifting east from Blossom Orchard!',
          'If you keep heading straight west across this brook, you’ll hit the Orchard’s market bridge in no time.',
        ],
      },
      {
        id: 'lane_scout_toby',
        name: 'Novice Toby',
        role: 'trainer',
        spriteRow: 2,
        spriteId: 9,
        x: 10,
        y: 12,
        facing: 'up',
        sightRange: 3,
        rewardGold: 110,
        dialogue: ['My Wildkin and I love training along West Meadow Lane—care for a friendly spar?'],
        afterDefeatDialogue: ['Whoa, you and your partner work so well together! Blossom Orchard is just ahead to the west!'],
        trainerTeam: [
          { speciesId: 'cottontuft', level: 2 },
          { speciesId: 'twigsprout', level: 2 },
        ],
      },
    ],
    signs: [
      { x: 6, y: 8, text: '◄ WEST: Blossom Orchard & Cider House · ► EAST: Sunmeadow Village' },
      { x: 29, y: 8, text: 'WEST MEADOW LANE — Peaceful footpath connecting Sunmeadow Village to Blossom Orchard.' },
    ],
    pickups: [
      { id: 'orchard_lane_chest_1', x: 27, y: 5, itemId: 'vital_tonic', quantity: 2 },
      { id: 'orchard_lane_chest_2', x: 8, y: 15, itemId: 'aether_core', quantity: 2 },
    ],
    encounters: [
      { speciesId: 'pipmouse', minLevel: 1, maxLevel: 2, weight: 24 },
      { speciesId: 'cottontuft', minLevel: 1, maxLevel: 2, weight: 22 },
      { speciesId: 'peepchick', minLevel: 1, maxLevel: 2, weight: 20 },
      { speciesId: 'twigsprout', minLevel: 1, maxLevel: 3, weight: 18 },
      { speciesId: 'fluffseed', minLevel: 2, maxLevel: 3, weight: 16 },
    ],
    waterEncounters: [
      { speciesId: 'puddletad', minLevel: 1, maxLevel: 2, weight: 45, minFishingLevel: 1 },
      { speciesId: 'dewsnail', minLevel: 1, maxLevel: 2, weight: 35, minFishingLevel: 1 },
      { speciesId: 'nibblefin', minLevel: 2, maxLevel: 3, weight: 20, minFishingLevel: 2 },
    ],
  };
}

/** Major towns & story Wayshrine landmarks that hold a discoverable Fast-Travel Waystone Obelisk */
export const WAYSTONE_HUBS: Partial<
  Record<MapId, { x: number; y: number; spawnX: number; spawnY: number }>
> = {
  sunmeadow_village: { x: 31, y: 26, spawnX: 31, spawnY: 27 },
  sunlit_clearing: { x: 27, y: 13, spawnX: 27, spawnY: 14 },
  millbrook_town: { x: 22, y: 14, spawnX: 22, spawnY: 15 },
  rustcanyon_trail: { x: 33, y: 15, spawnX: 33, spawnY: 16 },
  bogveil_marsh: { x: 22, y: 13, spawnX: 22, spawnY: 14 },
  sunken_coast: { x: 22, y: 17, spawnX: 22, spawnY: 18 },
  frostspire_pass: { x: 22, y: 15, spawnX: 22, spawnY: 16 },
  cinderpeak_wastes: { x: 22, y: 17, spawnX: 22, spawnY: 18 },
  astral_summit: { x: 19, y: 22, spawnX: 19, spawnY: 23 },
};

export const MAPS: Record<MapId, GameMapDef> = {
  sunmeadow_village: buildSunmeadowVillage(),
  sunmeadow_home: buildSunmeadowHome(),
  kael_home: buildKaelHome(),
  orin_cottage: buildOrinCottage(),
  talia_cottage: buildTaliaCottage(),
  rowan_cottage: buildRowanCottage(),
  fern_cottage: buildFernCottage(),
  pip_cottage: buildPipCottage(),
  sunmeadow_barn: buildSunmeadowBarn(),
  wayfarer_lab: buildWayfarerLab(),
  sanctuary_lodge: buildSanctuaryLodge(),
  healing_clinic: buildHealingClinic(),
  outfitter_shop: buildOutfitterShop(),
  route_1: buildRoute1(),
  orchard_trail: buildOrchardTrail(),
  sunmeadow_orchard: buildSunmeadowOrchard(),
  orchard_cottage: buildOrchardCottage(),
  orchard_cider_house: buildOrchardCiderHouse(),
  orchard_grower_cottage: buildOrchardGrowerCottage(),
  dewdrop_brook: buildDewdropBrook(),
  brook_cabin: buildBrookCabin(),
  sunlit_clearing: buildSunlitClearing(),
  clearing_outpost: buildClearingOutpost(),
  glimmer_cavern: buildGlimmerCavern(),
  elder_grove: buildElderGrove(),
  whispering_woods: buildWhisperingWoods(),
  woods_hermit_cabin: buildWoodsHermitCabin(),
  millbrook_town: buildMillbrookTown(),
  millbrook_sanctum: buildMillbrookSanctum(),
  millbrook_cottage: buildMillbrookCottage(),
  rustcanyon_trail: buildRustcanyonTrail(),
  bogveil_marsh: buildBogveilMarsh(),
  sunken_coast: buildSunkenCoast(),
  frostspire_pass: buildFrostspirePass(),
  cinderpeak_wastes: buildCinderpeakWastes(),
  astral_summit: buildAstralSummit(),
};

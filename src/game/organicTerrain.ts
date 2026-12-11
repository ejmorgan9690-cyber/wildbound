import { TILES, type GameMapDef } from './maps';

const BASE_TILE = 32;
/** Render outdoor terrain at 2x resolution (64px per 32px world tile) so organic brushwork stays crisp under zoom */
export const ORGANIC_SCALE = 2;
const S = BASE_TILE * ORGANIC_SCALE; // 64px

export interface PaintedTerrainPack {
  meadowGrass?: HTMLImageElement | HTMLCanvasElement;
  dirtTrail?: HTMLImageElement | HTMLCanvasElement;
  cobble?: HTMLImageElement | HTMLCanvasElement;
  water?: HTMLImageElement | HTMLCanvasElement;
  forestMoss?: HTMLImageElement | HTMLCanvasElement;
  tallGrassProp?: HTMLImageElement | HTMLCanvasElement;
  boulderProp?: HTMLImageElement | HTMLCanvasElement;
  flowerBushProp?: HTMLImageElement | HTMLCanvasElement;
}

function hash2(x: number, y: number, salt = 0): number {
  let n =
    Math.imul(x + 374761393, 668265263) ^
    Math.imul(y + 1274126177, 2246822519) ^
    Math.imul(salt + 1, 3266489917);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

interface BiomePalette {
  grassBase: string;
  grassTint?: string;
  grassTintAlpha?: number;
  useForestTex?: boolean;
  dirtBase: string;
  dirtEdge: string;
  dirtTint?: string;
  tallBed: string;
  tallTint?: string;
  waterDeep: string;
  waterShallow: string;
  waterTint?: string;
  bankEarth: string;
  cliffMain: string;
  cliffDark: string;
  cliffHighlight: string;
  cliffTop: string;
}

function getBiomePalette(map: GameMapDef): BiomePalette {
  const id = map.id;
  if (id === 'whispering_woods' || id === 'elder_grove') {
    return {
      grassBase: '#3e6e39',
      useForestTex: true,
      dirtBase: '#bfa06e',
      dirtEdge: '#7d5d36',
      tallBed: '#204a24',
      waterDeep: '#226b99',
      waterShallow: '#58adc7',
      bankEarth: '#593e24',
      cliffMain: '#6e523a',
      cliffDark: '#4a3422',
      cliffHighlight: '#8c6b4d',
      cliffTop: '#3e6e39',
    };
  }
  if (id === 'glimmer_cavern') {
    return {
      grassBase: '#504b59',
      grassTint: '#363042',
      grassTintAlpha: 0.72,
      dirtBase: '#786e7d',
      dirtEdge: '#473e4d',
      dirtTint: '#595163',
      tallBed: '#334157',
      waterDeep: '#1d587a',
      waterShallow: '#55a8c9',
      bankEarth: '#3d3545',
      cliffMain: '#474252',
      cliffDark: '#2c2836',
      cliffHighlight: '#6b647a',
      cliffTop: '#5b5566',
    };
  }
  if (id === 'rustcanyon_trail') {
    return {
      grassBase: '#c77c48',
      grassTint: '#c96f38',
      grassTintAlpha: 0.68,
      dirtBase: '#deb27a',
      dirtEdge: '#9e6836',
      tallBed: '#73622d',
      waterDeep: '#25799e',
      waterShallow: '#6cc0cf',
      bankEarth: '#7d4523',
      cliffMain: '#a35133',
      cliffDark: '#73341f',
      cliffHighlight: '#c7704c',
      cliffTop: '#c77c48',
    };
  }
  if (id === 'bogveil_marsh') {
    return {
      grassBase: '#33614e',
      useForestTex: true,
      grassTint: '#1b4f45',
      grassTintAlpha: 0.45,
      dirtBase: '#8a7a5c',
      dirtEdge: '#594b34',
      tallBed: '#1c473b',
      waterDeep: '#135752',
      waterShallow: '#399e94',
      waterTint: '#0f766e',
      bankEarth: '#453e2e',
      cliffMain: '#4a4d42',
      cliffDark: '#2f332c',
      cliffHighlight: '#676b5c',
      cliffTop: '#33614e',
    };
  }
  if (id === 'sunken_coast') {
    return {
      grassBase: '#6ba04f',
      dirtBase: '#e8ce92',
      dirtEdge: '#bd9d5e',
      tallBed: '#336e42',
      waterDeep: '#0c82b8',
      waterShallow: '#63d2e6',
      bankEarth: '#ad8b4f',
      cliffMain: '#9c8663',
      cliffDark: '#705d40',
      cliffHighlight: '#baa37d',
      cliffTop: '#6ba04f',
    };
  }
  if (id === 'frostspire_pass') {
    return {
      grassBase: '#dce8f2',
      grassTint: '#e2effa',
      grassTintAlpha: 0.82,
      dirtBase: '#b8c8d6',
      dirtEdge: '#8399b0',
      dirtTint: '#cbd8e6',
      tallBed: '#648da3',
      waterDeep: '#266996',
      waterShallow: '#8ecae6',
      bankEarth: '#6e8499',
      cliffMain: '#687c91',
      cliffDark: '#47586b',
      cliffHighlight: '#8da3b8',
      cliffTop: '#ebf4fc',
    };
  }
  if (id === 'cinderpeak_wastes') {
    return {
      grassBase: '#453d40',
      grassTint: '#362d30',
      grassTintAlpha: 0.78,
      dirtBase: '#6b554d',
      dirtEdge: '#42312c',
      dirtTint: '#59453e',
      tallBed: '#542f22',
      waterDeep: '#b91c1c',
      waterShallow: '#fbbf24',
      bankEarth: '#2e201e',
      cliffMain: '#382f33',
      cliffDark: '#211b1e',
      cliffHighlight: '#54474c',
      cliffTop: '#4f4548',
    };
  }
  if (id === 'astral_summit') {
    return {
      grassBase: '#363763',
      grassTint: '#2b2a5c',
      grassTintAlpha: 0.78,
      dirtBase: '#5d5b8f',
      dirtEdge: '#3b3963',
      dirtTint: '#4f4d82',
      tallBed: '#2a3669',
      waterDeep: '#312e81',
      waterShallow: '#818cf8',
      bankEarth: '#2a274d',
      cliffMain: '#2b2952',
      cliffDark: '#191736',
      cliffHighlight: '#48467a',
      cliffTop: '#4c4b82',
    };
  }
  // Sunlit Solara Meadow (Sunmeadow Village, Route 1, Orchard, Brook, Clearing, Millbrook)
  return {
    grassBase: '#699e48',
    dirtBase: '#d4b581',
    dirtEdge: '#9e7844',
    tallBed: '#2e632c',
    waterDeep: '#267fb8',
    waterShallow: '#68c2de',
    bankEarth: '#705130',
    cliffMain: '#8c6543',
    cliffDark: '#63442a',
    cliffHighlight: '#ab8159',
    cliffTop: '#699e48',
  };
}

function isPathTile(t: number): boolean {
  return t === TILES.DIRT || t === TILES.BEACH_SAND || t === TILES.STAIRS;
}
function isCobbleTile(t: number): boolean {
  return t === TILES.COBBLE;
}
function isWaterTile(t: number): boolean {
  return t === TILES.WATER_A || t === TILES.WATER_B || t === TILES.BRIDGE;
}
function isLavaTile(t: number): boolean {
  return t === TILES.LAVA_A || t === TILES.LAVA_B;
}
function isTallGrassTile(t: number): boolean {
  return t === TILES.TALL_GRASS_A || t === TILES.TALL_GRASS_B;
}
function isMossTile(t: number): boolean {
  return t === TILES.MOSS_FLOOR || t === TILES.MARSH_FLOOR;
}

function drawRoundedMask(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  rTL: number,
  rTR: number,
  rBR: number,
  rBL: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + rTL, y);
  ctx.lineTo(x + w - rTR, y);
  if (rTR > 0) ctx.quadraticCurveTo(x + w, y, x + w, y + rTR);
  ctx.lineTo(x + w, y + h - rBR);
  if (rBR > 0) ctx.quadraticCurveTo(x + w, y + h, x + w - rBR, y + h);
  ctx.lineTo(x + rBL, y + h);
  if (rBL > 0) ctx.quadraticCurveTo(x, y + h, x, y + h - rBL);
  ctx.lineTo(x, y + rTL);
  if (rTL > 0) ctx.quadraticCurveTo(x, y, x + rTL, y);
  ctx.closePath();
}

/** Build a scaled seamless CanvasPattern so 512px textures cover ~4x4 tiles naturally */
function makeScaledPattern(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | HTMLCanvasElement | undefined,
  targetSize: number,
): CanvasPattern | null {
  if (!img) return null;
  const off = document.createElement('canvas');
  off.width = targetSize;
  off.height = targetSize;
  const octx = off.getContext('2d');
  if (!octx) return null;
  octx.imageSmoothingEnabled = true;
  octx.drawImage(img, 0, 0, targetSize, targetSize);
  return ctx.createPattern(off, 'repeat');
}

/**
 * Generates a single 2x supersampled, genuinely hand-painted organic terrain canvas for an outdoor map.
 * Blends real seamless painted terrain textures (meadow grass, woodland moss, sandy trail, weathered
 * cobblestone, sunlit river water) with feathered organic corners, painted tall-grass clusters,
 * mossy boulders, wildflower bushes, wooden footbridges, terraced cliffs, and carved stone steps.
 */
export function renderOrganicGroundCanvas(
  map: GameMapDef,
  pack: PaintedTerrainPack = {},
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = map.width * S;
  canvas.height = map.height * S;
  const ctx = canvas.getContext('2d')!;
  const pal = getBiomePalette(map);

  // Create scaled seamless hand-painted texture patterns!
  const patMeadow = makeScaledPattern(ctx, pack.meadowGrass, 256);
  const patForest = makeScaledPattern(ctx, pack.forestMoss, 256);
  const patDirt = makeScaledPattern(ctx, pack.dirtTrail, 256);
  const patCobble = makeScaledPattern(ctx, pack.cobble, 224);
  const patWater = makeScaledPattern(ctx, pack.water, 256);

  const getTile = (tx: number, ty: number): number => {
    if (tx < 0 || ty < 0 || tx >= map.width || ty >= map.height) {
      return (
        map.grid[Math.max(0, Math.min(map.height - 1, ty))]?.[
          Math.max(0, Math.min(map.width - 1, tx))
        ] ?? TILES.GRASS
      );
    }
    return map.grid[ty][tx];
  };

  // 1. CONTINUOUS HAND-PAINTED BASE GROUND (zero tile seams!)
  const basePat = pal.useForestTex ? patForest ?? patMeadow : patMeadow;
  if (basePat) {
    ctx.fillStyle = basePat;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (pal.grassTint && pal.grassTintAlpha) {
      ctx.fillStyle = pal.grassTint;
      ctx.globalAlpha = pal.grassTintAlpha;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = 1;
    }
  } else {
    ctx.fillStyle = pal.grassBase;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // Mossy woodland / marsh / ice / astral regional ground patches with organic rounded blending
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) {
      const t = getTile(tx, ty);
      const px = tx * S;
      const py = ty * S;
      if (isMossTile(t) && !pal.useForestTex) {
        const mn = isMossTile(getTile(tx, ty - 1));
        const ms = isMossTile(getTile(tx, ty + 1));
        const mw = isMossTile(getTile(tx - 1, ty));
        const me = isMossTile(getTile(tx + 1, ty));
        const r = S * 0.38;
        ctx.save();
        drawRoundedMask(
          ctx,
          px - 2,
          py - 2,
          S + 4,
          S + 4,
          !mn && !mw ? r : 0,
          !mn && !me ? r : 0,
          !ms && !me ? r : 0,
          !ms && !mw ? r : 0,
        );
        ctx.fillStyle = patForest ?? '#3f7340';
        ctx.globalAlpha = 0.88;
        ctx.fill();
        ctx.restore();
      } else if (t === TILES.ICE_FLOOR) {
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(px, py, S, S);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px + 10, py + 18);
        ctx.lineTo(px + 28, py + 8);
        ctx.moveTo(px + 34, py + 48);
        ctx.lineTo(px + 54, py + 34);
        ctx.stroke();
      } else if (t === TILES.ASTRAL_FLOOR) {
        ctx.fillStyle = '#312e81';
        ctx.fillRect(px, py, S, S);
        if (hash2(tx, ty, 77) > 0.45) {
          ctx.fillStyle = 'rgba(196, 181, 253, 0.55)';
          ctx.beginPath();
          ctx.arc(px + S * hash2(tx, ty, 78), py + S * hash2(tx, ty, 79), 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  // 2. ORGANIC CURVED HAND-PAINTED DIRT TRAILS & BEACH SAND
  // Pass 2a: Soft warm earthy edge shadow under all paths
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) {
      const t = getTile(tx, ty);
      if (!isPathTile(t)) continue;
      const px = tx * S;
      const py = ty * S;
      const conn = (dx: number, dy: number) => {
        const nt = getTile(tx + dx, ty + dy);
        return isPathTile(nt) || isCobbleTile(nt) || nt === TILES.BRIDGE || nt === TILES.DOOR;
      };
      const n = conn(0, -1);
      const s = conn(0, 1);
      const w = conn(-1, 0);
      const e = conn(1, 0);
      const inset = 5;
      const x0 = w ? px - 2 : px + inset;
      const y0 = n ? py - 2 : py + inset;
      const x1 = e ? px + S + 2 : px + S - inset;
      const y1 = s ? py + S + 2 : py + S - inset;
      const rad = 22;
      ctx.fillStyle = t === TILES.BEACH_SAND ? 'rgba(168, 134, 72, 0.5)' : 'rgba(92, 62, 32, 0.36)';
      drawRoundedMask(
        ctx,
        x0 - 4,
        y0 - 4,
        x1 - x0 + 8,
        y1 - y0 + 8,
        !n && !w ? rad + 4 : 0,
        !n && !e ? rad + 4 : 0,
        !s && !e ? rad + 4 : 0,
        !s && !w ? rad + 4 : 0,
      );
      ctx.fill();
    }
  }

  // Pass 2b: Real painted dirt-trail texture fill with curved auto-tiled borders!
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) {
      const t = getTile(tx, ty);
      if (!isPathTile(t)) continue;
      const px = tx * S;
      const py = ty * S;
      const conn = (dx: number, dy: number) => {
        const nt = getTile(tx + dx, ty + dy);
        return isPathTile(nt) || isCobbleTile(nt) || nt === TILES.BRIDGE || nt === TILES.DOOR;
      };
      const n = conn(0, -1);
      const s = conn(0, 1);
      const w = conn(-1, 0);
      const e = conn(1, 0);
      const inset = 5;
      const x0 = w ? px - 2 : px + inset;
      const y0 = n ? py - 2 : py + inset;
      const x1 = e ? px + S + 2 : px + S - inset;
      const y1 = s ? py + S + 2 : py + S - inset;
      const rad = 22;

      ctx.save();
      drawRoundedMask(
        ctx,
        x0,
        y0,
        x1 - x0,
        y1 - y0,
        !n && !w ? rad : 0,
        !n && !e ? rad : 0,
        !s && !e ? rad : 0,
        !s && !w ? rad : 0,
      );
      ctx.fillStyle = patDirt ?? pal.dirtBase;
      ctx.fill();
      if (t === TILES.BEACH_SAND) {
        ctx.fillStyle = 'rgba(247, 228, 173, 0.42)';
        ctx.fill();
      } else if (pal.dirtTint) {
        ctx.fillStyle = pal.dirtTint;
        ctx.globalAlpha = 0.55;
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // 3. HAND-PAINTED WEATHERED COBBLESTONE PLAZAS & ROADS (Two-pass organic scalloped stone — ZERO grid seams!)
  // Pass 3A: Soft organic mossy soil shadow ONLY around outer road perimeter
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) {
      if (!isCobbleTile(getTile(tx, ty))) continue;
      const px = tx * S;
      const py = ty * S;
      const conn = (dx: number, dy: number) => {
        const nt = getTile(tx + dx, ty + dy);
        return isCobbleTile(nt) || isPathTile(nt) || nt === TILES.BRIDGE || nt === TILES.DOOR;
      };
      const n = conn(0, -1);
      const s = conn(0, 1);
      const w = conn(-1, 0);
      const e = conn(1, 0);
      const inset = 4;
      const x0 = w ? px - 2 : px + inset - 4;
      const y0 = n ? py - 2 : py + inset - 4;
      const x1 = e ? px + S + 2 : px + S - inset + 4;
      const y1 = s ? py + S + 2 : py + S - inset + 4;
      const rad = 28;
      ctx.fillStyle = 'rgba(54, 48, 36, 0.34)';
      drawRoundedMask(
        ctx,
        x0,
        y0,
        x1 - x0,
        y1 - y0,
        !n && !w ? rad + 3 : 0,
        !n && !e ? rad + 3 : 0,
        !s && !e ? rad + 3 : 0,
        !s && !w ? rad + 3 : 0,
      );
      ctx.fill();
    }
  }

  // Pass 3B: Seamless painted flagstone fill + organic stray border stones along grass edges
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) {
      if (!isCobbleTile(getTile(tx, ty))) continue;
      const px = tx * S;
      const py = ty * S;
      const conn = (dx: number, dy: number) => {
        const nt = getTile(tx + dx, ty + dy);
        return isCobbleTile(nt) || isPathTile(nt) || nt === TILES.BRIDGE || nt === TILES.DOOR;
      };
      const n = conn(0, -1);
      const s = conn(0, 1);
      const w = conn(-1, 0);
      const e = conn(1, 0);
      const inset = 4;
      const x0 = w ? px - 2 : px + inset;
      const y0 = n ? py - 2 : py + inset;
      const x1 = e ? px + S + 2 : px + S - inset;
      const y1 = s ? py + S + 2 : py + S - inset;
      const rad = 26;

      ctx.save();
      drawRoundedMask(
        ctx,
        x0,
        y0,
        x1 - x0,
        y1 - y0,
        !n && !w ? rad : 0,
        !n && !e ? rad : 0,
        !s && !e ? rad : 0,
        !s && !w ? rad : 0,
      );
      ctx.fillStyle = patCobble ?? '#c4b89f';
      ctx.fill();
      ctx.restore();

      // Organic weathered edging pebbles & subtle grass encroachment so stone roads feel hand-laid!
      const drawEdgeStone = (cx: number, cy: number, rx: number, ry: number) => {
        ctx.fillStyle = 'rgba(54, 48, 36, 0.35)';
        ctx.beginPath();
        ctx.ellipse(cx + 1, cy + 1.5, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#bfb39b';
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      };
      if (!w && hash2(tx, ty, 61) > 0.35) drawEdgeStone(px + 5, py + 18 + hash2(tx, ty, 62) * 26, 6, 4.5);
      if (!e && hash2(tx, ty, 63) > 0.35) drawEdgeStone(px + S - 5, py + 18 + hash2(tx, ty, 64) * 26, 6, 4.5);
      if (!n && hash2(tx, ty, 65) > 0.35) drawEdgeStone(px + 18 + hash2(tx, ty, 66) * 26, py + 5, 5.5, 4);
      if (!s && hash2(tx, ty, 67) > 0.35) drawEdgeStone(px + 18 + hash2(tx, ty, 68) * 26, py + S - 5, 5.5, 4);
    }
  }

  // 4. ORGANIC CURVED SPARKLING WATER BROOKS, PONDS & LAVA POOLS
  // Pass 4A: Natural earthy undercut riverbank rim around outer perimeter ONLY
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) {
      const t = getTile(tx, ty);
      const water = isWaterTile(t);
      const lava = isLavaTile(t);
      if (!water && !lava) continue;
      const px = tx * S;
      const py = ty * S;
      const same = (dx: number, dy: number) =>
        water ? isWaterTile(getTile(tx + dx, ty + dy)) : isLavaTile(getTile(tx + dx, ty + dy));
      const n = same(0, -1);
      const s = same(0, 1);
      const w = same(-1, 0);
      const e = same(1, 0);

      const inset = 5;
      const x0 = w ? px - 2 : px + inset - 5;
      const y0 = n ? py - 2 : py + inset - 5;
      const x1 = e ? px + S + 2 : px + S - inset + 5;
      const y1 = s ? py + S + 2 : py + S - inset + 5;
      const rad = 32;
      const rTL = !n && !w ? rad : 0;
      const rTR = !n && !e ? rad : 0;
      const rBR = !s && !e ? rad : 0;
      const rBL = !s && !w ? rad : 0;

      ctx.fillStyle = pal.bankEarth;
      drawRoundedMask(ctx, x0, y0, x1 - x0, y1 - y0, rTL, rTR, rBR, rBL);
      ctx.fill();
    }
  }

  // Pass 4B: Seamless painted sparkling riverbed water (or glowing lava!) drawn ON TOP of all banks
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) {
      const t = getTile(tx, ty);
      const water = isWaterTile(t);
      const lava = isLavaTile(t);
      if (!water && !lava) continue;
      const px = tx * S;
      const py = ty * S;
      const same = (dx: number, dy: number) =>
        water ? isWaterTile(getTile(tx + dx, ty + dy)) : isLavaTile(getTile(tx + dx, ty + dy));
      const n = same(0, -1);
      const s = same(0, 1);
      const w = same(-1, 0);
      const e = same(1, 0);

      const inset = 5;
      const x0 = w ? px - 2 : px + inset;
      const y0 = n ? py - 2 : py + inset;
      const x1 = e ? px + S + 2 : px + S - inset;
      const y1 = s ? py + S + 2 : py + S - inset;
      const rad = 28;
      const rTL = !n && !w ? rad : 0;
      const rTR = !n && !e ? rad : 0;
      const rBR = !s && !e ? rad : 0;
      const rBL = !s && !w ? rad : 0;

      ctx.save();
      drawRoundedMask(ctx, x0, y0, x1 - x0, y1 - y0, rTL, rTR, rBR, rBL);
      if (lava) {
        ctx.fillStyle = '#dc2626';
        ctx.fill();
      } else {
        ctx.fillStyle = patWater ?? pal.waterDeep;
        ctx.fill();
        if (pal.waterTint) {
          ctx.fillStyle = pal.waterTint;
          ctx.globalAlpha = 0.42;
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        // Subtle foam edge highlight along top bank & overhanging grass shadows
        if (!n) {
          ctx.fillStyle = 'rgba(20, 42, 58, 0.24)';
          ctx.fillRect(x0, y0, x1 - x0, 7);
          ctx.strokeStyle = 'rgba(224, 242, 254, 0.56)';
          ctx.lineWidth = 2.2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x0 + 8, y0 + 10);
          ctx.quadraticCurveTo((x0 + x1) / 2, y0 + 13, x1 - 8, y0 + 10);
          ctx.stroke();
        }
        // Occasional floating lilypad near quiet banks
        if ((!n || !s || !w || !e) && t !== TILES.BRIDGE && hash2(tx, ty, 118) > 0.8 && map.id !== 'frostspire_pass') {
          const lx = px + S * 0.5;
          const ly = py + S * 0.54;
          ctx.fillStyle = '#3c8c42';
          ctx.beginPath();
          ctx.arc(lx, ly, 8, 0.25, Math.PI * 2 - 0.25);
          ctx.lineTo(lx, ly);
          ctx.closePath();
          ctx.fill();
          if (hash2(tx, ty, 119) > 0.48) {
            ctx.fillStyle = '#fbcfe8';
            ctx.beginPath();
            ctx.arc(lx - 1, ly - 1, 2.8, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.restore();
    }
  }

  // 5. RUSTIC TIMBER BRIDGES (Painted planks + water cast shadow; OverworldScene overlays HD arched railings!)
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) {
      if (getTile(tx, ty) !== TILES.BRIDGE) continue;
      const px = tx * S;
      const py = ty * S;
      const waterLeftRight =
        getTile(tx - 1, ty) === TILES.WATER_A ||
        getTile(tx + 1, ty) === TILES.WATER_A ||
        getTile(tx - 1, ty) === TILES.WATER_B ||
        getTile(tx + 1, ty) === TILES.WATER_B;
      const isVertical = waterLeftRight;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
      ctx.fillRect(px + 2, py + 7, S - 4, S);

      if (isVertical) {
        const hasLeftBridge = getTile(tx - 1, ty) === TILES.BRIDGE;
        const hasRightBridge = getTile(tx + 1, ty) === TILES.BRIDGE;
        const bx0 = hasLeftBridge ? px : px + 3;
        const bx1 = hasRightBridge ? px + S : px + S - 3;
        const pL = hasLeftBridge ? px : px + 6;
        const pR = hasRightBridge ? px + S : px + S - 6;

        ctx.fillStyle = '#9e6b3b';
        ctx.fillRect(bx0, py, bx1 - bx0, S);
        for (let i = 0; i < 4; i++) {
          const plankY = py + i * 16;
          ctx.fillStyle = i % 2 === 0 ? '#b57f4b' : '#9c693a';
          ctx.fillRect(pL, plankY + 1, pR - pL, 13);
          ctx.fillStyle = '#5c3818';
          ctx.fillRect(pL, plankY + 14, pR - pL, 2);
          ctx.fillStyle = '#473628';
          if (!hasLeftBridge) ctx.fillRect(px + 10, plankY + 6, 2.5, 2.5);
          if (!hasRightBridge) ctx.fillRect(px + S - 13, plankY + 6, 2.5, 2.5);
        }
        // Only draw side rails on outer edges of multi-tile wide bridges!
        if (!hasLeftBridge) {
          ctx.fillStyle = '#633c1b';
          ctx.fillRect(px + 1, py, 7, S);
          ctx.fillStyle = '#c48f56';
          ctx.fillRect(px + 2.5, py, 3.5, S);
        }
        if (!hasRightBridge) {
          ctx.fillStyle = '#633c1b';
          ctx.fillRect(px + S - 8, py, 7, S);
          ctx.fillStyle = '#c48f56';
          ctx.fillRect(px + S - 6.5, py, 3.5, S);
        }
      } else {
        const hasTopBridge = getTile(tx, ty - 1) === TILES.BRIDGE;
        const hasBotBridge = getTile(tx, ty + 1) === TILES.BRIDGE;
        const by0 = hasTopBridge ? py : py + 4;
        const by1 = hasBotBridge ? py + S : py + S - 4;
        const pT = hasTopBridge ? py : py + 7;
        const pB = hasBotBridge ? py + S : py + S - 7;

        ctx.fillStyle = '#9e6b3b';
        ctx.fillRect(px, by0, S, by1 - by0);
        for (let i = 0; i < 4; i++) {
          const plankX = px + i * 16;
          ctx.fillStyle = i % 2 === 0 ? '#b57f4b' : '#9c693a';
          ctx.fillRect(plankX + 1, pT, 13, pB - pT);
          ctx.fillStyle = '#5c3818';
          ctx.fillRect(plankX + 14, pT, 2, pB - pT);
          ctx.fillStyle = '#473628';
          if (!hasTopBridge) ctx.fillRect(plankX + 6, py + 11, 2.5, 2.5);
          if (!hasBotBridge) ctx.fillRect(plankX + 6, py + S - 14, 2.5, 2.5);
        }
        if (!hasTopBridge) {
          ctx.fillStyle = '#633c1b';
          ctx.fillRect(px, py + 2, S, 7);
          ctx.fillStyle = '#c48f56';
          ctx.fillRect(px, py + 3.5, S, 3);
        }
        if (!hasBotBridge) {
          ctx.fillStyle = '#633c1b';
          ctx.fillRect(px, py + S - 9, S, 7);
          ctx.fillStyle = '#c48f56';
          ctx.fillRect(px, py + S - 7.5, S, 3);
        }
      }
    }
  }

  // 6. TERRACED GRASSY ROCK CLIFFS & CARVED STONE STAIRCASES
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) {
      const t = getTile(tx, ty);
      const px = tx * S;
      const py = ty * S;
      if (t === TILES.CLIFF) {
        const cliffAbove = getTile(tx, ty - 1) === TILES.CLIFF;
        const cliffBelow = getTile(tx, ty + 1) === TILES.CLIFF;
        // Deep cast drop shadow onto lower ground below cliff foot
        if (!cliffBelow) {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
          ctx.fillRect(px, py + S - 4, S, 12);
        }
        // Sculpted layered sandstone/earth cliff body
        ctx.fillStyle = pal.cliffMain;
        ctx.fillRect(px, py + (cliffAbove ? 0 : 12), S, S - (cliffAbove ? 0 : 12));
        for (let i = 0; i < 3; i++) {
          const rx = px + i * 21 + 2;
          const ry = py + (cliffAbove ? 4 : 18);
          const rh = S - (cliffAbove ? 8 : 22);
          ctx.fillStyle = (tx + i) % 2 === 0 ? pal.cliffDark : pal.cliffMain;
          drawRoundedMask(ctx, rx, ry, 18, rh, 5, 5, 5, 5);
          ctx.fill();
          // Warm sunlit rock facet bevel on top-left of each stone block
          ctx.fillStyle = pal.cliffHighlight;
          ctx.globalAlpha = 0.45;
          drawRoundedMask(ctx, rx + 2, ry + 2, 10, 7, 3, 3, 3, 3);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        // Overhanging lush painted grass lip along the top rim of the cliff!
        if (!cliffAbove) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + S, py);
          ctx.lineTo(px + S, py + 15);
          for (let i = 3; i >= 0; i--) {
            const cx = px + i * 16 + 8;
            const dip = 16 + (hash2(tx, ty, 200 + i) > 0.5 ? 6 : 2);
            ctx.quadraticCurveTo(cx, py + dip + 5, px + i * 16, py + 15);
          }
          ctx.closePath();
          ctx.fillStyle = basePat ?? pal.cliffTop;
          ctx.fill();
          ctx.strokeStyle = 'rgba(28, 56, 24, 0.55)';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.restore();
        }
      } else if (t === TILES.STAIRS) {
        // Carved weathered stone staircase ascending the terraced cliff!
        ctx.fillStyle = '#6b6557';
        ctx.fillRect(px, py, S, S);
        for (let step = 0; step < 4; step++) {
          const sy = py + step * 16;
          ctx.fillStyle = step % 2 === 0 ? '#d4cab3' : '#c7bda6';
          drawRoundedMask(ctx, px + 5, sy + 1, S - 10, 11, 2, 2, 2, 2);
          ctx.fill();
          ctx.fillStyle = '#877f6d';
          ctx.fillRect(px + 5, sy + 12, S - 10, 4);
        }
        // Flanking carved stone parapet walls on left/right outer edges
        if (getTile(tx - 1, ty) !== TILES.STAIRS) {
          ctx.fillStyle = '#8c8370';
          ctx.fillRect(px, py, 7, S);
          ctx.fillStyle = '#bfb6a1';
          ctx.fillRect(px + 1.5, py, 3, S);
        }
        if (getTile(tx + 1, ty) !== TILES.STAIRS) {
          ctx.fillStyle = '#8c8370';
          ctx.fillRect(px + S - 7, py, 7, S);
          ctx.fillStyle = '#bfb6a1';
          ctx.fillRect(px + S - 4.5, py, 3, S);
        }
      }
    }
  }

  // 7. LUSH HAND-PAINTED TALL-GRASS MEADOWS (Stamping our studio-grade prop-tall-grass.png clusters!)
  // Pass 7a: Soft organic rounded shadow bed beneath tall grass patches
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) {
      if (!isTallGrassTile(getTile(tx, ty))) continue;
      const px = tx * S;
      const py = ty * S;
      const n = isTallGrassTile(getTile(tx, ty - 1));
      const s = isTallGrassTile(getTile(tx, ty + 1));
      const w = isTallGrassTile(getTile(tx - 1, ty));
      const e = isTallGrassTile(getTile(tx + 1, ty));
      const inset = 5;
      const x0 = w ? px - 2 : px + inset;
      const y0 = n ? py - 2 : py + inset;
      const x1 = e ? px + S + 2 : px + S - inset;
      const y1 = s ? py + S + 2 : py + S - inset;
      const rad = 28;
      ctx.fillStyle = pal.tallBed;
      ctx.globalAlpha = 0.56;
      drawRoundedMask(
        ctx,
        x0,
        y0,
        x1 - x0,
        y1 - y0,
        !n && !w ? rad : 0,
        !n && !e ? rad : 0,
        !s && !e ? rad : 0,
        !s && !w ? rad : 0,
      );
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  // Pass 7b: Overlapping painted tall-grass clusters (rendered top-to-bottom for true natural depth!)
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) {
      if (!isTallGrassTile(getTile(tx, ty))) continue;
      const px = tx * S;
      const py = ty * S;
      if (pack.tallGrassProp) {
        // Two staggered, slightly flipped & varied painted clusters per tile so meadows look rich & organic!
        const jx1 = (hash2(tx, ty, 301) - 0.5) * 10;
        const jy1 = (hash2(tx, ty, 302) - 0.5) * 8;
        const flip1 = hash2(tx, ty, 303) > 0.5 ? -1 : 1;
        const size1 = S * (0.98 + hash2(tx, ty, 304) * 0.22);

        ctx.save();
        ctx.translate(px + S * 0.42 + jx1, py + S * 0.48 + jy1);
        ctx.scale(flip1, 1);
        ctx.drawImage(pack.tallGrassProp, -size1 / 2, -size1 / 2, size1, size1);
        ctx.restore();

        const jx2 = (hash2(tx, ty, 305) - 0.5) * 10;
        const jy2 = (hash2(tx, ty, 306) - 0.5) * 8;
        const flip2 = -flip1;
        const size2 = S * (0.86 + hash2(tx, ty, 307) * 0.2);

        ctx.save();
        ctx.translate(px + S * 0.62 + jx2, py + S * 0.62 + jy2);
        ctx.scale(flip2, 1);
        ctx.drawImage(pack.tallGrassProp, -size2 / 2, -size2 / 2, size2, size2);
        ctx.restore();
      } else {
        ctx.fillStyle = '#3f8739';
        ctx.beginPath();
        ctx.arc(px + S * 0.5, py + S * 0.5, S * 0.36, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 8. PAINTED WILDFLOWER BUSHES, MOSSY BOULDERS, RUSTIC FENCES & CARVED SIGNPOSTS
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) {
      const t = getTile(tx, ty);
      const px = tx * S;
      const py = ty * S;

      if (t === TILES.FLOWERS) {
        if (pack.flowerBushProp) {
          const flip = hash2(tx, ty, 331) > 0.5 ? -1 : 1;
          const sz = S * (0.82 + hash2(tx, ty, 332) * 0.16);
          ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
          ctx.beginPath();
          ctx.ellipse(px + S * 0.5, py + S * 0.72, sz * 0.36, sz * 0.15, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.save();
          ctx.translate(px + S * 0.5, py + S * 0.52);
          ctx.scale(flip, 1);
          ctx.drawImage(pack.flowerBushProp, -sz / 2, -sz / 2, sz, sz);
          ctx.restore();
        }
      } else if (t === TILES.ROCK) {
        if (pack.boulderProp) {
          const flip = hash2(tx, ty, 341) > 0.5 ? -1 : 1;
          const sz = S * (0.98 + hash2(tx, ty, 342) * 0.14);
          ctx.fillStyle = 'rgba(15, 23, 42, 0.30)';
          ctx.beginPath();
          ctx.ellipse(px + S * 0.52, py + S * 0.74, sz * 0.42, sz * 0.17, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.save();
          ctx.translate(px + S * 0.5, py + S * 0.48);
          ctx.scale(flip, 1);
          ctx.drawImage(pack.boulderProp, -sz / 2, -sz / 2, sz, sz);
          ctx.restore();
        }
      } else if (t === TILES.FENCE) {
        const fL = getTile(tx - 1, ty) === TILES.FENCE;
        const fR = getTile(tx + 1, ty) === TILES.FENCE;
        const fU = getTile(tx, ty - 1) === TILES.FENCE;
        const fD = getTile(tx, ty + 1) === TILES.FENCE;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
        ctx.fillRect(px + (fL ? 0 : 18), py + 44, S - (fL ? 0 : 18) - (fR ? 0 : 18), 8);
        if (fL || fR || (!fU && !fD)) {
          const rx0 = fL ? px : px + 22;
          const rx1 = fR ? px + S : px + S - 22;
          ctx.fillStyle = '#8a582b';
          ctx.fillRect(rx0, py + 20, rx1 - rx0, 7);
          ctx.fillRect(rx0, py + 34, rx1 - rx0, 7);
          ctx.fillStyle = '#b57b45';
          ctx.fillRect(rx0, py + 20, rx1 - rx0, 2.5);
          ctx.fillRect(rx0, py + 34, rx1 - rx0, 2.5);
        }
        if (fU || fD) {
          const ry0 = fU ? py : py + 16;
          const ry1 = fD ? py + S : py + 46;
          ctx.fillStyle = '#8a582b';
          ctx.fillRect(px + 28, ry0, 8, ry1 - ry0);
        }
        ctx.fillStyle = '#6b411d';
        drawRoundedMask(ctx, px + 24, py + 12, 16, 36, 4, 4, 2, 2);
        ctx.fill();
        ctx.fillStyle = '#a8703b';
        drawRoundedMask(ctx, px + 26, py + 14, 11, 32, 3, 3, 2, 2);
        ctx.fill();
      } else if (t === TILES.SIGN) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
        ctx.beginPath();
        ctx.ellipse(px + S * 0.52, py + 52, 14, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#633c1b';
        ctx.fillRect(px + 28, py + 28, 8, 24);
        ctx.fillStyle = '#9c6635';
        drawRoundedMask(ctx, px + 10, py + 10, 44, 24, 5, 5, 5, 5);
        ctx.fill();
        ctx.strokeStyle = '#5c3718';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = '#523015';
        ctx.fillRect(px + 16, py + 17, 32, 3);
        ctx.fillRect(px + 18, py + 24, 24, 3);
      }
    }
  }

  return canvas;
}

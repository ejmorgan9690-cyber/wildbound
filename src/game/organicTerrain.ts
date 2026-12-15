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
  canyonRockProp?: HTMLImageElement | HTMLCanvasElement;
  flowerBushProp?: HTMLImageElement | HTMLCanvasElement;
  signpostProp?: HTMLImageElement | HTMLCanvasElement;
  fenceProp?: HTMLImageElement | HTMLCanvasElement;
  cliffLedgeTex?: HTMLImageElement | HTMLCanvasElement;
  stoneStairsTex?: HTMLImageElement | HTMLCanvasElement;
  flagstonePath?: HTMLImageElement | HTMLCanvasElement;
  troddenEarth?: HTMLImageElement | HTMLCanvasElement;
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
  cobbleTint?: string;
  cobbleTintAlpha?: number;
  tallBed: string;
  tallTint?: string;
  tallTintAlpha?: number;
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
      grassBase: '#1e2233',
      grassTint: '#161926',
      grassTintAlpha: 0.9,
      dirtBase: '#2d3247',
      dirtEdge: '#1a1d2b',
      dirtTint: '#252a3d',
      cobbleTint: '#2a3045',
      cobbleTintAlpha: 0.78,
      tallBed: '#133240',
      tallTint: '#0e7490',
      tallTintAlpha: 0.55,
      waterDeep: '#0d4f6e',
      waterShallow: '#38bdf8',
      waterTint: '#0284c7',
      bankEarth: '#232738',
      cliffMain: '#2d3145',
      cliffDark: '#171926',
      cliffHighlight: '#474e6b',
      cliffTop: '#383e57',
    };
  }
  if (id === 'rustcanyon_trail') {
    return {
      grassBase: '#c77c48',
      grassTint: '#c96f38',
      grassTintAlpha: 0.68,
      dirtBase: '#deb27a',
      dirtEdge: '#9e6836',
      cobbleTint: '#c98855',
      cobbleTintAlpha: 0.42,
      tallBed: '#7d6229',
      tallTint: '#b4782d',
      tallTintAlpha: 0.54,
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
      cobbleTint: '#4f5e52',
      cobbleTintAlpha: 0.44,
      tallBed: '#1c473b',
      tallTint: '#115e59',
      tallTintAlpha: 0.36,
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
      cobbleTint: '#e2e8f0',
      cobbleTintAlpha: 0.34,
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
      grassTintAlpha: 0.84,
      dirtBase: '#b8c8d6',
      dirtEdge: '#8399b0',
      dirtTint: '#cbd8e6',
      cobbleTint: '#cbd5e1',
      cobbleTintAlpha: 0.56,
      tallBed: '#648da3',
      tallTint: '#bae6fd',
      tallTintAlpha: 0.58,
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
      grassBase: '#332b2e',
      grassTint: '#261e21',
      grassTintAlpha: 0.86,
      dirtBase: '#57433c',
      dirtEdge: '#362723',
      dirtTint: '#47342e',
      cobbleTint: '#3d3033',
      cobbleTintAlpha: 0.68,
      tallBed: '#4a251b',
      tallTint: '#7c2d12',
      tallTintAlpha: 0.64,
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
      grassBase: '#2d2d5c',
      grassTint: '#252452',
      grassTintAlpha: 0.84,
      dirtBase: '#56548a',
      dirtEdge: '#34325e',
      dirtTint: '#48457a',
      cobbleTint: '#a5b4fc',
      cobbleTintAlpha: 0.45,
      tallBed: '#252e66',
      tallTint: '#6366f1',
      tallTintAlpha: 0.52,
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

type Point2D = { x: number; y: number };

/**
 * Traces the outer boundary contour loops of any tile predicate, applies subtle seeded organic
 * shoreline/path wobble, and runs 2 passes of Chaikin corner-cutting so 90° grid corners become
 * silky-smooth, hand-painted organic curves (with map-border exits pinned cleanly flush).
 */
function traceOrganicLoops(
  width: number,
  height: number,
  tileScale: number,
  isMember: (tx: number, ty: number) => boolean,
  opts: { wobblePx?: number; chaikinPasses?: number; seed?: number; insetPx?: number } = {},
): Point2D[][] {
  const wobblePx = opts.wobblePx ?? 5.5;
  const passes = opts.chaikinPasses ?? 2;
  const seed = opts.seed ?? 41;
  const insetPx = opts.insetPx ?? 0;

  // 1. Collect directed boundary half-edges (clockwise around filled regions)
  const outEdges = new Map<string, Array<{ x1: number; y1: number; x2: number; y2: number; used: boolean }>>();
  const addEdge = (x1: number, y1: number, x2: number, y2: number) => {
    const key = `${x1},${y1}`;
    let list = outEdges.get(key);
    if (!list) {
      list = [];
      outEdges.set(key, list);
    }
    list.push({ x1, y1, x2, y2, used: false });
  };

  for (let ty = 0; ty < height; ty++) {
    for (let tx = 0; tx < width; tx++) {
      if (!isMember(tx, ty)) continue;
      if (!isMember(tx, ty - 1)) addEdge(tx, ty, tx + 1, ty);
      if (!isMember(tx + 1, ty)) addEdge(tx + 1, ty, tx + 1, ty + 1);
      if (!isMember(tx, ty + 1)) addEdge(tx + 1, ty + 1, tx, ty + 1);
      if (!isMember(tx - 1, ty)) addEdge(tx, ty + 1, tx, ty);
    }
  }

  // 2. Chain directed half-edges into closed polygon loops
  const rawLoops: Array<Array<{ gx: number; gy: number }>> = [];
  outEdges.forEach((edges) => {
    for (const startEdge of edges) {
      if (startEdge.used) continue;
      const loop: Array<{ gx: number; gy: number }> = [];
      let curr = startEdge;
      let guard = 0;
      while (curr && !curr.used && guard < 10000) {
        curr.used = true;
        loop.push({ gx: curr.x1, gy: curr.y1 });
        const nextList = outEdges.get(`${curr.x2},${curr.y2}`);
        if (!nextList || nextList.length === 0) break;
        // Prefer rightmost turn when 2 diagonal regions share a vertex so loops never cross
        const dx = curr.x2 - curr.x1;
        const dy = curr.y2 - curr.y1;
        let picked: typeof curr | undefined;
        let bestScore = -999;
        for (const cand of nextList) {
          if (cand.used) continue;
          const ndx = cand.x2 - cand.x1;
          const ndy = cand.y2 - cand.y1;
          // Cross product in screen coords: right turn > 0, straight = 0, left turn < 0
          const cross = dx * ndy - dy * ndx;
          const dot = dx * ndx + dy * ndy;
          const score = cross > 0 ? 3 : dot > 0 ? 2 : 1;
          if (score > bestScore) {
            bestScore = score;
            picked = cand;
          }
        }
        curr = picked!;
        guard++;
      }
      if (loop.length >= 3) rawLoops.push(loop);
    }
  });

  // 3. Convert to pixel space with seeded organic wobble (pinning vertices on map outer borders)
  const isPinned = (p: Point2D) =>
    p.x <= 1 || p.y <= 1 || p.x >= width * tileScale - 1 || p.y >= height * tileScale - 1;

  const smoothLoops: Point2D[][] = [];
  for (const rLoop of rawLoops) {
    const nRaw = rLoop.length;
    let pts: Point2D[] = rLoop.map(({ gx, gy }, idx) => {
      let px = gx * tileScale;
      let py = gy * tileScale;
      if (gx === 0 || gy === 0 || gx === width || gy === height) {
        return { x: px, y: py };
      }
      // Optional inward shoreline inset along the clockwise inward edge normals so organic
      // water/lava contours and corner sweeps stay strictly inside solid water tiles!
      if (insetPx !== 0 && nRaw >= 3) {
        const prev = rLoop[(idx - 1 + nRaw) % nRaw];
        const next = rLoop[(idx + 1) % nRaw];
        const dx1 = gx - prev.gx;
        const dy1 = gy - prev.gy;
        const len1 = Math.hypot(dx1, dy1) || 1;
        const dx2 = next.gx - gx;
        const dy2 = next.gy - gy;
        const len2 = Math.hypot(dx2, dy2) || 1;
        // Clockwise loop around filled region -> inward normal of (dx, dy) is (-dy, dx)
        const nx1 = -dy1 / len1;
        const ny1 = dx1 / len1;
        const nx2 = -dy2 / len2;
        const ny2 = dx2 / len2;
        // Sum the two edge normals: straight edge has length 2 (scale 0.5 -> 1*insetPx),
        // 90° corner shifts both axes by 1*insetPx so diagonal Chaikin cuts never invade dry land!
        px += (nx1 + nx2) * 0.5 * insetPx * (Math.abs(nx1 + nx2) < 1.5 && Math.abs(ny1 + ny2) < 1.5 ? 1.42 : 1.0);
        py += (ny1 + ny2) * 0.5 * insetPx * (Math.abs(nx1 + nx2) < 1.5 && Math.abs(ny1 + ny2) < 1.5 ? 1.42 : 1.0);
      }
      if (wobblePx <= 0) return { x: px, y: py };
      const wx = (hash2(gx, gy, seed) - 0.5) * 2 * wobblePx;
      const wy = (hash2(gx, gy, seed + 17) - 0.5) * 2 * wobblePx;
      return { x: px + wx, y: py + wy };
    });

    // 4. Chaikin corner-cutting passes to turn blocky 90° grid corners into smooth organic sweeps
    for (let pass = 0; pass < passes; pass++) {
      const next: Point2D[] = [];
      const n = pts.length;
      for (let i = 0; i < n; i++) {
        const a = pts[i];
        const b = pts[(i + 1) % n];
        if (isPinned(a) && isPinned(b)) {
          next.push(a);
          continue;
        }
        next.push({ x: a.x * 0.74 + b.x * 0.26, y: a.y * 0.74 + b.y * 0.26 });
        next.push({ x: a.x * 0.26 + b.x * 0.74, y: a.y * 0.26 + b.y * 0.74 });
      }
      pts = next;
    }
    smoothLoops.push(pts);
  }
  return smoothLoops;
}

/** Traces a silky-smooth closed quadratic Bezier spline through all points in `loops` onto `ctx`. */
function traceLoopsOnContext(ctx: CanvasRenderingContext2D, loops: Point2D[][]) {
  ctx.beginPath();
  for (const pts of loops) {
    const n = pts.length;
    if (n < 3) continue;
    const firstMidX = (pts[n - 1].x + pts[0].x) * 0.5;
    const firstMidY = (pts[n - 1].y + pts[0].y) * 0.5;
    ctx.moveTo(firstMidX, firstMidY);
    for (let i = 0; i < n; i++) {
      const curr = pts[i];
      const next = pts[(i + 1) % n];
      ctx.quadraticCurveTo(curr.x, curr.y, (curr.x + next.x) * 0.5, (curr.y + next.y) * 0.5);
    }
    ctx.closePath();
  }
}

/**
 * Exports exact smooth organic water contour polygons in world pixel space so OverworldScene
 * can clip its live animated water TileSprite strictly inside curved natural pond shorelines!
 */
export function traceOrganicWaterLoops(
  map: GameMapDef,
  tileScale = 32,
  excludeBridges = false,
): Point2D[][] {
  const getTile = (tx: number, ty: number) =>
    tx < 0 || ty < 0 || tx >= map.width || ty >= map.height ? TILES.GRASS : map.grid[ty][tx];
  return traceOrganicLoops(
    map.width,
    map.height,
    tileScale,
    (tx, ty) => {
      const t = getTile(tx, ty);
      return excludeBridges ? t === TILES.WATER_A || t === TILES.WATER_B : isWaterTile(t);
    },
    { wobblePx: 4.5, chaikinPasses: 2, seed: 109 },
  );
}

/**
 * Generates a single 2x supersampled, genuinely hand-painted organic terrain canvas for an outdoor map.
 * Uses Chaikin-smoothed organic Bezier contour splines for ponds, brooks, dirt trails, and cobblestone
 * plazas so there are zero boxy 90° tile stair-steps anywhere in the world!
 */
export interface OrganicChunkRegion {
  startX: number;
  startY: number;
  tilesW: number;
  tilesH: number;
}

export function renderOrganicGroundCanvas(
  map: GameMapDef,
  pack: PaintedTerrainPack = {},
  chunkRegion?: OrganicChunkRegion,
): HTMLCanvasElement {
  const startX = chunkRegion?.startX ?? 0;
  const startY = chunkRegion?.startY ?? 0;
  const tilesW = chunkRegion?.tilesW ?? map.width;
  const tilesH = chunkRegion?.tilesH ?? map.height;
  const ox = startX * S;
  const oy = startY * S;

  const canvas = document.createElement('canvas');
  canvas.width = tilesW * S;
  canvas.height = tilesH * S;
  const ctx = canvas.getContext('2d')!;
  const pal = getBiomePalette(map);

  ctx.save();
  if (ox !== 0 || oy !== 0) {
    ctx.translate(-ox, -oy);
  }

  // Create scaled seamless hand-painted texture patterns!
  const patMeadow = makeScaledPattern(ctx, pack.meadowGrass, 256);
  const patForest = makeScaledPattern(ctx, pack.forestMoss, 256);
  const patDirt = makeScaledPattern(ctx, pack.dirtTrail, 256);
  const patCobble = makeScaledPattern(ctx, pack.cobble, 224);
  const patFlagstone = makeScaledPattern(ctx, pack.flagstonePath, 192);
  const patTroddenEarth = makeScaledPattern(ctx, pack.troddenEarth, 224);
  const patWater = makeScaledPattern(ctx, pack.water, 256);
  void patFlagstone; // Kept ready for future stone towns & courtyards!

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
  const isCavern = map.id === 'glimmer_cavern';
  const isAstral = map.id === 'astral_summit';
  const is25dPrototype = !isCavern && !isAstral;
  const isLushMeadow25d =
    map.id === 'sunmeadow_village' ||
    map.id === 'sunmeadow_orchard' ||
    map.id === 'route_1' ||
    map.id === 'dewdrop_brook' ||
    map.id === 'sunlit_clearing' ||
    map.id === 'whispering_woods' ||
    map.id === 'elder_grove' ||
    map.id === 'millbrook_town';
  const basePat = pal.useForestTex ? patForest ?? patMeadow : patMeadow;
  if (isCavern) {
    // Deep hand-painted subterranean slate floor with subtle mineral mottling & crystal dust
    ctx.fillStyle = pal.grassBase;
    ctx.fillRect(ox, oy, canvas.width, canvas.height);
    if (patCobble) {
      ctx.save();
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = patCobble;
      ctx.fillRect(ox, oy, canvas.width, canvas.height);
      ctx.restore();
    }
    for (let ty = 0; ty < map.height; ty++) {
      for (let tx = 0; tx < map.width; tx++) {
        const h = hash2(tx, ty, 511);
        if (h > 0.55) {
          ctx.fillStyle = h > 0.8 ? 'rgba(56, 189, 248, 0.08)' : 'rgba(15, 18, 30, 0.24)';
          ctx.beginPath();
          ctx.ellipse(
            tx * S + S * hash2(tx, ty, 512),
            ty * S + S * hash2(tx, ty, 513),
            12 + h * 18,
            8 + h * 12,
            h * Math.PI,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
      }
    }
  } else if (basePat) {
    ctx.fillStyle = basePat;
    ctx.fillRect(ox, oy, canvas.width, canvas.height);
    if (pal.grassTint && pal.grassTintAlpha) {
      ctx.fillStyle = pal.grassTint;
      ctx.globalAlpha = pal.grassTintAlpha;
      ctx.fillRect(ox, oy, canvas.width, canvas.height);
      ctx.globalAlpha = 1;
    }
  } else {
    ctx.fillStyle = pal.grassBase;
    ctx.fillRect(ox, oy, canvas.width, canvas.height);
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

  // 1B. SUBTLE DAPPLED SUNLIGHT & COOL CANOPY SHADE POOLS (skipped inside dark underground cavern!)
  if (!isCavern) {
    for (let ty = 1; ty < map.height - 1; ty += 3) {
      for (let tx = 1; tx < map.width - 1; tx += 3) {
        const h = hash2(tx, ty, 311);
        if (h > 0.62) {
          const cx = (tx + hash2(tx, ty, 312)) * S;
          const cy = (ty + hash2(tx, ty, 313)) * S;
          const rad = S * (1.4 + hash2(tx, ty, 314) * 1.4);
          const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
          if (h > 0.8) {
            grad.addColorStop(0, is25dPrototype ? 'rgba(254, 240, 138, 0.22)' : 'rgba(254, 249, 195, 0.14)');
            grad.addColorStop(1, 'rgba(254, 249, 195, 0)');
          } else {
            grad.addColorStop(0, is25dPrototype ? 'rgba(12, 42, 20, 0.18)' : 'rgba(15, 42, 24, 0.10)');
            grad.addColorStop(1, 'rgba(15, 42, 24, 0)');
          }
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  // 1C. 2.5D PAINTERLY FOREST-FLOOR UNDERGROWTH SHADE & MEADOW SCATTER (Blossom Orchard Prototype!)
  if (is25dPrototype) {
    // Deep emerald canopy shade pools beneath every perimeter treeline tile so tall 2.5D trees sit in rich forest shade!
    for (let ty = 0; ty < map.height; ty++) {
      for (let tx = 0; tx < map.width; tx++) {
        if (getTile(tx, ty) !== TILES.TREE) continue;
        const cx = (tx + 0.5) * S;
        const cy = (ty + 0.55) * S;
        const grad = ctx.createRadialGradient(cx, cy, S * 0.15, cx, cy, S * 1.45);
        grad.addColorStop(0, 'rgba(8, 34, 16, 0.56)');
        grad.addColorStop(0.55, 'rgba(14, 48, 22, 0.28)');
        grad.addColorStop(1, 'rgba(14, 48, 22, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, S * 1.45, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Painterly ground scatter on open meadow grass: multi-blade grass tufts, tiny mushrooms, mossy pebbles & twigs!
    if (isLushMeadow25d)
    for (let ty = 1; ty < map.height - 1; ty++) {
      for (let tx = 2; tx < map.width - 2; tx++) {
        if (getTile(tx, ty) !== TILES.GRASS) continue;
        const px = tx * S;
        const py = ty * S;
        const r1 = hash2(tx, ty, 811);
        const r2 = hash2(tx, ty, 812);
        const r3 = hash2(tx, ty, 813);

        // Delicate 3-blade hand-painted grass tuft
        if (r1 > 0.32) {
          const gx = px + S * (0.18 + r2 * 0.64);
          const gy = py + S * (0.24 + r3 * 0.56);
          ctx.save();
          ctx.strokeStyle = r1 > 0.68 ? 'rgba(42, 92, 34, 0.72)' : 'rgba(132, 184, 58, 0.68)';
          ctx.lineWidth = 2.1;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(gx, gy);
          ctx.quadraticCurveTo(gx - 5, gy - 6, gx - 8, gy - 11);
          ctx.moveTo(gx, gy);
          ctx.quadraticCurveTo(gx + 1, gy - 7, gx + 1, gy - 13);
          ctx.moveTo(gx, gy);
          ctx.quadraticCurveTo(gx + 5, gy - 6, gx + 8, gy - 10);
          ctx.stroke();
          ctx.restore();
        }

        // Occasional tiny mossy field pebble or cozy forest mushroom cluster
        if (r2 > 0.86) {
          const mx = px + S * (0.2 + r1 * 0.6);
          const my = py + S * (0.25 + r3 * 0.5);
          if (r3 > 0.55) {
            // Tiny brown/cream woodland mushroom pair
            ctx.fillStyle = 'rgba(15, 30, 15, 0.25)';
            ctx.beginPath();
            ctx.ellipse(mx, my + 4, 8, 3.5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#efe5cf';
            ctx.fillRect(mx - 2.2, my - 3, 4.4, 6);
            ctx.fillStyle = '#b45309';
            ctx.beginPath();
            ctx.ellipse(mx, my - 3.5, 6.2, 4.2, 0, Math.PI, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fef3c7';
            ctx.beginPath();
            ctx.arc(mx - 2, my - 5, 1.1, 0, Math.PI * 2);
            ctx.arc(mx + 2, my - 4.5, 1.0, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Mossy meadow stone pebble
            ctx.fillStyle = 'rgba(15, 30, 15, 0.24)';
            ctx.beginPath();
            ctx.ellipse(mx + 1, my + 3, 9, 4.2, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#8b9588';
            ctx.beginPath();
            ctx.ellipse(mx, my, 8, 5.2, -0.15, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#b7c2b3';
            ctx.beginPath();
            ctx.ellipse(mx - 2, my - 1.5, 4.2, 2.2, -0.2, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (r3 > 0.82) {
          // Tiny sunlit white/yellow meadow clover blossom
          const fx = px + S * (0.18 + r2 * 0.64);
          const fy = py + S * (0.2 + r1 * 0.6);
          ctx.fillStyle = r1 > 0.5 ? 'rgba(255, 255, 255, 0.85)' : 'rgba(254, 240, 138, 0.85)';
          for (let p = 0; p < 4; p++) {
            const a = (p / 4) * Math.PI * 2;
            ctx.beginPath();
            ctx.arc(fx + Math.cos(a) * 2.5, fy + Math.sin(a) * 2.5, 2.0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath();
          ctx.arc(fx, fy, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  // 2. ORGANIC SWEEPING HAND-PAINTED DIRT TRAILS & BEACH SAND (Chaikin Bezier spline contours!)
  const isVillageFootpathMap = map.id === 'sunmeadow_village';
  const isVillageFootpathTile = (tx: number, ty: number) =>
    isVillageFootpathMap &&
    tx >= 2 &&
    tx <= 61 &&
    ty >= 2 &&
    ty <= 55 &&
    getTile(tx, ty) === TILES.DIRT;

  const dirtLoops = traceOrganicLoops(
    map.width,
    map.height,
    S,
    (tx, ty) => {
      if (tx < 0 || ty < 0 || tx >= map.width || ty >= map.height) return false;
      const t = map.grid[ty][tx];
      if (isVillageFootpathTile(tx, ty)) return false;
      if (isVillageFootpathMap && isCobbleTile(t)) return false;
      return isPathTile(t) || isCobbleTile(t);
    },
    { wobblePx: 6, chaikinPasses: 2, seed: 53 },
  );
  if (dirtLoops.length > 0) {
    if (is25dPrototype) {
      // Soft airbrushed painterly dirt path blending (melts organically into grass with zero hard edges!)
      ctx.save();
      traceLoopsOnContext(ctx, dirtLoops);
      ctx.filter = 'blur(9px)';
      ctx.fillStyle = 'rgba(148, 128, 62, 0.58)';
      ctx.fill();
      ctx.restore();

      ctx.save();
      traceLoopsOnContext(ctx, dirtLoops);
      ctx.filter = 'blur(4px)';
      ctx.fillStyle = patDirt ?? pal.dirtBase;
      ctx.globalAlpha = 0.88;
      ctx.fill();
      ctx.restore();

      // Warm sunlit golden-ochre worn center track
      ctx.save();
      traceLoopsOnContext(ctx, dirtLoops);
      ctx.clip();
      ctx.fillStyle = patDirt ?? pal.dirtBase;
      ctx.globalAlpha = 0.72;
      ctx.fillRect(ox, oy, canvas.width, canvas.height);
      ctx.fillStyle = 'rgba(234, 196, 114, 0.22)';
      ctx.fillRect(ox, oy, canvas.width, canvas.height);
      ctx.restore();
    } else {
      // Soft feathered earthen rim around all trails
      ctx.save();
      traceLoopsOnContext(ctx, dirtLoops);
      ctx.shadowColor = 'rgba(72, 48, 22, 0.44)';
      ctx.shadowBlur = 14;
      ctx.fillStyle = 'rgba(92, 62, 32, 0.32)';
      ctx.fill();
      ctx.restore();

      // Painted sandy dirt texture fill clipped cleanly to the organic curved trail!
      ctx.save();
      traceLoopsOnContext(ctx, dirtLoops);
      ctx.clip();
      ctx.fillStyle = patDirt ?? pal.dirtBase;
      ctx.fillRect(ox, oy, canvas.width, canvas.height);
      if (pal.dirtTint) {
        ctx.fillStyle = pal.dirtTint;
        ctx.globalAlpha = 0.52;
        ctx.fillRect(ox, oy, canvas.width, canvas.height);
        ctx.globalAlpha = 1;
      }
      // Warm sunlit center-path highlight + soft shadowed edge
      ctx.strokeStyle = 'rgba(74, 52, 26, 0.28)';
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.restore();
    }
  }

  // 2B. OPTION E — NATURAL TRODDEN COUNTRY DIRT & GRASSY-EDGED FOOTPATHS (Sunmeadow Village)
  // Painted with organically jittered, ragged multi-lobe dabs (NO uniform tube/hose!), rich brown trodden earth texture,
  // natural flared doorstep & curb junctions, and wispy meadow grass tufts creeping organically over the edges!
  if (isVillageFootpathMap) {
    const maskCvs = document.createElement('canvas');
    maskCvs.width = canvas.width;
    maskCvs.height = canvas.height;
    const mctx = maskCvs.getContext('2d');
    if (mctx && (ox !== 0 || oy !== 0)) {
      mctx.translate(-ox, -oy);
    }

    const edgeTuftPoints: Array<{ x: number; y: number; nx: number; ny: number; seed: number }> = [];

    if (mctx) {
      // Paint a single organic footpath polyline with natural ragged width jitter, flared ends, and wispy edge points
      const paintNaturalPath = (
        pts: Array<[number, number]>,
        baseR: number,
        seedId: number,
        flareStart = 1.0,
        flareEnd = 1.0,
      ) => {
        if (pts.length < 2) return;
        // Sample dense smooth points along piecewise Catmull-Rom / midpoint quadratic spline
        const dense: Array<{ x: number; y: number; t: number }> = [];
        const totalSegs = pts.length - 1;
        for (let s = 0; s < totalSegs; s++) {
          const pPrev = pts[Math.max(0, s - 1)];
          const p0 = pts[s];
          const p1 = pts[s + 1];
          const pNext = pts[Math.min(pts.length - 1, s + 2)];
          const distPx = Math.hypot((p1[0] - p0[0]) * S, (p1[1] - p0[1]) * S);
          const steps = Math.max(8, Math.ceil(distPx / 5));
          for (let i = 0; i <= steps; i++) {
            if (s > 0 && i === 0) continue;
            const u = i / steps;
            const u2 = u * u;
            const u3 = u2 * u;
            // Catmull-Rom spline for silky organic curves through every waypoint
            const x =
              0.5 *
              (2 * p0[0] +
                (-pPrev[0] + p1[0]) * u +
                (2 * pPrev[0] - 5 * p0[0] + 4 * p1[0] - pNext[0]) * u2 +
                (-pPrev[0] + 3 * p0[0] - 3 * p1[0] + pNext[0]) * u3);
            const y =
              0.5 *
              (2 * p0[1] +
                (-pPrev[1] + p1[1]) * u +
                (2 * pPrev[1] - 5 * p0[1] + 4 * p1[1] - pNext[1]) * u2 +
                (-pPrev[1] + 3 * p0[1] - 3 * p1[1] + pNext[1]) * u3);
            dense.push({ x: x * S, y: y * S, t: (s + u) / totalSegs });
          }
        }

        mctx.fillStyle = '#ffffff';
        for (let i = 0; i < dense.length; i++) {
          const cur = dense[i];
          const prev = dense[Math.max(0, i - 1)];
          const next = dense[Math.min(dense.length - 1, i + 1)];
          const dx = next.x - prev.x;
          const dy = next.y - prev.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;

          // Organic width variation + gentle flare near doors/curbs
          const startBoost = cur.t < 0.16 ? 1 + (flareStart - 1) * (1 - cur.t / 0.16) : 1;
          const endBoost = cur.t > 0.84 ? 1 + (flareEnd - 1) * ((cur.t - 0.84) / 0.16) : 1;
          const n1 = Math.sin(i * 0.42 + seedId * 1.7) * 2.6 + (hash2(i, seedId, 701) - 0.5) * 4.5;
          const r = baseR * startBoost * endBoost + n1;

          // Slight lateral organic drift so borders are ragged & hand-trodden, never ruler-parallel
          const sideDrift = (hash2(i, seedId, 709) - 0.5) * 4.2;
          const cx = cur.x + nx * sideDrift;
          const cy = cur.y + ny * sideDrift;

          mctx.beginPath();
          mctx.ellipse(cx, cy, r, r * 0.86, Math.atan2(dy, dx), 0, Math.PI * 2);
          mctx.fill();

          // Occasional irregular ragged dirt shoulder lobe along the outer edge
          if (i % 3 === 0) {
            const side = hash2(i, seedId, 719) > 0.5 ? 1 : -1;
            const lobeR = r * (0.42 + hash2(i, seedId, 727) * 0.28);
            const lx = cx + nx * side * (r * 0.62);
            const ly = cy + ny * side * (r * 0.62);
            mctx.beginPath();
            mctx.arc(lx, ly, lobeR, 0, Math.PI * 2);
            mctx.fill();
          }

          // Collect outer-border grass tuft anchors so wispy meadow grass creeps organically onto the dirt edge!
          if (i % 4 === 1) {
            const side = hash2(i, seedId, 733) > 0.5 ? 1 : -1;
            edgeTuftPoints.push({
              x: cx + nx * side * (r * 0.86),
              y: cy + ny * side * (r * 0.86),
              nx: nx * side,
              ny: ny * side,
              seed: seedId * 97 + i,
            });
          }
        }
      };

      const R_DOOR = 25; // Trim ~25 canvas px (0.78 tile) natural cottage footpath
      const R_LANE = 34; // Comfortable ~34 canvas px (1.06 tile) village walkway

      // 1. North Hilltop Road & North Plaza Doorways (Guildhall + Sanctuary Lodge)
      paintNaturalPath([[31.5, 15.0], [31.3, 11.5], [32.3, 6.5], [32.0, 0.5]], R_LANE, 10, 1.25, 1.1);
      paintNaturalPath([[29.0, 16.6], [27.8, 16.0], [27.4, 15.4]], R_DOOR, 11, 1.25, 1.3); // Wildbound Guildhall
      paintNaturalPath([[34.0, 16.6], [35.6, 16.0], [36.7, 15.4]], R_DOOR, 12, 1.25, 1.3); // Sanctuary Lodge

      // 2. West Village Road (West Plaza -> West Meadow Lane exit) + West Cottage Doorways
      paintNaturalPath(
        [
          [26.2, 20.4],
          [23.7, 21.1],
          [18.0, 21.2],
          [12.3, 21.3],
          [6.0, 21.4],
          [0.0, 21.4],
        ],
        R_LANE,
        20,
        1.15,
        1.1,
      );
      paintNaturalPath([[23.7, 21.2], [23.7, 20.5]], R_DOOR, 21, 1.15, 1.3);                   // Outfitter Shop
      paintNaturalPath([[18.0, 21.2], [17.7, 18.2], [17.6, 15.4]], R_DOOR, 22, 1.15, 1.3);     // Your Home Cottage (flipped east door!)
      paintNaturalPath([[12.3, 21.3], [12.3, 20.2]], R_DOOR, 23, 1.15, 1.3);                   // Carpenter Rowan's Cottage
      paintNaturalPath([[13.8, 21.3], [13.7, 24.2], [13.6, 26.2]], R_DOOR, 24, 1.15, 1.3);     // Kael's Family Cottage (flipped east door!)

      // 3. East Village Road (East Plaza -> Dewdrop Trail exit) + East Cottage Doorways
      paintNaturalPath(
        [
          [36.8, 20.4],
          [40.3, 21.1],
          [45.0, 21.2],
          [49.2, 21.3],
          [54.0, 21.4],
        ],
        R_LANE,
        30,
        1.15,
        1.1,
      );
      paintNaturalPath([[40.3, 21.2], [40.3, 20.5]], R_DOOR, 31, 1.15, 1.3);                   // Baker Talia's Hearth Bakery
      paintNaturalPath([[44.8, 21.2], [44.6, 16.5], [44.3, 12.4]], R_DOOR, 32, 1.15, 1.3);     // Keeper Orin's Cottage
      paintNaturalPath([[49.2, 21.3], [49.2, 19.5], [49.2, 18.3]], R_DOOR, 33, 1.15, 1.3);     // Herbalist Fern's Cottage
      paintNaturalPath([[47.4, 21.3], [47.4, 23.8], [47.3, 25.3]], R_DOOR, 34, 1.15, 1.3);     // Miller Pip's Cottage

      // 4. Twin Arched Stone Bridge Deck Approaches (Peninsula <-> SW & SE Farmlands at y=28.4!)
      paintNaturalPath([[28.2, 24.8], [26.8, 27.6], [26.3, 28.4]], R_LANE, 40, 1.15, 1.2);     // SW Bridge East Deck (Peninsula)
      paintNaturalPath([[21.7, 28.4], [21.3, 30.8], [21.6, 33.0]], R_LANE, 41, 1.2, 1.15);     // SW Bridge West Deck (Farmlands)
      paintNaturalPath([[34.8, 24.8], [36.2, 27.6], [36.7, 28.4]], R_LANE, 42, 1.15, 1.2);     // SE Bridge West Deck (Peninsula)
      paintNaturalPath([[41.3, 28.4], [41.7, 30.8], [41.5, 33.0]], R_LANE, 43, 1.2, 1.15);     // SE Bridge East Deck (Farmlands)

      // 5. Southern Farmlands Roads (Barn, Horse Pasture, Chicken Coop, Carpenter Yard & Crop Beds)
      paintNaturalPath(
        [
          [21.6, 33.0],
          [26.5, 33.2],
          [31.5, 33.4],
          [36.5, 33.2],
          [41.5, 33.0],
        ],
        R_LANE,
        50,
        1.1,
        1.1,
      );
      paintNaturalPath([[31.5, 33.4], [31.5, 40.0], [31.5, 47.0]], R_LANE, 51, 1.1, 1.1);      // South Valley Trail
      paintNaturalPath([[24.0, 33.1], [24.0, 37.2], [22.4, 38.6]], R_DOOR, 52, 1.15, 1.35);    // Red Barn Doorstep
      paintNaturalPath([[24.0, 37.2], [27.2, 39.2], [27.0, 42.5], [26.0, 42.5]], R_DOOR, 53, 1.1, 1.2); // Horse Pasture Gate
      paintNaturalPath([[41.5, 33.0], [41.3, 36.8], [31.5, 37.0]], R_LANE, 54, 1.1, 1.1);      // Carpenter & Crop Cross-Lane
      paintNaturalPath([[39.5, 37.0], [39.5, 42.5], [39.5, 46.2]], R_DOOR, 55, 1.15, 1.15);    // Crop Plots Center Lane

      // Organic trodden-earth work yards around Red Barn, Chicken Coop & Carpenter Rowan's Timber Yard
      mctx.fillStyle = '#ffffff';
      const yardCenters: Array<[number, number, number, number]> = [
        [22.3, 38.9, 1.5 * S, 0.85 * S],  // Red Barn front apron
        [28.0, 38.4, 1.45 * S, 0.85 * S], // Chicken Coop front yard
        [43.5, 35.0, 2.2 * S, 1.3 * S],   // Carpenter Rowan's Timber Yard
      ];
      for (const [yx, yy, rx, ry] of yardCenters) {
        mctx.beginPath();
        mctx.ellipse(yx * S, yy * S, rx, ry, 0, 0, Math.PI * 2);
        mctx.fill();
      }

      // Layer 1: Subtle warm earthy-grass transition halo around the ragged border
      const vergeCvs = document.createElement('canvas');
      vergeCvs.width = canvas.width;
      vergeCvs.height = canvas.height;
      const vctx = vergeCvs.getContext('2d');
      if (vctx) {
        vctx.filter = 'blur(6px)';
        vctx.drawImage(maskCvs, 0, 0);
        vctx.filter = 'none';
        vctx.globalCompositeOperation = 'source-in';
        vctx.fillStyle = 'rgba(104, 88, 38, 0.54)';
        vctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(vergeCvs, ox, oy);
      }

      // Layer 2: Crisp dark-shadowed recessed soil rim for genuine 2.5D depth against the bright meadow grass
      const rimCvs = document.createElement('canvas');
      rimCvs.width = canvas.width;
      rimCvs.height = canvas.height;
      const rctx = rimCvs.getContext('2d');
      if (rctx) {
        rctx.filter = 'blur(2.5px)';
        rctx.drawImage(maskCvs, 0, 1.5);
        rctx.filter = 'none';
        rctx.globalCompositeOperation = 'source-in';
        rctx.fillStyle = 'rgba(58, 36, 18, 0.52)';
        rctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(rimCvs, ox, oy);
      }

      // Layer 3: Rich hand-painted Option E Trodden Country Brown Earth (`tex-trodden-earth.jpg`)!
      const pathFillCvs = document.createElement('canvas');
      pathFillCvs.width = canvas.width;
      pathFillCvs.height = canvas.height;
      const pctx = pathFillCvs.getContext('2d');
      if (pctx) {
        pctx.filter = 'blur(2px)';
        pctx.drawImage(maskCvs, 0, 0);
        pctx.filter = 'none';
        pctx.globalCompositeOperation = 'source-in';
        pctx.save();
        if (ox !== 0 || oy !== 0) pctx.translate(-ox, -oy);
        pctx.fillStyle = patTroddenEarth ?? patDirt ?? pal.dirtBase;
        pctx.fillRect(ox, oy, canvas.width, canvas.height);
        pctx.restore();
        ctx.drawImage(pathFillCvs, ox, oy);
      }

      // Layer 4: Wispy meadow grass blades & tiny clover tufts creeping organically over the ragged dirt borders (Option E!)
      ctx.save();
      ctx.lineCap = 'round';
      for (const tp of edgeTuftPoints) {
        const h1 = hash2(tp.seed, 1, 751);
        const h2 = hash2(tp.seed, 2, 757);
        // Skip if overlapping cobble or bridge
        const gx = Math.floor(tp.x / S);
        const gy = Math.floor(tp.y / S);
        const tileHere = getTile(gx, gy);
        if (tileHere === TILES.COBBLE || tileHere === TILES.BRIDGE || tileHere === TILES.WATER_A) continue;
        // Soft tiny mossy-green grass patch encroaching slightly onto the dirt edge
        ctx.fillStyle = h1 > 0.5 ? 'rgba(84, 134, 46, 0.52)' : 'rgba(102, 152, 54, 0.45)';
        ctx.beginPath();
        ctx.ellipse(tp.x, tp.y, 4.5 + h1 * 3.5, 2.8 + h2 * 2.0, h1 * Math.PI, 0, Math.PI * 2);
        ctx.fill();
        // 2-3 fine painterly grass blades overlapping the dirt edge
        ctx.strokeStyle = h2 > 0.5 ? '#3d7427' : '#538e34';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(tp.x - 2, tp.y + 1);
        ctx.lineTo(tp.x - 4.5, tp.y - 4.5 - h1 * 2.5);
        ctx.moveTo(tp.x + 1, tp.y + 1);
        ctx.lineTo(tp.x + 2.5, tp.y - 5.0 - h2 * 2.5);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // 3. ORGANIC SWEEPING COBBLESTONE PLAZAS & WALKWAYS (Zero grid seams, natural curved stone borders!)
  if (isVillageFootpathMap) {
    // Concept 1 True Circular Cobblestone Market Square + Rounded Waystone Peninsula (direct clip = zero chunk seams!)
    const cx = 31.5 * S;
    const cy = 20.0 * S;
    const rPlaza = 6.0 * S;
    const drawConcept1PlazaPath = (c: CanvasRenderingContext2D) => {
      c.beginPath();
      c.arc(cx, cy, rPlaza, 0, Math.PI * 2);
      c.roundRect(28.0 * S, 22.0 * S, 7.0 * S, 5.8 * S, [0, 0, 3.0 * S, 3.0 * S]);
    };

    // Soft mossy stone-edge soil shadow
    ctx.save();
    drawConcept1PlazaPath(ctx);
    ctx.shadowColor = 'rgba(42, 38, 28, 0.48)';
    ctx.shadowBlur = 10;
    ctx.strokeStyle = 'rgba(65, 58, 44, 0.48)';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.restore();

    // Seamless painted cobblestone fill clipped to the clean circle + peninsula
    ctx.save();
    drawConcept1PlazaPath(ctx);
    ctx.clip();
    ctx.fillStyle = patCobble ?? '#c4b89f';
    ctx.fillRect(ox, oy, canvas.width, canvas.height);
    // Subtle stone curb ring framing the central fountain
    ctx.strokeStyle = 'rgba(78, 68, 52, 0.42)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, 2.55 * S, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(245, 236, 214, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 2.52 * S, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Scattered natural weathered edging stones tucked cleanly around the circular rim
    for (let i = 0; i < 48; i++) {
      const ang = (i / 48) * Math.PI * 2;
      const sx = cx + Math.cos(ang) * rPlaza;
      const sy = cy + Math.sin(ang) * rPlaza;
      if (sy > 22.8 * S && sx > 28.1 * S && sx < 34.9 * S) continue;
      if (hash2(i, 1, 88) > 0.35) {
        const rx = 6 + hash2(i, 2, 89) * 4;
        const ry = 4 + hash2(i, 3, 90) * 3;
        ctx.fillStyle = 'rgba(45, 40, 30, 0.35)';
        ctx.beginPath();
        ctx.ellipse(sx + 1, sy + 1.5, rx, ry, ang, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = hash2(i, 4, 91) > 0.5 ? '#c6baa2' : '#b2a68d';
        ctx.beginPath();
        ctx.ellipse(sx, sy, rx, ry, ang, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
  const cobbleLoops = traceOrganicLoops(
    map.width,
    map.height,
    S,
    (tx, ty) => {
      if (tx < 0 || ty < 0 || tx >= map.width || ty >= map.height) return false;
      return isCobbleTile(map.grid[ty][tx]);
    },
    { wobblePx: 5, chaikinPasses: 2, seed: 73 },
  );
  if (cobbleLoops.length > 0) {
    // Soft mossy stone-edge soil shadow
    ctx.save();
    traceLoopsOnContext(ctx, cobbleLoops);
    ctx.shadowColor = 'rgba(42, 38, 28, 0.48)';
    ctx.shadowBlur = 12;
    ctx.strokeStyle = 'rgba(65, 58, 44, 0.5)';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.restore();

    // Seamless painted flagstone texture clipped to the sweeping organic contour!
    ctx.save();
    traceLoopsOnContext(ctx, cobbleLoops);
    ctx.clip();
    ctx.fillStyle = patCobble ?? '#c4b89f';
    ctx.fillRect(ox, oy, canvas.width, canvas.height);
    if (pal.cobbleTint && pal.cobbleTintAlpha) {
      ctx.fillStyle = pal.cobbleTint;
      ctx.globalAlpha = pal.cobbleTintAlpha;
      ctx.fillRect(ox, oy, canvas.width, canvas.height);
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = isCavern ? 'rgba(15, 23, 42, 0.55)' : 'rgba(65, 58, 44, 0.32)';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();

    // Scattered natural weathered edging stones tucked organically along the curved perimeter (skipped inside dark cavern)
    if (!isCavern) {
      for (const loop of cobbleLoops) {
        for (let i = 0; i < loop.length; i += 2) {
          const pt = loop[i];
          if (hash2(Math.round(pt.x), Math.round(pt.y), 81) > 0.45) {
            const rx = 5 + hash2(i, 1, 82) * 4;
            const ry = 3.5 + hash2(i, 2, 83) * 3;
            ctx.fillStyle = 'rgba(45, 40, 30, 0.34)';
            ctx.beginPath();
            ctx.ellipse(pt.x + 1, pt.y + 1.5, rx, ry, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = pal.cobbleTint ?? (hash2(i, 3, 84) > 0.5 ? '#c6baa2' : '#b2a68d');
            ctx.beginPath();
            ctx.ellipse(pt.x, pt.y, rx, ry, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }
  }
  }

  // 4. ORGANIC CURVY SPARKLING WATER PONDS, BROOKS & LAVA POOLS (True 2026 spline shorelines!)
  if (isVillageFootpathMap) {
    // Concept 1 Smooth Winding S-Curve River passing cleanly under both arched stone bridges!
    const riverPts: Array<[number, number]> = [
      [-1, 30.2],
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
      [55, 29.4],
    ];
    const riverSpline: Array<{ x: number; y: number }> = [];
    for (let s = 0; s < riverPts.length - 1; s++) {
      const pPrev = riverPts[Math.max(0, s - 1)];
      const p0 = riverPts[s];
      const p1 = riverPts[s + 1];
      const pNext = riverPts[Math.min(riverPts.length - 1, s + 2)];
      const steps = 16;
      for (let i = 0; i <= steps; i++) {
        if (s > 0 && i === 0) continue;
        const u = i / steps;
        const u2 = u * u;
        const u3 = u2 * u;
        const rx =
          0.5 *
          (2 * p0[0] +
            (-pPrev[0] + p1[0]) * u +
            (2 * pPrev[0] - 5 * p0[0] + 4 * p1[0] - pNext[0]) * u2 +
            (-pPrev[0] + 3 * p0[0] - 3 * p1[0] + pNext[0]) * u3);
        const ry =
          0.5 *
          (2 * p0[1] +
            (-pPrev[1] + p1[1]) * u +
            (2 * pPrev[1] - 5 * p0[1] + 4 * p1[1] - pNext[1]) * u2 +
            (-pPrev[1] + 3 * p0[1] - 3 * p1[1] + pNext[1]) * u3);
        riverSpline.push({ x: rx * S, y: ry * S });
      }
    }
    const strokeRiverSpline = (c: CanvasRenderingContext2D, width: number) => {
      c.beginPath();
      riverSpline.forEach((pt, idx) => {
        if (idx === 0) c.moveTo(pt.x, pt.y);
        else c.lineTo(pt.x, pt.y);
      });
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.lineWidth = width;
      c.stroke();
    };

    // 4A. Lush grassy-olive & pebble bank rim (no dark brown rectangle behind bridges!)
    ctx.save();
    ctx.strokeStyle = 'rgba(82, 108, 48, 0.58)';
    strokeRiverSpline(ctx, 2.08 * S);
    ctx.strokeStyle = 'rgba(122, 108, 82, 0.55)';
    strokeRiverSpline(ctx, 1.96 * S);

    // 4B. Smooth painted water ribbon directly on ctx (zero chunk seams!)
    ctx.strokeStyle = patWater ?? pal.waterDeep;
    strokeRiverSpline(ctx, 1.85 * S);
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.30)';
    strokeRiverSpline(ctx, 1.82 * S);
    ctx.strokeStyle = 'rgba(240, 249, 255, 0.34)';
    strokeRiverSpline(ctx, 0.72 * S);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    strokeRiverSpline(ctx, 0.22 * S);
    ctx.restore();
  } else {
  const waterLoops = traceOrganicLoops(
    map.width,
    map.height,
    S,
    (tx, ty) => {
      if (tx < 0 || ty < 0 || tx >= map.width || ty >= map.height) return false;
      return isWaterTile(map.grid[ty][tx]);
    },
    // Inset slightly inside water tiles so players & NPCs walking along any shoreline always stay cleanly on dry land!
    { wobblePx: 4.5, chaikinPasses: 2, seed: 109, insetPx: 12 },
  );
  if (waterLoops.length > 0) {
    // 4A. Soft feathered grassy-earth & pebble bank rim surrounding the curved pond
    ctx.save();
    traceLoopsOnContext(ctx, waterLoops);
    ctx.shadowColor = 'rgba(28, 44, 24, 0.36)';
    ctx.shadowBlur = 10;
    ctx.strokeStyle = pal.bankEarth;
    ctx.lineWidth = 10;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();

    // 4B. Seamless painted water clipped strictly inside the smooth organic contour!
    ctx.save();
    traceLoopsOnContext(ctx, waterLoops);
    ctx.clip();
    ctx.fillStyle = patWater ?? pal.waterDeep;
    ctx.fillRect(ox, oy, canvas.width, canvas.height);
    if (pal.waterTint) {
      ctx.fillStyle = pal.waterTint;
      ctx.globalAlpha = 0.36;
      ctx.fillRect(ox, oy, canvas.width, canvas.height);
      ctx.globalAlpha = 1;
    }
    // Shallow translucent turquoise-cyan water rim fading organically into deeper center water
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.38)';
    ctx.lineWidth = 18;
    ctx.stroke();
    // Overhanging bank cast shadow along the curved shoreline
    ctx.shadowColor = 'rgba(12, 34, 52, 0.52)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 5;
    ctx.strokeStyle = 'rgba(18, 44, 64, 0.42)';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    // Delicate curved white foam sheen just inside the shoreline
    ctx.strokeStyle = 'rgba(240, 249, 255, 0.46)';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();

    // Scattered natural shoreline pebbles & floating lilypads near quiet curved banks (extra lush in Bogveil Marsh, none in Frost/Cavern)
    const lilyThreshold = map.id === 'bogveil_marsh' ? 0.52 : 0.78;
    for (let ty = 0; ty < map.height; ty++) {
      for (let tx = 0; tx < map.width; tx++) {
        const t = getTile(tx, ty);
        if (!isWaterTile(t) || t === TILES.BRIDGE || map.id === 'frostspire_pass' || isCavern || map.id === 'sunken_coast') continue;
        const nearBank =
          !isWaterTile(getTile(tx, ty - 1)) ||
          !isWaterTile(getTile(tx, ty + 1)) ||
          !isWaterTile(getTile(tx - 1, ty)) ||
          !isWaterTile(getTile(tx + 1, ty));
        if ((nearBank || map.id === 'bogveil_marsh') && hash2(tx, ty, 118) > lilyThreshold) {
          const lx = tx * S + S * 0.5;
          const ly = ty * S + S * 0.54;
          ctx.fillStyle = map.id === 'bogveil_marsh' ? '#2d7a47' : '#3c8c42';
          ctx.beginPath();
          ctx.arc(lx, ly, map.id === 'bogveil_marsh' ? 11.5 : 8.5, 0.25, Math.PI * 2 - 0.25);
          ctx.lineTo(lx, ly);
          ctx.closePath();
          ctx.fill();
          if (hash2(tx, ty, 119) > 0.45) {
            ctx.fillStyle = map.id === 'bogveil_marsh' ? '#f9a8d4' : '#fbcfe8';
            ctx.beginPath();
            ctx.arc(lx - 1, ly - 1, 3.6, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }
  }
  }

  // Concept 1 Low Mossy Stone Garden Walls around Kael's & Pip's cottage front yards (with clean footpath gate openings!)
  if (isVillageFootpathMap) {
    const drawStoneWallRun = (x0: number, y0: number, x1: number, y1: number) => {
      const p0x = x0 * S;
      const p0y = y0 * S;
      const p1x = x1 * S;
      const p1y = y1 * S;
      const len = Math.hypot(p1x - p0x, p1y - p0y);
      const steps = Math.max(2, Math.floor(len / 22));
      // Soft ground shadow
      ctx.save();
      ctx.strokeStyle = 'rgba(20, 28, 16, 0.34)';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p0x, p0y + 4);
      ctx.lineTo(p1x, p1y + 4);
      ctx.stroke();
      // Mortar base
      ctx.strokeStyle = '#6c6659';
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(p0x, p0y);
      ctx.lineTo(p1x, p1y);
      ctx.stroke();
      // Individual stacked fieldstones + mossy top highlights
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const sx = p0x + (p1x - p0x) * t;
        const sy = p0y + (p1y - p0y) * t;
        const h = hash2(Math.round(sx), Math.round(sy), 911);
        ctx.fillStyle = h > 0.5 ? '#a8a296' : '#948e82';
        ctx.beginPath();
        ctx.ellipse(sx, sy - 2, 11 + h * 3, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(235, 228, 210, 0.36)';
        ctx.beginPath();
        ctx.ellipse(sx - 1, sy - 3.5, 7, 3, 0, 0, Math.PI * 2);
        ctx.fill();
        if (h > 0.66) {
          ctx.fillStyle = 'rgba(92, 138, 52, 0.55)';
          ctx.beginPath();
          ctx.ellipse(sx + 3, sy - 4, 4.5, 2.5, 0.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    };
    // Kael's lower-west cottage garden wall (gap at x=12.8..14.4 for his flipped east doorstep path)
    drawStoneWallRun(10.0, 27.3, 12.7, 27.3);
    drawStoneWallRun(14.5, 27.3, 15.8, 27.3);
    // Pip's lower-east cottage garden wall (gap at x=46.5..48.1 for his doorstep path)
    drawStoneWallRun(45.5, 26.3, 46.4, 26.3);
    drawStoneWallRun(48.2, 26.3, 51.0, 26.3);
  }

  // Organic glowing magma/lava pools (for Cinderpeak Wastes — rich glowing molten veins!)
  const lavaLoops = traceOrganicLoops(
    map.width,
    map.height,
    S,
    (tx, ty) => {
      if (tx < 0 || ty < 0 || tx >= map.width || ty >= map.height) return false;
      return isLavaTile(map.grid[ty][tx]);
    },
    { wobblePx: 4.5, chaikinPasses: 2, seed: 131, insetPx: 12 },
  );
  if (lavaLoops.length > 0) {
    ctx.save();
    traceLoopsOnContext(ctx, lavaLoops);
    ctx.shadowColor = 'rgba(249, 115, 22, 0.6)';
    ctx.shadowBlur = 18;
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 14;
    ctx.stroke();
    ctx.fillStyle = '#b91c1c';
    ctx.fill();
    ctx.clip();
    // Molten orange-gold magma rivers & glowing hot cracks inside the lava!
    for (let ty = 0; ty < map.height; ty++) {
      for (let tx = 0; tx < map.width; tx++) {
        if (!isLavaTile(getTile(tx, ty))) continue;
        const cx = tx * S + S * (0.25 + hash2(tx, ty, 601) * 0.5);
        const cy = ty * S + S * (0.25 + hash2(tx, ty, 602) * 0.5);
        const r = 16 + hash2(tx, ty, 603) * 18;
        const lg = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
        lg.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
        lg.addColorStop(0.5, 'rgba(251, 146, 60, 0.6)');
        lg.addColorStop(1, 'rgba(220, 38, 38, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();
  }

  // 5. RUSTIC TIMBER BRIDGES (Sunmeadow Village uses 2.5D Arched Stone Bridges directly over the water!)
  if (map.id !== 'sunmeadow_village') for (let ty = 0; ty < map.height; ty++) {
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

  // 6. HAND-PAINTED TERRACED GRASSY GRANITE CLIFFS & CARVED MOSSY STONE STAIRCASES
  const drawnCliff = new Set<string>();
  const drawnStairs = new Set<string>();
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) {
      const t = getTile(tx, ty);
      const key = `${tx},${ty}`;

      if (t === TILES.CLIFF && !drawnCliff.has(key) && getTile(tx, ty - 1) !== TILES.CLIFF) {
        // Measure vertical cliff thickness (typically 2 tiles) and contiguous horizontal run!
        let rows = 1;
        while (ty + rows < map.height && getTile(tx, ty + rows) === TILES.CLIFF) rows++;
        let x1 = tx;
        while (
          x1 + 1 < map.width &&
          getTile(x1 + 1, ty) === TILES.CLIFF &&
          getTile(x1 + 1, ty - 1) !== TILES.CLIFF
        ) {
          x1++;
        }
        for (let cy = ty; cy < ty + rows; cy++) {
          for (let cx = tx; cx <= x1; cx++) drawnCliff.add(`${cx},${cy}`);
        }
        const rx = tx * S;
        const ry = ty * S;
        const rw = (x1 - tx + 1) * S;
        const rh = rows * S;

        // Soft cast drop shadow onto lower ground below the cliff foot
        const shadowGrad = ctx.createLinearGradient(0, ry + rh - 6, 0, ry + rh + 14);
        shadowGrad.addColorStop(0, 'rgba(15, 23, 42, 0.44)');
        shadowGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = shadowGrad;
        ctx.fillRect(rx, ry + rh - 6, rw, 20);

        if (pack.cliffLedgeTex) {
          // Tile the hand-painted seamless grassy granite cliff strip across the entire ridge!
          const srcW = pack.cliffLedgeTex.width || 512;
          const srcH = pack.cliffLedgeTex.height || 288;
          const tileDrawW = Math.round(rh * (srcW / srcH));
          ctx.save();
          ctx.beginPath();
          ctx.rect(rx, ry - 4, rw, rh + 6);
          ctx.clip();
          for (let dx = rx; dx < rx + rw; dx += tileDrawW) {
            ctx.drawImage(pack.cliffLedgeTex, dx, ry - 4, tileDrawW + 1, rh + 6);
          }
          // Soft top-edge feathering so the painted cliff grass melts into the upper meadow!
          const topFade = ctx.createLinearGradient(0, ry - 4, 0, ry + 12);
          topFade.addColorStop(0, pal.grassBase);
          topFade.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = 0.28;
          ctx.fillStyle = topFade;
          ctx.fillRect(rx, ry - 4, rw, 16);
          ctx.restore();
        } else {
          // Fallback procedural cliff
          ctx.fillStyle = pal.cliffMain;
          ctx.fillRect(rx, ry + 10, rw, rh - 10);
          ctx.fillStyle = pal.cliffTop;
          ctx.fillRect(rx, ry, rw, 14);
        }
      } else if (t === TILES.STAIRS && !drawnStairs.has(key) && getTile(tx, ty - 1) !== TILES.STAIRS) {
        // Measure the full contiguous staircase span (width x height) so the carved stone staircase draws as one cohesive unit!
        let rows = 1;
        while (ty + rows < map.height && getTile(tx, ty + rows) === TILES.STAIRS) rows++;
        let x1 = tx;
        while (
          x1 + 1 < map.width &&
          getTile(x1 + 1, ty) === TILES.STAIRS &&
          getTile(x1 + 1, ty - 1) !== TILES.STAIRS
        ) {
          x1++;
        }
        for (let sy = ty; sy < ty + rows; sy++) {
          for (let sx = tx; sx <= x1; sx++) drawnStairs.add(`${sx},${sy}`);
        }
        const rx = tx * S;
        const ry = ty * S;
        const rw = (x1 - tx + 1) * S;
        const rh = rows * S;

        // Soft cast shadow at the foot of the stairs + ambient occlusion edges against the adjacent cliff rock
        const footGrad = ctx.createLinearGradient(0, ry + rh - 4, 0, ry + rh + 12);
        footGrad.addColorStop(0, 'rgba(15, 23, 42, 0.36)');
        footGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = footGrad;
        ctx.fillRect(rx - 4, ry + rh - 4, rw + 8, 16);

        if (pack.stoneStairsTex) {
          ctx.save();
          drawRoundedMask(ctx, rx - 3, ry - 2, rw + 6, rh + 4, 4, 4, 4, 4);
          ctx.clip();
          ctx.drawImage(pack.stoneStairsTex, rx - 3, ry - 2, rw + 6, rh + 4);
          // Subtle warm dirt-blend dust on the top and bottom lips so the staircase joins the dirt trail naturally!
          const topDust = ctx.createLinearGradient(0, ry - 2, 0, ry + 10);
          topDust.addColorStop(0, 'rgba(186, 152, 102, 0.48)');
          topDust.addColorStop(1, 'rgba(186, 152, 102, 0)');
          ctx.fillStyle = topDust;
          ctx.fillRect(rx - 3, ry - 2, rw + 6, 12);
          const botDust = ctx.createLinearGradient(0, ry + rh - 8, 0, ry + rh + 2);
          botDust.addColorStop(0, 'rgba(186, 152, 102, 0)');
          botDust.addColorStop(1, 'rgba(186, 152, 102, 0.45)');
          ctx.fillStyle = botDust;
          ctx.fillRect(rx - 3, ry + rh - 8, rw + 6, 10);
          ctx.restore();
        } else {
          ctx.fillStyle = '#6b6557';
          ctx.fillRect(rx, ry, rw, rh);
        }
      }
    }
  }

  // 7. CONTINUOUS ORGANIC WILD-GRASS MEADOWS (Seamless curved contours, zero grid seams or square patches!)
  const tallGrassLoops = traceOrganicLoops(
    map.width,
    map.height,
    S,
    (tx, ty) => {
      if (tx < 0 || ty < 0 || tx >= map.width || ty >= map.height) return false;
      return isTallGrassTile(map.grid[ty][tx]);
    },
    { wobblePx: 8, chaikinPasses: 2, seed: 211 },
  );

  if (tallGrassLoops.length > 0) {
    // Pass 7a: Single unified soft-shadowed organic meadow bed (ZERO internal tile grid lines!)
    ctx.save();
    traceLoopsOnContext(ctx, tallGrassLoops);
    ctx.shadowColor = 'rgba(14, 46, 22, 0.42)';
    ctx.shadowBlur = 12;
    ctx.fillStyle = pal.tallBed;
    ctx.globalAlpha = 0.62;
    ctx.fill();
    ctx.restore();

    // Rich continuous mossy-emerald interior underlayer clipped to the smooth organic perimeter
    ctx.save();
    traceLoopsOnContext(ctx, tallGrassLoops);
    ctx.clip();
    if (patForest) {
      ctx.globalAlpha = 0.52;
      ctx.fillStyle = patForest;
      ctx.fillRect(ox, oy, canvas.width, canvas.height);
    }
    ctx.globalAlpha = 0.38;
    ctx.fillStyle = pal.tallBed;
    ctx.fillRect(ox, oy, canvas.width, canvas.height);
    ctx.globalAlpha = 1;

    // Pass 7b: Dense, seamless interlocking grass carpet — OR glowing bioluminescent crystal-lichen inside Glimmerstone Cavern!
    if (isCavern) {
      // Underground glowing cyan & amethyst crystal-moss encounter beds (NO sunlit meadow grass!)
      for (let ty = 0; ty < map.height; ty++) {
        for (let tx = 0; tx < map.width; tx++) {
          if (!isTallGrassTile(getTile(tx, ty))) continue;
          const px = tx * S;
          const py = ty * S;
          for (let b = 0; b < 9; b++) {
            const bx = px + hash2(tx, ty, 460 + b) * S;
            const by = py + hash2(tx, ty, 480 + b) * S;
            const rad = 5 + hash2(tx, ty, 490 + b) * 7;
            ctx.fillStyle = b % 3 === 0 ? 'rgba(34, 211, 238, 0.24)' : 'rgba(15, 76, 92, 0.55)';
            ctx.beginPath();
            ctx.ellipse(bx, by, rad * 1.2, rad * 0.85, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          // Glowing tiny crystal shards & bioluminescent cave spores
          for (let c = 0; c < 4; c++) {
            const cx = px + S * (0.15 + hash2(tx, ty, 500 + c) * 0.7);
            const cy = py + S * (0.15 + hash2(tx, ty, 510 + c) * 0.7);
            const isCyan = hash2(tx, ty, 520 + c) > 0.38;
            ctx.fillStyle = isCyan ? 'rgba(103, 232, 249, 0.85)' : 'rgba(196, 181, 253, 0.82)';
            ctx.beginPath();
            ctx.moveTo(cx, cy - 7);
            ctx.lineTo(cx + 3.2, cy);
            ctx.lineTo(cx, cy + 2.5);
            ctx.lineTo(cx - 3.2, cy);
            ctx.closePath();
            ctx.fill();
          }
        }
      }
    } else if (pack.tallGrassProp) {
      for (let ty = 0; ty < map.height; ty++) {
        for (let tx = 0; tx < map.width; tx++) {
          if (!isTallGrassTile(getTile(tx, ty))) continue;
          const px = tx * S;
          const py = ty * S;
          const hasRight = isTallGrassTile(getTile(tx + 1, ty));
          const hasDown = isTallGrassTile(getTile(tx, ty + 1));

          // 3 overlapping jittered clusters inside the tile so no bare gaps ever appear
          const stamps: Array<[number, number, number, number]> = [
            [0.24, 0.34, 1.24, 301],
            [0.72, 0.44, 1.22, 305],
            [0.48, 0.78, 1.28, 309],
          ];
          // Seamless bridge stamps directly across shared tile borders to erase all grid rhythm!
          if (hasRight) stamps.push([1.0, 0.56, 1.24, 313]);
          if (hasDown) stamps.push([0.52, 1.02, 1.26, 317]);

          for (const [ox, oy, baseScale, seedBase] of stamps) {
            const jx = (hash2(tx, ty, seedBase) - 0.5) * 14;
            const jy = (hash2(tx, ty, seedBase + 1) - 0.5) * 10;
            const flip = hash2(tx, ty, seedBase + 2) > 0.5 ? -1 : 1;
            const sz = S * (baseScale + hash2(tx, ty, seedBase + 3) * 0.22);

            ctx.save();
            ctx.translate(px + S * ox + jx, py + S * oy + jy);
            ctx.scale(flip, 1);
            ctx.drawImage(pack.tallGrassProp, -sz / 2, -sz / 2, sz, sz);
            ctx.restore();
          }

          // Subtle sunlit meadow blade highlights & tiny wildflower flecks for natural depth
          if (hash2(tx, ty, 325) > 0.62) {
            const fx = px + S * (0.2 + hash2(tx, ty, 326) * 0.6);
            const fy = py + S * (0.2 + hash2(tx, ty, 327) * 0.6);
            ctx.fillStyle = hash2(tx, ty, 328) > 0.5 ? 'rgba(254, 240, 138, 0.72)' : 'rgba(255, 255, 255, 0.68)';
            ctx.beginPath();
            ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      // Apply biome color harmony over tall brush (golden canyon scrub, frosted snow brush, volcanic ember ash, starlit astral reeds)
      if (pal.tallTint && pal.tallTintAlpha) {
        ctx.fillStyle = pal.tallTint;
        ctx.globalAlpha = pal.tallTintAlpha;
        ctx.fillRect(ox, oy, canvas.width, canvas.height);
        ctx.globalAlpha = 1;
      }
    } else {
      // Procedural continuous waving blade fallback if texture unavailable
      for (let ty = 0; ty < map.height; ty++) {
        for (let tx = 0; tx < map.width; tx++) {
          if (!isTallGrassTile(getTile(tx, ty))) continue;
          const px = tx * S;
          const py = ty * S;
          for (let b = 0; b < 14; b++) {
            const bx = px + hash2(tx, ty, 400 + b) * S;
            const by = py + hash2(tx, ty, 420 + b) * S;
            const lean = (hash2(tx, ty, 440 + b) - 0.5) * 10;
            ctx.strokeStyle = b % 2 === 0 ? '#3f8739' : '#65a30d';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(bx, by + 6);
            ctx.quadraticCurveTo(bx + lean * 0.5, by - 4, bx + lean, by - 12);
            ctx.stroke();
          }
        }
      }
    }
    ctx.restore();

    // Pass 7c: Soft overhanging grass-tuft fringe along the curved outer meadow edge (no hard outline; skipped in cavern)
    if (pack.tallGrassProp && !isCavern && !pal.tallTint) {
      for (const loop of tallGrassLoops) {
        for (let i = 0; i < loop.length; i += 2) {
          const pt = loop[i];
          const sz = S * (0.72 + hash2(Math.round(pt.x), Math.round(pt.y), 351) * 0.22);
          const flip = hash2(Math.round(pt.x), Math.round(pt.y), 352) > 0.5 ? -1 : 1;
          ctx.save();
          ctx.translate(pt.x, pt.y - 3);
          ctx.scale(flip, 1);
          ctx.globalAlpha = 0.88;
          ctx.drawImage(pack.tallGrassProp, -sz / 2, -sz / 2, sz, sz);
          ctx.restore();
        }
      }
    }
  }

  // 7D. CONTINUOUS UNDERGROUND CAVERN ROCK WALLS (Glimmerstone Cavern) OR FLOATING SKY-ISLAND VOID (Astral Summit)
  if (isCavern || isAstral) {
    const rockLoops = traceOrganicLoops(
      map.width,
      map.height,
      S,
      (tx, ty) => {
        if (tx < 0 || ty < 0 || tx >= map.width || ty >= map.height) return true;
        return map.grid[ty][tx] === TILES.ROCK;
      },
      { wobblePx: 7.5, chaikinPasses: 2, seed: 277 },
    );
    if (rockLoops.length > 0) {
      ctx.save();
      traceLoopsOnContext(ctx, rockLoops);
      if (isCavern) {
        // Deep shadowed subterranean cavern wall mass with rugged slate strata & crystal seams!
        ctx.shadowColor = 'rgba(2, 6, 23, 0.85)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 8;
        ctx.fillStyle = '#0e111d';
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;
        ctx.clip();
        // Layered rocky facets & subtle slate highlights inside the cave walls
        for (let ty = 0; ty < map.height; ty++) {
          for (let tx = 0; tx < map.width; tx++) {
            if (getTile(tx, ty) !== TILES.ROCK) continue;
            const px = tx * S;
            const py = ty * S;
            const southOpen = getTile(tx, ty + 1) !== TILES.ROCK;
            if (southOpen) {
              // Sculpted rocky cliff wall face along the south rim of every cave wall!
              ctx.fillStyle = '#252a40';
              ctx.fillRect(px, py + S * 0.28, S, S * 0.72);
              ctx.fillStyle = '#384161';
              drawRoundedMask(ctx, px + 6, py + S * 0.34, S - 12, S * 0.36, 6, 6, 4, 4);
              ctx.fill();
              // Sparkling crystal mineral vein embedded in cave wall face!
              if (hash2(tx, ty, 701) > 0.56) {
                ctx.fillStyle = hash2(tx, ty, 702) > 0.4 ? '#38bdf8' : '#c084fc';
                ctx.beginPath();
                ctx.moveTo(px + 20, py + S * 0.62);
                ctx.lineTo(px + 28, py + S * 0.44);
                ctx.lineTo(px + 34, py + S * 0.64);
                ctx.closePath();
                ctx.fill();
              }
            } else {
              // Dark rugged ceiling stone rock mass
              ctx.fillStyle = (tx + ty) % 2 === 0 ? '#141826' : '#101420';
              ctx.beginPath();
              ctx.ellipse(px + S * 0.5, py + S * 0.5, S * 0.48, S * 0.42, hash2(tx, ty, 703), 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
        ctx.strokeStyle = '#3f4766';
        ctx.lineWidth = 4.5;
        ctx.stroke();
      } else {
        // Astral Summit: Floating Starry Sky-Void & Drifting Clouds surrounding the floating island!
        ctx.fillStyle = '#090d24';
        ctx.fill();
        ctx.clip();
        for (let ty = 0; ty < map.height; ty++) {
          for (let tx = 0; tx < map.width; tx++) {
            if (getTile(tx, ty) !== TILES.ROCK) continue;
            const px = tx * S;
            const py = ty * S;
            // Soft drifting celestial clouds
            if (hash2(tx, ty, 720) > 0.52) {
              ctx.fillStyle = 'rgba(165, 180, 252, 0.14)';
              ctx.beginPath();
              ctx.ellipse(px + S * 0.5, py + S * 0.55, S * 0.72, S * 0.34, 0, 0, Math.PI * 2);
              ctx.fill();
            }
            // Crisp twinkling stars in the sky abyss
            for (let st = 0; st < 3; st++) {
              const sx = px + hash2(tx, ty, 730 + st) * S;
              const sy = py + hash2(tx, ty, 740 + st) * S;
              ctx.fillStyle = st === 0 ? 'rgba(254, 240, 138, 0.85)' : 'rgba(224, 231, 255, 0.72)';
              ctx.beginPath();
              ctx.arc(sx, sy, st === 0 ? 2.2 : 1.4, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
        // Radiant crystalline cliff-rim border around the floating sky-island!
        ctx.strokeStyle = 'rgba(165, 180, 252, 0.72)';
        ctx.lineWidth = 6;
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // 8. PAINTED WILDFLOWER BUSHES, BIOME BOULDERS, RUSTIC FENCES & CARVED SIGNPOSTS
  const rockPropImg =
    map.id === 'rustcanyon_trail' && pack.canyonRockProp ? pack.canyonRockProp : pack.boulderProp;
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
      } else if (t === TILES.ROCK && !isCavern && !isAstral) {
        if (rockPropImg) {
          const flip = hash2(tx, ty, 341) > 0.5 ? -1 : 1;
          const sz = S * (0.98 + hash2(tx, ty, 342) * 0.14);
          ctx.fillStyle = 'rgba(15, 23, 42, 0.30)';
          ctx.beginPath();
          ctx.ellipse(px + S * 0.52, py + S * 0.74, sz * 0.42, sz * 0.17, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.save();
          ctx.translate(px + S * 0.5, py + S * 0.48);
          ctx.scale(flip, 1);
          ctx.drawImage(rockPropImg, -sz / 2, -sz / 2, sz, sz);
          ctx.restore();
        }
      } else if (t === TILES.FENCE) {
        if (pack.fenceProp) {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
          ctx.fillRect(px + 4, py + 46, S - 8, 7);
          ctx.drawImage(pack.fenceProp, px - 2, py + 8, S + 4, S * 0.72);
        } else {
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
          }
          if (fU || fD) {
            const ry0 = fU ? py : py + 16;
            const ry1 = fD ? py + S : py + 46;
            ctx.fillStyle = '#8a582b';
            ctx.fillRect(px + 28, ry0, 8, ry1 - ry0);
          }
        }
      } else if (t === TILES.SIGN) {
        if (pack.signpostProp) {
          const sz = S * 0.88;
          // Auto-orient signpost so its directional plaque points toward the nearest walkway/building!
          const roadLeft =
            isCobbleTile(getTile(tx - 1, ty)) ||
            isPathTile(getTile(tx - 1, ty)) ||
            isCobbleTile(getTile(tx - 2, ty)) ||
            getTile(tx - 1, ty - 1) === TILES.DOOR;
          const roadRight =
            isCobbleTile(getTile(tx + 1, ty)) ||
            isPathTile(getTile(tx + 1, ty)) ||
            isCobbleTile(getTile(tx + 2, ty)) ||
            getTile(tx + 1, ty - 1) === TILES.DOOR;
          const flipSign = roadLeft && !roadRight;
          ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
          ctx.beginPath();
          ctx.ellipse(px + S * 0.5, py + S * 0.78, sz * 0.28, sz * 0.11, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.save();
          ctx.translate(px + S * 0.5, py + S * 0.08 + sz / 2);
          if (flipSign) ctx.scale(-1, 1);
          ctx.drawImage(pack.signpostProp, -sz / 2, -sz / 2, sz, sz);
          ctx.restore();
        } else {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
          ctx.beginPath();
          ctx.ellipse(px + S * 0.52, py + 52, 14, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#633c1b';
          ctx.fillRect(px + 28, py + 28, 8, 24);
          ctx.fillStyle = '#9c6635';
          drawRoundedMask(ctx, px + 10, py + 10, 44, 24, 5, 5, 5, 5);
          ctx.fill();
        }
      }
    }
  }

  // 8B. HAND-PAINTED TILLED FARM CROP PLOTS (Sunmeadow Farmlands!)
  if (map.farmPlots && map.farmPlots.length > 0) {
    for (const plot of map.farmPlots) {
      const fx = plot.x * S;
      const fy = plot.y * S;
      const fw = plot.w * S;
      const fh = plot.h * S;
      // Soft dark earthy border shadow
      ctx.save();
      ctx.fillStyle = 'rgba(42, 24, 10, 0.38)';
      ctx.beginPath();
      ctx.roundRect(fx - 4, fy - 2, fw + 8, fh + 6, 14);
      ctx.fill();
      // Rich plowed soil bed
      ctx.fillStyle = '#5c3b20';
      ctx.beginPath();
      ctx.roundRect(fx, fy, fw, fh, 12);
      ctx.fill();
      ctx.clip();
      if (patTroddenEarth) {
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = patTroddenEarth;
        ctx.fillRect(fx, fy, fw, fh);
        ctx.globalAlpha = 1;
      }
      // Horizontal plowed soil furrows + sprouting lush leafy crops!
      const rowStep = 26;
      for (let ry = fy + 14; ry < fy + fh - 10; ry += rowStep) {
        ctx.fillStyle = 'rgba(34, 18, 7, 0.42)';
        ctx.fillRect(fx + 8, ry + 5, fw - 16, 6);
        ctx.fillStyle = 'rgba(138, 92, 50, 0.32)';
        ctx.fillRect(fx + 8, ry - 3, fw - 16, 5);
        // Cute sprouting green crop rosettes along each furrow
        for (let rx = fx + 22; rx < fx + fw - 18; rx += 26) {
          const h = hash2(Math.round(rx), Math.round(ry), 881);
          ctx.fillStyle = 'rgba(15, 36, 12, 0.35)';
          ctx.beginPath();
          ctx.ellipse(rx + 1, ry + 3, 9, 5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = h > 0.5 ? '#3d8b37' : '#4fa842';
          ctx.beginPath();
          ctx.ellipse(rx - 4, ry, 6, 3.8, -0.4, 0, Math.PI * 2);
          ctx.ellipse(rx + 4, ry, 6, 3.8, 0.4, 0, Math.PI * 2);
          ctx.ellipse(rx, ry - 3, 5.5, 4, 0, 0, Math.PI * 2);
          ctx.fill();
          // Occasional tiny golden blossom or baby carrot/turnip bud
          if (h > 0.72) {
            ctx.fillStyle = h > 0.86 ? '#facc15' : '#fb923c';
            ctx.beginPath();
            ctx.arc(rx, ry - 1, 2.4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.restore();
    }
  }

  ctx.restore();
  return canvas;
}

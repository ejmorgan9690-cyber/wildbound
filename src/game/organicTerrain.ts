import { TILES, type GameMapDef } from './maps';

const BASE_TILE = 32;
/** Render outdoor terrain at 2x resolution (64px per 32px world tile) so organic curves stay crisp under camera zoom */
export const ORGANIC_SCALE = 2;
const S = BASE_TILE * ORGANIC_SCALE; // 64px

function hash2(x: number, y: number, salt = 0): number {
  let n = Math.imul(x + 374761393, 668265263) ^ Math.imul(y + 1274126177, 2246822519) ^ Math.imul(salt + 1, 3266489917);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function smoothNoise(x: number, y: number, salt = 0): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi, salt);
  const b = hash2(xi + 1, yi, salt);
  const c = hash2(xi, yi + 1, salt);
  const d = hash2(xi + 1, yi + 1, salt);
  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
}

interface BiomePalette {
  grassBase: string;
  grassMid: string;
  grassLight: string;
  grassDark: string;
  dirtBase: string;
  dirtEdge: string;
  dirtWarm: string;
  tallBed: string;
  tallDark: string;
  tallMid: string;
  tallTip: string;
  waterDeep: string;
  waterMid: string;
  waterShallow: string;
  bankEarth: string;
  flowerColors: string[];
  cliffMain: string;
  cliffDark: string;
  cliffTop: string;
}

function getBiomePalette(map: GameMapDef): BiomePalette {
  const id = map.id;
  if (id === 'whispering_woods' || id === 'elder_grove') {
    return {
      grassBase: '#4c8042',
      grassMid: '#3f7038',
      grassLight: '#61964d',
      grassDark: '#335c2e',
      dirtBase: '#bfa06e',
      dirtEdge: '#8f6d43',
      dirtWarm: '#d1b584',
      tallBed: '#255429',
      tallDark: '#1c4421',
      tallMid: '#347035',
      tallTip: '#64a84c',
      waterDeep: '#226b99',
      waterMid: '#2e83b2',
      waterShallow: '#58adc7',
      bankEarth: '#63472c',
      flowerColors: ['#fef08a', '#e0f2fe', '#c4b5fd', '#fbcfe8'],
      cliffMain: '#6e523a',
      cliffDark: '#4f3825',
      cliffTop: '#4c8042',
    };
  }
  if (id === 'glimmer_cavern') {
    return {
      grassBase: '#5b5663',
      grassMid: '#4c4754',
      grassLight: '#6e6878',
      grassDark: '#3c3745',
      dirtBase: '#7c7280',
      dirtEdge: '#544b59',
      dirtWarm: '#948999',
      tallBed: '#39465c',
      tallDark: '#2a3548',
      tallMid: '#4c6582',
      tallTip: '#7dd3fc',
      waterDeep: '#1d587a',
      waterMid: '#277299',
      waterShallow: '#55a8c9',
      bankEarth: '#423b4a',
      flowerColors: ['#7dd3fc', '#c084fc', '#e0f2fe'],
      cliffMain: '#474252',
      cliffDark: '#2f2b38',
      cliffTop: '#666073',
    };
  }
  if (id === 'rustcanyon_trail') {
    return {
      grassBase: '#c9804d',
      grassMid: '#b56d3d',
      grassLight: '#d99562',
      grassDark: '#99572e',
      dirtBase: '#deb27a',
      dirtEdge: '#ad7a46',
      dirtWarm: '#ecc894',
      tallBed: '#7b6b33',
      tallDark: '#5c4e22',
      tallMid: '#96833e',
      tallTip: '#c9b458',
      waterDeep: '#25799e',
      waterMid: '#3492b5',
      waterShallow: '#6cc0cf',
      bankEarth: '#854c29',
      flowerColors: ['#fde047', '#fb923c', '#fef3c7'],
      cliffMain: '#9c4e31',
      cliffDark: '#733520',
      cliffTop: '#c9804d',
    };
  }
  if (id === 'bogveil_marsh') {
    return {
      grassBase: '#3d6e59',
      grassMid: '#315c4a',
      grassLight: '#4e826b',
      grassDark: '#264a3c',
      dirtBase: '#8a7a5c',
      dirtEdge: '#61533b',
      dirtWarm: '#9e8e6e',
      tallBed: '#224f42',
      tallDark: '#173b31',
      tallMid: '#2f6e5c',
      tallTip: '#5eead4',
      waterDeep: '#135752',
      waterMid: '#1a6e67',
      waterShallow: '#399e94',
      bankEarth: '#4a4332',
      flowerColors: ['#5eead4', '#c4b5fd', '#fef08a'],
      cliffMain: '#4a4d42',
      cliffDark: '#31362e',
      cliffTop: '#3d6e59',
    };
  }
  if (id === 'sunken_coast') {
    return {
      grassBase: '#6ea352',
      grassMid: '#5c9143',
      grassLight: '#82b562',
      grassDark: '#4a7a36',
      dirtBase: '#e6cb8e',
      dirtEdge: '#c4a464',
      dirtWarm: '#f2ddb0',
      tallBed: '#377346',
      tallDark: '#275934',
      tallMid: '#4c9159',
      tallTip: '#84c97d',
      waterDeep: '#0c82b8',
      waterMid: '#1ca0d1',
      waterShallow: '#63d2e6',
      bankEarth: '#b59457',
      flowerColors: ['#fbcfe8', '#fde047', '#ffffff', '#67e8f9'],
      cliffMain: '#9c8663',
      cliffDark: '#736044',
      cliffTop: '#78ab5a',
    };
  }
  if (id === 'frostspire_pass') {
    return {
      grassBase: '#dbe7f2',
      grassMid: '#cadbe8',
      grassLight: '#eef5fc',
      grassDark: '#b2c8db',
      dirtBase: '#b7c7d6',
      dirtEdge: '#8da2b8',
      dirtWarm: '#ccd9e6',
      tallBed: '#6b94ab',
      tallDark: '#4e758c',
      tallMid: '#8db4c9',
      tallTip: '#e0f2fe',
      waterDeep: '#266996',
      waterMid: '#3a86b5',
      waterShallow: '#8ecae6',
      bankEarth: '#738a9e',
      flowerColors: ['#e0f2fe', '#93c5fd', '#ffffff'],
      cliffMain: '#697c91',
      cliffDark: '#48596b',
      cliffTop: '#eef5fc',
    };
  }
  if (id === 'cinderpeak_wastes') {
    return {
      grassBase: '#4c4447',
      grassMid: '#3d3639',
      grassLight: '#5e5458',
      grassDark: '#2e282b',
      dirtBase: '#6e5850',
      dirtEdge: '#4a3833',
      dirtWarm: '#826a60',
      tallBed: '#593326',
      tallDark: '#402218',
      tallMid: '#7d4632',
      tallTip: '#fb923c',
      waterDeep: '#b91c1c',
      waterMid: '#ea580c',
      waterShallow: '#fbbf24',
      bankEarth: '#332422',
      flowerColors: ['#fb923c', '#fde047', '#f87171'],
      cliffMain: '#382f33',
      cliffDark: '#241d20',
      cliffTop: '#594e52',
    };
  }
  if (id === 'astral_summit') {
    return {
      grassBase: '#3a3b69',
      grassMid: '#2e2f59',
      grassLight: '#4c4e82',
      grassDark: '#232447',
      dirtBase: '#5d5b8f',
      dirtEdge: '#403e6b',
      dirtWarm: '#7270a6',
      tallBed: '#2e3a6e',
      tallDark: '#1f2852',
      tallMid: '#46589c',
      tallTip: '#a5b4fc',
      waterDeep: '#312e81',
      waterMid: '#4338ca',
      waterShallow: '#818cf8',
      bankEarth: '#2e2b54',
      flowerColors: ['#c4b5fd', '#7dd3fc', '#fde68a'],
      cliffMain: '#2b2952',
      cliffDark: '#1b1938',
      cliffTop: '#55548a',
    };
  }
  // Default: Lush Sunlit Solara Meadow (Sunmeadow Village, Route 1, Orchard, Brook, Clearing, Millbrook)
  return {
    grassBase: '#6ca14a',
    grassMid: '#5d913e',
    grassLight: '#7eb357',
    grassDark: '#4d7d33',
    dirtBase: '#d4b581',
    dirtEdge: '#a8834d',
    dirtWarm: '#e0c594',
    tallBed: '#346d31',
    tallDark: '#265925',
    tallMid: '#45873b',
    tallTip: '#84c458',
    waterDeep: '#267fb8',
    waterMid: '#3797cf',
    waterShallow: '#68c2de',
    bankEarth: '#785836',
    flowerColors: ['#fef08a', '#fbcfe8', '#ffffff', '#93c5fd', '#fdba74'],
    cliffMain: '#8c6543',
    cliffDark: '#69492e',
    cliffTop: '#6ca14a',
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

/**
 * Generates a single 2x supersampled, hand-painted organic terrain canvas for an outdoor map.
 * Replaces flat blocky 32px tiles with rounded organic trails, curved riverbanks, layered tall-grass
 * meadows, dappled sunlight, mossy rocks, rustic bridges, terraced cliffs, and carved stone stairs.
 */
export function renderOrganicGroundCanvas(map: GameMapDef): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = map.width * S;
  canvas.height = map.height * S;
  const ctx = canvas.getContext('2d')!;
  const pal = getBiomePalette(map);

  const getTile = (tx: number, ty: number): number => {
    if (tx < 0 || ty < 0 || tx >= map.width || ty >= map.height) {
      return map.grid[Math.max(0, Math.min(map.height - 1, ty))]?.[
        Math.max(0, Math.min(map.width - 1, tx))
      ] ?? TILES.GRASS;
    }
    return map.grid[ty][tx];
  };

  // 1. CONTINUOUS PAINTERLY BASE MEADOW / BIOME GROUND (zero tile seams!)
  ctx.fillStyle = pal.grassBase;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Soft watercolor-style sunlit & shaded organic ground mottling across the whole map
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) {
      const px = tx * S;
      const py = ty * S;
      const n = smoothNoise(tx * 0.38, ty * 0.38, 11);
      if (n > 0.56) {
        ctx.fillStyle = pal.grassLight;
        ctx.globalAlpha = Math.min(0.5, (n - 0.52) * 1.1);
        ctx.beginPath();
        ctx.ellipse(px + S * 0.5, py + S * 0.5, S * 0.78, S * 0.68, hash2(tx, ty, 3) * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      } else if (n < 0.44) {
        ctx.fillStyle = pal.grassMid;
        ctx.globalAlpha = Math.min(0.45, (0.48 - n) * 1.1);
        ctx.beginPath();
        ctx.ellipse(px + S * 0.5, py + S * 0.5, S * 0.76, S * 0.66, hash2(tx, ty, 5) * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Subtle biome-specific base tile variations (Moss, Snow, Ice, Volcano, Astral, Beach Sand)
      const t = getTile(tx, ty);
      if (isMossTile(t)) {
        const mn = isMossTile(getTile(tx, ty - 1));
        const ms = isMossTile(getTile(tx, ty + 1));
        const mw = isMossTile(getTile(tx - 1, ty));
        const me = isMossTile(getTile(tx + 1, ty));
        const r = S * 0.34;
        ctx.fillStyle = t === TILES.MARSH_FLOOR ? '#356958' : '#437c47';
        drawRoundedMask(
          ctx,
          px - 1,
          py - 1,
          S + 2,
          S + 2,
          !mn && !mw ? r : 0,
          !mn && !me ? r : 0,
          !ms && !me ? r : 0,
          !ms && !mw ? r : 0,
        );
        ctx.fill();
        // Tiny luminous moss spores / ferns
        if (hash2(tx, ty, 41) > 0.35) {
          ctx.fillStyle = t === TILES.MARSH_FLOOR ? 'rgba(94, 234, 212, 0.35)' : 'rgba(134, 239, 172, 0.32)';
          ctx.beginPath();
          ctx.arc(px + S * (0.25 + hash2(tx, ty, 42) * 0.5), py + S * (0.25 + hash2(tx, ty, 43) * 0.5), 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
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

  // Delicate hand-drawn meadow micro-grass blades & clover tufts across open grass
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) {
      const t = getTile(tx, ty);
      if (t !== TILES.GRASS && t !== TILES.FLOWERS && t !== TILES.TREE && t !== TILES.PINE) continue;
      const px = tx * S;
      const py = ty * S;
      const count = 2 + Math.floor(hash2(tx, ty, 19) * 3);
      for (let i = 0; i < count; i++) {
        const gx = px + 8 + hash2(tx, ty, 20 + i * 3) * (S - 16);
        const gy = py + 12 + hash2(tx, ty, 21 + i * 3) * (S - 18);
        ctx.strokeStyle = i % 2 === 0 ? pal.grassDark : pal.grassLight;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.quadraticCurveTo(gx - 3, gy - 5, gx - 5, gy - 7);
        ctx.moveTo(gx, gy);
        ctx.quadraticCurveTo(gx + 1, gy - 6, gx + 4, gy - 8);
        ctx.stroke();
      }
    }
  }

  // 2. ORGANIC CURVED DIRT TRAILS & BEACH SAND (auto-tiled rounded borders + grassy edge tufts!)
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
      const x0 = w ? px - 1 : px + inset;
      const y0 = n ? py - 1 : py + inset;
      const x1 = e ? px + S + 1 : px + S - inset;
      const y1 = s ? py + S + 1 : py + S - inset;
      const rad = 18;
      const rTL = !n && !w ? rad : 0;
      const rTR = !n && !e ? rad : 0;
      const rBR = !s && !e ? rad : 0;
      const rBL = !s && !w ? rad : 0;

      // Soft warm earthy rim halo around path edges
      ctx.fillStyle = t === TILES.BEACH_SAND ? '#c4a464' : pal.dirtEdge;
      drawRoundedMask(ctx, x0 - 3, y0 - 3, x1 - x0 + 6, y1 - y0 + 6, rTL + 3, rTR + 3, rBR + 3, rBL + 3);
      ctx.fill();

      // Main warm sandy-ochre trail fill
      ctx.fillStyle = t === TILES.BEACH_SAND ? '#ebd094' : pal.dirtBase;
      drawRoundedMask(ctx, x0, y0, x1 - x0, y1 - y0, rTL, rTR, rBR, rBL);
      ctx.fill();

      // Soft sunlit center highlight + organic scattered trail pebbles (NOT polka dots!)
      const pn = smoothNoise(tx * 0.55, ty * 0.55, 53);
      if (pn > 0.48) {
        ctx.fillStyle = t === TILES.BEACH_SAND ? '#f5dfb0' : pal.dirtWarm;
        ctx.globalAlpha = 0.52;
        ctx.beginPath();
        ctx.ellipse(px + S * 0.5, py + S * 0.5, S * 0.36, S * 0.28, hash2(tx, ty, 54) * Math.PI, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Subtle embedded warm stepping pebbles
      if (hash2(tx, ty, 61) > 0.38) {
        const stoneCount = 1 + Math.floor(hash2(tx, ty, 62) * 2);
        for (let i = 0; i < stoneCount; i++) {
          const sx = px + 14 + hash2(tx, ty, 63 + i * 2) * (S - 28);
          const sy = py + 14 + hash2(tx, ty, 64 + i * 2) * (S - 28);
          ctx.fillStyle = 'rgba(130, 102, 70, 0.36)';
          ctx.beginPath();
          ctx.ellipse(sx, sy + 1.5, 5.5, 3.8, hash2(tx, ty, 69 + i) * 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(222, 206, 178, 0.72)';
          ctx.beginPath();
          ctx.ellipse(sx, sy, 5, 3.3, hash2(tx, ty, 69 + i) * 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Grassy edge tufts overlapping trail rim so corners look natural & hand-painted!
      ctx.strokeStyle = pal.grassDark;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      if (!n && hash2(tx, ty, 71) > 0.25) {
        const gx = px + 14 + hash2(tx, ty, 72) * (S - 28);
        ctx.beginPath();
        ctx.moveTo(gx, y0 + 2);
        ctx.lineTo(gx - 3, y0 - 5);
        ctx.moveTo(gx, y0 + 2);
        ctx.lineTo(gx + 3, y0 - 4);
        ctx.stroke();
      }
      if (!s && hash2(tx, ty, 73) > 0.25) {
        const gx = px + 14 + hash2(tx, ty, 74) * (S - 28);
        ctx.beginPath();
        ctx.moveTo(gx, y1 + 3);
        ctx.lineTo(gx - 3, y1 - 4);
        ctx.moveTo(gx, y1 + 3);
        ctx.lineTo(gx + 3, y1 - 3);
        ctx.stroke();
      }
    }
  }

  // 3. HANDCRAFTED WEATHERED COBBLESTONE PLAZAS & VILLAGES
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) {
      if (!isCobbleTile(getTile(tx, ty))) continue;
      const px = tx * S;
      const py = ty * S;
      const conn = (dx: number, dy: number) => {
        const nt = getTile(tx + dx, ty + dy);
        return isCobbleTile(nt) || isPathTile(nt) || nt === TILES.DOOR;
      };
      const n = conn(0, -1);
      const s = conn(0, 1);
      const w = conn(-1, 0);
      const e = conn(1, 0);
      const rad = 14;
      const rTL = !n && !w ? rad : 0;
      const rTR = !n && !e ? rad : 0;
      const rBR = !s && !e ? rad : 0;
      const rBL = !s && !w ? rad : 0;

      // Soft stone mortar base
      ctx.fillStyle = '#8b8372';
      drawRoundedMask(ctx, px - 1, py - 1, S + 2, S + 2, rTL, rTR, rBR, rBL);
      ctx.fill();

      // Clip interior & paint irregular hand-laid warm flagstones
      ctx.save();
      drawRoundedMask(ctx, px, py, S, S, rTL, rTR, rBR, rBL);
      ctx.clip();
      const stones = [
        { x: 3, y: 3, w: 28, h: 27 },
        { x: 34, y: 3, w: 27, h: 25 },
        { x: 3, y: 33, w: 23, h: 28 },
        { x: 29, y: 31, w: 32, h: 30 },
      ];
      stones.forEach((st, idx) => {
        const sh = hash2(tx, ty, 90 + idx);
        ctx.fillStyle = sh > 0.65 ? '#d4cab2' : sh > 0.3 ? '#c6bba3' : '#b8ad94';
        drawRoundedMask(ctx, px + st.x, py + st.y, st.w, st.h, 6, 6, 6, 6);
        ctx.fill();
        // Subtle top-left sunlit bevel
        ctx.strokeStyle = 'rgba(255, 252, 240, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
      // Tiny moss tuft peeking between flagstones
      if (hash2(tx, ty, 97) > 0.6) {
        ctx.fillStyle = 'rgba(93, 145, 62, 0.55)';
        ctx.beginPath();
        ctx.arc(px + 31, py + 31, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // 4. ORGANIC CURVED WATER BROOKS, PONDS & LAVA POOLS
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
      const x0 = w ? px - 1 : px + inset;
      const y0 = n ? py - 1 : py + inset;
      const x1 = e ? px + S + 1 : px + S - inset;
      const y1 = s ? py + S + 1 : py + S - inset;
      const rad = 18;
      const rTL = !n && !w ? rad : 0;
      const rTR = !n && !e ? rad : 0;
      const rBR = !s && !e ? rad : 0;
      const rBL = !s && !w ? rad : 0;

      // Earthy undercut riverbank lip around shore edges
      ctx.fillStyle = pal.bankEarth;
      drawRoundedMask(ctx, x0 - 4, y0 - 4, x1 - x0 + 8, y1 - y0 + 8, rTL + 4, rTR + 4, rBR + 4, rBL + 4);
      ctx.fill();

      // Shallow turquoise shoreline / molten gold rim
      ctx.fillStyle = lava ? '#fb923c' : pal.waterShallow;
      drawRoundedMask(ctx, x0, y0, x1 - x0, y1 - y0, rTL, rTR, rBR, rBL);
      ctx.fill();

      // Deep sparkling water / magma core
      const coreIn = 5;
      ctx.fillStyle = lava ? '#dc2626' : pal.waterMid;
      drawRoundedMask(
        ctx,
        w ? px - 1 : x0 + coreIn,
        n ? py - 1 : y0 + coreIn + 3,
        (e ? px + S + 1 : x1 - coreIn) - (w ? px - 1 : x0 + coreIn),
        (s ? py + S + 1 : y1 - coreIn) - (n ? py - 1 : y0 + coreIn + 3),
        Math.max(0, rTL - 3),
        Math.max(0, rTR - 3),
        Math.max(0, rBR - 3),
        Math.max(0, rBL - 3),
      );
      ctx.fill();

      // Deeper current ribbon + submerged smooth river stones (for clear water!)
      if (water && t !== TILES.BRIDGE) {
        if (hash2(tx, ty, 111) > 0.45) {
          ctx.fillStyle = 'rgba(20, 62, 92, 0.25)';
          ctx.beginPath();
          ctx.ellipse(
            px + 18 + hash2(tx, ty, 112) * 28,
            py + 22 + hash2(tx, ty, 113) * 24,
            7,
            4.5,
            hash2(tx, ty, 114) * 3,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
        // Subtle foam shimmer near north bank
        if (!n) {
          ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)';
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x0 + 10, y0 + 8);
          ctx.quadraticCurveTo((x0 + x1) / 2, y0 + 11, x1 - 10, y0 + 8);
          ctx.stroke();
        }
        // Occasional cute floating lilypad near shore
        if ((!n || !s || !w || !e) && hash2(tx, ty, 118) > 0.82 && map.id !== 'frostspire_pass') {
          const lx = px + S * 0.5;
          const ly = py + S * 0.52;
          ctx.fillStyle = '#3f8f46';
          ctx.beginPath();
          ctx.arc(lx, ly, 7.5, 0.25, Math.PI * 2 - 0.25);
          ctx.lineTo(lx, ly);
          ctx.closePath();
          ctx.fill();
          if (hash2(tx, ty, 119) > 0.5) {
            ctx.fillStyle = '#fbcfe8';
            ctx.beginPath();
            ctx.arc(lx - 1, ly - 1, 2.6, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }
  }

  // 5. RUSTIC ARCHED TIMBER BRIDGES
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

      // Cast drop shadow onto water beneath bridge
      ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
      ctx.fillRect(px + 2, py + 6, S - 4, S);

      if (isVertical) {
        // Horizontal wooden planks running north-south
        ctx.fillStyle = '#9e6b3b';
        ctx.fillRect(px + 4, py, S - 8, S);
        for (let i = 0; i < 4; i++) {
          const plankY = py + i * 16;
          ctx.fillStyle = i % 2 === 0 ? '#b07b47' : '#9c693a';
          ctx.fillRect(px + 6, plankY + 1, S - 12, 13);
          ctx.fillStyle = '#5c3818';
          ctx.fillRect(px + 6, plankY + 14, S - 12, 2);
          // Iron nail studs
          ctx.fillStyle = '#473628';
          ctx.fillRect(px + 10, plankY + 6, 2.5, 2.5);
          ctx.fillRect(px + S - 13, plankY + 6, 2.5, 2.5);
        }
        // Left & right sturdy timber railings
        ctx.fillStyle = '#6b421f';
        ctx.fillRect(px + 2, py, 6, S);
        ctx.fillRect(px + S - 8, py, 6, S);
        ctx.fillStyle = '#c48f56';
        ctx.fillRect(px + 3, py, 3, S);
        ctx.fillRect(px + S - 7, py, 3, S);
      } else {
        // Vertical wooden planks running east-west
        ctx.fillStyle = '#9e6b3b';
        ctx.fillRect(px, py + 5, S, S - 10);
        for (let i = 0; i < 4; i++) {
          const plankX = px + i * 16;
          ctx.fillStyle = i % 2 === 0 ? '#b07b47' : '#9c693a';
          ctx.fillRect(plankX + 1, py + 7, 13, S - 14);
          ctx.fillStyle = '#5c3818';
          ctx.fillRect(plankX + 14, py + 7, 2, S - 14);
          ctx.fillStyle = '#473628';
          ctx.fillRect(plankX + 6, py + 11, 2.5, 2.5);
          ctx.fillRect(plankX + 6, py + S - 14, 2.5, 2.5);
        }
        // Top & bottom timber railings
        ctx.fillStyle = '#6b421f';
        ctx.fillRect(px, py + 3, S, 6);
        ctx.fillRect(px, py + S - 9, S, 6);
        ctx.fillStyle = '#c48f56';
        ctx.fillRect(px, py + 4, S, 2.5);
        ctx.fillRect(px, py + S - 8, S, 2.5);
      }
    }
  }

  // 6. TERRACED GRASSY CLIFFS & CARVED STONE STAIRS (Organic Vertical Elevation!)
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) {
      const t = getTile(tx, ty);
      const px = tx * S;
      const py = ty * S;
      if (t === TILES.CLIFF) {
        // Deep cast shadow onto lower ground below
        ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
        ctx.fillRect(px, py + S - 4, S, 10);
        // Layered rocky earth cliff wall
        ctx.fillStyle = pal.cliffMain;
        ctx.fillRect(px, py + 10, S, S - 10);
        // Vertical carved rock strata
        for (let i = 0; i < 3; i++) {
          const rx = px + i * 21 + 2;
          ctx.fillStyle = i % 2 === 0 ? pal.cliffDark : pal.cliffMain;
          drawRoundedMask(ctx, rx, py + 16, 18, S - 20, 4, 4, 4, 4);
          ctx.fill();
        }
        // Overhanging lush grassy top lip!
        ctx.fillStyle = pal.cliffTop;
        ctx.fillRect(px, py, S, 16);
        ctx.fillStyle = pal.grassDark;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.arc(px + 8 + i * 16, py + 15, 9, 0, Math.PI);
          ctx.fill();
        }
      } else if (t === TILES.STAIRS) {
        // Carved weathered stone steps ascending a cliff
        ctx.fillStyle = '#736d60';
        ctx.fillRect(px + 2, py, S - 4, S);
        for (let step = 0; step < 4; step++) {
          const sy = py + step * 16;
          ctx.fillStyle = step % 2 === 0 ? '#cfc5ae' : '#c2b8a0';
          ctx.fillRect(px + 6, sy + 1, S - 12, 11);
          ctx.fillStyle = '#8f8673';
          ctx.fillRect(px + 6, sy + 12, S - 12, 4);
        }
        // Flanking carved stone side curbs
        ctx.fillStyle = '#99907d';
        ctx.fillRect(px + 1, py, 6, S);
        ctx.fillRect(px + S - 7, py, 6, S);
      }
    }
  }

  // 7. LUSH, ORGANIC ROUNDED TALL-GRASS MEADOWS (Replacing boxy Pokémon "M" tiles!)
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) {
      if (!isTallGrassTile(getTile(tx, ty))) continue;
      const px = tx * S;
      const py = ty * S;
      const n = isTallGrassTile(getTile(tx, ty - 1));
      const s = isTallGrassTile(getTile(tx, ty + 1));
      const w = isTallGrassTile(getTile(tx - 1, ty));
      const e = isTallGrassTile(getTile(tx + 1, ty));

      const inset = 4;
      const x0 = w ? px - 1 : px + inset;
      const y0 = n ? py - 1 : py + inset;
      const x1 = e ? px + S + 1 : px + S - inset;
      const y1 = s ? py + S + 1 : py + S - inset;
      const rad = 18;
      const rTL = !n && !w ? rad : 0;
      const rTR = !n && !e ? rad : 0;
      const rBR = !s && !e ? rad : 0;
      const rBL = !s && !w ? rad : 0;

      // Soft organic dark-emerald meadow shadow bed
      ctx.fillStyle = pal.tallBed;
      ctx.globalAlpha = 0.88;
      drawRoundedMask(ctx, x0, y0, x1 - x0, y1 - y0, rTL, rTR, rBR, rBL);
      ctx.fill();
      ctx.globalAlpha = 1;

      // 5–6 layered hand-painted swaying wild grass tufts per tile!
      const tufts = [
        { ox: 0.22, oy: 0.34 },
        { ox: 0.64, oy: 0.30 },
        { ox: 0.42, oy: 0.56 },
        { ox: 0.18, oy: 0.78 },
        { ox: 0.72, oy: 0.76 },
        { ox: 0.48, oy: 0.86 },
      ];
      tufts.forEach((tf, idx) => {
        const jx = (hash2(tx, ty, 130 + idx) - 0.5) * 10;
        const jy = (hash2(tx, ty, 140 + idx) - 0.5) * 8;
        const bx = px + tf.ox * S + jx;
        const by = py + tf.oy * S + jy;
        const lean = (hash2(tx, ty, 150 + idx) - 0.5) * 6;

        // Shadow base of tuft
        ctx.fillStyle = pal.tallDark;
        ctx.beginPath();
        ctx.ellipse(bx, by + 2, 10, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();

        // 3 graceful curved blades per tuft
        const blades = [
          { dx: -9, h: 17, col: pal.tallDark },
          { dx: 8, h: 16, col: pal.tallMid },
          { dx: -2, h: 22, col: pal.tallMid },
          { dx: 3, h: 19, col: pal.tallTip },
        ];
        blades.forEach((bl) => {
          ctx.strokeStyle = bl.col;
          ctx.lineWidth = 3.2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(bx, by + 1);
          ctx.quadraticCurveTo(bx + bl.dx * 0.45 + lean * 0.5, by - bl.h * 0.55, bx + bl.dx + lean, by - bl.h);
          ctx.stroke();
        });
      });

      // Occasional delicate wild meadow bud peeking out
      if (hash2(tx, ty, 165) > 0.78) {
        const fx = px + 18 + hash2(tx, ty, 166) * 28;
        const fy = py + 18 + hash2(tx, ty, 167) * 26;
        ctx.fillStyle = pal.flowerColors[Math.floor(hash2(tx, ty, 168) * pal.flowerColors.length)];
        ctx.beginPath();
        ctx.arc(fx, fy, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 8. ORGANIC WILDFLOWERS, MOSSY BOULDERS, RUSTIC FENCES & CARVED SIGNPOSTS
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) {
      const t = getTile(tx, ty);
      const px = tx * S;
      const py = ty * S;

      if (t === TILES.FLOWERS) {
        const blooms = 5 + Math.floor(hash2(tx, ty, 180) * 3);
        for (let i = 0; i < blooms; i++) {
          const fx = px + 10 + hash2(tx, ty, 181 + i * 3) * (S - 20);
          const fy = py + 12 + hash2(tx, ty, 182 + i * 3) * (S - 22);
          const col = pal.flowerColors[Math.floor(hash2(tx, ty, 183 + i * 3) * pal.flowerColors.length)];
          // Tiny stem & leaf
          ctx.strokeStyle = pal.grassDark;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(fx, fy + 6);
          ctx.lineTo(fx, fy);
          ctx.stroke();
          // 4 delicate petals
          ctx.fillStyle = col;
          for (let p = 0; p < 4; p++) {
            const ang = (Math.PI / 2) * p + 0.4;
            ctx.beginPath();
            ctx.arc(fx + Math.cos(ang) * 3.2, fy + Math.sin(ang) * 3.2, 2.6, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath();
          ctx.arc(fx, fy, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (t === TILES.ROCK) {
        // Sculpted mossy boulder with cast ground shadow
        ctx.fillStyle = 'rgba(15, 23, 42, 0.30)';
        ctx.beginPath();
        ctx.ellipse(px + S * 0.53, py + S * 0.72, 24, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#5c6470';
        ctx.beginPath();
        ctx.ellipse(px + S * 0.5, py + S * 0.56, 22, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#7e8896';
        ctx.beginPath();
        ctx.ellipse(px + S * 0.46, py + S * 0.47, 17, 11, -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#9aa4b2';
        ctx.beginPath();
        ctx.ellipse(px + S * 0.42, py + S * 0.42, 10, 5.5, -0.2, 0, Math.PI * 2);
        ctx.fill();
        // Little green moss patch hugging the boulder
        if (map.id !== 'cinderpeak_wastes' && map.id !== 'rustcanyon_trail') {
          ctx.fillStyle = pal.grassDark;
          ctx.beginPath();
          ctx.ellipse(px + S * 0.34, py + S * 0.64, 7, 3.5, 0.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (t === TILES.FENCE) {
        const fL = getTile(tx - 1, ty) === TILES.FENCE;
        const fR = getTile(tx + 1, ty) === TILES.FENCE;
        const fU = getTile(tx, ty - 1) === TILES.FENCE;
        const fD = getTile(tx, ty + 1) === TILES.FENCE;
        // Soft ground shadow
        ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
        ctx.fillRect(px + (fL ? 0 : 18), py + 44, S - (fL ? 0 : 18) - (fR ? 0 : 18), 8);
        // Horizontal rails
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
        // Vertical rails
        if (fU || fD) {
          const ry0 = fU ? py : py + 16;
          const ry1 = fD ? py + S : py + 46;
          ctx.fillStyle = '#8a582b';
          ctx.fillRect(px + 28, ry0, 8, ry1 - ry0);
        }
        // Central carved timber post
        ctx.fillStyle = '#6b411d';
        drawRoundedMask(ctx, px + 24, py + 12, 16, 36, 4, 4, 2, 2);
        ctx.fill();
        ctx.fillStyle = '#a8703b';
        drawRoundedMask(ctx, px + 26, py + 14, 11, 32, 3, 3, 2, 2);
        ctx.fill();
      } else if (t === TILES.SIGN) {
        // Warm carved trail signpost with cast shadow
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
        // Carved text grooves
        ctx.fillStyle = '#523015';
        ctx.fillRect(px + 16, py + 17, 32, 3);
        ctx.fillRect(px + 18, py + 24, 24, 3);
      }
    }
  }

  return canvas;
}

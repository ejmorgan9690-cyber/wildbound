import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Compass,
  Crosshair,
  Heart,
  Lock,
  MapPin,
  Maximize2,
  Minus,
  Navigation,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import { MAPS, TILES, WAYSTONE_HUBS } from '../game/maps';
import { sfx } from '../game/sound';
import type { MapId } from '../shared/types';

export interface WorldMapNode {
  id: MapId;
  shortName: string;
  label: string;
  levelRange: string;
  biome: 'town' | 'meadow' | 'forest' | 'canyon' | 'marsh' | 'coast' | 'frost' | 'volcano' | 'astral';
  /** True tile-space top-left origin on the stitched Solara continent */
  ox: number;
  oy: number;
  hasWaystone?: boolean;
  hasHealing?: boolean;
  hasLab?: boolean;
  mythic?: string;
  buildings?: Array<{ name: string; tx: number; ty: number; color: string }>;
  connections: Array<{ dir: 'N' | 'S' | 'E' | 'W'; to: MapId }>;
}

const TILE_PX = 8; // High-DPI real terrain tile size (8px/tile => crisp street-level zoom!)
const WORLD_TILES_W = 166;
const WORLD_TILES_H = 232;
const CANVAS_W = WORLD_TILES_W * TILE_PX;
const CANVAS_H = WORLD_TILES_H * TILE_PX;

// 100% TRUE stitched geography matching every N/S/E/W warp border in src/game/maps.ts!
export const SOLARA_WORLD_NODES: WorldMapNode[] = [
  {
    id: 'sunmeadow_village',
    shortName: 'Sunmeadow Village',
    label: 'Sunmeadow Village',
    levelRange: 'Start · Lv. 1',
    biome: 'town',
    ox: 46,
    oy: 202,
    hasWaystone: true,
    hasHealing: true,
    hasLab: true,
    buildings: [
      { name: 'Wildbound Guildhall', tx: 6.5, ty: 5.5, color: '#38bdf8' },
      { name: 'Sanctuary Lodge', tx: 18.5, ty: 5.5, color: '#fb7185' },
      { name: 'Outfitter Shop', tx: 6, ty: 16, color: '#60a5fa' },
      { name: 'Home Cottage', tx: 12.5, ty: 16, color: '#4ade80' },
    ],
    connections: [{ dir: 'N', to: 'route_1' }],
  },
  {
    id: 'route_1',
    shortName: 'Route 1: Dewdrop Trail',
    label: 'Route 1: Dewdrop Trail',
    levelRange: 'Lv. 1–3',
    biome: 'meadow',
    ox: 38,
    oy: 164,
    connections: [
      { dir: 'S', to: 'sunmeadow_village' },
      { dir: 'N', to: 'sunlit_clearing' },
      { dir: 'W', to: 'sunmeadow_orchard' },
      { dir: 'E', to: 'dewdrop_brook' },
    ],
  },
  {
    id: 'sunmeadow_orchard',
    shortName: 'Blossom Orchard',
    label: 'Blossom Orchard',
    levelRange: 'Lv. 2–4',
    biome: 'meadow',
    ox: 8,
    oy: 170,
    buildings: [{ name: 'Orchard Cottage', tx: 13.5, ty: 3.5, color: '#f472b6' }],
    connections: [{ dir: 'E', to: 'route_1' }],
  },
  {
    id: 'dewdrop_brook',
    shortName: 'Dewdrop Brook',
    label: 'Dewdrop Brook Hollow',
    levelRange: 'Lv. 2–4',
    biome: 'meadow',
    ox: 82,
    oy: 170,
    buildings: [{ name: 'Angler Cabin', tx: 8.5, ty: 3.5, color: '#38bdf8' }],
    connections: [{ dir: 'W', to: 'route_1' }],
  },
  {
    id: 'sunlit_clearing',
    shortName: 'Sunlit Clearing',
    label: 'Sunlit Clearing',
    levelRange: 'Lv. 2–5',
    biome: 'meadow',
    ox: 40,
    oy: 128,
    hasWaystone: true,
    buildings: [{ name: 'Ranger Outpost', tx: 12.5, ty: 3.5, color: '#4ade80' }],
    connections: [
      { dir: 'S', to: 'route_1' },
      { dir: 'N', to: 'whispering_woods' },
      { dir: 'W', to: 'glimmer_cavern' },
      { dir: 'E', to: 'elder_grove' },
    ],
  },
  {
    id: 'glimmer_cavern',
    shortName: 'Glimmerstone Cavern',
    label: 'Glimmerstone Cavern',
    levelRange: 'Lv. 3–6 · Mine',
    biome: 'canyon',
    ox: 6,
    oy: 132,
    connections: [{ dir: 'E', to: 'sunlit_clearing' }],
  },
  {
    id: 'elder_grove',
    shortName: 'Elder Moss Hollow',
    label: 'Elder Moss Hollow',
    levelRange: 'Lv. 4–7',
    biome: 'forest',
    ox: 80,
    oy: 133,
    connections: [{ dir: 'W', to: 'sunlit_clearing' }],
  },
  {
    id: 'whispering_woods',
    shortName: 'Whispering Woods',
    label: 'Whispering Woods',
    levelRange: 'Lv. 4–8',
    biome: 'forest',
    ox: 38,
    oy: 92,
    buildings: [{ name: 'Hermit Cabin', tx: 14.5, ty: 11, color: '#a3e635' }],
    connections: [
      { dir: 'S', to: 'sunlit_clearing' },
      { dir: 'N', to: 'millbrook_town' },
    ],
  },
  {
    id: 'millbrook_town',
    shortName: 'Millbrook Town',
    label: 'Millbrook Town',
    levelRange: 'Town · Sanctum',
    biome: 'town',
    ox: 46,
    oy: 68,
    hasWaystone: true,
    hasHealing: true,
    buildings: [
      { name: 'Verdant Sanctum', tx: 6.5, ty: 5.5, color: '#4ade80' },
      { name: 'Collector Cottage', tx: 12.5, ty: 6, color: '#c084fc' },
      { name: 'Emergency Clinic', tx: 18.5, ty: 5.5, color: '#fb7185' },
      { name: 'Outfitter Shop', tx: 6, ty: 16, color: '#60a5fa' },
    ],
    connections: [
      { dir: 'S', to: 'whispering_woods' },
      { dir: 'E', to: 'rustcanyon_trail' },
    ],
  },
  {
    id: 'rustcanyon_trail',
    shortName: 'Rustcanyon Trail',
    label: 'Rustcanyon Trail',
    levelRange: 'Lv. 10–15',
    biome: 'canyon',
    ox: 74,
    oy: 68,
    hasWaystone: true,
    connections: [
      { dir: 'W', to: 'millbrook_town' },
      { dir: 'E', to: 'bogveil_marsh' },
    ],
  },
  {
    id: 'bogveil_marsh',
    shortName: 'Bogveil Marsh',
    label: 'Bogveil Marsh',
    levelRange: 'Lv. 15–20',
    biome: 'marsh',
    ox: 102,
    oy: 68,
    hasWaystone: true,
    hasHealing: true,
    connections: [
      { dir: 'W', to: 'rustcanyon_trail' },
      { dir: 'E', to: 'sunken_coast' },
    ],
  },
  {
    id: 'sunken_coast',
    shortName: 'Sunken Coast',
    label: 'Sunken Coast',
    levelRange: 'Lv. 20–26',
    biome: 'coast',
    ox: 130,
    oy: 68,
    hasWaystone: true,
    mythic: 'Thalassor',
    connections: [
      { dir: 'W', to: 'bogveil_marsh' },
      { dir: 'N', to: 'frostspire_pass' },
    ],
  },
  {
    id: 'frostspire_pass',
    shortName: 'Frostspire Pass',
    label: 'Frostspire Pass',
    levelRange: 'Lv. 26–32',
    biome: 'frost',
    ox: 130,
    oy: 44,
    hasWaystone: true,
    mythic: 'Verdanox',
    connections: [
      { dir: 'S', to: 'sunken_coast' },
      { dir: 'N', to: 'cinderpeak_wastes' },
    ],
  },
  {
    id: 'cinderpeak_wastes',
    shortName: 'Cinderpeak Wastes',
    label: 'Cinderpeak Wastes',
    levelRange: 'Lv. 32–40',
    biome: 'volcano',
    ox: 130,
    oy: 20,
    hasWaystone: true,
    mythic: 'Solarius · Vortexia · Umbrath',
    connections: [
      { dir: 'S', to: 'frostspire_pass' },
      { dir: 'N', to: 'astral_summit' },
    ],
  },
  {
    id: 'astral_summit',
    shortName: 'Astral Summit',
    label: 'Astral Summit',
    levelRange: 'Lv. 40–50 · Apex',
    biome: 'astral',
    ox: 131,
    oy: 2,
    hasWaystone: true,
    mythic: 'Aetherion',
    connections: [{ dir: 'S', to: 'cinderpeak_wastes' }],
  },
];

export function resolveOverworldMapId(mapId: MapId): MapId {
  if (mapId === 'wayfarer_lab' || mapId === 'sanctuary_lodge' || mapId === 'sunmeadow_home' || mapId === 'outfitter_shop') {
    return 'sunmeadow_village';
  }
  if (mapId === 'orchard_cottage') return 'sunmeadow_orchard';
  if (mapId === 'brook_cabin') return 'dewdrop_brook';
  if (mapId === 'clearing_outpost') return 'sunlit_clearing';
  if (mapId === 'woods_hermit_cabin') return 'whispering_woods';
  if (mapId === 'millbrook_sanctum' || mapId === 'healing_clinic' || mapId === 'millbrook_cottage') return 'millbrook_town';
  return mapId;
}

/** Paint a single real tile from MAPS[id].grid in crisp painterly OSRS-style cartography */
function drawMapTile(
  ctx: CanvasRenderingContext2D,
  tile: number,
  px: number,
  py: number,
  s: number,
  biome: WorldMapNode['biome'],
  tx: number,
  ty: number,
) {
  const hash = (tx * 37 + ty * 17) & 7;
  switch (tile) {
    case TILES.GRASS:
      ctx.fillStyle = biome === 'forest' ? (hash < 3 ? '#3b7a44' : '#438a4d') : biome === 'canyon' ? (hash < 3 ? '#d98a54' : '#e09560') : hash < 3 ? '#58a84a' : '#63b553';
      ctx.fillRect(px, py, s, s);
      break;
    case TILES.FLOWERS:
      ctx.fillStyle = '#63b553';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = hash % 2 === 0 ? '#fde047' : '#f472b6';
      ctx.fillRect(px + s * 0.25, py + s * 0.25, Math.max(1.5, s * 0.25), Math.max(1.5, s * 0.25));
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px + s * 0.6, py + s * 0.55, Math.max(1.5, s * 0.22), Math.max(1.5, s * 0.22));
      break;
    case TILES.TALL_GRASS_A:
    case TILES.TALL_GRASS_B:
      ctx.fillStyle = biome === 'marsh' ? '#2f6d5c' : biome === 'forest' ? '#256137' : '#2e7d32';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = biome === 'marsh' ? '#5eead4' : '#4ade80';
      ctx.fillRect(px + 1, py + s * 0.35, Math.max(1, s * 0.18), s * 0.5);
      ctx.fillRect(px + s * 0.55, py + s * 0.2, Math.max(1, s * 0.18), s * 0.6);
      break;
    case TILES.DIRT:
      ctx.fillStyle = hash < 3 ? '#c69e66' : '#cfa870';
      ctx.fillRect(px, py, s, s);
      break;
    case TILES.COBBLE:
      ctx.fillStyle = hash % 2 === 0 ? '#cfc5b2' : '#bfb49f';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = 'rgba(71, 85, 105, 0.22)';
      ctx.fillRect(px, py + s - 1, s, 1);
      break;
    case TILES.WATER_A:
    case TILES.WATER_B:
      ctx.fillStyle = biome === 'coast' ? '#0ea5e9' : biome === 'marsh' ? '#0f766e' : '#2589c8';
      ctx.fillRect(px, py, s, s);
      if (hash === 0 || hash === 4) {
        ctx.fillStyle = 'rgba(224, 242, 254, 0.45)';
        ctx.fillRect(px + 1, py + s * 0.4, s - 2, Math.max(1, s * 0.16));
      }
      break;
    case TILES.BRIDGE:
      ctx.fillStyle = '#9a6534';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#78481d';
      ctx.fillRect(px, py, s, 1);
      ctx.fillRect(px, py + s * 0.5, s, 1);
      break;
    case TILES.TREE:
      ctx.fillStyle = '#3c7a38';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = biome === 'meadow' && hash === 1 ? '#f472b6' : '#1f5e2c';
      ctx.beginPath();
      ctx.arc(px + s / 2, py + s / 2, s * 0.48, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = biome === 'meadow' && hash === 1 ? '#fbcfe8' : '#2e7d3a';
      ctx.beginPath();
      ctx.arc(px + s * 0.42, py + s * 0.38, s * 0.26, 0, Math.PI * 2);
      ctx.fill();
      break;
    case TILES.PINE:
      ctx.fillStyle = biome === 'frost' ? '#cbd5e1' : '#234f34';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = biome === 'frost' ? '#33696b' : '#14442b';
      ctx.beginPath();
      ctx.moveTo(px + s / 2, py + 0.5);
      ctx.lineTo(px + s - 0.5, py + s - 1);
      ctx.lineTo(px + 0.5, py + s - 1);
      ctx.closePath();
      ctx.fill();
      break;
    case TILES.ROCK:
      ctx.fillStyle = biome === 'canyon' ? '#9a4f2c' : biome === 'volcano' ? '#3f3f46' : '#64748b';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = biome === 'canyon' ? '#c26c42' : biome === 'volcano' ? '#52525b' : '#94a3b8';
      ctx.fillRect(px + 1, py + 1, s - 2, s * 0.55);
      break;
    case TILES.FENCE:
      ctx.fillStyle = '#58a84a';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#a1622e';
      ctx.fillRect(px, py + s * 0.35, s, Math.max(1.5, s * 0.3));
      break;
    case TILES.ROOF_RED:
      ctx.fillStyle = '#c24136';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#e05a4d';
      ctx.fillRect(px, py, s, Math.max(1, s * 0.35));
      break;
    case TILES.ROOF_BLUE:
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#60a5fa';
      ctx.fillRect(px, py, s, Math.max(1, s * 0.35));
      break;
    case TILES.ROOF_GREEN:
      ctx.fillStyle = '#2e7d47';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(px, py, s, Math.max(1, s * 0.35));
      break;
    case TILES.WALL_WIN:
      ctx.fillStyle = '#e7dcc8';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(px, py + s - 1, s, 1);
      break;
    case TILES.DOOR:
      ctx.fillStyle = '#78350f';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(px + s * 0.25, py + s * 0.25, s * 0.5, s * 0.6);
      break;
    case TILES.SIGN:
      ctx.fillStyle = '#63b553';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(px + s * 0.25, py + s * 0.2, s * 0.5, s * 0.6);
      break;
    case TILES.WAYSTONE:
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(px + 1, py + 1, s - 2, s - 2);
      break;
    case TILES.MARSH_FLOOR:
      ctx.fillStyle = hash < 3 ? '#4c5f58' : '#576d65';
      ctx.fillRect(px, py, s, s);
      break;
    case TILES.BEACH_SAND:
      ctx.fillStyle = hash < 3 ? '#f3dd9b' : '#fae5a8';
      ctx.fillRect(px, py, s, s);
      break;
    case TILES.SNOW_FLOOR:
      ctx.fillStyle = hash < 3 ? '#e2eef8' : '#f1f7fc';
      ctx.fillRect(px, py, s, s);
      break;
    case TILES.ICE_FLOOR:
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(px, py, s, s);
      break;
    case TILES.VOLCANO_FLOOR:
      ctx.fillStyle = hash < 3 ? '#3b3336' : '#493e42';
      ctx.fillRect(px, py, s, s);
      break;
    case TILES.LAVA_A:
    case TILES.LAVA_B:
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(px + 1, py + s * 0.35, s - 2, Math.max(1, s * 0.25));
      break;
    case TILES.ASTRAL_FLOOR:
      ctx.fillStyle = hash < 3 ? '#4c3575' : '#5b3f8c';
      ctx.fillRect(px, py, s, s);
      if (hash === 2) {
        ctx.fillStyle = '#c4b5fd';
        ctx.fillRect(px + s * 0.4, py + s * 0.4, 1.5, 1.5);
      }
      break;
    case TILES.MOSS_FLOOR:
      ctx.fillStyle = '#4d7c4f';
      ctx.fillRect(px, py, s, s);
      break;
    default:
      ctx.fillStyle = '#63b553';
      ctx.fillRect(px, py, s, s);
      break;
  }
}

let cachedWorldCanvas: HTMLCanvasElement | null = null;

/** Render the entire stitched Solara continent ONCE from the real MAPS[id].grid data! */
function getStitchedSolaraCanvas(): HTMLCanvasElement {
  if (cachedWorldCanvas) return cachedWorldCanvas;
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  const ctx = canvas.getContext('2d')!;

  // 1. Deep Nautical Ocean Backdrop
  const oceanGrad = ctx.createRadialGradient(
    CANVAS_W * 0.5,
    CANVAS_H * 0.5,
    120,
    CANVAS_W * 0.5,
    CANVAS_H * 0.5,
    CANVAS_H * 0.72,
  );
  oceanGrad.addColorStop(0, '#144263');
  oceanGrad.addColorStop(0.65, '#0d2e4a');
  oceanGrad.addColorStop(1, '#081d31');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Subtle nautical wave arcs across the ocean
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.12)';
  ctx.lineWidth = 1.5;
  for (let wy = 36; wy < CANVAS_H; wy += 64) {
    for (let wx = (wy % 128 === 36 ? 30 : 70); wx < CANVAS_W; wx += 96) {
      ctx.beginPath();
      ctx.arc(wx, wy, 10, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
  }

  // 2. Soft Sandy/Coastal Landmass Silhouette halo behind every zone so they form one organic continent!
  for (const node of SOLARA_WORLD_NODES) {
    const def = MAPS[node.id];
    if (!def) continue;
    const x = node.ox * TILE_PX;
    const y = node.oy * TILE_PX;
    const w = def.width * TILE_PX;
    const h = def.height * TILE_PX;
    // Outer shallow turquoise shoal
    ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.beginPath();
    ctx.roundRect(x - 22, y - 22, w + 44, h + 44, 28);
    ctx.fill();
    // Inner warm shore rim
    ctx.fillStyle =
      node.biome === 'frost'
        ? '#cbd5e1'
        : node.biome === 'volcano'
          ? '#44403c'
          : node.biome === 'astral'
            ? '#3b2c63'
            : '#d6bc84';
    ctx.beginPath();
    ctx.roundRect(x - 9, y - 9, w + 18, h + 18, 14);
    ctx.fill();
  }

  // 3. Draw seamless connecting road bridges across the 2-tile zone seams
  ctx.fillStyle = '#c69e66';
  for (const node of SOLARA_WORLD_NODES) {
    const def = MAPS[node.id];
    if (!def) continue;
    for (const conn of node.connections) {
      const target = SOLARA_WORLD_NODES.find((n) => n.id === conn.to);
      if (!target) continue;
      const tDef = MAPS[target.id];
      if (!tDef) continue;
      if (conn.dir === 'N') {
        const cx = (node.ox + def.width / 2) * TILE_PX;
        ctx.fillRect(cx - 14, (target.oy + tDef.height) * TILE_PX - 4, 28, (node.oy - (target.oy + tDef.height)) * TILE_PX + 8);
      } else if (conn.dir === 'E') {
        const cy = (node.oy + def.height / 2) * TILE_PX;
        ctx.fillRect((node.ox + def.width) * TILE_PX - 4, cy - 12, (target.ox - (node.ox + def.width)) * TILE_PX + 8, 24);
      }
    }
  }

  // 4. Paint EVERY SINGLE REAL TILE of all 15 overworld maps!
  for (const node of SOLARA_WORLD_NODES) {
    const def = MAPS[node.id];
    if (!def) continue;
    const baseX = node.ox * TILE_PX;
    const baseY = node.oy * TILE_PX;
    for (let ty = 0; ty < def.height; ty++) {
      const row = def.grid[ty];
      for (let tx = 0; tx < def.width; tx++) {
        drawMapTile(ctx, row[tx], baseX + tx * TILE_PX, baseY + ty * TILE_PX, TILE_PX, node.biome, tx, ty);
      }
    }
    // Crisp subtle cartographic border around each region
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.32)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(baseX, baseY, def.width * TILE_PX, def.height * TILE_PX);
  }

  // 5. Decorative Vintage Compass Rose in bottom-right ocean
  const cx = CANVAS_W - 140;
  const cy = CANVAS_H - 140;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = 'rgba(253, 230, 138, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 44, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(253, 230, 138, 0.55)';
  ctx.beginPath();
  ctx.moveTo(0, -40);
  ctx.lineTo(9, -9);
  ctx.lineTo(0, -14);
  ctx.lineTo(-9, -9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
  ctx.beginPath();
  ctx.moveTo(0, 40);
  ctx.lineTo(9, 9);
  ctx.lineTo(0, 14);
  ctx.lineTo(-9, 9);
  ctx.closePath();
  ctx.fill();
  ctx.font = 'bold 16px serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(254, 240, 138, 0.85)';
  ctx.fillText('N', 0, -48);
  ctx.restore();

  cachedWorldCanvas = canvas;
  return canvas;
}

interface MiniMapWidgetProps {
  currentMap: MapId;
  tileX?: number;
  tileY?: number;
  visitedMaps: MapId[];
  unlockedWaystones?: MapId[];
  onExpand: () => void;
}

/** Live OSRS-style corner Mini-Map showing the REAL terrain around your player — click to open full pan & zoom Atlas! */
export const MiniMapWidget: React.FC<MiniMapWidgetProps> = ({
  currentMap,
  tileX = 12,
  tileY = 12,
  unlockedWaystones = [],
  onExpand,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeId = resolveOverworldMapId(currentMap);
  const currentNode = SOLARA_WORLD_NODES.find((n) => n.id === activeId);

  useEffect(() => {
    const cvs = canvasRef.current;
    if (!cvs || !currentNode) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;

    const world = getStitchedSolaraCanvas();
    const def = MAPS[activeId];
    const localX = currentMap === activeId ? tileX : Math.floor((def?.width ?? 24) / 2);
    const localY = currentMap === activeId ? tileY : Math.floor((def?.height ?? 20) / 2);
    const px = (currentNode.ox + localX + 0.5) * TILE_PX;
    const py = (currentNode.oy + localY + 0.5) * TILE_PX;

    const cropW = 240;
    const cropH = 168;
    ctx.clearRect(0, 0, cvs.width, cvs.height);
    ctx.drawImage(world, px - cropW / 2, py - cropH / 2, cropW, cropH, 0, 0, cvs.width, cvs.height);

    // Waystone diamond if nearby
    const hub = WAYSTONE_HUBS[activeId];
    if (hub) {
      const wx = ((currentNode.ox + hub.x + 0.5) * TILE_PX - (px - cropW / 2)) * (cvs.width / cropW);
      const wy = ((currentNode.oy + hub.y + 0.5) * TILE_PX - (py - cropH / 2)) * (cvs.height / cropH);
      const attuned = unlockedWaystones.includes(activeId);
      ctx.save();
      ctx.translate(wx, wy);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = attuned ? '#38bdf8' : '#94a3b8';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-4, -4, 8, 8);
      ctx.strokeRect(-4, -4, 8, 8);
      ctx.restore();
    }

    // Live player dot in exact center
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cvs.width / 2, cvs.height / 2, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }, [activeId, currentMap, currentNode, tileX, tileY, unlockedWaystones]);

  return (
    <button
      type="button"
      onClick={() => {
        sfx.blip();
        onExpand();
      }}
      title={`Open Interactive World Map (${currentNode?.label ?? 'Solara'})`}
      className="group absolute top-2.5 right-2.5 z-20 w-[78px] h-[56px] rounded-lg bg-slate-950/90 border-2 border-amber-200/80 hover:border-cyan-300 shadow-[0_4px_14px_rgba(0,0,0,0.72)] overflow-hidden transition transform hover:scale-105 cursor-pointer"
    >
      <canvas ref={canvasRef} width={156} height={112} className="w-full h-full block" />
      <span className="absolute bottom-0.5 right-1 px-1 rounded bg-slate-950/85 text-[8px] font-display font-extrabold tracking-wider text-amber-300 leading-tight">
        MAP
      </span>
    </button>
  );
};

interface WorldMapModalProps {
  open: boolean;
  onClose: () => void;
  currentMap: MapId;
  tileX?: number;
  tileY?: number;
  visitedMaps: MapId[];
  unlockedWaystones: MapId[];
  starterChosen: boolean;
  onTravel: (mapId: MapId) => void;
}

export const WorldMapModal: React.FC<WorldMapModalProps> = ({
  open,
  onClose,
  currentMap,
  tileX = 12,
  tileY = 12,
  visitedMaps,
  unlockedWaystones,
  starterChosen,
  onTravel,
}) => {
  const activeId = resolveOverworldMapId(currentMap);
  const [selectedId, setSelectedId] = useState<MapId>(activeId);

  // Interactive Pan & Zoom Camera State (world pixel center + zoom scale)
  const viewportRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState<number>(1.05);
  const [camX, setCamX] = useState<number>(CANVAS_W * 0.4);
  const [camY, setCamY] = useState<number>(CANVAS_H * 0.85);
  const [viewSize, setViewSize] = useState<{ w: number; h: number }>({ w: 720, h: 480 });
  const [isDragging, setIsDragging] = useState(false);

  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    origCamX: number;
    origCamY: number;
  }>({ active: false, moved: false, startX: 0, startY: 0, origCamX: 0, origCamY: 0 });
  const pinchRef = useRef<{ dist: number; zoom: number } | null>(null);
  const mapCanvasRef = useRef<HTMLCanvasElement>(null);

  const clampCamera = useCallback((nx: number, ny: number) => {
    return {
      x: Math.max(40, Math.min(CANVAS_W - 40, nx)),
      y: Math.max(40, Math.min(CANVAS_H - 40, ny)),
    };
  }, []);

  const centerOnNode = useCallback(
    (mapId: MapId, targetZoom?: number) => {
      const node = SOLARA_WORLD_NODES.find((n) => n.id === mapId);
      const def = MAPS[mapId];
      if (!node || !def) return;
      const isHere = mapId === activeId && currentMap === activeId;
      const wx = (node.ox + (isHere ? tileX + 0.5 : def.width / 2)) * TILE_PX;
      const wy = (node.oy + (isHere ? tileY + 0.5 : def.height / 2)) * TILE_PX;
      const c = clampCamera(wx, wy);
      setCamX(c.x);
      setCamY(c.y);
      if (targetZoom !== undefined) setZoom(targetZoom);
    },
    [activeId, currentMap, tileX, tileY, clampCamera],
  );

  const fitWholeWorld = useCallback(() => {
    const fitZ = Math.max(0.32, Math.min(viewSize.w / CANVAS_W, viewSize.h / CANVAS_H) * 0.94);
    setZoom(fitZ);
    setCamX(CANVAS_W / 2);
    setCamY(CANVAS_H / 2);
  }, [viewSize.w, viewSize.h]);

  // Measure viewport & center on player whenever opened
  useEffect(() => {
    if (!open) return;
    setSelectedId(activeId);
    const updateSize = () => {
      const el = viewportRef.current;
      if (!el) return;
      setViewSize({ w: el.clientWidth || 720, h: el.clientHeight || 480 });
    };
    updateSize();
    centerOnNode(activeId, 1.15);
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, [open, activeId, centerOnNode]);

  // Draw cached stitched terrain into the modal canvas once opened
  useEffect(() => {
    if (!open) return;
    const dst = mapCanvasRef.current;
    if (!dst) return;
    const ctx = dst.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(getStitchedSolaraCanvas(), 0, 0);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const visitedSet = useMemo(() => {
    const s = new Set(visitedMaps.map(resolveOverworldMapId));
    s.add('sunmeadow_village');
    s.add(activeId);
    return s;
  }, [visitedMaps, activeId]);

  const waystoneSet = useMemo(() => new Set(unlockedWaystones), [unlockedWaystones]);

  if (!open) return null;

  const selectedNode =
    SOLARA_WORLD_NODES.find((n) => n.id === selectedId) ?? SOLARA_WORLD_NODES[0];
  const selectedDef = MAPS[selectedNode.id];
  const hasWaystoneHere = !!selectedNode.hasWaystone;
  const isWaystoneAttuned = hasWaystoneHere && waystoneSet.has(selectedNode.id);
  const canFastTravel =
    starterChosen && isWaystoneAttuned && selectedNode.id !== activeId;

  const totalWaystones = SOLARA_WORLD_NODES.filter((n) => n.hasWaystone).length;
  const attunedCount = SOLARA_WORLD_NODES.filter(
    (n) => n.hasWaystone && waystoneSet.has(n.id),
  ).length;

  const dirWord = (d: 'N' | 'S' | 'E' | 'W') =>
    d === 'N' ? 'North ▲' : d === 'S' ? 'South ▼' : d === 'E' ? 'East ▶' : 'West ◀';

  // Exact player world-pixel coordinates
  const activeNode = SOLARA_WORLD_NODES.find((n) => n.id === activeId);
  const activeDef = MAPS[activeId];
  const playerWorldX = activeNode
    ? (activeNode.ox + (currentMap === activeId ? tileX + 0.5 : (activeDef?.width ?? 24) / 2)) * TILE_PX
    : CANVAS_W / 2;
  const playerWorldY = activeNode
    ? (activeNode.oy + (currentMap === activeId ? tileY + 0.5 : (activeDef?.height ?? 20) / 2)) * TILE_PX
    : CANVAS_H / 2;

  // Screen transform: world (wx, wy) -> viewport screen (sx, sy)
  const worldOffsetX = viewSize.w / 2 - camX * zoom;
  const worldOffsetY = viewSize.h / 2 - camY * zoom;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      origCamX: camX,
      origCamY: camY,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.hypot(dx, dy) > 5) {
      dragRef.current.moved = true;
    }
    const c = clampCamera(
      dragRef.current.origCamX - dx / zoom,
      dragRef.current.origCamY - dy / zoom,
    );
    setCamX(c.x);
    setCamY(c.y);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const wasDrag = dragRef.current.moved;
    dragRef.current.active = false;
    setIsDragging(false);

    // If it was a clean tap/click (not a drag), check if user tapped a zone!
    if (!wasDrag && viewportRef.current) {
      const rect = viewportRef.current.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const wx = (sx - worldOffsetX) / zoom;
      const wy = (sy - worldOffsetY) / zoom;
      for (const node of SOLARA_WORLD_NODES) {
        const def = MAPS[node.id];
        if (!def) continue;
        const x1 = node.ox * TILE_PX;
        const y1 = node.oy * TILE_PX;
        const x2 = x1 + def.width * TILE_PX;
        const y2 = y1 + def.height * TILE_PX;
        if (wx >= x1 && wx <= x2 && wy >= y1 && wy <= y2) {
          sfx.blip();
          setSelectedId(node.id);
          break;
        }
      }
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.16 : 0.86;
    const nextZoom = Math.max(0.32, Math.min(3.2, zoom * factor));
    if (!viewportRef.current) {
      setZoom(nextZoom);
      return;
    }
    // Zoom smoothly toward mouse pointer
    const rect = viewportRef.current.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const wx = (sx - worldOffsetX) / zoom;
    const wy = (sy - worldOffsetY) / zoom;
    const nextCamX = wx - (sx - viewSize.w / 2) / nextZoom;
    const nextCamY = wy - (sy - viewSize.h / 2) / nextZoom;
    const c = clampCamera(nextCamX, nextCamY);
    setZoom(nextZoom);
    setCamX(c.x);
    setCamY(c.y);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      dragRef.current.active = false;
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchRef.current = { dist: Math.hypot(dx, dy), zoom };
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      if (pinchRef.current.dist > 10) {
        const nextZoom = Math.max(0.32, Math.min(3.2, pinchRef.current.zoom * (dist / pinchRef.current.dist)));
        setZoom(nextZoom);
      }
    }
  };

  const handleTouchEnd = () => {
    pinchRef.current = null;
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/92 backdrop-blur-md flex flex-col p-3 sm:p-5 overflow-hidden">
      {/* Top Bar */}
      <div className="max-w-6xl w-full mx-auto flex items-center justify-between gap-3 mb-2.5 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center shrink-0">
            <Compass className="w-5 h-5 text-cyan-300" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display font-extrabold text-base sm:text-xl text-amber-200 tracking-wide truncate">
              SOLARA LIVE WORLD MAP
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-300 truncate">
              Drag to pan · Scroll or pinch to zoom · Tap any zone or <span className="text-cyan-300 font-bold">Waystone Obelisk</span> ({attunedCount}/{totalWaystones} attuned)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            sfx.blip();
            onClose();
          }}
          className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-rose-600/90 border border-slate-600 hover:border-rose-400 text-white font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-lg transition cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" /> Close Map
        </button>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl w-full mx-auto flex-1 min-h-0 flex flex-col lg:flex-row gap-3">
        {/* Interactive Pan & Zoom Real-Terrain World Map */}
        <div
          ref={viewportRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          style={{ touchAction: 'none' }}
          className={`relative flex-1 min-h-[280px] rounded-2xl border-2 border-amber-300/60 shadow-[0_0_40px_rgba(0,0,0,0.8)] overflow-hidden bg-[#081d31] select-none ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {/* Floating Legend */}
          <div className="absolute top-2.5 left-2.5 z-20 flex flex-wrap items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-950/85 border border-amber-300/35 text-[10px] font-bold text-slate-200 backdrop-blur-sm pointer-events-none">
            <span className="inline-flex items-center gap-1 text-cyan-300">
              <span className="inline-block w-2.5 h-2.5 rotate-45 bg-cyan-400 border border-white" />
              Attuned Waystone
            </span>
            <span className="inline-flex items-center gap-1 text-slate-400">
              <span className="inline-block w-2.5 h-2.5 rotate-45 bg-slate-600 border border-slate-300" />
              Dormant Waystone
            </span>
            <span className="inline-flex items-center gap-1 text-rose-300">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-red-500 border border-white" />
              You
            </span>
          </div>

          {/* Floating Pan / Zoom Controls */}
          <div
            className="absolute bottom-3 right-3 z-20 flex flex-col gap-1.5"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(3.2, z * 1.28))}
              title="Zoom In"
              className="w-9 h-9 rounded-xl bg-slate-900/92 hover:bg-slate-800 border border-slate-600 text-white flex items-center justify-center shadow-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.32, z * 0.78))}
              title="Zoom Out"
              className="w-9 h-9 rounded-xl bg-slate-900/92 hover:bg-slate-800 border border-slate-600 text-white flex items-center justify-center shadow-lg cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.blip();
                centerOnNode(activeId, 1.35);
                setSelectedId(activeId);
              }}
              title="Center on Player"
              className="w-9 h-9 rounded-xl bg-slate-900/92 hover:bg-slate-800 border border-amber-400/60 text-amber-300 flex items-center justify-center shadow-lg cursor-pointer"
            >
              <Crosshair className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.blip();
                fitWholeWorld();
              }}
              title="Fit Whole Continent"
              className="w-9 h-9 rounded-xl bg-slate-900/92 hover:bg-slate-800 border border-cyan-400/50 text-cyan-300 flex items-center justify-center shadow-lg cursor-pointer"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>

          {/* Zoom Level Indicator */}
          <div className="absolute bottom-3 left-3 z-20 px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-700 text-[10px] font-bold text-slate-300 pointer-events-none">
            {Math.round(zoom * 100)}% · {zoom >= 1.25 ? 'Street View' : 'Continent View'}
          </div>

          {/* Transformed True-Terrain Layer */}
          <div
            style={{
              width: CANVAS_W,
              height: CANVAS_H,
              transform: `translate(${worldOffsetX}px, ${worldOffsetY}px) scale(${zoom})`,
              transformOrigin: '0 0',
              willChange: 'transform',
            }}
            className="absolute top-0 left-0"
          >
            {/* Actual stitched terrain canvas from MAPS[id].grid */}
            <canvas
              ref={mapCanvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              className="block"
            />

            {/* Interactive Zone Overlays, Unexplored Fog, Waystone Obelisks & Building Labels */}
            {SOLARA_WORLD_NODES.map((node) => {
              const def = MAPS[node.id];
              if (!def) return null;
              const x = node.ox * TILE_PX;
              const y = node.oy * TILE_PX;
              const w = def.width * TILE_PX;
              const h = def.height * TILE_PX;
              const isSelected = node.id === selectedId;
              const isVisited = visitedSet.has(node.id);
              const hub = WAYSTONE_HUBS[node.id];
              const isAttuned = !!hub && waystoneSet.has(node.id);

              return (
                <React.Fragment key={node.id}>
                  {/* Subtle fog tint on unexplored zones + selection border */}
                  <div
                    style={{ left: x, top: y, width: w, height: h }}
                    className={`absolute pointer-events-none transition-colors ${
                      !isVisited ? 'bg-slate-950/40' : ''
                    } ${
                      isSelected
                        ? 'ring-4 ring-amber-400 shadow-[0_0_24px_rgba(251,191,36,0.55)] z-10'
                        : ''
                    }`}
                  />

                  {/* Zone Nameplate (inverse-scaled so always readable at any zoom!) */}
                  <div
                    style={{
                      left: x + w / 2,
                      top: y + 10,
                      transform: `translate(-50%, 0) scale(${Math.min(1.8, Math.max(0.62, 1 / zoom))})`,
                    }}
                    className="absolute z-20 pointer-events-none whitespace-nowrap"
                  >
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-display font-extrabold tracking-wide shadow border ${
                        isSelected
                          ? 'bg-amber-400 text-slate-950 border-amber-100'
                          : isAttuned
                            ? 'bg-slate-950/88 text-cyan-200 border-cyan-400/60'
                            : 'bg-slate-950/80 text-white border-slate-600/70'
                      }`}
                    >
                      {node.shortName}
                    </span>
                  </div>

                  {/* Real Building Labels when zoomed in to Street View! */}
                  {zoom >= 1.1 &&
                    node.buildings?.map((b) => (
                      <div
                        key={b.name}
                        style={{
                          left: x + b.tx * TILE_PX,
                          top: y + b.ty * TILE_PX,
                          transform: `translate(-50%, -50%) scale(${Math.max(0.45, 0.85 / zoom)})`,
                        }}
                        className="absolute z-20 pointer-events-none whitespace-nowrap"
                      >
                        <span
                          className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-950/85 border shadow"
                          style={{ color: b.color, borderColor: `${b.color}66` }}
                        >
                          {b.name}
                        </span>
                      </div>
                    ))}

                  {/* Waystone Obelisk Diamond Pin right on its exact tile! */}
                  {hub && (
                    <div
                      style={{
                        left: x + (hub.x + 0.5) * TILE_PX,
                        top: y + (hub.y + 0.5) * TILE_PX,
                        transform: `translate(-50%, -50%) scale(${Math.min(1.65, Math.max(0.65, 1 / zoom))})`,
                      }}
                      className="absolute z-20 pointer-events-none"
                    >
                      <div
                        className={`w-5 h-5 rotate-45 border-2 shadow-lg flex items-center justify-center ${
                          isAttuned
                            ? 'bg-cyan-400 border-white shadow-[0_0_14px_rgba(56,189,248,0.95)]'
                            : 'bg-slate-600 border-slate-200'
                        }`}
                      >
                        <div className={`w-2 h-2 ${isAttuned ? 'bg-white' : 'bg-slate-300'}`} />
                      </div>
                    </div>
                  )}
                </React.Fragment>
              );
            })}

            {/* Live Exact Player Position Marker */}
            <div
              style={{
                left: playerWorldX,
                top: playerWorldY,
                transform: `translate(-50%, -50%) scale(${Math.min(1.65, Math.max(0.65, 1 / zoom))})`,
              }}
              className="absolute z-30 pointer-events-none"
            >
              <div className="relative flex items-center justify-center">
                <span className="absolute w-7 h-7 rounded-full bg-red-500/45 animate-ping" />
                <span className="w-4 h-4 rounded-full bg-red-500 border-2 border-white shadow-[0_0_10px_rgba(239,68,68,0.9)]" />
              </div>
            </div>
          </div>
        </div>

        {/* Selected Zone Inspector & Waystone Fast Travel Sidebar */}
        <div className="lg:w-76 shrink-0 rounded-2xl bg-slate-900/95 border border-slate-700/90 p-4 flex flex-col justify-between gap-3">
          <div className="space-y-3">
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                <MapPin className="w-3.5 h-3.5" />
                {selectedNode.id === activeId
                  ? 'You Are Here'
                  : visitedSet.has(selectedNode.id)
                    ? 'Explored Region'
                    : 'Unexplored Region'}
              </div>
              <h3 className="font-display font-extrabold text-lg text-white mt-0.5">
                {selectedNode.label}
              </h3>
              <p className="text-xs text-slate-400">{selectedDef?.subtitle}</p>
            </div>

            {/* Waystone Obelisk Status Card */}
            <div
              className={`rounded-xl border p-2.5 text-xs ${
                isWaystoneAttuned
                  ? 'bg-cyan-500/12 border-cyan-400/50 text-cyan-200'
                  : hasWaystoneHere
                    ? 'bg-slate-800/80 border-amber-400/35 text-amber-200'
                    : 'bg-slate-950/70 border-slate-800 text-slate-400'
              }`}
            >
              {isWaystoneAttuned ? (
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-300 shrink-0" />
                  <div>
                    <div className="font-bold text-cyan-200">Waystone Obelisk Attuned</div>
                    <div className="text-[11px] text-cyan-300/80">
                      Fast Travel ready directly to this Wayshrine.
                    </div>
                  </div>
                </div>
              ) : hasWaystoneHere ? (
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-amber-300 shrink-0" />
                  <div>
                    <div className="font-bold text-amber-200">Dormant Waystone Obelisk</div>
                    <div className="text-[11px] text-slate-300">
                      Travel here on foot and approach the stone Obelisk to unlock Fast Travel.
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Compass className="w-4 h-4 text-slate-400 shrink-0" />
                  <div>
                    <div className="font-bold text-slate-300">No Waystone Obelisk</div>
                    <div className="text-[11px] text-slate-400">
                      Wilderness trail / side area — reach on foot from a nearby town Waystone.
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              <span className="px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-[11px] font-bold text-sky-300">
                {selectedNode.levelRange}
              </span>
              {selectedNode.hasHealing && (
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/40 text-[11px] font-bold text-emerald-300 inline-flex items-center gap-1">
                  <Heart className="w-3 h-3" /> Sanctuary
                </span>
              )}
              {selectedNode.hasLab && (
                <span className="px-2 py-0.5 rounded-md bg-sky-500/15 border border-sky-400/40 text-[11px] font-bold text-sky-300">
                  Wildbound Guildhall
                </span>
              )}
              {selectedNode.mythic && (
                <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-400/40 text-[11px] font-bold text-amber-300 inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> {selectedNode.mythic}
                </span>
              )}
            </div>

            {/* Connected Exits — clicking pans the live map right to that zone! */}
            <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-2.5 space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Connected Roads (Click to Pan)
              </div>
              {selectedNode.connections.map((conn) => {
                const target = SOLARA_WORLD_NODES.find((n) => n.id === conn.to);
                return (
                  <button
                    key={`${conn.dir}-${conn.to}`}
                    type="button"
                    onClick={() => {
                      sfx.blip();
                      setSelectedId(conn.to);
                      centerOnNode(conn.to);
                    }}
                    className="w-full flex items-center justify-between text-xs px-2 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 cursor-pointer"
                  >
                    <span className="font-bold text-amber-300">{dirWord(conn.dir)}</span>
                    <span className="truncate ml-2">{target?.shortName ?? conn.to}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              disabled={!canFastTravel}
              onClick={() => {
                sfx.confirm();
                onTravel(selectedNode.id);
                onClose();
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-b from-cyan-300 via-sky-400 to-blue-500 hover:from-cyan-200 hover:to-blue-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-display font-extrabold text-xs tracking-wider flex items-center justify-center gap-1.5 shadow-lg cursor-pointer"
            >
              {isWaystoneAttuned || selectedNode.id === activeId ? (
                <Navigation className="w-3.5 h-3.5" />
              ) : (
                <Lock className="w-3.5 h-3.5" />
              )}
              {selectedNode.id === activeId
                ? 'YOU ARE HERE'
                : !starterChosen
                  ? 'CHOOSE STARTER FIRST'
                  : isWaystoneAttuned
                    ? `FAST TRAVEL TO ${selectedNode.shortName.toUpperCase()}`
                    : hasWaystoneHere
                      ? 'DISCOVER OBELISK TO UNLOCK'
                      : 'NO WAYSTONE — TRAVEL ON FOOT'}
            </button>

            <button
              type="button"
              onClick={() => {
                sfx.blip();
                onClose();
              }}
              className="w-full py-2 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs cursor-pointer"
            >
              Back to Game
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

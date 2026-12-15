import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Compass,
  Crosshair,
  Heart,
  Lock,
  MapPin,
  Maximize2,
  Minimize2,
  Minus,
  Navigation,
  Plus,
  Scan,
  Sparkles,
  X,
} from 'lucide-react';
import { MAPS, WAYSTONE_HUBS } from '../game/maps';
import { sfx } from '../game/sound';
import type { MapId } from '../shared/types';

export interface WorldMapNode {
  id: MapId;
  shortName: string;
  label: string;
  levelRange: string;
  biome: 'town' | 'meadow' | 'forest' | 'canyon' | 'marsh' | 'coast' | 'frost' | 'volcano' | 'astral';
  /** Normalized organic continent atlas coordinates (0..1 on /maps/solara-continent.jpg) */
  ax: number;
  ay: number;
  /** Optional subtle offset for the Waystone Obelisk diamond pin (normalized 0..1) */
  waystoneAx?: number;
  waystoneAy?: number;
  hasWaystone?: boolean;
  hasHealing?: boolean;
  hasLab?: boolean;
  mythic?: string;
  landmarks?: string[];
  connections: Array<{ dir: 'N' | 'S' | 'E' | 'W'; to: MapId }>;
}

// Logical atlas space matching public/maps/solara-continent.jpg (1344 x 756 = 16:9)
const ATLAS_W = 1344;
const ATLAS_H = 756;
const CONTINENT_IMG_SRC = '/maps/solara-continent.jpg?v=cardinal4';

export const SOLARA_WORLD_NODES: WorldMapNode[] = [
  {
    id: 'sunmeadow_village',
    shortName: 'Sunmeadow Village',
    label: 'Sunmeadow Village',
    levelRange: 'Start · Lv. 1',
    biome: 'town',
    ax: 0.370,
    ay: 0.765,
    waystoneAx: 0.374,
    waystoneAy: 0.752,
    hasWaystone: true,
    hasHealing: true,
    hasLab: true,
    landmarks: ['Wildbound Guildhall', 'Sanctuary Lodge', 'Outfitter Shop', 'Home Cottage'],
    connections: [
      { dir: 'W', to: 'orchard_trail' },
      { dir: 'E', to: 'route_1' },
    ],
  },
  {
    id: 'orchard_trail',
    shortName: 'West Meadow Lane',
    label: 'West Meadow Lane',
    levelRange: 'Lv. 1–3',
    biome: 'meadow',
    ax: 0.255,
    ay: 0.765,
    landmarks: ['Meadow Creek Bridge', 'Wildflower Footpath'],
    connections: [
      { dir: 'W', to: 'sunmeadow_orchard' },
      { dir: 'E', to: 'sunmeadow_village' },
    ],
  },
  {
    id: 'sunmeadow_orchard',
    shortName: 'Blossom Orchard',
    label: 'Blossom Orchard',
    levelRange: 'Lv. 2–4',
    biome: 'meadow',
    ax: 0.135,
    ay: 0.765,
    landmarks: ['Orchard Cider House', 'Market Square', 'Fruit Groves'],
    connections: [{ dir: 'E', to: 'orchard_trail' }],
  },
  {
    id: 'route_1',
    shortName: 'Dewdrop Trail',
    label: 'Route 1: Dewdrop Trail',
    levelRange: 'Lv. 1–3',
    biome: 'meadow',
    ax: 0.495,
    ay: 0.765,
    landmarks: ['Dewdrop Stone Bridge', 'Sunlit Meadows'],
    connections: [
      { dir: 'W', to: 'sunmeadow_village' },
      { dir: 'N', to: 'dewdrop_brook' },
      { dir: 'E', to: 'sunlit_clearing' },
    ],
  },
  {
    id: 'dewdrop_brook',
    shortName: 'Dewdrop Brook',
    label: 'Dewdrop Brook Hollow',
    levelRange: 'Lv. 2–4',
    biome: 'meadow',
    ax: 0.475,
    ay: 0.560,
    landmarks: ['Angler Finn’s Cabin', 'River Crossing'],
    connections: [{ dir: 'S', to: 'route_1' }],
  },
  {
    id: 'sunlit_clearing',
    shortName: 'Sunlit Clearing',
    label: 'Sunlit Clearing',
    levelRange: 'Lv. 2–5',
    biome: 'meadow',
    ax: 0.620,
    ay: 0.765,
    waystoneAx: 0.620,
    waystoneAy: 0.735,
    hasWaystone: true,
    landmarks: ['Ancient Waystone Ruins', 'Ranger Outpost'],
    connections: [
      { dir: 'W', to: 'route_1' },
      { dir: 'N', to: 'whispering_woods' },
      { dir: 'S', to: 'glimmer_cavern' },
      { dir: 'E', to: 'elder_grove' },
    ],
  },
  {
    id: 'glimmer_cavern',
    shortName: 'Glimmerstone Cavern',
    label: 'Glimmerstone Cavern',
    levelRange: 'Lv. 3–6 · Mine',
    biome: 'canyon',
    ax: 0.615,
    ay: 0.890,
    landmarks: ['Crystal Ore Veins', 'Miner’s Camp'],
    connections: [{ dir: 'N', to: 'sunlit_clearing' }],
  },
  {
    id: 'elder_grove',
    shortName: 'Elder Moss Hollow',
    label: 'Elder Moss Hollow',
    levelRange: 'Lv. 4–7',
    biome: 'forest',
    ax: 0.735,
    ay: 0.765,
    landmarks: ['Ancient Moss Shrine', 'Deep Thicket'],
    connections: [{ dir: 'W', to: 'sunlit_clearing' }],
  },
  {
    id: 'whispering_woods',
    shortName: 'Whispering Woods',
    label: 'Whispering Woods',
    levelRange: 'Lv. 4–8',
    biome: 'forest',
    ax: 0.625,
    ay: 0.570,
    landmarks: ['Master Wren’s Cabin', 'Spirit Glade'],
    connections: [
      { dir: 'S', to: 'sunlit_clearing' },
      { dir: 'N', to: 'millbrook_town' },
    ],
  },
  {
    id: 'millbrook_town',
    shortName: 'Millbrook Town',
    label: 'Millbrook Town',
    levelRange: 'River City · Sanctum',
    biome: 'town',
    ax: 0.565,
    ay: 0.405,
    waystoneAx: 0.565,
    waystoneAy: 0.375,
    hasWaystone: true,
    hasHealing: true,
    landmarks: ['Verdant Sanctum', 'Twin Waterwheels', 'Emergency Clinic', 'Collector Cottage'],
    connections: [
      { dir: 'S', to: 'whispering_woods' },
      { dir: 'E', to: 'rustcanyon_trail' },
      { dir: 'N', to: 'frostspire_pass' },
    ],
  },
  {
    id: 'rustcanyon_trail',
    shortName: 'Redmesa & Rustcanyon',
    label: 'Rustcanyon Trail · Redmesa',
    levelRange: 'Lv. 10–15 · Adobe Town',
    biome: 'canyon',
    ax: 0.735,
    ay: 0.420,
    waystoneAx: 0.735,
    waystoneAy: 0.390,
    hasWaystone: true,
    landmarks: ['Redmesa Adobe Town', 'Sandstone Bazaar', 'Mesa Arches'],
    connections: [
      { dir: 'W', to: 'millbrook_town' },
      { dir: 'E', to: 'bogveil_marsh' },
      { dir: 'S', to: 'sunken_coast' },
    ],
  },
  {
    id: 'bogveil_marsh',
    shortName: 'Mirehaven & Bogveil',
    label: 'Bogveil Marsh · Mirehaven',
    levelRange: 'Lv. 15–20 · Stilt Village',
    biome: 'marsh',
    ax: 0.870,
    ay: 0.420,
    waystoneAx: 0.870,
    waystoneAy: 0.390,
    hasWaystone: true,
    hasHealing: true,
    landmarks: ['Mirehaven Stilt Village', 'Lantern Boardwalks', 'Spirit Pools'],
    connections: [
      { dir: 'W', to: 'rustcanyon_trail' },
      { dir: 'S', to: 'sunken_coast' },
    ],
  },
  {
    id: 'sunken_coast',
    shortName: 'Tideport & Sunken Coast',
    label: 'Sunken Coast · Tideport',
    levelRange: 'Lv. 20–26 · Harbor City',
    biome: 'coast',
    ax: 0.855,
    ay: 0.610,
    waystoneAx: 0.855,
    waystoneAy: 0.580,
    hasWaystone: true,
    mythic: 'Thalassor',
    landmarks: ['Tideport Harbor City', 'Beacon Lighthouse', 'Azure Docks'],
    connections: [
      { dir: 'N', to: 'bogveil_marsh' },
      { dir: 'W', to: 'rustcanyon_trail' },
    ],
  },
  {
    id: 'frostspire_pass',
    shortName: 'Frosthearth & Frostspire',
    label: 'Frostspire Pass · Frosthearth',
    levelRange: 'Lv. 26–32 · Alpine Village',
    biome: 'frost',
    ax: 0.565,
    ay: 0.245,
    waystoneAx: 0.565,
    waystoneAy: 0.215,
    hasWaystone: true,
    mythic: 'Verdanox',
    landmarks: ['Frosthearth Log Village', 'Alpine Switchbacks', 'Glacier Waystone'],
    connections: [
      { dir: 'S', to: 'millbrook_town' },
      { dir: 'E', to: 'cinderpeak_wastes' },
    ],
  },
  {
    id: 'cinderpeak_wastes',
    shortName: 'Emberforge & Cinderpeak',
    label: 'Cinderpeak Wastes · Emberforge',
    levelRange: 'Lv. 32–40 · Forge Citadel',
    biome: 'volcano',
    ax: 0.735,
    ay: 0.220,
    waystoneAx: 0.735,
    waystoneAy: 0.190,
    hasWaystone: true,
    mythic: 'Solarius · Vortexia · Umbrath',
    landmarks: ['Emberforge Citadel', 'Magma Caldera', 'Obsidian Ridges'],
    connections: [
      { dir: 'W', to: 'frostspire_pass' },
      { dir: 'E', to: 'astral_summit' },
    ],
  },
  {
    id: 'astral_summit',
    shortName: 'Astral Summit',
    label: 'Astral Summit',
    levelRange: 'Lv. 40–50 · Apex',
    biome: 'astral',
    ax: 0.870,
    ay: 0.195,
    waystoneAx: 0.870,
    waystoneAy: 0.165,
    hasWaystone: true,
    mythic: 'Aetherion',
    landmarks: ['Floating Starlit Island', 'Twin Sky Falls', 'Prime Sanctum'],
    connections: [{ dir: 'W', to: 'cinderpeak_wastes' }],
  },
];

export function resolveOverworldMapId(mapId: MapId): MapId {
  if (
    mapId === 'wayfarer_lab' ||
    mapId === 'sanctuary_lodge' ||
    mapId === 'sunmeadow_home' ||
    mapId === 'kael_home' ||
    mapId === 'orin_cottage' ||
    mapId === 'talia_cottage' ||
    mapId === 'rowan_cottage' ||
    mapId === 'fern_cottage' ||
    mapId === 'pip_cottage' ||
    mapId === 'sunmeadow_barn' ||
    mapId === 'outfitter_shop'
  ) {
    return 'sunmeadow_village';
  }
  if (mapId === 'orchard_cottage' || mapId === 'orchard_cider_house' || mapId === 'orchard_grower_cottage') {
    return 'sunmeadow_orchard';
  }
  if (mapId === 'brook_cabin') return 'dewdrop_brook';
  if (mapId === 'clearing_outpost') return 'sunlit_clearing';
  if (mapId === 'woods_hermit_cabin') return 'whispering_woods';
  if (mapId === 'millbrook_sanctum' || mapId === 'healing_clinic' || mapId === 'millbrook_cottage') {
    return 'millbrook_town';
  }
  return mapId;
}

// Module-level cached continent image so MiniMap & WorldMap draw instantaneously
let cachedContinentImg: HTMLImageElement | null = null;
let continentImgLoaded = false;
const continentLoadListeners = new Set<() => void>();

function ensureContinentImage(): HTMLImageElement {
  if (!cachedContinentImg) {
    const img = new Image();
    img.src = CONTINENT_IMG_SRC;
    img.onload = () => {
      continentImgLoaded = true;
      continentLoadListeners.forEach((fn) => fn());
    };
    cachedContinentImg = img;
  }
  return cachedContinentImg;
}

function getPlayerAtlasPos(
  activeId: MapId,
  currentMap: MapId,
  tileX: number,
  tileY: number,
): { x: number; y: number } {
  const node = SOLARA_WORLD_NODES.find((n) => n.id === activeId) ?? SOLARA_WORLD_NODES[0];
  const def = MAPS[activeId];
  const fracX =
    currentMap === activeId && def ? Math.max(0, Math.min(1, tileX / Math.max(1, def.width - 1))) : 0.5;
  const fracY =
    currentMap === activeId && def ? Math.max(0, Math.min(1, tileY / Math.max(1, def.height - 1))) : 0.5;
  // Subtle organic drift within the region landmark as you explore it
  const x = node.ax * ATLAS_W + (fracX - 0.5) * 34;
  const y = node.ay * ATLAS_H + (fracY - 0.5) * 24;
  return { x, y };
}

interface MiniMapWidgetProps {
  currentMap: MapId;
  tileX?: number;
  tileY?: number;
  visitedMaps: MapId[];
  unlockedWaystones?: MapId[];
  onExpand: () => void;
}

/** Live Organic Continent Corner Mini-Map — click to open the full Solara Atlas! */
export const MiniMapWidget: React.FC<MiniMapWidgetProps> = ({
  currentMap,
  tileX = 12,
  tileY = 12,
  unlockedWaystones = [],
  onExpand,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imgTick, setImgTick] = useState(0);
  const activeId = resolveOverworldMapId(currentMap);
  const currentNode = SOLARA_WORLD_NODES.find((n) => n.id === activeId);

  useEffect(() => {
    ensureContinentImage();
    if (continentImgLoaded) return;
    const onLoad = () => setImgTick((t) => t + 1);
    continentLoadListeners.add(onLoad);
    return () => {
      continentLoadListeners.delete(onLoad);
    };
  }, []);

  useEffect(() => {
    const cvs = canvasRef.current;
    if (!cvs || !currentNode) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;

    const img = ensureContinentImage();
    const pos = getPlayerAtlasPos(activeId, currentMap, tileX, tileY);
    const cropW = 260;
    const cropH = 186;

    ctx.fillStyle = '#154463';
    ctx.fillRect(0, 0, cvs.width, cvs.height);

    if (continentImgLoaded && img.naturalWidth > 0) {
      const sx = Math.max(0, Math.min(ATLAS_W - cropW, pos.x - cropW / 2));
      const sy = Math.max(0, Math.min(ATLAS_H - cropH, pos.y - cropH / 2));
      const scaleX = img.naturalWidth / ATLAS_W;
      const scaleY = img.naturalHeight / ATLAS_H;
      ctx.drawImage(
        img,
        sx * scaleX,
        sy * scaleY,
        cropW * scaleX,
        cropH * scaleY,
        0,
        0,
        cvs.width,
        cvs.height,
      );

      // Draw nearby Waystone diamond if inside minimap crop
      for (const node of SOLARA_WORLD_NODES) {
        if (!node.hasWaystone || !WAYSTONE_HUBS[node.id]) continue;
        const wx = (node.waystoneAx ?? node.ax) * ATLAS_W;
        const wy = (node.waystoneAy ?? node.ay) * ATLAS_H;
        const mx = ((wx - sx) / cropW) * cvs.width;
        const my = ((wy - sy) / cropH) * cvs.height;
        if (mx < -8 || mx > cvs.width + 8 || my < -8 || my > cvs.height + 8) continue;
        const attuned = unlockedWaystones.includes(node.id);
        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = attuned ? '#38bdf8' : '#94a3b8';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.5;
        ctx.fillRect(-4, -4, 8, 8);
        ctx.strokeRect(-4, -4, 8, 8);
        ctx.restore();
      }

      // Live player dot accurately projected inside crop
      const px = ((pos.x - sx) / cropW) * cvs.width;
      const py = ((pos.y - sy) / cropH) * cvs.height;
      ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
      ctx.beginPath();
      ctx.arc(px, py, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }, [activeId, currentMap, currentNode, tileX, tileY, unlockedWaystones, imgTick]);

  return (
    <button
      type="button"
      onClick={() => {
        sfx.blip();
        onExpand();
      }}
      title={`Open Interactive World Atlas (${currentNode?.label ?? 'Solara'})`}
      className="group absolute top-2.5 right-2.5 z-20 w-[86px] h-[60px] rounded-xl bg-slate-950/90 border-2 border-amber-200/80 hover:border-cyan-300 shadow-[0_4px_14px_rgba(0,0,0,0.72)] overflow-hidden transition transform hover:scale-105 cursor-pointer"
    >
      <canvas ref={canvasRef} width={172} height={120} className="w-full h-full block" />
      <span className="absolute bottom-0.5 right-1 px-1 rounded bg-slate-950/85 text-[8px] font-display font-extrabold tracking-wider text-amber-300 leading-tight">
        ATLAS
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
  const [isFullScreenMap, setIsFullScreenMap] = useState(false);

  const viewportRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState<number>(1.05);
  const [camX, setCamX] = useState<number>(ATLAS_W * 0.5);
  const [camY, setCamY] = useState<number>(ATLAS_H * 0.5);
  const [viewSize, setViewSize] = useState<{ w: number; h: number }>({ w: 800, h: 520 });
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

  const clampCamera = useCallback((nx: number, ny: number) => {
    return {
      x: Math.max(80, Math.min(ATLAS_W - 80, nx)),
      y: Math.max(60, Math.min(ATLAS_H - 60, ny)),
    };
  }, []);

  const centerOnNode = useCallback(
    (mapId: MapId, targetZoom?: number) => {
      const node = SOLARA_WORLD_NODES.find((n) => n.id === mapId);
      if (!node) return;
      const c = clampCamera(node.ax * ATLAS_W, node.ay * ATLAS_H);
      setCamX(c.x);
      setCamY(c.y);
      if (targetZoom !== undefined) setZoom(targetZoom);
    },
    [clampCamera],
  );

  const fitWholeWorld = useCallback(
    (w = viewSize.w, h = viewSize.h) => {
      const fitZ = Math.max(0.45, Math.min(w / ATLAS_W, h / ATLAS_H) * 0.96);
      setZoom(fitZ);
      setCamX(ATLAS_W / 2);
      setCamY(ATLAS_H / 2);
    },
    [viewSize.w, viewSize.h],
  );

  // Reset selected node & fullscreen state when Atlas opens/closes
  useEffect(() => {
    if (!open) {
      setIsFullScreenMap(false);
      return;
    }
    ensureContinentImage();
    setSelectedId(activeId);
  }, [open, activeId]);

  // Measure viewport & fit full organic continent cleanly whenever opened or fullscreen toggled
  useEffect(() => {
    if (!open) return;
    const updateSize = (shouldFit: boolean) => {
      const el = viewportRef.current;
      if (!el) return;
      const w = el.clientWidth || 800;
      const h = el.clientHeight || 520;
      setViewSize({ w, h });
      if (shouldFit) {
        const fitZ = Math.max(0.55, Math.min(w / ATLAS_W, h / ATLAS_H) * 0.98);
        setZoom(fitZ);
        setCamX(ATLAS_W / 2);
        setCamY(ATLAS_H / 2);
      }
    };
    const raf = window.requestAnimationFrame(() => updateSize(true));
    const onResize = () => updateSize(false);
    window.addEventListener('resize', onResize);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [open, isFullScreenMap]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isFullScreenMap) {
          setIsFullScreenMap(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, isFullScreenMap]);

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

  const playerPos = getPlayerAtlasPos(activeId, currentMap, tileX, tileY);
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

    // Clean click/tap selects the nearest organic landmark within radius
    if (!wasDrag && viewportRef.current) {
      const rect = viewportRef.current.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const wx = (sx - worldOffsetX) / zoom;
      const wy = (sy - worldOffsetY) / zoom;
      let bestNode: WorldMapNode | null = null;
      let bestDist = 78;
      for (const node of SOLARA_WORLD_NODES) {
        const d = Math.hypot(wx - node.ax * ATLAS_W, wy - node.ay * ATLAS_H);
        if (d < bestDist) {
          bestDist = d;
          bestNode = node;
        }
      }
      if (bestNode) {
        sfx.blip();
        setSelectedId(bestNode.id);
      }
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.16 : 0.86;
    const nextZoom = Math.max(0.48, Math.min(2.8, zoom * factor));
    if (!viewportRef.current) {
      setZoom(nextZoom);
      return;
    }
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
        const nextZoom = Math.max(
          0.48,
          Math.min(2.8, pinchRef.current.zoom * (dist / pinchRef.current.dist)),
        );
        setZoom(nextZoom);
      }
    }
  };

  const handleTouchEnd = () => {
    pinchRef.current = null;
  };

  return (
    <div
      className={`fixed inset-0 z-50 bg-slate-950/92 backdrop-blur-md flex flex-col overflow-hidden ${
        isFullScreenMap ? 'p-0' : 'p-3 sm:p-5'
      }`}
    >
      {/* Top Bar (hidden in Full-Screen Atlas mode so the map owns 100% of the screen) */}
      {!isFullScreenMap && (
        <div className="max-w-6xl w-full mx-auto flex items-center justify-between gap-3 mb-2.5 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5 text-cyan-300" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-extrabold text-base sm:text-xl text-amber-200 tracking-wide truncate">
                ATLAS OF SOLARA
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-300 truncate">
                Drag to pan · Scroll to zoom · Double-click map for Full Screen ·{' '}
                <span className="text-cyan-300 font-bold">Waystones</span> ({attunedCount}/
                {totalWaystones} attuned)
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
            <X className="w-4 h-4" /> Close Atlas
          </button>
        </div>
      )}

      {/* Main Content */}
      <div
        className={`w-full mx-auto flex-1 min-h-0 flex flex-col lg:flex-row ${
          isFullScreenMap ? 'max-w-none gap-0' : 'max-w-6xl gap-3'
        }`}
      >
        {/* Interactive Painted Organic Continent Viewport */}
        <div
          ref={viewportRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onDoubleClick={() => {
            sfx.blip();
            setIsFullScreenMap((fs) => !fs);
          }}
          onWheel={handleWheel}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          style={{ touchAction: 'none' }}
          className={`relative flex-1 overflow-hidden bg-[#143d59] select-none ${
            isFullScreenMap
              ? 'w-full h-full rounded-none border-0'
              : 'min-h-[280px] rounded-2xl border-2 border-amber-300/60 shadow-[0_0_40px_rgba(0,0,0,0.8)]'
          } ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        >
          {/* Floating Legend */}
          <div className="absolute top-2.5 left-2.5 z-20 flex flex-wrap items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-950/82 border border-amber-300/35 text-[10px] font-bold text-slate-200 backdrop-blur-sm pointer-events-none">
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
            {!isFullScreenMap && (
              <span className="hidden sm:inline text-amber-300/85 border-l border-slate-700 pl-2">
                Double-click map for Full Screen
              </span>
            )}
          </div>

          {/* Full-Screen Floating Top-Right Bar */}
          {isFullScreenMap && (
            <div
              className="absolute top-3 right-3 z-30 flex items-center gap-2"
              onPointerDown={(e) => e.stopPropagation()}
              onDoubleClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => {
                  sfx.blip();
                  setIsFullScreenMap(false);
                }}
                className="px-3 py-2 rounded-xl bg-slate-900/92 hover:bg-slate-800 border border-cyan-400/60 text-cyan-200 font-display font-bold text-xs flex items-center gap-1.5 shadow-lg cursor-pointer"
              >
                <Minimize2 className="w-4 h-4" /> Exit Full Screen
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.blip();
                  onClose();
                }}
                className="px-3 py-2 rounded-xl bg-slate-900/92 hover:bg-rose-600/90 border border-slate-600 hover:border-rose-400 text-white font-display font-bold text-xs flex items-center gap-1.5 shadow-lg cursor-pointer"
              >
                <X className="w-4 h-4" /> Close
              </button>
            </div>
          )}

          {/* Full-Screen Floating Selected-Region Pill (bottom-left above zoom indicator) */}
          {isFullScreenMap && (
            <div
              className="absolute bottom-12 left-3 z-30 max-w-sm rounded-xl bg-slate-950/90 border border-amber-300/50 px-3.5 py-2.5 shadow-2xl backdrop-blur-md flex items-center gap-3"
              onPointerDown={(e) => e.stopPropagation()}
              onDoubleClick={(e) => e.stopPropagation()}
            >
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  {selectedNode.levelRange}
                </div>
                <div className="font-display font-extrabold text-sm text-white truncate">
                  {selectedNode.label}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  sfx.confirm();
                  onTravel(selectedNode.id);
                  onClose();
                }}
                className="px-3 py-1.5 rounded-lg bg-gradient-to-b from-amber-300 to-orange-500 hover:from-amber-200 hover:to-orange-400 text-slate-950 font-display font-extrabold text-[11px] flex items-center gap-1 shadow cursor-pointer shrink-0"
              >
                <Navigation className="w-3.5 h-3.5" />
                {selectedNode.id === activeId ? 'Center' : 'Jump Here'}
              </button>
            </div>
          )}

          {/* Floating Pan / Zoom / Full-Screen Controls */}
          <div
            className="absolute bottom-3 right-3 z-20 flex flex-col gap-1.5"
            onPointerDown={(e) => e.stopPropagation()}
            onDoubleClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.8, z * 1.25))}
              title="Zoom In"
              className="w-9 h-9 rounded-xl bg-slate-900/92 hover:bg-slate-800 border border-slate-600 text-white flex items-center justify-center shadow-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.48, z * 0.8))}
              title="Zoom Out"
              className="w-9 h-9 rounded-xl bg-slate-900/92 hover:bg-slate-800 border border-slate-600 text-white flex items-center justify-center shadow-lg cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.blip();
                centerOnNode(activeId, 1.55);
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
              className="w-9 h-9 rounded-xl bg-slate-900/92 hover:bg-slate-800 border border-slate-500 text-slate-200 flex items-center justify-center shadow-lg cursor-pointer"
            >
              <Scan className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.blip();
                setIsFullScreenMap((fs) => !fs);
              }}
              title={isFullScreenMap ? 'Exit Full Screen Map' : 'Expand Map to Full Screen'}
              className="w-9 h-9 rounded-xl bg-slate-900/92 hover:bg-slate-800 border border-cyan-400/70 text-cyan-300 flex items-center justify-center shadow-lg cursor-pointer"
            >
              {isFullScreenMap ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>

          {/* Zoom Indicator */}
          <div className="absolute bottom-3 left-3 z-20 px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-700 text-[10px] font-bold text-slate-300 pointer-events-none">
            {Math.round(zoom * 100)}% · {zoom >= 1.35 ? 'Region View' : 'Continent Atlas'}
          </div>

          {/* Transformed Painted Continent Layer */}
          <div
            style={{
              width: ATLAS_W,
              height: ATLAS_H,
              transform: `translate(${worldOffsetX}px, ${worldOffsetY}px) scale(${zoom})`,
              transformOrigin: '0 0',
              willChange: 'transform',
            }}
            className="absolute top-0 left-0"
          >
            {/* Hand-painted seamless Solara Continent Atlas */}
            <img
              src={CONTINENT_IMG_SRC}
              alt="Painted Continent Atlas of Solara"
              draggable={false}
              className="w-full h-full block object-cover pointer-events-none select-none"
            />

            {/* Organic Region Landmarks, Selection Halos, Waystone Obelisks & Labels */}
            {SOLARA_WORLD_NODES.map((node) => {
              const cx = node.ax * ATLAS_W;
              const cy = node.ay * ATLAS_H;
              const isSelected = node.id === selectedId;
              const isVisited = visitedSet.has(node.id);
              const hub = WAYSTONE_HUBS[node.id];
              const isAttuned = !!hub && waystoneSet.has(node.id);
              const invScale = Math.min(1.45, Math.max(0.65, 1 / zoom));

              return (
                <React.Fragment key={node.id}>
                  {/* Soft organic radial highlight halo around selected region (NO square boxes!) */}
                  {isSelected && (
                    <div
                      style={{ left: cx, top: cy, transform: 'translate(-50%, -50%)' }}
                      className="absolute w-24 h-24 rounded-full bg-amber-300/20 ring-2 ring-amber-300/90 shadow-[0_0_28px_rgba(251,191,36,0.65)] pointer-events-none z-10 animate-pulse"
                    />
                  )}

                  {/* Clickable Region Banner Pin */}
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => {
                      sfx.blip();
                      setSelectedId(node.id);
                    }}
                    style={{
                      left: cx,
                      top: cy + 16,
                      transform: `translate(-50%, 0) scale(${invScale})`,
                    }}
                    className="absolute z-20 whitespace-nowrap cursor-pointer group"
                  >
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-display font-extrabold tracking-wide shadow-md border transition ${
                        isSelected
                          ? 'bg-amber-300 text-slate-950 border-white scale-105'
                          : isAttuned
                            ? 'bg-slate-950/86 text-cyan-200 border-cyan-400/70 group-hover:border-amber-300'
                            : isVisited
                              ? 'bg-slate-950/82 text-amber-100 border-amber-300/45 group-hover:border-amber-300'
                              : 'bg-slate-950/70 text-slate-300 border-slate-500/50 group-hover:text-white'
                      }`}
                    >
                      {node.shortName}
                    </span>
                  </button>

                  {/* Waystone Obelisk Diamond Pin on Hub Landmarks */}
                  {hub && (
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => {
                        sfx.blip();
                        setSelectedId(node.id);
                      }}
                      title={`${node.shortName} Waystone (${isAttuned ? 'Attuned' : 'Dormant'})`}
                      style={{
                        left: (node.waystoneAx ?? node.ax) * ATLAS_W,
                        top: (node.waystoneAy ?? node.ay) * ATLAS_H,
                        transform: `translate(-50%, -50%) scale(${invScale})`,
                      }}
                      className="absolute z-20 cursor-pointer"
                    >
                      <div
                        className={`w-4 h-4 rotate-45 border-2 shadow-lg flex items-center justify-center transition hover:scale-125 ${
                          isAttuned
                            ? 'bg-cyan-400 border-white shadow-[0_0_14px_rgba(56,189,248,0.95)]'
                            : 'bg-slate-700 border-slate-200'
                        }`}
                      >
                        <div className={`w-1.5 h-1.5 ${isAttuned ? 'bg-white' : 'bg-slate-300'}`} />
                      </div>
                    </button>
                  )}
                </React.Fragment>
              );
            })}

            {/* Live Player Position Marker */}
            <div
              style={{
                left: playerPos.x,
                top: playerPos.y,
                transform: `translate(-50%, -50%) scale(${Math.min(1.5, Math.max(0.68, 1 / zoom))})`,
              }}
              className="absolute z-30 pointer-events-none"
            >
              <div className="relative flex items-center justify-center">
                <span className="absolute w-7 h-7 rounded-full bg-red-500/45 animate-ping" />
                <span className="w-4 h-4 rounded-full bg-red-500 border-2 border-white shadow-[0_0_12px_rgba(239,68,68,0.95)]" />
              </div>
            </div>
          </div>
        </div>

        {/* Selected Region Inspector & Waystone Fast Travel Sidebar */}
        {!isFullScreenMap && (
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
                      Wilderness region — reach on foot from a nearby Waystone hub.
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

            {/* Regional Landmarks */}
            {selectedNode.landmarks && selectedNode.landmarks.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {selectedNode.landmarks.map((lm) => (
                  <span
                    key={lm}
                    className="px-2 py-0.5 rounded-full bg-slate-950/80 border border-slate-700/80 text-[10px] font-semibold text-slate-300"
                  >
                    ✦ {lm}
                  </span>
                ))}
              </div>
            )}

            {/* Connected Regions — clicking pans smoothly across the continent! */}
            <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-2.5 space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Connected Trails (Click to Pan)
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
                      centerOnNode(conn.to, Math.max(zoom, 1.15));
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
              onClick={() => {
                sfx.confirm();
                onTravel(selectedNode.id);
                onClose();
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 hover:from-amber-200 hover:to-orange-400 text-slate-950 font-display font-extrabold text-xs tracking-wider flex items-center justify-center gap-1.5 shadow-lg cursor-pointer"
            >
              <Navigation className="w-3.5 h-3.5" />
              {selectedNode.id === activeId
                ? 'RE-CENTER IN THIS ZONE'
                : `JUMP TO ${selectedNode.shortName.toUpperCase()}`}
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
        )}
      </div>

      {/* Playtest Quick-Jump Bar: 1-Click Teleport Button for Every Zone in Solara! */}
      {!isFullScreenMap && (
        <div className="shrink-0 px-3 sm:px-5 pb-3 pt-1">
          <div className="rounded-xl bg-slate-900/95 border border-amber-400/35 px-3 py-2">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-300 flex items-center gap-1.5">
                <Navigation className="w-3 h-3" /> Quick-Warp to Any Zone (Playtest)
              </span>
              <span className="text-[10px] text-slate-400 hidden sm:inline">
                Click any zone below to instantly teleport there for testing
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SOLARA_WORLD_NODES.map((node) => {
                const isHere = node.id === activeId;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => {
                      sfx.confirm();
                      onTravel(node.id);
                      onClose();
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                      isHere
                        ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200 shadow-[0_0_8px_rgba(52,211,153,0.3)]'
                        : 'bg-slate-800/90 hover:bg-amber-400/20 border-slate-700 hover:border-amber-400/70 text-slate-200 hover:text-amber-100'
                    }`}
                  >
                    {isHere ? '● ' : ''}
                    {node.shortName}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

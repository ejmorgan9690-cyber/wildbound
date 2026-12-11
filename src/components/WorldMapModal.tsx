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
const CONTINENT_IMG_SRC = '/maps/solara-continent.jpg?v=organic1';

export const SOLARA_WORLD_NODES: WorldMapNode[] = [
  {
    id: 'sunmeadow_village',
    shortName: 'Sunmeadow Village',
    label: 'Sunmeadow Village',
    levelRange: 'Start · Lv. 1',
    biome: 'town',
    ax: 0.295,
    ay: 0.805,
    waystoneAx: 0.292,
    waystoneAy: 0.798,
    hasWaystone: true,
    hasHealing: true,
    hasLab: true,
    landmarks: ['Wildbound Guildhall', 'Sanctuary Lodge', 'Outfitter Shop', 'Home Cottage'],
    connections: [{ dir: 'N', to: 'route_1' }],
  },
  {
    id: 'sunmeadow_orchard',
    shortName: 'Blossom Orchard',
    label: 'Blossom Orchard',
    levelRange: 'Lv. 2–4',
    biome: 'meadow',
    ax: 0.165,
    ay: 0.725,
    landmarks: ['Orchard Cottage', 'Sakura Groves'],
    connections: [{ dir: 'E', to: 'route_1' }],
  },
  {
    id: 'route_1',
    shortName: 'Dewdrop Trail',
    label: 'Route 1: Dewdrop Trail',
    levelRange: 'Lv. 1–3',
    biome: 'meadow',
    ax: 0.345,
    ay: 0.675,
    landmarks: ['Dewdrop Footbridge', 'Sunlit Meadows'],
    connections: [
      { dir: 'S', to: 'sunmeadow_village' },
      { dir: 'N', to: 'sunlit_clearing' },
      { dir: 'W', to: 'sunmeadow_orchard' },
      { dir: 'E', to: 'dewdrop_brook' },
    ],
  },
  {
    id: 'dewdrop_brook',
    shortName: 'Dewdrop Brook',
    label: 'Dewdrop Brook Hollow',
    levelRange: 'Lv. 2–4',
    biome: 'meadow',
    ax: 0.445,
    ay: 0.755,
    landmarks: ['Angler Finn’s Cabin', 'Stone River Arch'],
    connections: [{ dir: 'W', to: 'route_1' }],
  },
  {
    id: 'sunlit_clearing',
    shortName: 'Sunlit Clearing',
    label: 'Sunlit Clearing',
    levelRange: 'Lv. 2–5',
    biome: 'meadow',
    ax: 0.415,
    ay: 0.560,
    waystoneAx: 0.422,
    waystoneAy: 0.545,
    hasWaystone: true,
    landmarks: ['Ancient Waystone Ruins', 'Ranger Outpost'],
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
    ax: 0.275,
    ay: 0.535,
    landmarks: ['Crystal Ore Veins', 'Miner’s Camp'],
    connections: [{ dir: 'E', to: 'sunlit_clearing' }],
  },
  {
    id: 'elder_grove',
    shortName: 'Elder Moss Hollow',
    label: 'Elder Moss Hollow',
    levelRange: 'Lv. 4–7',
    biome: 'forest',
    ax: 0.345,
    ay: 0.415,
    landmarks: ['Ancient Moss Shrine', 'Deep Thicket'],
    connections: [{ dir: 'W', to: 'sunlit_clearing' }],
  },
  {
    id: 'whispering_woods',
    shortName: 'Whispering Woods',
    label: 'Whispering Woods',
    levelRange: 'Lv. 4–8',
    biome: 'forest',
    ax: 0.488,
    ay: 0.405,
    landmarks: ['Master Wren’s Cabin', 'Canopy Wayshrine'],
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
    ax: 0.565,
    ay: 0.655,
    waystoneAx: 0.635,
    waystoneAy: 0.675,
    hasWaystone: true,
    hasHealing: true,
    landmarks: ['Verdant Sanctum', 'Waterwheel Mills', 'Emergency Clinic', 'Collector Cottage'],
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
    ax: 0.605,
    ay: 0.475,
    waystoneAx: 0.512,
    waystoneAy: 0.382,
    hasWaystone: true,
    landmarks: ['Red-Rock Mesas', 'Canyon Waystone'],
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
    ax: 0.815,
    ay: 0.495,
    waystoneAx: 0.848,
    waystoneAy: 0.512,
    hasWaystone: true,
    hasHealing: true,
    landmarks: ['Glowing Mire Pools', 'Mist Lantern Docks'],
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
    ax: 0.748,
    ay: 0.635,
    waystoneAx: 0.715,
    waystoneAy: 0.575,
    hasWaystone: true,
    mythic: 'Thalassor',
    landmarks: ['Turquoise Crescent Bay', 'Tidewater Piers'],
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
    ax: 0.618,
    ay: 0.255,
    waystoneAx: 0.632,
    waystoneAy: 0.220,
    hasWaystone: true,
    mythic: 'Verdanox',
    landmarks: ['Alpine Snow Switchbacks', 'Glacier Waystone'],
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
    ax: 0.798,
    ay: 0.275,
    waystoneAx: 0.798,
    waystoneAy: 0.265,
    hasWaystone: true,
    mythic: 'Solarius · Vortexia · Umbrath',
    landmarks: ['Magma Caldera', 'Obsidian Ridges'],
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
    ax: 0.738,
    ay: 0.115,
    waystoneAx: 0.738,
    waystoneAy: 0.125,
    hasWaystone: true,
    mythic: 'Aetherion',
    landmarks: ['Floating Starlit Peak', 'Prime Sanctum'],
    connections: [{ dir: 'S', to: 'cinderpeak_wastes' }],
  },
];

export function resolveOverworldMapId(mapId: MapId): MapId {
  if (
    mapId === 'wayfarer_lab' ||
    mapId === 'sanctuary_lodge' ||
    mapId === 'sunmeadow_home' ||
    mapId === 'outfitter_shop'
  ) {
    return 'sunmeadow_village';
  }
  if (mapId === 'orchard_cottage') return 'sunmeadow_orchard';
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

  // Measure viewport & fit full organic continent cleanly whenever opened
  useEffect(() => {
    if (!open) return;
    ensureContinentImage();
    setSelectedId(activeId);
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
    updateSize(true);
    const onResize = () => updateSize(false);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [open, activeId]);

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

  // Deduplicated road connection lines for subtle cartographic route preview
  const roadPairs = useMemo(() => {
    const seen = new Set<string>();
    const pairs: Array<{ from: WorldMapNode; to: WorldMapNode }> = [];
    for (const node of SOLARA_WORLD_NODES) {
      for (const conn of node.connections) {
        const key = [node.id, conn.to].sort().join('--');
        if (seen.has(key)) continue;
        seen.add(key);
        const target = SOLARA_WORLD_NODES.find((n) => n.id === conn.to);
        if (target) pairs.push({ from: node, to: target });
      }
    }
    return pairs;
  }, []);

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
    <div className="fixed inset-0 z-50 bg-slate-950/92 backdrop-blur-md flex flex-col p-3 sm:p-5 overflow-hidden">
      {/* Top Bar */}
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
              Drag to pan · Scroll or pinch to zoom · Tap any region or{' '}
              <span className="text-cyan-300 font-bold">Waystone Obelisk</span> ({attunedCount}/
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

      {/* Main Content */}
      <div className="max-w-6xl w-full mx-auto flex-1 min-h-0 flex flex-col lg:flex-row gap-3">
        {/* Interactive Painted Organic Continent Viewport */}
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
          className={`relative flex-1 min-h-[280px] rounded-2xl border-2 border-amber-300/60 shadow-[0_0_40px_rgba(0,0,0,0.8)] overflow-hidden bg-[#143d59] select-none ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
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
          </div>

          {/* Floating Pan / Zoom Controls */}
          <div
            className="absolute bottom-3 right-3 z-20 flex flex-col gap-1.5"
            onPointerDown={(e) => e.stopPropagation()}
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
              className="w-9 h-9 rounded-xl bg-slate-900/92 hover:bg-slate-800 border border-cyan-400/50 text-cyan-300 flex items-center justify-center shadow-lg cursor-pointer"
            >
              <Maximize2 className="w-4 h-4" />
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

            {/* Subtle Cartographic Route Connections (highlights roads touching the selected region) */}
            <svg
              width={ATLAS_W}
              height={ATLAS_H}
              className="absolute inset-0 pointer-events-none"
            >
              {roadPairs.map(({ from, to }) => {
                const touchesSelected = from.id === selectedId || to.id === selectedId;
                const bothVisited = visitedSet.has(from.id) && visitedSet.has(to.id);
                return (
                  <line
                    key={`${from.id}-${to.id}`}
                    x1={from.ax * ATLAS_W}
                    y1={from.ay * ATLAS_H}
                    x2={to.ax * ATLAS_W}
                    y2={to.ay * ATLAS_H}
                    stroke={
                      touchesSelected
                        ? 'rgba(253, 224, 71, 0.85)'
                        : bothVisited
                          ? 'rgba(254, 243, 199, 0.34)'
                          : 'rgba(15, 23, 42, 0.22)'
                    }
                    strokeWidth={touchesSelected ? 3.2 : 1.8}
                    strokeDasharray={touchesSelected ? '8 5' : '5 6'}
                    strokeLinecap="round"
                  />
                );
              })}
            </svg>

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

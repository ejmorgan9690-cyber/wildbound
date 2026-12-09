import React, { useEffect, useState } from 'react';
import { Compass, Heart, Maximize2, MapPin, Navigation, Sparkles, X } from 'lucide-react';
import { MAPS } from '../game/maps';
import { sfx } from '../game/sound';
import type { MapId } from '../shared/types';

export interface WorldMapNode {
  id: MapId;
  shortName: string;
  label: string;
  levelRange: string;
  biome: 'town' | 'meadow' | 'forest' | 'canyon' | 'marsh' | 'coast' | 'frost' | 'volcano' | 'astral';
  x: number; // SVG coords in 800x520 space
  y: number;
  hasHealing?: boolean;
  hasLab?: boolean;
  mythic?: string;
  connections: Array<{ dir: 'N' | 'S' | 'E' | 'W'; to: MapId }>;
}

// Exact topology matching src/game/maps.ts warps!
export const SOLARA_WORLD_NODES: WorldMapNode[] = [
  {
    id: 'sunmeadow_village',
    shortName: 'Sunmeadow',
    label: 'Sunmeadow Village',
    levelRange: 'Start · Lv.1',
    biome: 'town',
    x: 145,
    y: 455,
    hasHealing: true,
    hasLab: true,
    connections: [{ dir: 'N', to: 'route_1' }],
  },
  {
    id: 'route_1',
    shortName: 'Route 1',
    label: 'Route 1: Dewdrop Trail',
    levelRange: 'Lv. 1–2',
    biome: 'meadow',
    x: 145,
    y: 370,
    connections: [
      { dir: 'S', to: 'sunmeadow_village' },
      { dir: 'N', to: 'sunlit_clearing' },
    ],
  },
  {
    id: 'sunlit_clearing',
    shortName: 'Sunlit Clearing',
    label: 'Sunlit Clearing',
    levelRange: 'Lv. 2–4',
    biome: 'meadow',
    x: 145,
    y: 285,
    connections: [
      { dir: 'S', to: 'route_1' },
      { dir: 'N', to: 'whispering_woods' },
    ],
  },
  {
    id: 'whispering_woods',
    shortName: 'Whispering Woods',
    label: 'Whispering Woods',
    levelRange: 'Lv. 4–8',
    biome: 'forest',
    x: 145,
    y: 200,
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
    x: 145,
    y: 115,
    hasHealing: true,
    connections: [
      { dir: 'S', to: 'whispering_woods' },
      { dir: 'E', to: 'rustcanyon_trail' },
    ],
  },
  {
    id: 'rustcanyon_trail',
    shortName: 'Rustcanyon',
    label: 'Rustcanyon Trail',
    levelRange: 'Lv. 10–15',
    biome: 'canyon',
    x: 315,
    y: 115,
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
    x: 485,
    y: 115,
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
    x: 655,
    y: 115,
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
    x: 655,
    y: 230,
    mythic: 'Verdanox',
    connections: [
      { dir: 'S', to: 'sunken_coast' },
      { dir: 'N', to: 'cinderpeak_wastes' },
    ],
  },
  {
    id: 'cinderpeak_wastes',
    shortName: 'Cinderpeak',
    label: 'Cinderpeak Wastes',
    levelRange: 'Lv. 32–40',
    biome: 'volcano',
    x: 655,
    y: 345,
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
    x: 655,
    y: 455,
    mythic: 'Aetherion',
    connections: [{ dir: 'S', to: 'cinderpeak_wastes' }],
  },
];

//Wait: make Frostspire/Cinderpeak/Astral go UPWARD visually (North = Up!) so every arrow matches N/S/E/W!
const NODE_COORDS: Record<string, { x: number; y: number }> = {
  sunmeadow_village: { x: 145, y: 455 },
  route_1: { x: 145, y: 380 },
  sunlit_clearing: { x: 145, y: 305 },
  whispering_woods: { x: 145, y: 230 },
  millbrook_town: { x: 145, y: 155 },
  rustcanyon_trail: { x: 310, y: 155 },
  bogveil_marsh: { x: 475, y: 155 },
  sunken_coast: { x: 645, y: 325 },
  frostspire_pass: { x: 645, y: 240 },
  cinderpeak_wastes: { x: 645, y: 155 },
  astral_summit: { x: 645, y: 70 },
};

// Apply true North-is-Up layout coordinates!
for (const n of SOLARA_WORLD_NODES) {
  const c = NODE_COORDS[n.id];
  if (c) {
    n.x = c.x;
    n.y = c.y;
  }
}

export const SOLARA_WORLD_EDGES: Array<[MapId, MapId]> = [
  ['sunmeadow_village', 'route_1'],
  ['route_1', 'sunlit_clearing'],
  ['sunlit_clearing', 'whispering_woods'],
  ['whispering_woods', 'millbrook_town'],
  ['millbrook_town', 'rustcanyon_trail'],
  ['rustcanyon_trail', 'bogveil_marsh'],
  ['bogveil_marsh', 'sunken_coast'],
  ['sunken_coast', 'frostspire_pass'],
  ['frostspire_pass', 'cinderpeak_wastes'],
  ['cinderpeak_wastes', 'astral_summit'],
];

const BIOME_FILL: Record<WorldMapNode['biome'], { bg: string; border: string; glow: string }> = {
  town: { bg: '#0ea5e9', border: '#bae6fd', glow: '#38bdf8' },
  meadow: { bg: '#22c55e', border: '#bbf7d0', glow: '#4ade80' },
  forest: { bg: '#15803d', border: '#86efac', glow: '#22c55e' },
  canyon: { bg: '#d97706', border: '#fde68a', glow: '#f59e0b' },
  marsh: { bg: '#7e22ce', border: '#e9d5ff', glow: '#a855f7' },
  coast: { bg: '#0891b2', border: '#a5f3fc', glow: '#22d3ee' },
  frost: { bg: '#3b82f6', border: '#dbeafe', glow: '#60a5fa' },
  volcano: { bg: '#dc2626', border: '#fecaca', glow: '#f87171' },
  astral: { bg: '#6366f1', border: '#fef08a', glow: '#fde047' },
};

export function resolveOverworldMapId(mapId: MapId): MapId {
  if (mapId === 'wayfarer_lab' || mapId === 'sanctuary_lodge') return 'sunmeadow_village';
  if (mapId === 'millbrook_sanctum') return 'millbrook_town';
  return mapId;
}

interface MiniMapWidgetProps {
  currentMap: MapId;
  visitedMaps: MapId[];
  onExpand: () => void;
}

export const MiniMapWidget: React.FC<MiniMapWidgetProps> = ({
  currentMap,
  visitedMaps,
  onExpand,
}) => {
  const activeId = resolveOverworldMapId(currentMap);
  const currentNode = SOLARA_WORLD_NODES.find((n) => n.id === activeId);
  const visitedSet = new Set(visitedMaps.map(resolveOverworldMapId));
  visitedSet.add(activeId);

  return (
    <button
      type="button"
      onClick={() => {
        sfx.blip();
        onExpand();
      }}
      title="Open Full Solara World Map"
      className="group absolute top-3 right-3 z-20 w-[136px] sm:w-[164px] rounded-xl bg-slate-950/85 hover:bg-slate-900/95 border-2 border-amber-400/55 hover:border-amber-300 shadow-[0_6px_22px_rgba(0,0,0,0.65)] backdrop-blur-md p-1.5 text-left transition cursor-pointer"
    >
      <div className="flex items-center justify-between px-1 mb-1">
        <span className="text-[9px] font-display font-bold uppercase tracking-wider text-amber-300 truncate">
          {currentNode?.shortName ?? 'Solara'}
        </span>
        <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-slate-300 group-hover:text-white">
          <Maximize2 className="w-2.5 h-2.5" />
        </span>
      </div>

      <div className="rounded-lg bg-slate-900/90 border border-slate-700/80 overflow-hidden">
        <svg viewBox="60 30 670 470" className="w-full h-[72px] sm:h-[88px] block">
          {/* Subtle landmass silhouette */}
          <path
            d="M80,485 L80,105 L560,105 L560,35 L710,35 L710,380 L555,380 L555,215 L220,215 L220,485 Z"
            fill="#132535"
            stroke="#1e3a5f"
            strokeWidth="6"
            strokeLinejoin="round"
          />

          {/* Connecting roads */}
          {SOLARA_WORLD_EDGES.map(([aId, bId]) => {
            const a = SOLARA_WORLD_NODES.find((n) => n.id === aId)!;
            const b = SOLARA_WORLD_NODES.find((n) => n.id === bId)!;
            const bothVisited = visitedSet.has(aId) && visitedSet.has(bId);
            return (
              <line
                key={`${aId}-${bId}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={bothVisited ? '#facc15' : '#475569'}
                strokeWidth={bothVisited ? 10 : 7}
                strokeLinecap="round"
                opacity={bothVisited ? 0.85 : 0.55}
              />
            );
          })}

          {/* Zone nodes */}
          {SOLARA_WORLD_NODES.map((node) => {
            const isHere = node.id === activeId;
            const isVisited = visitedSet.has(node.id);
            const colors = BIOME_FILL[node.biome];
            return (
              <g key={node.id}>
                {isHere && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={32}
                    fill={colors.glow}
                    opacity={0.35}
                  />
                )}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={isHere ? 22 : node.biome === 'town' ? 17 : 13}
                  fill={isHere ? '#fde047' : isVisited ? colors.bg : '#334155'}
                  stroke={isHere ? '#ffffff' : isVisited ? colors.border : '#64748b'}
                  strokeWidth={isHere ? 6 : 4}
                />
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-1 px-1 flex items-center justify-between text-[8px] sm:text-[9px] text-slate-400">
        <span className="truncate">Tap to expand map</span>
        <span className="text-amber-300 font-bold">N ▲</span>
      </div>
    </button>
  );
};

interface WorldMapModalProps {
  open: boolean;
  onClose: () => void;
  currentMap: MapId;
  visitedMaps: MapId[];
  starterChosen: boolean;
  onTravel: (mapId: MapId) => void;
}

export const WorldMapModal: React.FC<WorldMapModalProps> = ({
  open,
  onClose,
  currentMap,
  visitedMaps,
  starterChosen,
  onTravel,
}) => {
  const activeId = resolveOverworldMapId(currentMap);
  const [selectedId, setSelectedId] = useState<MapId>(activeId);

  useEffect(() => {
    if (open) setSelectedId(activeId);
  }, [open, activeId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const visitedSet = new Set(visitedMaps.map(resolveOverworldMapId));
  visitedSet.add('sunmeadow_village');
  visitedSet.add(activeId);

  const selectedNode =
    SOLARA_WORLD_NODES.find((n) => n.id === selectedId) ?? SOLARA_WORLD_NODES[0];
  const selectedDef = MAPS[selectedNode.id];
  const canFastTravel =
    starterChosen && visitedSet.has(selectedNode.id) && selectedNode.id !== currentMap;

  const dirWord = (d: 'N' | 'S' | 'E' | 'W') =>
    d === 'N' ? 'North ▲' : d === 'S' ? 'South ▼' : d === 'E' ? 'East ▶' : 'West ◀';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/92 backdrop-blur-md flex flex-col p-3 sm:p-5 overflow-hidden">
      {/* Top Bar */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between gap-3 mb-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-amber-400/20 border border-amber-400/50 flex items-center justify-center shrink-0">
            <Compass className="w-5 h-5 text-amber-300" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display font-extrabold text-base sm:text-xl text-amber-200 tracking-wide truncate">
              WORLD MAP OF SOLARA
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-400 truncate">
              Click any zone to inspect paths · Visited zones support instant Fast Travel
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

      {/* Interactive Full-Screen Continent Map */}
      <div className="max-w-5xl w-full mx-auto flex-1 min-h-0 flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1 min-h-[260px] rounded-2xl bg-gradient-to-b from-[#0b192c] via-[#0e2238] to-[#081524] border-2 border-amber-400/35 shadow-2xl overflow-hidden flex items-center justify-center p-2">
          {/* Compass Rose */}
          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-700/80 text-[10px] font-bold text-amber-300 tracking-widest pointer-events-none">
            N ▲ · S ▼ · W ◀ · E ▶
          </div>

          <svg viewBox="40 20 720 490" className="w-full h-full max-h-[540px]">
            <defs>
              <radialGradient id="oceanGlow" cx="50%" cy="50%" r="60%">
                <stop offset="0%" stopColor="#163554" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#071220" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect x="40" y="20" width="720" height="490" fill="url(#oceanGlow)" />

            {/* Stylized Continent Landmass */}
            <path
              d="M78,492 L78,108 Q78,88 100,88 L540,88 L572,28 L720,28 L720,378 Q720,398 700,398 L575,398 Q555,398 555,375 L555,218 L222,218 L222,492 Z"
              fill="#142b3d"
              stroke="#2a4d69"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />

            {/* Connecting Trail Lines */}
            {SOLARA_WORLD_EDGES.map(([aId, bId]) => {
              const a = SOLARA_WORLD_NODES.find((n) => n.id === aId)!;
              const b = SOLARA_WORLD_NODES.find((n) => n.id === bId)!;
              const bothVisited = visitedSet.has(aId) && visitedSet.has(bId);
              return (
                <g key={`${aId}-${bId}`}>
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke="#020617"
                    strokeWidth="10"
                    strokeLinecap="round"
                    opacity="0.55"
                  />
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={bothVisited ? '#fbbf24' : '#64748b'}
                    strokeWidth="5"
                    strokeDasharray={bothVisited ? undefined : '8 6'}
                    strokeLinecap="round"
                  />
                </g>
              );
            })}

            {/* Clickable Zone Nodes */}
            {SOLARA_WORLD_NODES.map((node) => {
              const isHere = node.id === activeId;
              const isSelected = node.id === selectedId;
              const isVisited = visitedSet.has(node.id);
              const colors = BIOME_FILL[node.biome];

              return (
                <g
                  key={node.id}
                  onClick={() => {
                    sfx.blip();
                    setSelectedId(node.id);
                  }}
                  className="cursor-pointer"
                >
                  {/* Selection / Current Glow Ring */}
                  {(isHere || isSelected) && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isHere ? 28 : 24}
                      fill={isHere ? '#fde047' : colors.glow}
                      opacity={isHere ? 0.28 : 0.22}
                    />
                  )}

                  {/* Main Node Circle */}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={node.biome === 'town' ? 18 : 14}
                    fill={isVisited ? colors.bg : '#334155'}
                    stroke={isSelected ? '#fde047' : isHere ? '#ffffff' : isVisited ? colors.border : '#64748b'}
                    strokeWidth={isSelected || isHere ? 4 : 2.5}
                  />

                  {/* Town Sanctuary Heart or Mythic Star */}
                  {node.hasHealing && (
                    <text
                      x={node.x}
                      y={node.y + 4}
                      textAnchor="middle"
                      fontSize="12"
                      fill="#ffffff"
                      fontWeight="bold"
                    >
                      ♥
                    </text>
                  )}
                  {!node.hasHealing && node.mythic && (
                    <text
                      x={node.x}
                      y={node.y + 4}
                      textAnchor="middle"
                      fontSize="12"
                      fill="#fef08a"
                      fontWeight="bold"
                    >
                      ★
                    </text>
                  )}

                  {/* YOU ARE HERE Pin */}
                  {isHere && (
                    <g transform={`translate(${node.x}, ${node.y - 26})`}>
                      <rect
                        x="-38"
                        y="-16"
                        width="76"
                        height="17"
                        rx="8"
                        fill="#facc15"
                        stroke="#0f172a"
                        strokeWidth="2"
                      />
                      <text
                        x="0"
                        y="-4"
                        textAnchor="middle"
                        fontSize="9"
                        fontWeight="900"
                        fill="#0f172a"
                      >
                        YOU ARE HERE
                      </text>
                    </g>
                  )}

                  {/* Zone Name & Level Tag */}
                  <g
                    transform={`translate(${
                      node.x < 250 ? node.x + 26 : node.x > 580 ? node.x - 26 : node.x
                    }, ${
                      node.x >= 250 && node.x <= 580 ? node.y + 30 : node.y + 4
                    })`}
                  >
                    <text
                      textAnchor={node.x < 250 ? 'start' : node.x > 580 ? 'end' : 'middle'}
                      fontSize="12"
                      fontWeight="800"
                      fill={isSelected || isHere ? '#fef08a' : isVisited ? '#f8fafc' : '#94a3b8'}
                    >
                      {node.shortName}
                    </text>
                    <text
                      y="13"
                      textAnchor={node.x < 250 ? 'start' : node.x > 580 ? 'end' : 'middle'}
                      fontSize="9.5"
                      fontWeight="600"
                      fill={isVisited ? '#94a3b8' : '#64748b'}
                    >
                      {node.levelRange}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected Zone Inspector & Fast Travel Sidebar */}
        <div className="lg:w-72 shrink-0 rounded-2xl bg-slate-900/95 border border-slate-700/90 p-4 flex flex-col justify-between gap-3">
          <div className="space-y-3">
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                <MapPin className="w-3.5 h-3.5" />
                {selectedNode.id === activeId
                  ? 'Current Location'
                  : visitedSet.has(selectedNode.id)
                    ? 'Visited Zone'
                    : 'Unexplored Zone'}
              </div>
              <h3 className="font-display font-extrabold text-lg text-white mt-0.5">
                {selectedNode.label}
              </h3>
              <p className="text-xs text-slate-400">{selectedDef?.subtitle}</p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <span className="px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-[11px] font-bold text-sky-300">
                {selectedNode.levelRange}
              </span>
              {selectedNode.hasHealing && (
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/40 text-[11px] font-bold text-emerald-300 inline-flex items-center gap-1">
                  <Heart className="w-3 h-3" /> Healing Sanctuary
                </span>
              )}
              {selectedNode.hasLab && (
                <span className="px-2 py-0.5 rounded-md bg-sky-500/15 border border-sky-400/40 text-[11px] font-bold text-sky-300">
                  Wayfarer Lab
                </span>
              )}
              {selectedNode.mythic && (
                <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-400/40 text-[11px] font-bold text-amber-300 inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> {selectedNode.mythic}
                </span>
              )}
            </div>

            {/* Connected Exits */}
            <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-2.5 space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Connected Roads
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
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 hover:from-amber-200 hover:to-orange-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-display font-extrabold text-xs tracking-wider flex items-center justify-center gap-1.5 shadow-lg cursor-pointer"
            >
              <Navigation className="w-3.5 h-3.5" />
              {selectedNode.id === activeId
                ? 'YOU ARE ALREADY HERE'
                : !starterChosen
                  ? 'CHOOSE STARTER FIRST'
                  : visitedSet.has(selectedNode.id)
                    ? `FAST TRAVEL TO ${selectedNode.shortName.toUpperCase()}`
                    : 'VISIT ZONE TO UNLOCK TRAVEL'}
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

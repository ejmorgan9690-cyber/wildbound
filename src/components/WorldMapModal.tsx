import React, { useEffect, useState } from 'react';
import { Compass, Heart, MapPin, Navigation, Sparkles, X } from 'lucide-react';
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
  labelSide?: 'left' | 'right' | 'top' | 'bottom';
  connections: Array<{ dir: 'N' | 'S' | 'E' | 'W'; to: MapId }>;
}

// Exact topology matching src/game/maps.ts warps (North = Up, East = Right!)
export const SOLARA_WORLD_NODES: WorldMapNode[] = [
  {
    id: 'sunmeadow_village',
    shortName: 'Sunmeadow',
    label: 'Sunmeadow Village',
    levelRange: 'Start · Lv. 1',
    biome: 'town',
    x: 165,
    y: 445,
    hasHealing: true,
    hasLab: true,
    labelSide: 'right',
    connections: [{ dir: 'N', to: 'route_1' }],
  },
  {
    id: 'route_1',
    shortName: 'Route 1',
    label: 'Route 1: Dewdrop Trail',
    levelRange: 'Lv. 1–3',
    biome: 'meadow',
    x: 165,
    y: 370,
    labelSide: 'top',
    connections: [
      { dir: 'S', to: 'sunmeadow_village' },
      { dir: 'N', to: 'sunlit_clearing' },
      { dir: 'W', to: 'sunmeadow_orchard' },
      { dir: 'E', to: 'dewdrop_brook' },
    ],
  },
  {
    id: 'sunmeadow_orchard',
    shortName: 'Orchard',
    label: 'Blossom Orchard',
    levelRange: 'Lv. 2–4',
    biome: 'meadow',
    x: 112,
    y: 370,
    labelSide: 'bottom',
    connections: [{ dir: 'E', to: 'route_1' }],
  },
  {
    id: 'dewdrop_brook',
    shortName: 'Brook Hollow',
    label: 'Dewdrop Brook Hollow',
    levelRange: 'Lv. 2–4',
    biome: 'meadow',
    x: 218,
    y: 370,
    labelSide: 'right',
    connections: [{ dir: 'W', to: 'route_1' }],
  },
  {
    id: 'sunlit_clearing',
    shortName: 'Sunlit Clearing',
    label: 'Sunlit Clearing',
    levelRange: 'Lv. 2–5',
    biome: 'meadow',
    x: 165,
    y: 295,
    labelSide: 'top',
    connections: [
      { dir: 'S', to: 'route_1' },
      { dir: 'N', to: 'whispering_woods' },
      { dir: 'W', to: 'glimmer_cavern' },
      { dir: 'E', to: 'elder_grove' },
    ],
  },
  {
    id: 'glimmer_cavern',
    shortName: 'Glimmer Cavern',
    label: 'Glimmerstone Cavern',
    levelRange: 'Lv. 3–6 · Mine',
    biome: 'canyon',
    x: 108,
    y: 295,
    labelSide: 'bottom',
    connections: [{ dir: 'E', to: 'sunlit_clearing' }],
  },
  {
    id: 'elder_grove',
    shortName: 'Elder Hollow',
    label: 'Elder Moss Hollow',
    levelRange: 'Lv. 4–7',
    biome: 'forest',
    x: 222,
    y: 295,
    labelSide: 'right',
    connections: [{ dir: 'W', to: 'sunlit_clearing' }],
  },
  {
    id: 'whispering_woods',
    shortName: 'Whispering Woods',
    label: 'Whispering Woods',
    levelRange: 'Lv. 4–8',
    biome: 'forest',
    x: 165,
    y: 220,
    labelSide: 'right',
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
    x: 165,
    y: 145,
    hasHealing: true,
    labelSide: 'top',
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
    x: 325,
    y: 145,
    labelSide: 'bottom',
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
    x: 475,
    y: 145,
    hasHealing: true,
    labelSide: 'top',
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
    x: 615,
    y: 350,
    mythic: 'Thalassor',
    labelSide: 'left',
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
    x: 615,
    y: 260,
    mythic: 'Verdanox',
    labelSide: 'left',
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
    x: 615,
    y: 165,
    mythic: 'Solarius · Vortexia · Umbrath',
    labelSide: 'right',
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
    x: 615,
    y: 75,
    mythic: 'Aetherion',
    labelSide: 'left',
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

/** Shared vibrant illustrated Solara continent backdrop used in both the tiny corner mini-map and full-screen map */
const SolaraTerrainBackdrop: React.FC<{ detailed?: boolean }> = ({ detailed = true }) => (
  <g>
    <defs>
      <linearGradient id="solaraSea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="55%" stopColor="#0ea5e9" />
        <stop offset="100%" stopColor="#0284c7" />
      </linearGradient>
      <linearGradient id="solaraLand" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#86efac" />
        <stop offset="45%" stopColor="#4ade80" />
        <stop offset="100%" stopColor="#22c55e" />
      </linearGradient>
      <linearGradient id="canyonGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fdba74" />
        <stop offset="100%" stopColor="#ea580c" />
      </linearGradient>
      <linearGradient id="marshGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#a78bfa" />
        <stop offset="100%" stopColor="#6d28d9" />
      </linearGradient>
      <linearGradient id="frostGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#f0f9ff" />
        <stop offset="100%" stopColor="#93c5fd" />
      </linearGradient>
      <linearGradient id="volcanoGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#7f1d1d" />
        <stop offset="100%" stopColor="#b91c1c" />
      </linearGradient>
    </defs>

    {/* Sunlit Azure Ocean */}
    <rect x="0" y="0" width="800" height="520" fill="url(#solaraSea)" />

    {/* Shallow turquoise coastal glow around the continent */}
    <path
      d="M74,486 Q60,340 76,160 Q84,82 175,78 L495,78 Q535,34 625,30 Q726,34 734,155 Q742,285 716,400 Q696,440 605,435 Q535,430 524,352 L524,242 L266,242 Q268,365 258,472 Q250,502 165,500 Q84,500 74,486 Z"
      fill="#7dd3fc"
      opacity="0.65"
    />

    {/* Sandy Shoreline Outline */}
    <path
      d="M88,476 Q76,345 90,165 Q98,96 178,94 L492,94 Q544,48 624,44 Q712,48 718,160 Q726,282 702,388 Q686,422 608,418 Q548,414 540,346 L540,226 L252,226 Q254,358 244,464 Q236,488 166,486 Q96,486 88,476 Z"
      fill="#fde68a"
      stroke="#0369a1"
      strokeWidth="3"
      strokeLinejoin="round"
    />

    {/* Main Emerald Continent Landmass */}
    <path
      d="M96,468 Q85,345 98,170 Q106,105 180,103 L494,103 Q548,57 624,54 Q703,58 708,164 Q716,278 693,380 Q678,410 610,406 Q558,402 550,342 L550,216 L242,216 Q244,352 234,458 Q228,478 166,476 Q104,476 96,468 Z"
      fill="url(#solaraLand)"
    />

    {/* Painted Biome Regions */}
    {/* Whispering Woods deep canopy */}
    <ellipse cx="168" cy="222" rx="64" ry="42" fill="#16a34a" opacity="0.55" />
    {/* Rustcanyon red-rock plateau */}
    <rect x="264" y="106" width="128" height="92" rx="28" fill="url(#canyonGrad)" opacity="0.72" />
    {/* Bogveil twilight wetlands */}
    <ellipse cx="472" cy="152" rx="64" ry="44" fill="url(#marshGrad)" opacity="0.58" />
    {/* Sunken Coast sandy cove */}
    <ellipse cx="622" cy="358" rx="68" ry="44" fill="#fef08a" opacity="0.75" />
    <ellipse cx="648" cy="368" rx="34" ry="20" fill="#38bdf8" opacity="0.6" />
    {/* Frostspire alpine glacier */}
    <ellipse cx="620" cy="256" rx="74" ry="46" fill="url(#frostGrad)" opacity="0.82" />
    {/* Cinderpeak volcanic ridge */}
    <ellipse cx="620" cy="166" rx="72" ry="42" fill="url(#volcanoGrad)" opacity="0.72" />
    {/* Astral Summit starlit crown */}
    <ellipse cx="618" cy="78" rx="58" ry="30" fill="#6366f1" opacity="0.65" />

    {detailed && (
      <g opacity="0.88">
        {/* Stylized Forest Tree Clusters (West valley) */}
        {[
          [116, 420], [128, 392], [214, 396], [116, 330], [218, 326],
          [112, 245], [126, 202], [212, 210], [222, 242], [114, 168],
        ].map(([tx, ty], i) => (
          <g key={`tree-${i}`} transform={`translate(${tx},${ty})`}>
            <circle cx="0" cy="0" r="10" fill="#15803d" />
            <circle cx="-3" cy="-3" r="6" fill="#22c55e" />
          </g>
        ))}

        {/* Canyon Mesas */}
        <polygon points="295,126 312,108 329,126" fill="#9a3412" />
        <polygon points="342,182 362,160 382,182" fill="#9a3412" />

        {/* Frostspire Snow Peaks */}
        <polygon points="566,272 584,236 602,272" fill="#64748b" />
        <polygon points="576,252 584,236 592,252" fill="#ffffff" />
        <polygon points="646,274 666,232 686,274" fill="#64748b" />
        <polygon points="656,252 666,232 676,252" fill="#ffffff" />

        {/* Cinderpeak Volcanoes */}
        <polygon points="560,180 580,142 600,180" fill="#450a0a" />
        <polygon points="574,154 580,142 586,154" fill="#fb923c" />
        <polygon points="650,182 672,144 694,182" fill="#450a0a" />
        <polygon points="665,156 672,144 679,156" fill="#fb923c" />

        {/* Tiny Village Roofs next to Sunmeadow & Millbrook */}
        <g transform="translate(120, 440)">
          <rect x="0" y="6" width="16" height="10" fill="#f8fafc" stroke="#1e293b" strokeWidth="1.4" />
          <polygon points="-2,6 8,-2 18,6" fill="#0284c7" stroke="#0c4a6e" strokeWidth="1.2" />
        </g>
        <g transform="translate(194, 440)">
          <rect x="0" y="6" width="16" height="10" fill="#fffbeb" stroke="#451a03" strokeWidth="1.4" />
          <polygon points="-2,6 8,-2 18,6" fill="#e11d48" stroke="#881337" strokeWidth="1.2" />
        </g>
        <g transform="translate(120, 138)">
          <rect x="0" y="6" width="16" height="10" fill="#f8fafc" stroke="#1e293b" strokeWidth="1.4" />
          <polygon points="-2,6 8,-2 18,6" fill="#6366f1" stroke="#312e81" strokeWidth="1.2" />
        </g>

        {/* Subtle ocean wave lines */}
        <path d="M310,330 Q325,324 340,330 T370,330" fill="none" stroke="#bae6fd" strokeWidth="2.5" opacity="0.5" />
        <path d="M360,425 Q375,419 390,425 T420,425" fill="none" stroke="#bae6fd" strokeWidth="2.5" opacity="0.5" />
        <path d="M290,280 Q305,274 320,280" fill="none" stroke="#bae6fd" strokeWidth="2" opacity="0.45" />
      </g>
    )}
  </g>
);

/** Crisp white RPG route roads connecting the exact Solara zone topology */
const SolaraRouteRoads: React.FC<{ roadWidth?: number }> = ({ roadWidth = 10 }) => (
  <g strokeLinecap="round" strokeLinejoin="round" fill="none">
    {/* Subtle road border shadow */}
    <path
      d="M165,445 L165,145 L475,145 L535,145 L535,350 L615,350 L615,75"
      stroke="#1e293b"
      strokeWidth={roadWidth + 4}
      opacity="0.48"
    />
    {/* Crisp bright RPG highway route path */}
    <path
      d="M165,445 L165,145 L475,145 L535,145 L535,350 L615,350 L615,75"
      stroke="#fef9c3"
      strokeWidth={roadWidth}
    />
  </g>
);

interface MiniMapWidgetProps {
  currentMap: MapId;
  visitedMaps: MapId[];
  onExpand: () => void;
}

/** Ultra-compact corner Mini-Map (just ~64x54px!) — tap to expand full-screen Solara Region Map */
export const MiniMapWidget: React.FC<MiniMapWidgetProps> = ({
  currentMap,
  onExpand,
}) => {
  const activeId = resolveOverworldMapId(currentMap);
  const currentNode = SOLARA_WORLD_NODES.find((n) => n.id === activeId);

  return (
    <button
      type="button"
      onClick={() => {
        sfx.blip();
        onExpand();
      }}
      title={`Open World Map (${currentNode?.label ?? 'Solara'})`}
      className="group absolute top-2.5 right-2.5 z-20 w-[68px] h-[54px] rounded-lg bg-slate-900/90 border-2 border-slate-200/80 hover:border-amber-300 shadow-[0_4px_14px_rgba(0,0,0,0.65)] overflow-hidden transition transform hover:scale-105 cursor-pointer"
    >
      <svg viewBox="40 15 720 495" className="w-full h-full block">
        <SolaraTerrainBackdrop detailed={false} />
        <SolaraRouteRoads roadWidth={18} />
        {SOLARA_WORLD_NODES.map((node) => {
          const isHere = node.id === activeId;
          return (
            <g key={node.id}>
              {isHere && (
                <circle cx={node.x} cy={node.y} r={44} fill="#ef4444" opacity="0.45" />
              )}
              <circle
                cx={node.x}
                cy={node.y}
                r={isHere ? 28 : node.biome === 'town' ? 20 : 14}
                fill={isHere ? '#facc15' : node.biome === 'town' ? '#ffffff' : '#e2e8f0'}
                stroke={isHere ? '#dc2626' : '#1d4ed8'}
                strokeWidth={isHere ? 10 : 6}
              />
            </g>
          );
        })}
      </svg>
      <span className="absolute bottom-0.5 right-1 px-1 rounded bg-slate-950/80 text-[8px] font-display font-extrabold tracking-wider text-amber-300 leading-tight">
        MAP
      </span>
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
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between gap-3 mb-2.5 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-400/50 flex items-center justify-center shrink-0">
            <Compass className="w-5 h-5 text-sky-300" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display font-extrabold text-base sm:text-xl text-amber-200 tracking-wide truncate">
              SOLARA REGION MAP
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-400 truncate">
              Click any town or route to inspect roads · Fast Travel unlocked for visited zones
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
      <div className="max-w-5xl w-full mx-auto flex-1 min-h-0 flex flex-col lg:flex-row gap-3">
        {/* Vibrant Illustrated Region Map */}
        <div className="relative flex-1 min-h-[260px] rounded-2xl border-4 border-slate-200/85 shadow-2xl overflow-hidden bg-sky-500">
          <div className="absolute top-2.5 left-2.5 z-10 px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-600/80 text-[10px] font-bold text-amber-300 tracking-wider pointer-events-none">
            N ▲ · S ▼ · W ◀ · E ▶
          </div>

          <svg viewBox="30 15 740 495" className="w-full h-full block">
            <SolaraTerrainBackdrop detailed />
            <SolaraRouteRoads roadWidth={11} />

            {/* Town Squares & Route Circles */}
            {SOLARA_WORLD_NODES.map((node) => {
              const isHere = node.id === activeId;
              const isSelected = node.id === selectedId;
              const isVisited = visitedSet.has(node.id);
              const isTown = node.biome === 'town';

              const lx =
                node.labelSide === 'right'
                  ? node.x + 24
                  : node.labelSide === 'left'
                    ? node.x - 24
                    : node.x;
              const ly =
                node.labelSide === 'top'
                  ? node.y - 24
                  : node.labelSide === 'bottom'
                    ? node.y + 30
                    : node.y + 4;
              const anchor =
                node.labelSide === 'right'
                  ? 'start'
                  : node.labelSide === 'left'
                    ? 'end'
                    : 'middle';

              return (
                <g
                  key={node.id}
                  onClick={() => {
                    sfx.blip();
                    setSelectedId(node.id);
                  }}
                  className="cursor-pointer"
                >
                  {/* Town Square (classic blue-bordered white square) vs Route Circle */}
                  {isTown ? (
                    <g>
                      <rect
                        x={node.x - 14}
                        y={node.y - 14}
                        width="28"
                        height="28"
                        rx="4"
                        fill="#ffffff"
                        stroke={isSelected ? '#f59e0b' : '#2563eb'}
                        strokeWidth={isSelected ? 4.5 : 3.5}
                      />
                      <rect
                        x={node.x - 7}
                        y={node.y - 7}
                        width="14"
                        height="14"
                        rx="2"
                        fill={isVisited ? '#38bdf8' : '#cbd5e1'}
                        stroke="#1e3a8a"
                        strokeWidth="1.5"
                      />
                    </g>
                  ) : (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="11.5"
                      fill={isVisited ? '#ffffff' : '#e2e8f0'}
                      stroke={isSelected ? '#f59e0b' : node.mythic ? '#9333ea' : '#0f766e'}
                      strokeWidth={isSelected ? 4.5 : 3}
                    />
                  )}

                  {/* Mythic Star inside node */}
                  {node.mythic && !isHere && (
                    <text
                      x={node.x}
                      y={node.y + 4}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="900"
                      fill="#7e22ce"
                    >
                      ★
                    </text>
                  )}

                  {/* Classic Orange/Red Corner-Bracket Player Reticle (YOU ARE HERE) */}
                  {isHere && (
                    <g>
                      <rect
                        x={node.x - 20}
                        y={node.y - 20}
                        width="40"
                        height="40"
                        rx="6"
                        fill="none"
                        stroke="#ea580c"
                        strokeWidth="4"
                        strokeDasharray="12 16"
                      />
                      <circle cx={node.x} cy={node.y} r="8" fill="#ef4444" stroke="#ffffff" strokeWidth="2.5" />
                    </g>
                  )}

                  {/* High-contrast Map Label Pill */}
                  <g transform={`translate(${lx}, ${ly})`}>
                    <text
                      textAnchor={anchor}
                      fontSize="13"
                      fontWeight="900"
                      stroke="#0f172a"
                      strokeWidth="4"
                      paintOrder="stroke"
                      fill={isHere || isSelected ? '#fef08a' : '#ffffff'}
                    >
                      {node.shortName}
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
                  ? 'You Are Here'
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
                  <Heart className="w-3 h-3" /> Sanctuary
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
                ? 'YOU ARE HERE'
                : !starterChosen
                  ? 'CHOOSE STARTER FIRST'
                  : visitedSet.has(selectedNode.id)
                    ? `FAST TRAVEL TO ${selectedNode.shortName.toUpperCase()}`
                    : 'VISIT ZONE TO UNLOCK'}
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

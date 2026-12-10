import React, { useEffect, useState } from 'react';
import { Compass, Heart, Lock, MapPin, Navigation, Sparkles, X } from 'lucide-react';
import { MAPS } from '../game/maps';
import { sfx } from '../game/sound';
import type { MapId } from '../shared/types';

export interface WorldMapNode {
  id: MapId;
  shortName: string;
  label: string;
  levelRange: string;
  biome: 'town' | 'meadow' | 'forest' | 'canyon' | 'marsh' | 'coast' | 'frost' | 'volcano' | 'astral';
  x: number; // SVG coords in 800x450 (16:9) painted world-map-solara.jpg space
  y: number;
  hasWaystone?: boolean;
  hasHealing?: boolean;
  hasLab?: boolean;
  mythic?: string;
  labelSide?: 'left' | 'right' | 'top' | 'bottom';
  connections: Array<{ dir: 'N' | 'S' | 'E' | 'W'; to: MapId }>;
}

// Exact topology matching src/game/maps.ts warps, aligned directly onto painted landmarks in world-map-solara.jpg!
export const SOLARA_WORLD_NODES: WorldMapNode[] = [
  {
    id: 'sunmeadow_village',
    shortName: 'Sunmeadow',
    label: 'Sunmeadow Village',
    levelRange: 'Start · Lv. 1',
    biome: 'town',
    x: 398,
    y: 404,
    hasWaystone: true,
    hasHealing: true,
    hasLab: true,
    labelSide: 'bottom',
    connections: [{ dir: 'N', to: 'route_1' }],
  },
  {
    id: 'route_1',
    shortName: 'Route 1',
    label: 'Route 1: Dewdrop Trail',
    levelRange: 'Lv. 1–3',
    biome: 'meadow',
    x: 356,
    y: 344,
    labelSide: 'left',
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
    x: 234,
    y: 334,
    labelSide: 'bottom',
    connections: [{ dir: 'E', to: 'route_1' }],
  },
  {
    id: 'dewdrop_brook',
    shortName: 'Brook Hollow',
    label: 'Dewdrop Brook Hollow',
    levelRange: 'Lv. 2–4',
    biome: 'meadow',
    x: 518,
    y: 370,
    labelSide: 'bottom',
    connections: [{ dir: 'W', to: 'route_1' }],
  },
  {
    id: 'sunlit_clearing',
    shortName: 'Sunlit Clearing',
    label: 'Sunlit Clearing',
    levelRange: 'Lv. 2–5',
    biome: 'meadow',
    x: 396,
    y: 236,
    hasWaystone: true,
    labelSide: 'bottom',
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
    x: 150,
    y: 266,
    labelSide: 'top',
    connections: [{ dir: 'E', to: 'sunlit_clearing' }],
  },
  {
    id: 'elder_grove',
    shortName: 'Elder Hollow',
    label: 'Elder Moss Hollow',
    levelRange: 'Lv. 4–7',
    biome: 'forest',
    x: 520,
    y: 314,
    labelSide: 'bottom',
    connections: [{ dir: 'W', to: 'sunlit_clearing' }],
  },
  {
    id: 'whispering_woods',
    shortName: 'Whispering Woods',
    label: 'Whispering Woods',
    levelRange: 'Lv. 4–8',
    biome: 'forest',
    x: 438,
    y: 162,
    labelSide: 'top',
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
    x: 288,
    y: 166,
    hasWaystone: true,
    hasHealing: true,
    labelSide: 'left',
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
    x: 524,
    y: 204,
    hasWaystone: true,
    labelSide: 'top',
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
    x: 590,
    y: 264,
    hasWaystone: true,
    hasHealing: true,
    labelSide: 'bottom',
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
    x: 682,
    y: 312,
    hasWaystone: true,
    mythic: 'Thalassor',
    labelSide: 'bottom',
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
    x: 646,
    y: 160,
    hasWaystone: true,
    mythic: 'Verdanox',
    labelSide: 'right',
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
    x: 582,
    y: 92,
    hasWaystone: true,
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
    x: 400,
    y: 64,
    hasWaystone: true,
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

const NODE_BY_ID = new Map(SOLARA_WORLD_NODES.map((n) => [n.id, n]));

const ROAD_PAIRS: Array<[MapId, MapId]> = [
  ['sunmeadow_village', 'route_1'],
  ['route_1', 'sunmeadow_orchard'],
  ['route_1', 'dewdrop_brook'],
  ['route_1', 'sunlit_clearing'],
  ['sunlit_clearing', 'glimmer_cavern'],
  ['sunlit_clearing', 'elder_grove'],
  ['sunlit_clearing', 'whispering_woods'],
  ['whispering_woods', 'millbrook_town'],
  ['millbrook_town', 'rustcanyon_trail'],
  ['rustcanyon_trail', 'bogveil_marsh'],
  ['bogveil_marsh', 'sunken_coast'],
  ['sunken_coast', 'frostspire_pass'],
  ['frostspire_pass', 'cinderpeak_wastes'],
  ['cinderpeak_wastes', 'astral_summit'],
];

const SolaraRouteTrails: React.FC<{ thin?: boolean }> = ({ thin = false }) => (
  <g strokeLinecap="round" strokeLinejoin="round" fill="none">
    {ROAD_PAIRS.map(([aId, bId]) => {
      const a = NODE_BY_ID.get(aId);
      const b = NODE_BY_ID.get(bId);
      if (!a || !b) return null;
      return (
        <g key={`${aId}-${bId}`}>
          <line
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke="#0f172a"
            strokeOpacity={0.55}
            strokeWidth={thin ? 7 : 5}
          />
          <line
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke="#fef3c7"
            strokeOpacity={0.85}
            strokeWidth={thin ? 3.5 : 2.2}
            strokeDasharray={thin ? '8 6' : '5 5'}
          />
        </g>
      );
    })}
  </g>
);

interface MiniMapWidgetProps {
  currentMap: MapId;
  visitedMaps: MapId[];
  unlockedWaystones?: MapId[];
  onExpand: () => void;
}

/** Ultra-compact corner Mini-Map (just ~72x52px!) — tap to expand full-screen Solara Region Map */
export const MiniMapWidget: React.FC<MiniMapWidgetProps> = ({
  currentMap,
  unlockedWaystones = [],
  onExpand,
}) => {
  const activeId = resolveOverworldMapId(currentMap);
  const currentNode = SOLARA_WORLD_NODES.find((n) => n.id === activeId);
  const waystoneSet = new Set(unlockedWaystones);

  return (
    <button
      type="button"
      onClick={() => {
        sfx.blip();
        onExpand();
      }}
      title={`Open Solara World Map (${currentNode?.label ?? 'Solara'})`}
      className="group absolute top-2.5 right-2.5 z-20 w-[74px] h-[52px] rounded-lg bg-slate-950/90 border-2 border-amber-200/80 hover:border-cyan-300 shadow-[0_4px_14px_rgba(0,0,0,0.72)] overflow-hidden transition transform hover:scale-105 cursor-pointer"
    >
      <svg viewBox="0 0 800 450" className="w-full h-full block">
        <image
          href="/sprites/world-map-solara.jpg?v=hd1"
          x="0"
          y="0"
          width="800"
          height="450"
          preserveAspectRatio="xMidYMid slice"
        />
        <SolaraRouteTrails thin />
        {SOLARA_WORLD_NODES.map((node) => {
          const isHere = node.id === activeId;
          const isAttuned = !!node.hasWaystone && waystoneSet.has(node.id);
          return (
            <g key={node.id}>
              {isHere && (
                <circle cx={node.x} cy={node.y} r={46} fill="#ef4444" opacity="0.55" />
              )}
              <circle
                cx={node.x}
                cy={node.y}
                r={isHere ? 28 : isAttuned ? 19 : 12}
                fill={isHere ? '#facc15' : isAttuned ? '#38bdf8' : '#e2e8f0'}
                stroke={isHere ? '#dc2626' : '#0f172a'}
                strokeWidth={isHere ? 10 : 5}
              />
            </g>
          );
        })}
      </svg>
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
  visitedMaps: MapId[];
  unlockedWaystones: MapId[];
  starterChosen: boolean;
  onTravel: (mapId: MapId) => void;
}

export const WorldMapModal: React.FC<WorldMapModalProps> = ({
  open,
  onClose,
  currentMap,
  visitedMaps,
  unlockedWaystones,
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

  const waystoneSet = new Set(unlockedWaystones);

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
              Discover &amp; approach glowing <span className="text-cyan-300 font-bold">Waystone Obelisks</span> in towns &amp; hubs to unlock Fast Travel ({attunedCount}/{totalWaystones} attuned)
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
        {/* Painted High-Detail Solara Continent Map */}
        <div className="relative flex-1 min-h-[260px] rounded-2xl border-2 border-amber-300/60 shadow-[0_0_40px_rgba(0,0,0,0.8)] overflow-hidden bg-[#13324b]">
          {/* Map Legend Overlay */}
          <div className="absolute top-2.5 left-2.5 z-10 flex flex-wrap items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-950/82 border border-amber-300/35 text-[10px] font-bold text-slate-200 backdrop-blur-sm pointer-events-none">
            <span className="inline-flex items-center gap-1 text-cyan-300">
              <span className="inline-block w-2.5 h-2.5 rotate-45 bg-cyan-400 border border-white" />
              Attuned Waystone
            </span>
            <span className="inline-flex items-center gap-1 text-slate-400">
              <span className="inline-block w-2.5 h-2.5 rotate-45 bg-slate-600 border border-slate-300" />
              Dormant Waystone
            </span>
            <span className="inline-flex items-center gap-1 text-amber-200">
              <span className="inline-block w-2 h-2 rounded-full bg-amber-200 border border-slate-900" />
              Trail / Side Area
            </span>
          </div>

          <svg viewBox="0 0 800 450" className="w-full h-full block select-none">
            <defs>
              <filter id="waystoneGlow" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Full-detail painted Solara continent artwork */}
            <image
              href="/sprites/world-map-solara.jpg?v=hd1"
              x="0"
              y="0"
              width="800"
              height="450"
              preserveAspectRatio="xMidYMid slice"
            />

            {/* Connecting Adventure Trails */}
            <SolaraRouteTrails />

            {/* Interactive Zone & Waystone Pins */}
            {SOLARA_WORLD_NODES.map((node) => {
              const isHere = node.id === activeId;
              const isSelected = node.id === selectedId;
              const isVisited = visitedSet.has(node.id);
              const isWaystone = !!node.hasWaystone;
              const isAttuned = isWaystone && waystoneSet.has(node.id);

              const lx =
                node.labelSide === 'right'
                  ? node.x + 20
                  : node.labelSide === 'left'
                    ? node.x - 20
                    : node.x;
              const ly =
                node.labelSide === 'top'
                  ? node.y - 19
                  : node.labelSide === 'bottom'
                    ? node.y + 26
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
                  {/* Selection Ring */}
                  {isSelected && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isWaystone ? 20 : 14}
                      fill="none"
                      stroke="#fbbf24"
                      strokeWidth="3"
                      strokeDasharray="5 3"
                    />
                  )}

                  {/* Waystone Obelisk Diamond Marker vs Standard Trail Pin */}
                  {isWaystone ? (
                    <g filter={isAttuned ? 'url(#waystoneGlow)' : undefined}>
                      {isAttuned && (
                        <circle cx={node.x} cy={node.y} r="15" fill="#38bdf8" opacity="0.28" />
                      )}
                      <polygon
                        points={`${node.x},${node.y - 13} ${node.x + 11},${node.y} ${node.x},${node.y + 13} ${node.x - 11},${node.y}`}
                        fill={isAttuned ? '#38bdf8' : '#475569'}
                        stroke={isSelected ? '#fde047' : isAttuned ? '#e0f2fe' : '#cbd5e1'}
                        strokeWidth={isSelected ? 3 : 2.2}
                      />
                      <polygon
                        points={`${node.x},${node.y - 6} ${node.x + 5},${node.y} ${node.x},${node.y + 6} ${node.x - 5},${node.y}`}
                        fill={isAttuned ? '#f0f9ff' : '#94a3b8'}
                      />
                    </g>
                  ) : (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="7.5"
                      fill={isVisited ? '#fef3c7' : '#cbd5e1'}
                      stroke={isSelected ? '#f59e0b' : '#1e293b'}
                      strokeWidth={isSelected ? 3 : 2.2}
                    />
                  )}

                  {/* Player Location Reticle */}
                  {isHere && (
                    <g>
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r="19"
                        fill="none"
                        stroke="#f97316"
                        strokeWidth="3"
                        strokeDasharray="8 6"
                      />
                      <circle cx={node.x} cy={node.y - 17} r="5.5" fill="#ef4444" stroke="#ffffff" strokeWidth="1.8" />
                    </g>
                  )}

                  {/* Crisp High-Contrast Map Label */}
                  <g transform={`translate(${lx}, ${ly})`}>
                    <text
                      textAnchor={anchor}
                      fontSize={isWaystone ? '12.5' : '11'}
                      fontWeight="900"
                      stroke="#09111d"
                      strokeWidth="4"
                      paintOrder="stroke"
                      fill={
                        isHere || isSelected
                          ? '#fef08a'
                          : isAttuned
                            ? '#7dd3fc'
                            : '#f8fafc'
                      }
                    >
                      {node.shortName}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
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

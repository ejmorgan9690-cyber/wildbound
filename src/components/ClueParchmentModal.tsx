import React, { useEffect, useState } from 'react';
import { Compass, Eye, EyeOff, ScrollText, X } from 'lucide-react';
import { CLUE_SCROLLS, type ClueMapSceneId } from '../shared/clues';
import { MAPS, TILES } from '../game/maps';
import type { MapId } from '../shared/types';

interface ClueParchmentModalProps {
  clueId: string | null;
  onClose: () => void;
}

interface ClueMapTarget {
  mapId: MapId;
  targetX: number;
  targetY: number;
  regionStamp: string;
  landmarkCallouts?: Array<{ dx: number; dy: number; text: string }>;
}

const CLUE_MAP_TARGETS: Record<ClueMapSceneId, ClueMapTarget> = {
  village_pond: {
    mapId: 'sunmeadow_village',
    targetX: 22,
    targetY: 19,
    regionStamp: 'Sunmeadow Pond',
    landmarkCallouts: [
      { dx: -4, dy: -3, text: 'Timber Bridge' },
      { dx: -9, dy: -2, text: 'Cottage Row' },
    ],
  },
  orchard_pond: {
    mapId: 'sunmeadow_orchard',
    targetX: 4,
    targetY: 15,
    regionStamp: 'Blossom Orchard',
    landmarkCallouts: [
      { dx: 0, dy: -3, text: 'Garden Pond' },
      { dx: 7, dy: -3, text: 'Petal Court' },
    ],
  },
  cavern_lake: {
    mapId: 'glimmer_cavern',
    targetX: 3,
    targetY: 12,
    regionStamp: 'Glimmerstone Cavern',
    landmarkCallouts: [
      { dx: 2, dy: -4, text: 'Crystal Lake' },
    ],
  },
  elder_vault: {
    mapId: 'elder_grove',
    targetX: 22,
    targetY: 8,
    regionStamp: 'Elder Moss Hollow',
    landmarkCallouts: [
      { dx: -6, dy: 2, text: 'Moss Shrine' },
      { dx: 0, dy: 4, text: 'Spring Pond' },
    ],
  },
  elder_relay: {
    mapId: 'elder_grove',
    targetX: 10,
    targetY: 10,
    regionStamp: 'Elder Moss Hollow',
    landmarkCallouts: [
      { dx: 4, dy: 1, text: 'Waystone Shrine' },
    ],
  },
  coast_crate: {
    mapId: 'sunken_coast',
    targetX: 4,
    targetY: 13,
    regionStamp: 'Sunken Coast',
    landmarkCallouts: [
      { dx: 3, dy: -2, text: 'West Pier' },
      { dx: 1, dy: 4, text: 'Tide Shallows' },
    ],
  },
};

const VIEW_W = 19;
const VIEW_H = 13;
const CELL = 21;

function renderCartographyTile(tile: number | undefined, px: number, py: number, key: string, tx: number, ty: number) {
  if (tile === undefined) {
    return <rect key={key} x={px} y={py} width={CELL} height={CELL} fill="#c2a372" opacity={0.42} />;
  }
  const hash = (tx * 73 + ty * 37) % 7;
  switch (tile) {
    case TILES.WATER_A:
    case TILES.WATER_B:
      return (
        <g key={key}>
          <rect x={px} y={py} width={CELL} height={CELL} fill="#4d8da6" fillOpacity={0.62} />
          <path
            d={`M ${px + 3} ${py + 7 + (hash % 3)} Q ${px + 10} ${py + 4 + (hash % 3)} ${px + 18} ${py + 7 + (hash % 3)} M ${px + 4} ${py + 15} Q ${px + 11} ${py + 12} ${px + 17} ${py + 15}`}
            stroke="#e0f2fe"
            strokeWidth={1.05}
            fill="none"
            opacity={0.76}
          />
        </g>
      );
    case TILES.LAVA_A:
    case TILES.LAVA_B:
      return (
        <g key={key}>
          <rect x={px} y={py} width={CELL} height={CELL} fill="#b91c1c" fillOpacity={0.78} />
          <path
            d={`M ${px + 3} ${py + 11} Q ${px + 10} ${py + 7} ${px + 18} ${py + 11}`}
            stroke="#fde047"
            strokeWidth={1.3}
            fill="none"
          />
        </g>
      );
    case TILES.TREE:
    case TILES.PINE:
      return (
        <g key={key}>
          <rect x={px} y={py} width={CELL} height={CELL} fill="#bba073" fillOpacity={0.22} />
          {tile === TILES.PINE ? (
            <g>
              <polygon
                points={`${px + 10.5},${py + 2} ${px + 18.5},${py + 18} ${px + 2.5},${py + 18}`}
                fill="#3b5d34"
                fillOpacity={0.86}
                stroke="#1f341b"
                strokeWidth={1.1}
              />
              <line x1={px + 10.5} y1={py + 4} x2={px + 10.5} y2={py + 16} stroke="#1f341b" strokeWidth={0.75} opacity={0.55} />
            </g>
          ) : (
            <g>
              <ellipse cx={px + 11} cy={py + 12.5} rx={8.2} ry={6.8} fill="#3d5729" fillOpacity={0.35} />
              <circle
                cx={px + 10.5}
                cy={py + 10}
                r={7.5}
                fill={hash === 0 ? '#a86578' : '#52733a'}
                fillOpacity={0.84}
                stroke="#293d1c"
                strokeWidth={1.15}
              />
              <path
                d={`M ${px + 6} ${py + 8} Q ${px + 10} ${py + 5} ${px + 14} ${py + 8}`}
                stroke="#d9e8c5"
                strokeWidth={0.85}
                fill="none"
                opacity={0.45}
              />
            </g>
          )}
        </g>
      );
    case TILES.ROCK:
    case TILES.CLIFF:
      return (
        <g key={key}>
          <path
            d={`M ${px + 3} ${py + 16} L ${px + 6} ${py + 6} L ${px + 14} ${py + 5} L ${px + 18} ${py + 15} Z`}
            fill="#665e54"
            fillOpacity={0.85}
            stroke="#2c2620"
            strokeWidth={1.15}
          />
          <line x1={px + 7} y1={py + 8} x2={px + 12} y2={py + 13} stroke="#2c2620" strokeWidth={0.8} opacity={0.6} />
        </g>
      );
    case TILES.DIRT:
    case TILES.BEACH_SAND:
      return (
        <g key={key}>
          <rect
            x={px}
            y={py}
            width={CELL}
            height={CELL}
            fill={tile === TILES.BEACH_SAND ? '#ebd59f' : '#c6a26d'}
            fillOpacity={0.62}
          />
          {hash % 3 === 0 && (
            <circle cx={px + 6 + hash} cy={py + 10} r={1} fill="#78512a" opacity={0.4} />
          )}
        </g>
      );
    case TILES.COBBLE:
      return (
        <g key={key}>
          <rect x={px} y={py} width={CELL} height={CELL} fill="#b59b73" fillOpacity={0.68} />
          <rect x={px + 2.5} y={py + 3} width={7.5} height={6.5} rx={1.5} fill="none" stroke="#5d4224" strokeOpacity={0.42} strokeWidth={0.85} />
          <rect x={px + 11.5} y={py + 11} width={7} height={6.5} rx={1.5} fill="none" stroke="#5d4224" strokeOpacity={0.42} strokeWidth={0.85} />
        </g>
      );
    case TILES.BRIDGE:
      return (
        <g key={key}>
          <rect x={px} y={py} width={CELL} height={CELL} fill="#966838" fillOpacity={0.88} stroke="#4a2e13" strokeWidth={0.95} />
          <line x1={px} y1={py + 7} x2={px + CELL} y2={py + 7} stroke="#4a2e13" strokeWidth={0.9} />
          <line x1={px} y1={py + 14} x2={px + CELL} y2={py + 14} stroke="#4a2e13" strokeWidth={0.9} />
        </g>
      );
    case TILES.TALL_GRASS_A:
    case TILES.TALL_GRASS_B:
      return (
        <g key={key}>
          <rect x={px} y={py} width={CELL} height={CELL} fill="#91a862" fillOpacity={0.34} />
          <path
            d={`M ${px + 4} ${py + 17} l 2.5 -7 l 2.5 7 M ${px + 11} ${py + 17} l 2.5 -8 l 2.5 8 M ${px + 8} ${py + 10} l 2 -5.5 l 2 5.5`}
            stroke="#435d22"
            strokeWidth={1.1}
            fill="none"
            opacity={0.78}
          />
        </g>
      );
    case TILES.FENCE:
      return (
        <g key={key}>
          <line x1={px + 1} y1={py + 11} x2={px + CELL - 1} y2={py + 11} stroke="#5a3819" strokeWidth={2.2} />
          <rect x={px + 4} y={py + 6} width={3} height={11} fill="#764b22" />
          <rect x={px + 14} y={py + 6} width={3} height={11} fill="#764b22" />
        </g>
      );
    case TILES.ROOF_RED:
    case TILES.ROOF_BLUE:
    case TILES.ROOF_GREEN:
    case TILES.WALL_WIN:
    case TILES.DOOR:
      return (
        <g key={key}>
          <rect
            x={px + 0.5}
            y={py + 0.5}
            width={CELL - 1}
            height={CELL - 1}
            fill={
              tile === TILES.ROOF_RED
                ? '#9e3e2f'
                : tile === TILES.ROOF_BLUE
                  ? '#38638a'
                  : tile === TILES.ROOF_GREEN
                    ? '#3c754f'
                    : tile === TILES.DOOR
                      ? '#5a3518'
                      : '#d6bc8f'
            }
            fillOpacity={0.86}
            stroke="#442910"
            strokeWidth={1.0}
          />
          {(tile === TILES.ROOF_RED || tile === TILES.ROOF_BLUE || tile === TILES.ROOF_GREEN) && (
            <line x1={px + 2} y1={py + 10} x2={px + CELL - 2} y2={py + 10} stroke="#2b1808" strokeOpacity={0.32} strokeWidth={0.8} />
          )}
        </g>
      );
    case TILES.WAYSTONE:
      return (
        <g key={key}>
          <polygon
            points={`${px + 10.5},${py + 2} ${px + 16},${py + 18} ${px + 5},${py + 18}`}
            fill="#0284c7"
            stroke="#0f172a"
            strokeWidth={1.3}
          />
        </g>
      );
    case TILES.FLOWERS:
      return (
        <g key={key}>
          <circle cx={px + 6} cy={py + 8} r={2} fill="#e11d48" opacity={0.78} />
          <circle cx={px + 15} cy={py + 14} r={2} fill="#d97706" opacity={0.78} />
          <circle cx={px + 9} cy={py + 16} r={1.8} fill="#7c3aed" opacity={0.75} />
        </g>
      );
    case TILES.MOSS_FLOOR:
    case TILES.MARSH_FLOOR:
      return <rect key={key} x={px} y={py} width={CELL} height={CELL} fill="#6b7f4b" fillOpacity={0.32} />;
    case TILES.SNOW_FLOOR:
    case TILES.ICE_FLOOR:
      return (
        <rect
          key={key}
          x={px}
          y={py}
          width={CELL}
          height={CELL}
          fill={tile === TILES.ICE_FLOOR ? '#bae6fd' : '#f1f5f9'}
          fillOpacity={0.45}
        />
      );
    case TILES.VOLCANO_FLOOR:
    case TILES.ASTRAL_FLOOR:
      return <rect key={key} x={px} y={py} width={CELL} height={CELL} fill="#6b5248" fillOpacity={0.34} />;
    case TILES.WALL_INT:
      return (
        <g key={key}>
          <rect x={px} y={py} width={CELL} height={CELL} fill="#44403c" fillOpacity={0.82} />
          <path d={`M ${px + 3} ${py + 15} L ${px + 10} ${py + 5} L ${px + 18} ${py + 14}`} stroke="#292524" strokeWidth={1.1} fill="none" />
        </g>
      );
    case TILES.STAIRS:
      return (
        <g key={key}>
          <rect x={px} y={py} width={CELL} height={CELL} fill="#b59b73" fillOpacity={0.65} />
          <line x1={px + 2} y1={py + 6} x2={px + CELL - 2} y2={py + 6} stroke="#5d4224" strokeWidth={1.1} />
          <line x1={px + 2} y1={py + 12} x2={px + CELL - 2} y2={py + 12} stroke="#5d4224" strokeWidth={1.1} />
          <line x1={px + 2} y1={py + 18} x2={px + CELL - 2} y2={py + 18} stroke="#5d4224" strokeWidth={1.1} />
        </g>
      );
    default:
      return null;
  }
}

const RealMapParchmentSketch: React.FC<{ scene: ClueMapSceneId; waxColor: string }> = ({ scene, waxColor }) => {
  const cfg = CLUE_MAP_TARGETS[scene];
  const mapDef = MAPS[cfg.mapId];
  if (!mapDef) return null;

  const halfW = Math.floor(VIEW_W / 2);
  const halfH = Math.floor(VIEW_H / 2);
  const startX = Math.max(0, Math.min(mapDef.width - VIEW_W, cfg.targetX - halfW));
  const startY = Math.max(0, Math.min(mapDef.height - VIEW_H, cfg.targetY - halfH));

  const svgW = VIEW_W * CELL;
  const svgH = VIEW_H * CELL;
  const xPx = (cfg.targetX - startX) * CELL + CELL / 2;
  const yPx = (cfg.targetY - startY) * CELL + CELL / 2;

  return (
    <div className="relative rounded-2xl overflow-hidden border-[3px] border-[#7b5830] shadow-[inset_0_0_28px_rgba(68,42,16,0.38),0_12px_28px_rgba(0,0,0,0.45)] bg-[#e8d3a8]">
      <svg
        viewBox={`0 0 ${svgW} ${svgH}`}
        className="w-full h-auto block select-none"
        style={{ background: 'radial-gradient(circle at 48% 45%, #f5e6c5 0%, #e4ca98 70%, #cfa970 100%)' }}
      >
        <defs>
          <pattern id="cluePaperGrain" width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="5" cy="7" r="0.8" fill="#8b6233" opacity="0.12" />
            <circle cx="17" cy="19" r="0.9" fill="#6b451f" opacity="0.1" />
            <path d="M 0 12 Q 12 10 24 12" stroke="#7c5326" strokeWidth="0.4" opacity="0.08" fill="none" />
          </pattern>
        </defs>

        <rect width={svgW} height={svgH} fill="url(#cluePaperGrain)" />

        {/* Live terrain rendered straight from our real upgraded Solara zone grid! */}
        {Array.from({ length: VIEW_H }).map((_, dy) =>
          Array.from({ length: VIEW_W }).map((__, dx) => {
            const tx = startX + dx;
            const ty = startY + dy;
            const tile = mapDef.grid[ty]?.[tx];
            return renderCartographyTile(tile, dx * CELL, dy * CELL, `${tx}_${ty}`, tx, ty);
          }),
        )}

        {/* Double-inked medieval cartographer frame */}
        <rect x={6} y={6} width={svgW - 12} height={svgH - 12} fill="none" stroke="#5b3b18" strokeWidth={1.6} opacity={0.72} />
        <rect x={10} y={10} width={svgW - 20} height={svgH - 20} fill="none" stroke="#5b3b18" strokeWidth={0.8} strokeDasharray="5 3" opacity={0.55} />

        {/* Handwritten cartographer landmark labels */}
        {cfg.landmarkCallouts?.map((c, idx) => {
          const lx = Math.max(46, Math.min(svgW - 46, (cfg.targetX + c.dx - startX) * CELL + CELL / 2));
          const ly = Math.max(24, Math.min(svgH - 18, (cfg.targetY + c.dy - startY) * CELL + CELL / 2));
          return (
            <g key={idx}>
              <rect
                x={lx - 34}
                y={ly - 9}
                width={68}
                height={15}
                rx={4}
                fill="#f6e7c5"
                fillOpacity={0.84}
                stroke="#7a562d"
                strokeWidth={0.8}
              />
              <text
                x={lx}
                y={ly + 2}
                textAnchor="middle"
                fontSize={8.5}
                fontStyle="italic"
                fontWeight="700"
                fill="#4a2e11"
                fontFamily="Georgia, serif"
              >
                {c.text}
              </text>
            </g>
          );
        })}

        {/* Ornate Compass Rose in top-right corner */}
        <g transform={`translate(${svgW - 34}, 34)`}>
          <circle cx={0} cy={0} r={16} fill="#f4e3be" fillOpacity={0.88} stroke="#5a3918" strokeWidth={1.2} />
          <polygon points="0,-13 3.5,-2 0,0 -3.5,-2" fill="#991b1b" />
          <polygon points="0,13 3.5,2 0,0 -3.5,2" fill="#5a3918" />
          <polygon points="-13,0 -2,-3.5 0,0 -2,3.5" fill="#7c5326" />
          <polygon points="13,0 2,-3.5 0,0 2,3.5" fill="#7c5326" />
          <circle cx={0} cy={0} r={2} fill="#f4e3be" stroke="#45270b" strokeWidth={0.9} />
          <text x={0} y={-17.5} textAnchor="middle" fontSize={8} fontWeight="bold" fill="#45270b" fontFamily="Georgia, serif">
            N
          </text>
        </g>

        {/* Region Title Cartouche in bottom-left */}
        <g transform={`translate(16, ${svgH - 28})`}>
          <rect x={0} y={0} width={118} height={17} rx={3} fill="#f6e7c5" fillOpacity={0.9} stroke="#63401c" strokeWidth={1} />
          <text x={59} y={11.5} textAnchor="middle" fontSize={8.8} fontWeight="700" fill="#45270b" fontFamily="Georgia, serif">
            {cfg.regionStamp}
          </text>
        </g>

        {/* Hand-inked Crimson X marking the exact clue spot! */}
        <g transform={`translate(${xPx}, ${yPx})`}>
          <circle cx={0} cy={0} r={15} fill={waxColor} fillOpacity={0.18} stroke={waxColor} strokeWidth={1.6} strokeDasharray="3 2.5" />
          <path d="M -8 -8 L 8 8 M 8 -8 L -8 8" stroke="#fef3c7" strokeWidth={5.2} strokeLinecap="round" opacity={0.85} />
          <path d="M -8 -8 L 8 8 M 8 -8 L -8 8" stroke={waxColor} strokeWidth={3.1} strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
};

export const ClueParchmentModal: React.FC<ClueParchmentModalProps> = ({ clueId, onClose }) => {
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setShowHint(false);
  }, [clueId]);

  if (!clueId) return null;
  const clue = CLUE_SCROLLS[clueId];
  if (!clue) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-3xl border-[3px] border-amber-700/80 shadow-[0_24px_65px_rgba(0,0,0,0.72)] overflow-hidden"
        style={{
          background:
            'linear-gradient(155deg, #f7e9c7 0%, #ebd2a0 52%, #dfb97b 100%)',
        }}
      >
        {/* Header Bar */}
        <div className="px-5 py-3.5 border-b border-amber-900/20 flex items-center justify-between gap-3 bg-amber-950/5">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center shadow-md border-2 border-amber-100/70 shrink-0 text-amber-50"
              style={{ backgroundColor: clue.waxColor }}
            >
              {clue.kind === 'map' ? <Compass className="w-4 h-4" /> : <ScrollText className="w-4 h-4" />}
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-amber-900/75">
                {clue.subtitle}
              </div>
              <h3 className="text-base sm:text-lg font-display font-extrabold text-amber-950 leading-tight truncate">
                {clue.title}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-amber-950/10 hover:bg-amber-950/20 text-amber-950 flex items-center justify-center transition cursor-pointer shrink-0"
            aria-label="Close clue parchment"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Parchment Body */}
        <div className="p-5 space-y-4">
          {clue.kind === 'map' && clue.mapScene ? (
            <div className="space-y-2.5">
              <RealMapParchmentSketch scene={clue.mapScene} waxColor={clue.waxColor} />
              <div className="text-[11px] italic text-amber-950/80 text-center font-medium">
                Match the inked landmarks in Solara and inspect the spot marked with the crimson ✕.
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border-2 border-amber-900/25 bg-[#faf0d7]/80 px-5 py-5 shadow-inner space-y-2.5">
              {clue.riddleLines?.map((line, i) => (
                <p
                  key={i}
                  className="text-sm sm:text-base text-amber-950 font-serif italic leading-relaxed text-center"
                >
                  “{line}”
                </p>
              ))}
            </div>
          )}

          {/* Margin Note */}
          <div className="rounded-xl bg-amber-950/8 border border-amber-900/15 px-3.5 py-2.5 text-xs text-amber-950/90 leading-relaxed">
            {clue.marginNote}
          </div>

          {/* Optional Collapsible Nudge */}
          {showHint && (
            <div className="rounded-xl bg-amber-100/90 border border-amber-700/35 px-3.5 py-2.5 text-xs text-amber-950 leading-relaxed">
              <span className="font-extrabold text-amber-800 uppercase tracking-wider mr-1.5">
                Wayfarer Hint:
              </span>
              {clue.optionalHint}
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              onClick={() => setShowHint((h) => !h)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-950/10 hover:bg-amber-950/18 border border-amber-900/20 text-xs font-bold text-amber-950 transition cursor-pointer"
            >
              {showHint ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showHint ? 'Hide Hint' : 'Stuck? Peek at Hint'}
            </button>
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-amber-900 hover:bg-amber-800 text-amber-50 text-xs font-extrabold tracking-wide shadow-md transition cursor-pointer"
            >
              Fold Parchment
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

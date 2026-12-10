import React, { useEffect, useState } from 'react';
import { Compass, Eye, EyeOff, Shovel, Sparkles, Star, X } from 'lucide-react';
import { MAPS, TILES } from '../game/maps';
import { DIG_SPOT_BY_ID, TREASURE_TIER_META } from '../shared/treasureMaps';
import type { MapId, OwnedTreasureMap } from '../shared/types';

interface TreasureMapModalProps {
  mapItem: OwnedTreasureMap | null;
  hasShovel: boolean;
  currentMapId: MapId;
  onClose: () => void;
  onDigNow?: () => void;
}

const VIEW_W = 11; // odd so center is exact col 5
const VIEW_H = 9;  // odd so center is exact row 4
const CELL = 30;

function renderParchmentTile(tile: number | undefined, px: number, py: number, key: string) {
  if (tile === undefined) {
    return <rect key={key} x={px} y={py} width={CELL} height={CELL} fill="#c8ab7b" opacity={0.45} />;
  }
  switch (tile) {
    case TILES.WATER_A:
    case TILES.WATER_B:
      return (
        <g key={key}>
          <rect x={px} y={py} width={CELL} height={CELL} fill="#5c9ab5" fillOpacity={0.62} />
          <path
            d={`M ${px + 5} ${py + 12} Q ${px + 15} ${py + 8} ${px + 25} ${py + 12} M ${px + 6} ${py + 22} Q ${px + 15} ${py + 18} ${px + 24} ${py + 22}`}
            stroke="#e0f2fe"
            strokeWidth={1.1}
            fill="none"
            opacity={0.75}
          />
        </g>
      );
    case TILES.LAVA_A:
    case TILES.LAVA_B:
      return (
        <g key={key}>
          <rect x={px} y={py} width={CELL} height={CELL} fill="#b93829" fillOpacity={0.62} />
          <path
            d={`M ${px + 4} ${py + 14} Q ${px + 15} ${py + 10} ${px + 26} ${py + 14}`}
            stroke="#fde047"
            strokeWidth={1.2}
            fill="none"
            opacity={0.7}
          />
        </g>
      );
    case TILES.TREE:
    case TILES.PINE:
      return (
        <g key={key}>
          <rect x={px} y={py} width={CELL} height={CELL} fill="#d7be8f" fillOpacity={0.3} />
          {tile === TILES.PINE ? (
            <polygon
              points={`${px + 15},${py + 4} ${px + 25},${py + 24} ${px + 5},${py + 24}`}
              fill="#4d6e44"
              fillOpacity={0.78}
              stroke="#2f4728"
              strokeWidth={1.1}
            />
          ) : (
            <circle
              cx={px + 15}
              cy={py + 14}
              r={10}
              fill="#6a8a4f"
              fillOpacity={0.74}
              stroke="#3b5328"
              strokeWidth={1.2}
            />
          )}
        </g>
      );
    case TILES.ROCK:
      return (
        <g key={key}>
          <ellipse
            cx={px + 15}
            cy={py + 16}
            rx={11}
            ry={8.5}
            fill="#78716c"
            fillOpacity={0.78}
            stroke="#44403c"
            strokeWidth={1.2}
          />
        </g>
      );
    case TILES.DIRT:
    case TILES.BEACH_SAND:
      return (
        <rect
          key={key}
          x={px}
          y={py}
          width={CELL}
          height={CELL}
          fill={tile === TILES.BEACH_SAND ? '#ecd8a6' : '#c6a574'}
          fillOpacity={0.55}
        />
      );
    case TILES.COBBLE:
      return (
        <g key={key}>
          <rect x={px} y={py} width={CELL} height={CELL} fill="#b59d78" fillOpacity={0.62} />
          <rect
            x={px + 3}
            y={py + 4}
            width={11}
            height={9}
            rx={2}
            fill="none"
            stroke="#6b4c28"
            strokeOpacity={0.35}
            strokeWidth={0.9}
          />
          <rect
            x={px + 16}
            y={py + 15}
            width={10}
            height={9}
            rx={2}
            fill="none"
            stroke="#6b4c28"
            strokeOpacity={0.35}
            strokeWidth={0.9}
          />
        </g>
      );
    case TILES.BRIDGE:
      return (
        <g key={key}>
          <rect x={px} y={py} width={CELL} height={CELL} fill="#9c6f3e" fillOpacity={0.82} stroke="#5b3d1e" strokeWidth={0.9} />
          <line x1={px} y1={py + 10} x2={px + CELL} y2={py + 10} stroke="#5b3d1e" strokeWidth={1} />
          <line x1={px} y1={py + 20} x2={px + CELL} y2={py + 20} stroke="#5b3d1e" strokeWidth={1} />
        </g>
      );
    case TILES.TALL_GRASS_A:
    case TILES.TALL_GRASS_B:
      return (
        <g key={key}>
          <rect x={px} y={py} width={CELL} height={CELL} fill="#98ab6a" fillOpacity={0.32} />
          <path
            d={`M ${px + 7} ${py + 22} l 3 -9 l 3 9 M ${px + 15} ${py + 22} l 3 -10 l 3 10 M ${px + 11} ${py + 13} l 3 -7 l 3 7`}
            stroke="#4b6327"
            strokeWidth={1.25}
            fill="none"
            opacity={0.75}
          />
        </g>
      );
    case TILES.FENCE:
      return (
        <g key={key}>
          <line x1={px + 2} y1={py + 15} x2={px + CELL - 2} y2={py + 15} stroke="#5b3d1e" strokeWidth={2.5} />
          <rect x={px + 6} y={py + 8} width={4} height={14} fill="#785026" />
          <rect x={px + 20} y={py + 8} width={4} height={14} fill="#785026" />
        </g>
      );
    case TILES.ROOF_RED:
    case TILES.ROOF_BLUE:
    case TILES.ROOF_GREEN:
    case TILES.WALL_WIN:
    case TILES.DOOR:
      return (
        <rect
          key={key}
          x={px + 1}
          y={py + 1}
          width={CELL - 2}
          height={CELL - 2}
          fill={
            tile === TILES.ROOF_RED
              ? '#a84332'
              : tile === TILES.ROOF_BLUE
                ? '#3b6a94'
                : tile === TILES.ROOF_GREEN
                  ? '#3f7a52'
                  : tile === TILES.DOOR
                    ? '#5c381b'
                    : '#d6be93'
          }
          fillOpacity={0.82}
          stroke="#4a2f12"
          strokeWidth={1.1}
        />
      );
    case TILES.WAYSTONE:
      return (
        <g key={key}>
          <polygon
            points={`${px + 15},${py + 4} ${px + 22},${py + 24} ${px + 8},${py + 24}`}
            fill="#38bdf8"
            stroke="#1e3a5f"
            strokeWidth={1.4}
          />
        </g>
      );
    case TILES.FOUNTAIN:
      return (
        <circle
          key={key}
          cx={px + 15}
          cy={py + 15}
          r={10}
          fill="#67e8f9"
          fillOpacity={0.75}
          stroke="#0e7490"
          strokeWidth={1.4}
        />
      );
    case TILES.SIGN:
      return (
        <g key={key}>
          <rect x={px + 9} y={py + 7} width={12} height={9} fill="#8a5a2b" stroke="#452813" strokeWidth={1.1} />
          <line x1={px + 15} y1={py + 16} x2={px + 15} y2={py + 25} stroke="#452813" strokeWidth={2} />
        </g>
      );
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
          fillOpacity={0.48}
        />
      );
    case TILES.VOLCANO_FLOOR:
      return <rect key={key} x={px} y={py} width={CELL} height={CELL} fill="#6b4b43" fillOpacity={0.34} />;
    case TILES.ASTRAL_FLOOR:
      return <rect key={key} x={px} y={py} width={CELL} height={CELL} fill="#6d5c94" fillOpacity={0.28} />;
    case TILES.FLOWERS:
      return (
        <g key={key}>
          <circle cx={px + 10} cy={py + 11} r={2.2} fill="#e11d48" opacity={0.75} />
          <circle cx={px + 20} cy={py + 17} r={2.2} fill="#d97706" opacity={0.75} />
          <circle cx={px + 12} cy={py + 22} r={2} fill="#7c3aed" opacity={0.75} />
        </g>
      );
    default:
      return null;
  }
}

export const TreasureMapModal: React.FC<TreasureMapModalProps> = ({
  mapItem,
  hasShovel,
  currentMapId,
  onClose,
  onDigNow,
}) => {
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setShowHint(false);
  }, [mapItem?.uid]);

  if (!mapItem) return null;
  const spot = DIG_SPOT_BY_ID[mapItem.spotId];
  const meta = TREASURE_TIER_META[mapItem.tier];
  const gameMap = spot ? MAPS[spot.mapId] : undefined;
  if (!spot || !gameMap) return null;

  const halfW = Math.floor(VIEW_W / 2);
  const halfH = Math.floor(VIEW_H / 2);
  const svgW = VIEW_W * CELL;
  const svgH = VIEW_H * CELL;
  const centerPx = halfW * CELL + CELL / 2;
  const centerPy = halfH * CELL + CELL / 2;
  const inTargetZone = currentMapId === spot.mapId;

  return (
    <div
      className="fixed inset-0 z-[122] bg-slate-950/82 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl rounded-2xl shadow-[0_24px_64px_rgba(0,0,0,0.85)] overflow-hidden border-2 border-amber-700/70 bg-[#1a120b] text-amber-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-amber-900/60 flex items-center justify-between gap-3 bg-gradient-to-r from-[#261a10] via-[#312113] to-[#261a10]">
          <div className="flex items-center gap-2.5">
            <span
              className="w-9 h-9 rounded-full flex items-center justify-center text-amber-100 shadow-lg border-2 border-amber-200/50 shrink-0"
              style={{ backgroundColor: meta.waxColor }}
            >
              <Compass className="w-4 h-4" />
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300/90">
                  {meta.shortLabel}
                </span>
                <span className="flex items-center text-amber-400">
                  {Array.from({ length: meta.stars }).map((_, i) => (
                    <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                  ))}
                </span>
              </div>
              <h3 className="font-display font-extrabold text-base text-amber-100 leading-tight">
                {meta.name}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-amber-900/40 hover:bg-amber-800/60 text-amber-100 flex items-center justify-center transition cursor-pointer"
            aria-label="Close treasure map"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Crinkled Antique Parchment Map Body */}
        <div className="p-4 sm:p-5 space-y-3.5">
          <div className="relative rounded-xl overflow-hidden border border-amber-900/70 shadow-[0_12px_32px_rgba(0,0,0,0.7)] aspect-[4/3]">
            {/* Realistic crinkled, torn-edge folded antique parchment background */}
            <img
              src="/sprites/treasure-parchment.jpg?v=hd1"
              alt="Crinkled antique treasure parchment"
              className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
            />
            {/* Hand-inked map geometry blended directly into the crinkled parchment creases */}
            <div className="absolute inset-[12%] sm:inset-[11%] flex items-center justify-center">
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-full select-none mix-blend-multiply"
              >
              {/* Procedural Hand-Drawn Tiles from REAL Map Geometry! */}
              {Array.from({ length: VIEW_H }).map((_, row) =>
                Array.from({ length: VIEW_W }).map((__, col) => {
                  const gx = spot.x - halfW + col;
                  const gy = spot.y - halfH + row;
                  const tile =
                    gy >= 0 && gy < gameMap.height && gx >= 0 && gx < gameMap.width
                      ? gameMap.grid[gy][gx]
                      : undefined;
                  return renderParchmentTile(tile, col * CELL, row * CELL, `${col}_${row}`);
                }),
              )}

              {/* Subtle aged parchment ink frame */}
              <rect
                x={6}
                y={6}
                width={svgW - 12}
                height={svgH - 12}
                fill="none"
                stroke="#6b4c28"
                strokeWidth={1.5}
                strokeDasharray="6 3"
                opacity={0.65}
              />

              {/* Compass Rose */}
              <g transform={`translate(${svgW - 28}, 28)`} opacity={0.86}>
                <circle cx={0} cy={0} r={14} fill="#f5e6c3" fillOpacity={0.78} stroke="#5b3d1e" strokeWidth={1.1} />
                <polygon points="0,-11 3,-3 0,-5 -3,-3" fill="#b91c1c" />
                <polygon points="0,11 3,3 0,5 -3,3" fill="#5b3d1e" />
                <polygon points="-11,0 -3,-3 -5,0 -3,3" fill="#5b3d1e" />
                <polygon points="11,0 3,-3 5,0 3,3" fill="#5b3d1e" />
                <text x={0} y={-14} textAnchor="middle" fontSize={8.5} fontWeight="bold" fill="#5b3d1e" fontFamily="serif">
                  N
                </text>
              </g>

              {/* Hand-Inked Crimson X on the EXACT dig tile! */}
              <g transform={`translate(${centerPx}, ${centerPy})`}>
                <circle
                  cx={0}
                  cy={0}
                  r={14}
                  fill="#fef2f2"
                  fillOpacity={0.28}
                  stroke="#b91c1c"
                  strokeWidth={1.6}
                  strokeDasharray="3 2"
                />
                <path
                  d="M -9 -9 L 9 9 M 9 -9 L -9 9"
                  stroke="#b91c1c"
                  strokeWidth={3.6}
                  strokeLinecap="round"
                />
              </g>
            </svg>
            </div>
          </div>

          <div className="px-3.5 py-2.5 rounded-lg bg-amber-950/55 border border-amber-700/45 space-y-1">
            <p className="text-xs font-semibold text-amber-100 italic leading-relaxed">
              “{spot.regionClue}”
            </p>
            <p className="text-[11px] text-amber-200/85 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>Expected Hoard: {meta.lootSummary}</span>
            </p>
          </div>

          {!hasShovel && (
            <div className="px-3.5 py-2 rounded-lg bg-[#4a2f12] text-amber-100 text-xs leading-relaxed border border-amber-400/40">
              <strong className="text-amber-300">Tool Required:</strong> Stand on the exact crimson ✕ and use the{' '}
              <strong>Relic-Hunter’s Shovel</strong> — earned from <strong>Excavator Garrick</strong>’s expedition quest up in{' '}
              <strong>Frostspire Pass</strong>!
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold border border-[#7c5a2c]/50 bg-[#f7ebd0]/85 hover:bg-[#fbf4e4] text-[#5b3d1e] flex items-center gap-1.5 transition cursor-pointer"
            >
              {showHint ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showHint ? 'Hide Landmark Hint' : 'Landmark Hint'}
            </button>

            <div className="flex items-center gap-2">
              {hasShovel && inTargetZone && onDigNow && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onDigNow();
                  }}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white shadow flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Shovel className="w-3.5 h-3.5" /> Dig Here!
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-1.5 rounded-lg text-xs font-bold bg-[#5b3d1e] hover:bg-[#462d14] text-amber-100 shadow transition cursor-pointer"
              >
                Fold Map
              </button>
            </div>
          </div>

          {showHint && (
            <div className="px-3.5 py-2.5 rounded-lg bg-[#3b2610] text-amber-100 text-xs leading-relaxed border border-amber-400/40">
              <span className="font-bold text-amber-300">Landmark Note ({gameMap.name}): </span>
              {spot.landmarkNote}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

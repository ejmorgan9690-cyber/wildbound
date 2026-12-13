import React, { useEffect, useState } from 'react';
import { Compass, Eye, EyeOff, Shovel, Sparkles, Star, X } from 'lucide-react';
import { MAPS } from '../game/maps';
import { DIG_SPOT_BY_ID, TREASURE_TIER_META } from '../shared/treasureMaps';
import type { MapId, OwnedTreasureMap } from '../shared/types';
import { ParchmentMapCanvas } from './ParchmentMapCanvas';

interface TreasureMapModalProps {
  mapItem: OwnedTreasureMap | null;
  hasShovel: boolean;
  currentMapId: MapId;
  onClose: () => void;
  onDigNow?: () => void;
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

  const inTargetZone = currentMapId === spot.mapId;
  const ns = spot.y < gameMap.height * 0.36 ? 'North' : spot.y > gameMap.height * 0.64 ? 'South' : 'Central';
  const ew = spot.x < gameMap.width * 0.36 ? 'West' : spot.x > gameMap.width * 0.64 ? 'East' : '';
  const sectorLabel = ew ? `${ns}-${ew} Sector` : `${ns} Sector`;

  return (
    <div
      className="fixed inset-0 z-[122] bg-slate-950/82 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[92vh] flex flex-col rounded-2xl shadow-[0_24px_64px_rgba(0,0,0,0.85)] overflow-hidden border-2 border-amber-700/70 bg-[#1a120b] text-amber-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Pinned Header with clear Put Map Away button */}
        <div className="shrink-0 px-4 py-3 border-b border-amber-900/60 flex items-center justify-between gap-3 bg-gradient-to-r from-[#261a10] via-[#312113] to-[#261a10]">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="w-8 h-8 rounded-full flex items-center justify-center text-amber-100 shadow-lg border-2 border-amber-200/50 shrink-0"
              style={{ backgroundColor: meta.waxColor }}
            >
              <Compass className="w-4 h-4" />
            </span>
            <div className="min-w-0">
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
              <h3 className="font-display font-extrabold text-sm sm:text-base text-amber-100 leading-tight truncate">
                {meta.name} — {gameMap.name}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 px-3 py-1.5 rounded-lg bg-amber-800/70 hover:bg-amber-700 text-amber-50 text-xs font-bold flex items-center gap-1.5 border border-amber-400/40 transition cursor-pointer"
            aria-label="Put map away"
          >
            <X className="w-3.5 h-3.5" />
            <span>Put Away</span>
          </button>
        </div>

        {/* Scrollable Crinkled Antique Parchment Map Body */}
        <div className="p-3.5 sm:p-4 space-y-3 overflow-y-auto">
          <div className="relative rounded-xl overflow-hidden border border-amber-900/70 shadow-[0_12px_32px_rgba(0,0,0,0.7)] aspect-[16/11] max-h-[50vh] mx-auto w-full bg-[#e6cea0]">
            {/* Realistic crinkled, torn-edge folded antique parchment background */}
            <img
              src="/sprites/treasure-parchment.jpg?v=hd1"
              alt="Crinkled antique treasure parchment"
              className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
            />
            {/* Inked Region & Sector Banner so players immediately know where to look */}
            <div className="absolute top-2 left-1/2 -translate-x-1/2 z-10 px-3 py-0.5 rounded-full bg-[#3b2610]/85 border border-amber-300/50 text-[10px] font-bold tracking-wide text-amber-100 whitespace-nowrap shadow">
              {gameMap.name} · {sectorLabel}
            </div>
            {/* Hand-painted organic watercolor/ink cartography blended into the parchment */}
            <div className="absolute inset-[10%] sm:inset-[9%] flex items-center justify-center">
              <ParchmentMapCanvas
                mapId={spot.mapId}
                targetX={spot.x}
                targetY={spot.y}
                waxColor="#b91c1c"
                regionStamp={gameMap.name}
                viewW={17}
                viewH={13}
              />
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
              <strong className="text-amber-300">Tool Required:</strong> Stand on the exact crimson ✕ and use a sturdy{' '}
              <strong>Shovel</strong> to unearth the buried treasure chest!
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

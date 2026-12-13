import React, { useEffect, useState } from 'react';
import { Compass, Eye, EyeOff, ScrollText, X } from 'lucide-react';
import { CLUE_SCROLLS, type ClueMapSceneId } from '../shared/clues';
import type { MapId } from '../shared/types';
import { ParchmentMapCanvas, type ParchmentCallout } from './ParchmentMapCanvas';

interface ClueParchmentModalProps {
  clueId: string | null;
  onClose: () => void;
}

interface ClueMapTarget {
  mapId: MapId;
  targetX: number;
  targetY: number;
  regionStamp: string;
  landmarkCallouts?: ParchmentCallout[];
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
    landmarkCallouts: [{ dx: 2, dy: -4, text: 'Crystal Lake' }],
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
    landmarkCallouts: [{ dx: 4, dy: -1, text: 'Waystone Shrine' }],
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

export const ClueParchmentModal: React.FC<ClueParchmentModalProps> = ({ clueId, onClose }) => {
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setShowHint(false);
  }, [clueId]);

  if (!clueId) return null;
  const clue = CLUE_SCROLLS[clueId];
  if (!clue) return null;

  const mapCfg = clue.mapScene ? CLUE_MAP_TARGETS[clue.mapScene] : undefined;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/78 backdrop-blur-sm p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-3xl border-[3px] border-amber-700/80 shadow-[0_24px_65px_rgba(0,0,0,0.78)] overflow-hidden"
        style={{
          background: 'linear-gradient(155deg, #f7e9c7 0%, #ebd2a0 52%, #dfb97b 100%)',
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
        <div className="p-4 sm:p-5 space-y-3.5">
          {clue.kind === 'map' && mapCfg ? (
            <div className="space-y-2">
              <div className="relative rounded-2xl overflow-hidden border-[3px] border-[#6e4a24] shadow-[0_14px_34px_rgba(0,0,0,0.5)] aspect-[16/11] w-full bg-[#e6cea0]">
                {/* Authentic crinkled hand-aged parchment texture */}
                <img
                  src="/sprites/treasure-parchment.jpg?v=hd1"
                  alt="Aged parchment scroll"
                  className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
                />
                {/* Hand-painted organic watercolor/ink cartography blended seamlessly into the parchment */}
                <div className="absolute inset-[9%] sm:inset-[8.5%] flex items-center justify-center">
                  <ParchmentMapCanvas
                    mapId={mapCfg.mapId}
                    targetX={mapCfg.targetX}
                    targetY={mapCfg.targetY}
                    waxColor={clue.waxColor}
                    regionStamp={mapCfg.regionStamp}
                    callouts={mapCfg.landmarkCallouts}
                  />
                </div>
              </div>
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

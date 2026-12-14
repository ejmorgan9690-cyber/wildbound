import React, { useEffect, useRef, useState } from 'react';
import { Fish, Sparkles, Waves, X } from 'lucide-react';
import {
  FISHING_BAIT_DEFS,
  getBestFishingRod,
  type FishingBaitStats,
} from '../shared/fish';
import type { InventorySlot, MapId } from '../shared/types';
import { sfx } from '../game/sound';

interface FishingMinigameModalProps {
  open: boolean;
  mapId: MapId;
  zoneName: string;
  fishingLevel: number;
  inventory: InventorySlot[];
  activeBaitId: FishingBaitStats['id'];
  onChangeBait: (baitId: FishingBaitStats['id']) => void;
  onCatch: (usedBaitId: FishingBaitStats['id']) => void;
  onCancel: () => void;
}

const BAIT_ORDER: FishingBaitStats['id'][] = [
  'none',
  'river_worm',
  'honey_grub',
  'shimmer_lure',
  'aether_bait',
];

export const FishingMinigameModal: React.FC<FishingMinigameModalProps> = ({
  open,
  zoneName,
  fishingLevel,
  inventory,
  activeBaitId,
  onChangeBait,
  onCatch,
  onCancel,
}) => {
  const rod = getBestFishingRod(inventory);
  const baitQty = (id: FishingBaitStats['id']) =>
    id === 'none' ? 99 : inventory.find((s) => s.itemId === id)?.quantity ?? 0;

  // Ensure selected bait is still owned; otherwise fall back cleanly to Bare Hook
  const effectiveBaitId: FishingBaitStats['id'] =
    activeBaitId !== 'none' && baitQty(activeBaitId) <= 0 ? 'none' : activeBaitId;
  const activeBait = FISHING_BAIT_DEFS[effectiveBaitId];

  const [phase, setPhase] = useState<'waiting' | 'reeling' | 'caught'>('waiting');
  const [markerPos, setMarkerPos] = useState(50); // 0..100
  const [zoneCenter, setZoneCenter] = useState(50); // 0..100
  const [progress, setProgress] = useState(24); // Starts at 24% so reeling feels welcoming!
  const [inZone, setInZone] = useState(true);

  const holdingRef = useRef(false);
  const markerRef = useRef(50);
  const markerVelRef = useRef(0);
  const zoneCenterRef = useRef(50);
  const zoneTargetRef = useRef(62);
  const progressRef = useRef(24);
  const completedRef = useRef(false);

  // Base catch zone width is generous (34%), expanding up to ~50% with better rods!
  const zoneWidth = Math.min(54, Math.round(34 * (1 + rod.zoneWidthBonus)));

  // Reset & start gentle bite wait when opened
  useEffect(() => {
    if (!open) return;
    setPhase('waiting');
    markerRef.current = 50;
    markerVelRef.current = 0;
    zoneCenterRef.current = 50;
    zoneTargetRef.current = 35 + Math.random() * 30;
    progressRef.current = 24;
    completedRef.current = false;
    holdingRef.current = false;
    setMarkerPos(50);
    setZoneCenter(50);
    setProgress(24);
    setInZone(true);

    const biteDelay = 850 + Math.floor(Math.random() * 650);
    const t = window.setTimeout(() => {
      sfx.confirm();
      setPhase('reeling');
    }, biteDelay);
    return () => window.clearTimeout(t);
  }, [open]);

  // Keyboard SPACE / E / Enter hold-to-reel + Escape to cancel
  useEffect(() => {
    if (!open) return;
    const onDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
        return;
      }
      if (e.key === ' ' || e.key === 'Enter' || e.key.toLowerCase() === 'e') {
        e.preventDefault();
        holdingRef.current = true;
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter' || e.key.toLowerCase() === 'e') {
        holdingRef.current = false;
      }
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [open, onCancel]);

  // Smooth 60fps chill reel-in physics loop
  useEffect(() => {
    if (!open || phase !== 'reeling') return;
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      // Gentle marker physics: hold pulls right, release drifts softly left
      const accel = holdingRef.current ? 155 : -135;
      markerVelRef.current = Math.max(-52, Math.min(52, markerVelRef.current + accel * dt));
      // Smooth damping so it never feels twitchy or hard to control
      markerVelRef.current *= 0.92;
      markerRef.current = Math.max(4, Math.min(96, markerRef.current + markerVelRef.current * dt));
      if (markerRef.current <= 4 || markerRef.current >= 96) {
        markerVelRef.current *= 0.3;
      }

      // Gently drifting fish target zone (slow, predictable, easy to follow!)
      const halfW = zoneWidth / 2;
      const minCenter = halfW + 4;
      const maxCenter = 96 - halfW;
      const diff = zoneTargetRef.current - zoneCenterRef.current;
      if (Math.abs(diff) < 2.2) {
        zoneTargetRef.current = minCenter + Math.random() * Math.max(4, maxCenter - minCenter);
      } else {
        const driftSpeed = 16 + Math.min(8, fishingLevel * 0.9);
        zoneCenterRef.current += Math.sign(diff) * Math.min(Math.abs(diff), driftSpeed * dt);
      }

      const inside = Math.abs(markerRef.current - zoneCenterRef.current) <= halfW;
      if (inside) {
        progressRef.current = Math.min(100, progressRef.current + 33 * rod.reelSpeedMult * dt);
      } else {
        // Very forgiving slow drain so players never feel punished
        progressRef.current = Math.max(8, progressRef.current - 8.5 * dt);
      }

      setMarkerPos(markerRef.current);
      setZoneCenter(zoneCenterRef.current);
      setProgress(progressRef.current);
      setInZone(inside);

      if (progressRef.current >= 100 && !completedRef.current) {
        completedRef.current = true;
        setPhase('caught');
        sfx.pickup();
        window.setTimeout(() => {
          onCatch(effectiveBaitId);
        }, 260);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [open, phase, zoneWidth, fishingLevel, rod.reelSpeedMult, onCatch, effectiveBaitId]);

  if (!open) return null;

  const zoneLeft = Math.max(0, zoneCenter - zoneWidth / 2);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/55 backdrop-blur-[2px] p-3 sm:p-4 select-none">
      <div className="w-full max-w-md rounded-2xl bg-slate-950/95 border-2 border-sky-400/60 shadow-[0_20px_60px_rgba(0,0,0,0.85)] overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 bg-gradient-to-r from-sky-950/90 via-slate-900 to-indigo-950/80 border-b border-sky-500/30 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-sky-500/20 border border-sky-400/50 flex items-center justify-center shrink-0">
              <Waves className="w-4 h-4 text-sky-300" />
            </span>
            <div className="min-w-0">
              <div className="font-display font-extrabold text-xs sm:text-sm text-sky-100 truncate">
                {zoneName} · Fishing Lv.{fishingLevel}
              </div>
              <div className="text-[11px] font-semibold truncate" style={{ color: rod.accentHex }}>
                {rod.name}
                {rod.tier > 1 ? ` · Tier ${rod.tier} (+${Math.round(rod.zoneWidthBonus * 100)}% Zone)` : ''}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Release line"
            className="p-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-600/70 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3.5">
          {/* Quick Bait Selector Pills */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <span>Active Bait</span>
              <span style={{ color: activeBait.accentHex }}>{activeBait.tagline}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {BAIT_ORDER.map((bId) => {
                const def = FISHING_BAIT_DEFS[bId];
                const qty = baitQty(bId);
                const disabled = bId !== 'none' && qty <= 0;
                const selected = effectiveBaitId === bId;
                return (
                  <button
                    key={bId}
                    type="button"
                    disabled={disabled || phase === 'caught'}
                    onClick={() => {
                      sfx.blip();
                      onChangeBait(bId);
                    }}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                      selected
                        ? 'bg-sky-500/25 border-sky-300 text-white shadow'
                        : 'bg-slate-900/90 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {bId === 'none' ? 'Bare Hook' : `${def.name} (${qty})`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Minigame Meter */}
          {phase === 'waiting' ? (
            <div className="rounded-xl bg-sky-950/50 border border-sky-500/30 py-6 px-4 text-center space-y-2">
              <div className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-sky-500/20 border border-sky-400/50 animate-bounce">
                <Fish className="w-5 h-5 text-sky-300" />
              </div>
              <div className="font-display font-bold text-sm text-sky-100">
                Line cast... waiting for a bite!
              </div>
              <p className="text-[11px] text-slate-400">
                Get ready to hold <strong className="text-amber-300">SPACE</strong> or press &amp; hold{' '}
                <strong className="text-amber-300">REEL IN</strong> when the bobber dips.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Tension / Catch Zone Track */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className={inZone ? 'text-emerald-300' : 'text-amber-300'}>
                    {phase === 'caught'
                      ? '✦ Hooked & Reeled In! ✦'
                      : inZone
                        ? 'Smooth reeling — keep the bobber in the green!'
                        : 'Hold to pull right · Release to drift left'}
                  </span>
                  <span className="font-mono-num text-sky-200">{Math.round(progress)}%</span>
                </div>

                {/* Horizontal Water Bar */}
                <div className="relative h-10 rounded-xl bg-gradient-to-r from-sky-950 via-blue-950 to-sky-950 border-2 border-sky-400/50 overflow-hidden shadow-inner">
                  {/* Moving Green Catch Zone */}
                  <div
                    className={`absolute top-1 bottom-1 rounded-lg border-2 transition-colors ${
                      inZone
                        ? 'bg-emerald-400/35 border-emerald-300 shadow-[0_0_14px_rgba(52,211,153,0.45)]'
                        : 'bg-emerald-500/20 border-emerald-500/60'
                    }`}
                    style={{
                      left: `${zoneLeft}%`,
                      width: `${zoneWidth}%`,
                    }}
                  />

                  {/* Player Bobber Marker */}
                  <div
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-7 rounded-full border-2 border-white shadow-lg flex flex-col overflow-hidden"
                    style={{ left: `${markerPos}%` }}
                  >
                    <span className="flex-1 bg-rose-500" />
                    <span className="flex-1 bg-white" />
                  </div>
                </div>
              </div>

              {/* Reel-In Progress Bar */}
              <div className="h-2.5 rounded-full bg-slate-800 border border-slate-700 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 via-emerald-400 to-amber-300 transition-[width] duration-75"
                  style={{ width: `${Math.min(100, progress)}%` }}
                />
              </div>

              {/* Big Tactile Press-and-Hold Reel Button (works seamlessly on Mouse & Phone Touch!) */}
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  holdingRef.current = true;
                }}
                onPointerUp={() => {
                  holdingRef.current = false;
                }}
                onPointerLeave={() => {
                  holdingRef.current = false;
                }}
                onPointerCancel={() => {
                  holdingRef.current = false;
                }}
                disabled={phase === 'caught'}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-b from-sky-400 via-sky-500 to-blue-600 active:from-emerald-400 active:to-teal-600 text-slate-950 font-display font-extrabold text-sm tracking-wider shadow-lg flex items-center justify-center gap-2 cursor-pointer touch-none"
              >
                <Sparkles className="w-4 h-4" />
                {phase === 'caught' ? 'LANDING CATCH...' : 'HOLD TO REEL IN (OR HOLD SPACE)'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

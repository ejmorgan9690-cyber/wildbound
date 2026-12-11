import React, { useEffect, useState } from 'react';
import { ArrowRight, Sparkles, XCircle } from 'lucide-react';
import { ELEMENT_META } from '../shared/elements';
import { SPECIES } from '../shared/species';
import { sfx } from '../game/sound';
import type { BaseStats } from '../shared/types';

export interface EvolutionOverlayProps {
  displayName: string;
  fromSpeciesId: string;
  toSpeciesId: string;
  oldStats: BaseStats;
  newStats: BaseStats;
  learnedMoveNames: string[];
  allowCancel?: boolean;
  onComplete: (accepted: boolean) => void;
}

const STAT_LABELS: { key: keyof BaseStats; label: string }[] = [
  { key: 'hp', label: 'HP' },
  { key: 'atk', label: 'ATK' },
  { key: 'def', label: 'DEF' },
  { key: 'spi', label: 'SPI' },
  { key: 'res', label: 'RES' },
  { key: 'spd', label: 'SPD' },
];

export const EvolutionOverlay: React.FC<EvolutionOverlayProps> = ({
  displayName,
  fromSpeciesId,
  toSpeciesId,
  oldStats,
  newStats,
  learnedMoveNames,
  allowCancel = true,
  onComplete,
}) => {
  const fromSp = SPECIES[fromSpeciesId];
  const toSp = SPECIES[toSpeciesId];

  const [phase, setPhase] = useState<'morphing' | 'flash' | 'revealed' | 'cancelled'>('morphing');
  const [showNewSilhouette, setShowNewSilhouette] = useState(false);

  useEffect(() => {
    if (phase !== 'morphing') return;
    sfx.evolve();

    let cancelled = false;
    let step = 0;
    const delays = [380, 320, 260, 220, 170, 140, 110, 95, 85, 75, 70, 65];
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      if (cancelled) return;
      if (step >= delays.length) {
        setPhase('flash');
        return;
      }
      setShowNewSilhouette((prev) => !prev);
      const d = delays[step];
      step += 1;
      timer = setTimeout(tick, d);
    };

    timer = setTimeout(tick, 450);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [phase]);

  // Separate effect for the brief bright metamorphosis flash so changing phase never cancels its timeout!
  useEffect(() => {
    if (phase !== 'flash') return;
    const flashTimer = setTimeout(() => {
      sfx.captureSuccess();
      setPhase('revealed');
    }, 380);
    return () => clearTimeout(flashTimer);
  }, [phase]);

  if (!fromSp || !toSp) return null;

  const accent = toSp.accentColor || '#38bdf8';
  const activeSprite =
    phase === 'revealed'
      ? `/sprites/${toSp.spriteKey}.png`
      : phase === 'cancelled'
        ? `/sprites/${fromSp.spriteKey}.png`
        : showNewSilhouette
          ? `/sprites/${toSp.spriteKey}.png`
          : `/sprites/${fromSp.spriteKey}.png`;

  return (
    <div className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-6 bg-[radial-gradient(ellipse_at_center,#122645_0%,#050914_75%)]">
      {/* Radial Aether Flash */}
      {phase === 'flash' && (
        <div className="fixed inset-0 z-20 bg-white animate-pulse pointer-events-none" />
      )}

      <div className="relative z-10 w-full max-w-xl max-h-[94dvh] overflow-y-auto rounded-2xl border border-sky-400/40 bg-slate-950/85 backdrop-blur-xl p-5 sm:p-7 text-center shadow-[0_0_60px_rgba(56,189,248,0.25)]">
        {/* Top Tag */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/40 text-sky-200 text-[11px] font-bold uppercase tracking-widest mb-3">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          {phase === 'revealed'
            ? 'Evolution Complete!'
            : phase === 'cancelled'
              ? 'Evolution Halted'
              : 'Aether Metamorphosis'}
        </div>

        {/* Stage Showcase */}
        <div className="relative mx-auto w-52 h-52 sm:w-60 sm:h-60 flex items-center justify-center my-2">
          <div
            className="absolute inset-3 rounded-full blur-2xl opacity-55 transition-all duration-500"
            style={{
              background:
                phase === 'revealed'
                  ? `radial-gradient(circle, ${accent}cc 0%, transparent 70%)`
                  : 'radial-gradient(circle, rgba(125,211,252,0.85) 0%, transparent 70%)',
            }}
          />
          <img
            src={activeSprite}
            alt={phase === 'revealed' ? toSp.name : fromSp.name}
            className={`relative z-10 w-44 h-44 sm:w-52 sm:h-52 object-contain transition-all duration-200 ${
              phase === 'morphing'
                ? 'brightness-[8] contrast-125 scale-105 drop-shadow-[0_0_24px_rgba(125,211,252,0.95)]'
                : phase === 'revealed'
                  ? 'scale-105 drop-shadow-[0_10px_28px_rgba(0,0,0,0.65)]'
                  : 'drop-shadow-[0_8px_18px_rgba(0,0,0,0.6)]'
            }`}
          />
        </div>

        {/* Title & Narration */}
        {phase === 'morphing' || phase === 'flash' ? (
          <div className="mt-2">
            <h2 className="font-pixel text-sm sm:text-base text-white leading-relaxed">
              What?! {displayName} is evolving!
            </h2>
            <p className="text-xs text-sky-200/80 mt-2">
              Resonant Solara Aether is reshaping {fromSp.name}’s form...
            </p>
            {allowCancel && phase === 'morphing' && (
              <button
                type="button"
                onClick={() => setPhase('cancelled')}
                className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800/90 hover:bg-rose-950/80 border border-slate-600 hover:border-rose-400/60 text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
              >
                <XCircle className="w-4 h-4 text-rose-400" /> Cancel Evolution
              </button>
            )}
          </div>
        ) : phase === 'cancelled' ? (
          <div className="mt-2">
            <h2 className="font-pixel text-sm sm:text-base text-amber-200 leading-relaxed">
              Huh? {displayName} stopped evolving!
            </h2>
            <p className="text-xs text-slate-300 mt-2">
              {displayName} remained a {fromSp.name}. It can evolve again next time it levels up.
            </p>
            <button
              type="button"
              onClick={() => onComplete(false)}
              className="mt-5 px-6 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
            >
              Continue
            </button>
          </div>
        ) : (
          <div className="mt-2">
            <h2 className="font-pixel text-sm sm:text-base text-amber-300 leading-relaxed">
              {displayName} evolved into {toSp.name}!
            </h2>
            <p className="text-xs text-slate-300 mt-1">{toSp.title}</p>

            {/* Elements */}
            <div className="flex items-center justify-center gap-2 mt-2.5">
              {toSp.elements.map((el) => {
                const meta = ELEMENT_META[el];
                return (
                  <span
                    key={el}
                    className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide"
                    style={{
                      backgroundColor: `${meta.color}28`,
                      color: meta.color,
                      border: `1px solid ${meta.color}77`,
                    }}
                  >
                    {el}
                  </span>
                );
              })}
            </div>

            {/* Stat Gains Grid */}
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2 text-left">
              {STAT_LABELS.map(({ key, label }) => {
                const diff = newStats[key] - oldStats[key];
                return (
                  <div
                    key={key}
                    className="rounded-xl bg-slate-900/90 border border-slate-700/80 px-3 py-2 flex items-center justify-between"
                  >
                    <span className="text-[11px] font-bold text-slate-400">{label}</span>
                    <div className="flex items-center gap-1 text-xs font-mono">
                      <span className="text-slate-400">{oldStats[key]}</span>
                      <ArrowRight className="w-3 h-3 text-slate-500" />
                      <span className="text-white font-bold">{newStats[key]}</span>
                      {diff > 0 && (
                        <span className="text-emerald-400 font-bold text-[10px]">+{diff}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {learnedMoveNames.length > 0 && (
              <div className="mt-3 rounded-xl bg-amber-500/10 border border-amber-400/40 px-3 py-2 text-xs text-amber-200">
                ★ Learned new {learnedMoveNames.length > 1 ? 'moves' : 'move'}:{' '}
                <strong>{learnedMoveNames.join(', ')}</strong>!
              </div>
            )}

            <button
              type="button"
              onClick={() => onComplete(true)}
              className="mt-5 w-full sm:w-auto px-8 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-bold text-sm shadow-lg transition-all cursor-pointer"
            >
              Awesome! Continue
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

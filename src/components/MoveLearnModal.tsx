import React from 'react';
import { Sparkles, X, ArrowRightLeft } from 'lucide-react';
import { ELEMENT_META } from '../shared/elements';
import { MOVES } from '../shared/moves';
import { SPECIES } from '../shared/species';
import { getDisplayName } from '../shared/engine';
import type { WildkinInstance } from '../shared/types';

interface MoveLearnModalProps {
  wildkin: WildkinInstance;
  newMoveId: string;
  onReplace: (slotIndex: number) => void;
  onSkip: () => void;
}

export const MoveLearnModal: React.FC<MoveLearnModalProps> = ({
  wildkin,
  newMoveId,
  onReplace,
  onSkip,
}) => {
  const newMove = MOVES[newMoveId];
  const sp = SPECIES[wildkin.speciesId];
  if (!newMove || !sp) return null;

  const newMeta = ELEMENT_META[newMove.element];
  const name = getDisplayName(wildkin);

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-5 bg-slate-950/85 backdrop-blur-md">
      <div className="rpg-panel w-full max-w-xl max-h-[92dvh] overflow-y-auto rounded-2xl border border-amber-400/50 bg-slate-900/95 p-4 sm:p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center gap-3 pb-3 border-b border-slate-700/70">
          <div className="w-14 h-14 rounded-xl bg-slate-800/90 border border-slate-700 flex items-center justify-center shrink-0">
            <img
              src={`/sprites/${sp.spriteKey}.png`}
              alt={sp.name}
              className="w-12 h-12 object-contain drop-shadow"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
              <Sparkles className="w-3.5 h-3.5" /> New Move Unlocked!
            </div>
            <h2 className="text-base sm:text-lg font-bold text-white leading-tight truncate">
              {name} wants to learn <span style={{ color: newMeta.color }}>{newMove.name}</span>!
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              {name} already knows 4 moves. Tap a move below to replace it, or skip learning.
            </p>
          </div>
        </div>

        {/* New Move Card */}
        <div
          className="mt-4 rounded-xl p-3.5 border-2 bg-slate-950/80"
          style={{ borderColor: `${newMeta.color}99` }}
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <span
                className="px-2 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide"
                style={{ backgroundColor: `${newMeta.color}28`, color: newMeta.color, border: `1px solid ${newMeta.color}66` }}
              >
                {newMove.element}
              </span>
              <span className="font-bold text-white text-sm sm:text-base">{newMove.name}</span>
              <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-medium">
                {newMove.category}
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-200 font-mono">
              <span>PWR <strong>{newMove.power > 0 ? newMove.power : '—'}</strong></span>
              <span>ACC <strong>{newMove.accuracy}%</strong></span>
              <span>USES <strong>{newMove.maxUses}</strong></span>
            </div>
          </div>
          <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{newMove.description}</p>
        </div>

        {/* Current 4 Moves */}
        <div className="mt-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            <ArrowRightLeft className="w-3.5 h-3.5" /> Choose a move to replace
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {wildkin.moves.map((slot, idx) => {
              const m = MOVES[slot.moveId];
              if (!m) return null;
              const meta = ELEMENT_META[m.element];
              return (
                <button
                  key={`${slot.moveId}-${idx}`}
                  type="button"
                  onClick={() => onReplace(idx)}
                  className="group text-left rounded-xl p-3 bg-slate-800/80 hover:bg-slate-700/90 active:scale-[0.98] border border-slate-700 hover:border-amber-400/70 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-white group-hover:text-amber-200 truncate">
                      {m.name}
                    </span>
                    <span
                      className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase shrink-0"
                      style={{ backgroundColor: `${meta.color}25`, color: meta.color }}
                    >
                      {m.element}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[11px] text-slate-300 font-mono mt-1">
                    <span>{m.category}</span>
                    <span>·</span>
                    <span>PWR {m.power > 0 ? m.power : '—'}</span>
                    <span>·</span>
                    <span>{slot.uses}/{slot.maxUses}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{m.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Skip button */}
        <div className="mt-4 pt-3 border-t border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onSkip}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" /> Don’t Learn {newMove.name}
          </button>
        </div>
      </div>
    </div>
  );
};

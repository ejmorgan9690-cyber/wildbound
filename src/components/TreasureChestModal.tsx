import React from 'react';
import { Coins, Sparkles, Star, Trophy } from 'lucide-react';
import { ITEMS } from '../shared/items';
import { TREASURE_TIER_META, type TreasureChestReward } from '../shared/treasureMaps';

interface TreasureChestModalProps {
  reward: (TreasureChestReward & { newDiggingLevel: number; leveledUp: boolean }) | null;
  onClose: () => void;
}

export const TreasureChestModal: React.FC<TreasureChestModalProps> = ({ reward, onClose }) => {
  if (!reward) return null;
  const meta = TREASURE_TIER_META[reward.tier];

  return (
    <div
      className="fixed inset-0 z-[125] bg-slate-950/82 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 shadow-2xl overflow-hidden"
        style={{ borderColor: meta.accentHex }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="px-5 py-4 border-b border-white/10 text-center space-y-1.5"
          style={{
            background: `radial-gradient(circle at 50% 0%, ${meta.waxColor}55, transparent 78%)`,
          }}
        >
          <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-950/75 border border-amber-400/40 text-[10px] font-bold uppercase tracking-widest text-amber-200">
            <Trophy className="w-3 h-3 text-amber-300" />
            {meta.shortLabel} Treasure Excavated!
          </div>
          <div className="flex items-center justify-center gap-1 pt-0.5">
            {Array.from({ length: meta.stars }).map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-300" />
            ))}
          </div>
          <h3 className="font-display font-extrabold text-xl text-white">
            Buried Treasure Chest!
          </h3>
          <p className="text-xs text-slate-300">Unearthed at {reward.spotName}</p>
        </div>

        <div className="p-5 space-y-4">
          {/* Gold payout */}
          <div className="p-3.5 rounded-xl bg-amber-500/15 border border-amber-400/45 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center text-amber-300">
                <Coins className="w-5 h-5" />
              </span>
              <div>
                <div className="text-[11px] text-amber-200/80 font-semibold">Buried Gold Found</div>
                <div className="text-lg font-extrabold font-mono-num text-amber-300">
                  +{reward.gold.toLocaleString()} Gold
                </div>
              </div>
            </div>
            <Sparkles className="w-5 h-5 text-amber-300" />
          </div>

          {/* Item drops */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Chest Contents
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              {reward.items.map((slot) => {
                const def = ITEMS[slot.itemId];
                return (
                  <div
                    key={slot.itemId}
                    className="px-3 py-2 rounded-xl bg-slate-950/85 border border-slate-800 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: def?.iconColor ?? '#fbbf24' }}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">
                          {def?.name ?? slot.itemId}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {def?.description}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-bold font-mono-num text-amber-300 shrink-0">
                      ×{slot.quantity}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Excavation Skill XP Banner */}
          <div
            className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center justify-between ${
              reward.leveledUp
                ? 'bg-emerald-500/20 border-emerald-400/55 text-emerald-200'
                : 'bg-slate-800/70 border-slate-700 text-slate-200'
            }`}
          >
            <span>
              {reward.leveledUp
                ? `★ Excavation Level Up! Now Lv.${reward.newDiggingLevel}!`
                : `Excavation Skill Lv.${reward.newDiggingLevel}`}
            </span>
            <span className="font-mono-num text-amber-300">+{reward.digXp} XP</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-lg transition cursor-pointer"
          >
            Claim Treasure
          </button>
        </div>
      </div>
    </div>
  );
};

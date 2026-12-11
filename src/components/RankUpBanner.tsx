import React from 'react';
import { Shield, Sparkles, X } from 'lucide-react';
import type { PlayerRankInfo } from '../shared/ranks';

interface RankUpBannerProps {
  rank: PlayerRankInfo | null;
  playerName: string;
  onDismiss: () => void;
}

export const RankUpBanner: React.FC<RankUpBannerProps> = ({ rank, playerName, onDismiss }) => {
  if (!rank) return null;

  return (
    <div
      className="fixed inset-x-0 top-16 z-[115] flex justify-center px-4 pointer-events-none"
      role="status"
      aria-live="polite"
    >
      <div
        className="pointer-events-auto relative w-full max-w-md rounded-2xl bg-slate-950/95 backdrop-blur-md shadow-2xl border-2 px-5 py-4 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300"
        style={{
          borderColor: rank.badgeColor,
          boxShadow: `0 12px 40px -10px ${rank.badgeColor}66`,
        }}
      >
        <div
          className="absolute inset-0 pointer-events-none opacity-25"
          style={{
            background: `radial-gradient(circle at 50% 0%, ${rank.badgeColor}, transparent 72%)`,
          }}
        />
        <button
          type="button"
          onClick={onDismiss}
          className="absolute top-2.5 right-2.5 w-7 h-7 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
          aria-label="Dismiss rank up banner"
        >
          <X className="w-3.5 h-3.5" />
        </button>

        <div className="relative flex items-start gap-3.5 pr-6">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border shadow-lg"
            style={{
              backgroundColor: rank.bgTint,
              borderColor: rank.borderColor,
              color: rank.badgeColor,
            }}
          >
            <Shield className="w-6 h-6" />
          </div>
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-amber-300">
              <Sparkles className="w-3 h-3 shrink-0" />
              Wildbound Order · Rank Ascended
            </div>
            <h3 className="font-display font-extrabold text-lg text-white leading-tight">
              {playerName}, You Are Now{' '}
              <span style={{ color: rank.badgeColor }}>{rank.title.toUpperCase()}</span>!
            </h3>
            <p className="text-xs text-slate-300 leading-snug">{rank.tagline}</p>
            <div className="pt-1 text-[11px] font-semibold text-emerald-300">
              Unlocked: {rank.unlockSummary}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

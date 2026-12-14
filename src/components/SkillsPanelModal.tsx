import React from 'react';
import { Sparkles, Lock, X } from 'lucide-react';
import { MAX_SKILL_LEVEL, skillXpForNextLevel } from '../shared/items';
import type { PlayerProgress } from '../shared/types';
import { hasAnyFishingRod } from '../shared/fish';

export type UnlockableSkillId = 'harvesting' | 'mining' | 'fishing';

interface SkillSlotMeta {
  id: string;
  name: string;
  icon: string;
  accentBorder: string;
  accentText: string;
  accentBar: string;
  unlocked: boolean;
  level: number;
  xp: number;
  unlockHint: string;
  summary: string;
}

export function buildTenSkillSlots(progress: PlayerProgress): SkillSlotMeta[] {
  const hasHarvest = Boolean(progress.hasHarvestingSkill);
  const hasMining = progress.inventory.some((s) => s.itemId === 'iron_pickaxe' && s.quantity > 0);
  const hasFishing = hasAnyFishingRod(progress.inventory);

  const core: SkillSlotMeta[] = [
    {
      id: 'harvesting',
      name: 'Harvesting',
      icon: '🍎',
      accentBorder: 'border-rose-400/50',
      accentText: 'text-rose-200',
      accentBar: 'bg-rose-400',
      unlocked: hasHarvest,
      level: progress.harvestingLevel ?? 1,
      xp: progress.harvestingXp ?? 0,
      unlockHint: 'Learn from Cidermaker Bramwell in Blossom Orchard',
      summary: 'Shake fruit trees & forage rare battle mushrooms across Solara.',
    },
    {
      id: 'mining',
      name: 'Mining',
      icon: '⛏',
      accentBorder: 'border-amber-400/50',
      accentText: 'text-amber-200',
      accentBar: 'bg-amber-400',
      unlocked: hasMining,
      level: progress.miningLevel ?? 1,
      xp: progress.miningXp ?? 0,
      unlockHint: 'Acquire a Pickaxe to uncover mineral veins',
      summary: 'Extract copper, iron, silver, quartz & rare Aetherite ores.',
    },
    {
      id: 'fishing',
      name: 'Fishing',
      icon: '🎣',
      accentBorder: 'border-sky-400/50',
      accentText: 'text-sky-200',
      accentBar: 'bg-sky-400',
      unlocked: hasFishing,
      level: progress.fishingLevel ?? 1,
      xp: progress.fishingXp ?? 0,
      unlockHint: 'Learn from Old Angler Finn at Dewdrop Brook',
      summary: 'Reel in trophy fish & aquatic Wildkins from lakes and rivers.',
    },
  ];

  // 7 reserved future skill slots to complete Solara's 10-skill release board
  const placeholders: SkillSlotMeta[] = Array.from({ length: 7 }, (_, i) => ({
    id: `future_skill_${i + 4}`,
    name: 'Undiscovered',
    icon: '✦',
    accentBorder: 'border-slate-700/60',
    accentText: 'text-slate-500',
    accentBar: 'bg-slate-600',
    unlocked: false,
    level: 0,
    xp: 0,
    unlockHint: 'Coming to Solara',
    summary: '',
  }));

  return [...core, ...placeholders];
}

export const SolaraSkillsGrid: React.FC<{
  progress: PlayerProgress;
  highlightSkillId?: UnlockableSkillId | null;
}> = ({ progress, highlightSkillId }) => {
  const slots = buildTenSkillSlots(progress);
  const totalLevel = slots.reduce((sum, s) => sum + (s.unlocked ? s.level : 0), 0);
  const unlockedCount = slots.filter((s) => s.unlocked).length;

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-1.5">
        {slots.map((slot) => {
          const isNew = highlightSkillId === slot.id;
          const nextXp = skillXpForNextLevel(Math.max(1, slot.level));
          const pct = slot.unlocked
            ? slot.level >= MAX_SKILL_LEVEL
              ? 100
              : Math.min(100, Math.round((slot.xp / nextXp) * 100))
            : 0;

          return (
            <div
              key={slot.id}
              title={slot.unlocked ? `${slot.name} · ${slot.xp}/${nextXp} XP` : slot.unlockHint}
              className={`relative rounded-xl px-2.5 py-1.5 border transition-all ${
                isNew
                  ? 'bg-gradient-to-br from-amber-500/30 via-yellow-500/20 to-slate-900 border-amber-300 shadow-[0_0_22px_rgba(251,191,36,0.55)] animate-pulse'
                  : slot.unlocked
                    ? `bg-slate-900/90 ${slot.accentBorder} shadow-inner`
                    : 'bg-slate-950/75 border-slate-800/80 opacity-65'
              }`}
            >
              {isNew && (
                <span className="absolute -top-2 right-2 px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[8px] font-black tracking-wider shadow">
                  NEW!
                </span>
              )}
              <div className="flex items-center justify-between gap-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs shrink-0 border ${
                      isNew
                        ? 'bg-amber-400/25 border-amber-300 text-amber-100'
                        : slot.unlocked
                          ? 'bg-slate-800/90 border-slate-600/70'
                          : 'bg-slate-900 border-slate-800 text-slate-600'
                    }`}
                  >
                    {slot.unlocked ? slot.icon : <Lock className="w-3 h-3 text-slate-600" />}
                  </span>
                  <div className="min-w-0">
                    <div
                      className={`text-[11px] font-bold truncate leading-tight ${
                        isNew ? 'text-amber-100' : slot.unlocked ? slot.accentText : 'text-slate-500'
                      }`}
                    >
                      {slot.unlocked ? slot.name : '???'}
                    </div>
                    {slot.unlocked && (
                      <div className="text-[9px] text-slate-400 font-mono-num leading-tight">
                        {slot.level >= MAX_SKILL_LEVEL ? 'MAXED' : `${slot.xp}/${nextXp} XP`}
                      </div>
                    )}
                  </div>
                </div>

                {/* Classic OSRS-inspired stacked Lv / 99 readout */}
                <div className="text-right font-mono-num leading-none shrink-0">
                  {slot.unlocked ? (
                    <div className="flex items-baseline gap-0.5">
                      <span className={`text-xs font-black ${isNew ? 'text-amber-200' : 'text-amber-300'}`}>
                        {slot.level}
                      </span>
                      <span className="text-[9px] text-slate-500">/</span>
                      <span className="text-[9px] text-slate-400">{MAX_SKILL_LEVEL}</span>
                    </div>
                  ) : (
                    <span className="text-[10px] text-slate-600 font-bold">— / {MAX_SKILL_LEVEL}</span>
                  )}
                </div>
              </div>

              {slot.unlocked && (
                <div className="mt-1 h-1 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full transition-all ${isNew ? 'bg-amber-300' : slot.accentBar}`}
                    style={{ width: `${Math.max(isNew ? 8 : 0, pct)}%` }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* OSRS-inspired Total Level Footer */}
      <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-slate-950/90 border border-amber-500/35 text-[11px]">
        <span className="text-slate-400 font-semibold">
          Skills Learned: <strong className="text-slate-200">{unlockedCount} / 10</strong>
        </span>
        <span className="font-mono-num font-bold text-amber-300">
          Total Level: {totalLevel}
        </span>
      </div>
    </div>
  );
};

export const SkillUnlockAchievementModal: React.FC<{
  skillId: UnlockableSkillId | null;
  progress: PlayerProgress;
  onClose: () => void;
}> = ({ skillId, progress, onClose }) => {
  if (!skillId) return null;

  const meta: Record<UnlockableSkillId, { name: string; icon: string; tagline: string }> = {
    harvesting: {
      name: 'Harvesting',
      icon: '🍎',
      tagline: 'You can now shake fruit trees and forage rare wild mushrooms across Solara!',
    },
    mining: {
      name: 'Mining',
      icon: '⛏',
      tagline: 'You can now mine mineral veins and uncover precious ores across Solara!',
    },
    fishing: {
      name: 'Fishing',
      icon: '🎣',
      tagline: 'You can now cast your line into lakes, rivers, and coasts across Solara!',
    },
  };
  const info = meta[skillId];

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md max-h-[92vh] overflow-y-auto rounded-2xl bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-amber-400/80 shadow-[0_0_50px_rgba(251,191,36,0.28)]">
        {/* Golden Achievement Header */}
        <div className="px-4 pt-3.5 pb-2.5 text-center bg-gradient-to-b from-amber-500/20 to-transparent border-b border-amber-400/25">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/60 text-amber-200 text-[9px] font-black tracking-[0.2em] uppercase mb-2">
            <Sparkles className="w-3 h-3" /> New Skill Unlocked <Sparkles className="w-3 h-3" />
          </div>
          <div className="flex items-center justify-center gap-2.5">
            <span className="w-10 h-10 rounded-xl bg-amber-400/20 border-2 border-amber-300 flex items-center justify-center text-xl shadow-lg">
              {info.icon}
            </span>
            <div className="text-left">
              <h2 className="text-lg font-black text-white tracking-wide leading-tight">{info.name}</h2>
              <div className="text-[11px] font-bold text-amber-300 font-mono-num">LEVEL 1 / 99</div>
            </div>
          </div>
          <p className="text-[11px] text-slate-300 mt-1.5 leading-snug">{info.tagline}</p>
        </div>

        {/* 10-Slot Solara Skill Grid with Newly Learned Skill Blinking */}
        <div className="p-3">
          <div className="text-[9px] font-bold uppercase tracking-widest text-amber-200/80 mb-1.5 text-center">
            Solara Skill Board
          </div>
          <SolaraSkillsGrid progress={progress} highlightSkillId={skillId} />

          <button
            type="button"
            onClick={onClose}
            className="mt-3 w-full py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-slate-950 font-black text-xs sm:text-sm tracking-wide shadow-lg cursor-pointer transition"
          >
            Continue Adventure
          </button>
        </div>
      </div>
    </div>
  );
};

export interface SkillLevelUpEvent {
  skillId: UnlockableSkillId;
  prevLevel: number;
  newLevel: number;
}

function getSkillLevelUnlockNote(skillId: UnlockableSkillId, level: number): string | null {
  if (skillId === 'harvesting') {
    if (level === 10) return 'You can now harvest Blossom Peach Trees!';
    if (level === 22) return 'You can now harvest Golden Pear Trees!';
    if (level === 38) return 'You can now harvest Twilight Sunfig Trees!';
    if (level === 55) return 'You can now harvest Radiant Starfruit Trees!';
    if (level === 8) return 'Rare Embercap Truffles can now be foraged from wild mushrooms!';
    if (level === 15) return 'Rare Focuscap Shrooms can now be foraged from wild mushrooms!';
    return 'Your fruit drop odds and foraging mastery have grown stronger!';
  }
  if (skillId === 'fishing') {
    if (level === 15) return 'You can now wield the Oak Rod from Bait & Tackle shops!';
    if (level === 35) return 'You can now wield the Silverline Rod!';
    if (level === 60) return 'You can now wield the Master Aether Rod!';
    return 'Your catch rate and reel control have improved!';
  }
  if (skillId === 'mining') {
    if (level === 10) return 'Higher chance to extract Iron & Silver ore veins!';
    if (level === 25) return 'Higher chance to uncover rare Quartz & Aetherite!';
    return 'Your pickaxe strikes yield richer mineral veins!';
  }
  return null;
}

export const SkillLevelUpModal: React.FC<{
  event: SkillLevelUpEvent | null;
  onClose: () => void;
}> = ({ event, onClose }) => {
  if (!event) return null;

  const meta: Record<
    UnlockableSkillId,
    { name: string; icon: string; badgeBg: string; ring: string; accent: string }
  > = {
    harvesting: {
      name: 'Harvesting',
      icon: '🍎',
      badgeBg: 'from-rose-500/30 via-amber-500/25 to-emerald-500/20',
      ring: 'border-rose-300 shadow-[0_0_28px_rgba(251,113,133,0.45)]',
      accent: 'text-rose-200',
    },
    mining: {
      name: 'Mining',
      icon: '⛏',
      badgeBg: 'from-amber-500/30 via-yellow-500/25 to-orange-500/20',
      ring: 'border-amber-300 shadow-[0_0_28px_rgba(251,191,36,0.45)]',
      accent: 'text-amber-200',
    },
    fishing: {
      name: 'Fishing',
      icon: '🎣',
      badgeBg: 'from-sky-500/30 via-cyan-500/25 to-blue-500/20',
      ring: 'border-sky-300 shadow-[0_0_28px_rgba(56,189,248,0.45)]',
      accent: 'text-sky-200',
    },
  };
  const info = meta[event.skillId];
  const unlockNote = getSkillLevelUnlockNote(event.skillId, event.newLevel);

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm rounded-2xl bg-gradient-to-b from-[#1a2234] via-[#121928] to-[#0b101b] border-2 border-amber-400/90 shadow-[0_0_60px_rgba(251,191,36,0.35)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top celebratory shimmer bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-amber-500 via-yellow-200 to-amber-500" />

        <div className={`px-5 pt-5 pb-4 text-center bg-gradient-to-b ${info.badgeBg} to-transparent`}>
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/70 text-amber-200 text-[10px] font-black tracking-[0.22em] uppercase mb-3">
            <Sparkles className="w-3 h-3" /> Level Up! <Sparkles className="w-3 h-3" />
          </div>

          <div className="flex flex-col items-center">
            <div
              className={`w-16 h-16 rounded-2xl bg-slate-900/90 border-2 ${info.ring} flex items-center justify-center text-3xl mb-3`}
            >
              {info.icon}
            </div>

            <h2 className="text-lg font-black text-white tracking-wide">
              Congratulations!
            </h2>
            <p className="text-xs text-slate-200 mt-1">
              You just advanced a <span className={`font-bold ${info.accent}`}>{info.name}</span> level!
            </p>

            {/* Big gilded level progression badge */}
            <div className="mt-3.5 inline-flex items-center gap-3 px-4 py-2 rounded-xl bg-slate-950/90 border border-amber-400/60 shadow-inner">
              <div className="text-center">
                <div className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">From</div>
                <div className="font-mono-num text-base font-bold text-slate-300">Lv.{event.prevLevel}</div>
              </div>
              <span className="text-amber-400 font-black text-lg">→</span>
              <div className="text-center">
                <div className="text-[9px] uppercase tracking-wider text-amber-300 font-bold">Now</div>
                <div className="font-mono-num text-2xl font-black text-amber-300 leading-none">
                  Lv.{event.newLevel}
                </div>
              </div>
            </div>

            {unlockNote && (
              <div className="mt-3 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-400/35 text-[11px] text-amber-100 leading-snug">
                ✦ {unlockNote}
              </div>
            )}
          </div>
        </div>

        <div className="px-5 pb-4 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-slate-950 font-black text-xs sm:text-sm tracking-wide shadow-lg cursor-pointer transition"
          >
            Continue
          </button>
          <div className="text-center text-[10px] text-slate-500 mt-1.5">
            Click anywhere outside to close
          </div>
        </div>
      </div>
    </div>
  );
};

export const SkillsPanelModal: React.FC<{
  open: boolean;
  onClose: () => void;
  progress: PlayerProgress;
}> = ({ open, onClose, progress }) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-slate-900 border border-amber-400/50 shadow-2xl">
        <div className="flex items-center justify-between px-4 py-3 bg-slate-950/80 border-b border-slate-800">
          <div>
            <h2 className="text-sm font-black tracking-wider text-amber-200 uppercase">
              ✦ Solara Skills
            </h2>
            <p className="text-[11px] text-slate-400">
              Master skills across the realm — each grows from Lv. 1 to 99.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4">
          <SolaraSkillsGrid progress={progress} />
        </div>
      </div>
    </div>
  );
};

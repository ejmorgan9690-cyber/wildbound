import React from 'react';
import {
  Award,
  Backpack,
  BookOpen,
  CheckCircle2,
  Clock,
  Gamepad2,
  LogOut,
  Map as MapIcon,
  Mic,
  MicOff,
  Music,
  Play,
  Save,
  ScrollText,
  Shield,
  Swords,
  Users,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { RpgDialog } from './RpgDialog';
import { MAPS } from '../game/maps';
import { sfx } from '../game/sound';
import { WILDBOUND_RANKS, getPlayerRank } from '../shared/ranks';
import { SPECIES_LIST } from '../shared/species';
import type { SaveSlotId } from '../shared/engine';
import type { PlayerProgress } from '../shared/types';

interface GameMenuModalProps {
  open: boolean;
  onClose: () => void;
  activeSlot: SaveSlotId;
  progress: PlayerProgress;
  lastSavedAt: string | null;
  showTouchPad: boolean;
  inBattle: boolean;
  onSaveNow: () => void;
  onOpenSection: (section: 'party' | 'bag' | 'codex' | 'worldmap' | 'quests') => void;
  onToggleSound: () => void;
  onChangeOverworldMusicVolume: (vol: number) => void;
  onToggleOverworldMusicMute: () => void;
  onChangeBattleMusicVolume: (vol: number) => void;
  onToggleBattleMusicMute: () => void;
  onChangeVoiceVolume: (vol: number) => void;
  onToggleVoiceMute: () => void;
  onToggleExpShare: () => void;
  onToggleTouchPad: () => void;
  onExitToTitle: () => void;
}

function formatPlayTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return `${String(hrs).padStart(2, '0')}:${String(remMins).padStart(2, '0')}`;
}

export const GameMenuModal: React.FC<GameMenuModalProps> = ({
  open,
  onClose,
  activeSlot,
  progress,
  lastSavedAt,
  showTouchPad,
  inBattle,
  onSaveNow,
  onOpenSection,
  onToggleSound,
  onChangeOverworldMusicVolume,
  onToggleOverworldMusicMute,
  onChangeBattleMusicVolume,
  onToggleBattleMusicMute,
  onChangeVoiceVolume,
  onToggleVoiceMute,
  onToggleExpShare,
  onToggleTouchPad,
  onExitToTitle,
}) => {
  const mapName = MAPS[progress.mapId]?.name ?? 'Sunmeadow Village';
  const rank = getPlayerRank(progress);

  return (
    <RpgDialog
      open={open}
      onClose={onClose}
      title="GAME MENU"
      subtitle={`Save Slot ${activeSlot} · ${mapName} · ${rank.title}`}
    >
      <div className="space-y-4">
        {/* Active Save & Autosave Status Banner */}
        <div className="rounded-xl bg-slate-900/90 border border-slate-700/80 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-amber-400/20 border border-amber-400/40 text-amber-300 font-display font-bold text-[10px] tracking-wider">
                SLOT {activeSlot}
              </span>
              <span className="text-sm font-bold text-white">{mapName}</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300 font-mono-num">
              <span className="inline-flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-amber-300" /> {progress.sigils.length}/9
              </span>
              <span className="inline-flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5 text-sky-300" /> {progress.caughtSpecies.length}/{SPECIES_LIST.length}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" /> {formatPlayTime(progress.playTimeSeconds)}
              </span>
            </div>
          </div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[11px] font-semibold self-start sm:self-center">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>Auto-Save On{lastSavedAt ? ` · ${lastSavedAt}` : ''}</span>
          </div>
        </div>

        {/* Wildbound Order Rank Crest Card */}
        <div
          className="rounded-xl p-3.5 border space-y-2"
          style={{ backgroundColor: rank.bgTint, borderColor: rank.borderColor }}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="w-9 h-9 rounded-lg flex items-center justify-center border shrink-0 bg-slate-950/75"
                style={{ borderColor: rank.borderColor, color: rank.badgeColor }}
              >
                <Shield className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-widest text-slate-300">
                  The Wildbound Order · Standing
                </div>
                <div className="font-display font-extrabold text-sm text-white flex items-center gap-2">
                  <span>{progress.playerName || 'Initiate'}</span>
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-950/75 border"
                    style={{ color: rank.badgeColor, borderColor: rank.borderColor }}
                  >
                    {rank.title}
                  </span>
                </div>
              </div>
            </div>
            <span className="font-mono-num text-[11px] font-bold text-slate-200 shrink-0">
              Rank {rank.tier}/6
            </span>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {WILDBOUND_RANKS.map((r) => (
              <div
                key={r.id}
                title={r.title}
                className="h-1.5 rounded-full transition-all"
                style={{
                  backgroundColor: r.tier <= rank.tier ? rank.badgeColor : 'rgba(15, 23, 42, 0.65)',
                }}
              />
            ))}
          </div>
          <p className="text-[11px] text-slate-200/90 leading-snug">
            <span className="font-semibold text-white">Next Milestone: </span>
            {rank.nextMilestoneHint}
          </p>
        </div>

        {/* Primary Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              sfx.confirm();
              onClose();
            }}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 hover:from-amber-200 hover:to-orange-400 text-slate-950 font-display font-extrabold text-sm tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer"
          >
            <Play className="w-4 h-4 fill-slate-950" /> RESUME GAME
          </button>

          <button
            type="button"
            onClick={() => {
              onSaveNow();
            }}
            className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-display font-bold text-sm tracking-wider flex items-center justify-center gap-2 shadow cursor-pointer"
          >
            <Save className="w-4 h-4" /> SAVE NOW
          </button>
        </div>

        {/* Quick Game Panels */}
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Field Gear
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={inBattle}
              onClick={() => {
                sfx.blip();
                onOpenSection('party');
              }}
              className="py-2.5 px-3 rounded-xl bg-slate-800/90 hover:bg-slate-700 disabled:opacity-40 border border-slate-700 text-xs font-bold text-white flex items-center gap-2 cursor-pointer"
            >
              <Users className="w-4 h-4 text-emerald-400" /> Party ({progress.party.length}/6)
            </button>
            <button
              type="button"
              disabled={inBattle}
              onClick={() => {
                sfx.blip();
                onOpenSection('bag');
              }}
              className="py-2.5 px-3 rounded-xl bg-slate-800/90 hover:bg-slate-700 disabled:opacity-40 border border-slate-700 text-xs font-bold text-white flex items-center gap-2 cursor-pointer"
            >
              <Backpack className="w-4 h-4 text-amber-400" /> Bag & Prisms
            </button>
            <button
              type="button"
              disabled={inBattle}
              onClick={() => {
                sfx.blip();
                onOpenSection('codex');
              }}
              className="py-2.5 px-3 rounded-xl bg-slate-800/90 hover:bg-slate-700 disabled:opacity-40 border border-slate-700 text-xs font-bold text-white flex items-center gap-2 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-sky-400" /> Field Codex
            </button>
            <button
              type="button"
              disabled={inBattle}
              onClick={() => {
                sfx.blip();
                onOpenSection('worldmap');
              }}
              className="py-2.5 px-3 rounded-xl bg-slate-800/90 hover:bg-slate-700 disabled:opacity-40 border border-slate-700 text-xs font-bold text-white flex items-center gap-2 cursor-pointer"
            >
              <MapIcon className="w-4 h-4 text-indigo-400" /> World Map
            </button>
            <button
              type="button"
              disabled={inBattle}
              onClick={() => {
                sfx.blip();
                onOpenSection('quests');
              }}
              className="col-span-2 py-2.5 px-3 rounded-xl bg-amber-950/50 hover:bg-amber-900/60 disabled:opacity-40 border border-amber-500/45 text-xs font-bold text-amber-100 flex items-center justify-between cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <ScrollText className="w-4 h-4 text-amber-300" /> Wildbound Chronicle &amp; Quests
              </span>
              <span className="text-[11px] font-mono-num text-amber-300">
                {progress.activeQuests.filter((id) => !progress.completedQuests.includes(id)).length} Active · {progress.keyItems.length} Relics
              </span>
            </button>
          </div>
        </div>

        {/* Settings */}
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Audio &amp; Gameplay Settings
          </div>
          <div className="space-y-2">
            {/* Overworld Background Music Volume & Mute */}
            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-700/80 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-100">
                <span className="flex items-center gap-2">
                  <Music className={`w-4 h-4 ${progress.overworldMusicMuted ? 'text-slate-500' : 'text-sky-400'}`} />
                  Overworld Music
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono-num text-[11px] text-slate-300 w-9 text-right">
                    {progress.overworldMusicMuted ? '0%' : `${Math.round(progress.overworldMusicVolume * 100)}%`}
                  </span>
                  <button
                    type="button"
                    onClick={onToggleOverworldMusicMute}
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold cursor-pointer ${
                      progress.overworldMusicMuted
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-400/40'
                        : 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                    }`}
                  >
                    {progress.overworldMusicMuted ? 'MUTED' : 'ON'}
                  </button>
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={progress.overworldMusicMuted ? 0 : Math.round(progress.overworldMusicVolume * 100)}
                onChange={(e) => onChangeOverworldMusicVolume(Number(e.target.value) / 100)}
                aria-label="Overworld Music Volume"
                className="w-full accent-sky-400 cursor-pointer h-1.5"
              />
            </div>

            {/* Battle Music Volume & Mute */}
            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-700/80 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-100">
                <span className="flex items-center gap-2">
                  <Swords className={`w-4 h-4 ${progress.battleMusicMuted ? 'text-slate-500' : 'text-amber-400'}`} />
                  Battle Music
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono-num text-[11px] text-slate-300 w-9 text-right">
                    {progress.battleMusicMuted ? '0%' : `${Math.round(progress.battleMusicVolume * 100)}%`}
                  </span>
                  <button
                    type="button"
                    onClick={onToggleBattleMusicMute}
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold cursor-pointer ${
                      progress.battleMusicMuted
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-400/40'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                    }`}
                  >
                    {progress.battleMusicMuted ? 'MUTED' : 'ON'}
                  </button>
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={progress.battleMusicMuted ? 0 : Math.round(progress.battleMusicVolume * 100)}
                onChange={(e) => onChangeBattleMusicVolume(Number(e.target.value) / 100)}
                aria-label="Battle Music Volume"
                className="w-full accent-amber-400 cursor-pointer h-1.5"
              />
            </div>

            {/* Character Voices Volume & Mute */}
            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-700/80 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-100">
                <span className="flex items-center gap-2">
                  {progress.voiceMuted ? (
                    <MicOff className="w-4 h-4 text-slate-500" />
                  ) : (
                    <Mic className="w-4 h-4 text-violet-400" />
                  )}
                  Character Voices
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono-num text-[11px] text-slate-300 w-9 text-right">
                    {progress.voiceMuted ? '0%' : `${Math.round(progress.voiceVolume * 100)}%`}
                  </span>
                  <button
                    type="button"
                    onClick={onToggleVoiceMute}
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold cursor-pointer ${
                      progress.voiceMuted
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-400/40'
                        : 'bg-violet-500/20 text-violet-300 border border-violet-400/40'
                    }`}
                  >
                    {progress.voiceMuted ? 'MUTED' : 'ON'}
                  </button>
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={progress.voiceMuted ? 0 : Math.round(progress.voiceVolume * 100)}
                onChange={(e) => onChangeVoiceVolume(Number(e.target.value) / 100)}
                aria-label="Character Voices Volume"
                className="w-full accent-violet-400 cursor-pointer h-1.5"
              />
            </div>

            <button
              type="button"
              onClick={onToggleSound}
              className="w-full py-2.5 px-3.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 flex items-center justify-between text-xs font-semibold text-slate-100 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                {progress.soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-500" />
                )}
                Sound Effects
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  progress.soundEnabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 text-slate-400'
                }`}
              >
                {progress.soundEnabled ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleExpShare}
              className="w-full py-2.5 px-3.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 flex items-center justify-between text-xs font-semibold text-slate-100 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-300" />
                Party EXP Share
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  progress.expShareEnabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 text-slate-400'
                }`}
              >
                {progress.expShareEnabled ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleTouchPad}
              className="w-full py-2.5 px-3.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 flex items-center justify-between text-xs font-semibold text-slate-100 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Gamepad2 className="w-4 h-4 text-sky-400" />
                On-Screen Touch Controls
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  showTouchPad ? 'bg-sky-500/20 text-sky-300' : 'bg-slate-700 text-slate-400'
                }`}
              >
                {showTouchPad ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>
        </div>

        {/* Exit to Title Screen */}
        <div className="pt-2 border-t border-slate-700/70">
          <button
            type="button"
            onClick={() => {
              sfx.confirm();
              onExitToTitle();
            }}
            className="w-full py-3 px-4 rounded-xl bg-rose-950/75 hover:bg-rose-900/90 border border-rose-500/50 text-rose-100 font-display font-bold text-xs sm:text-sm tracking-wider flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <LogOut className="w-4 h-4" /> SAVE &amp; EXIT TO TITLE SCREEN
          </button>
        </div>
      </div>
    </RpgDialog>
  );
};

import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  BookOpen,
  Clock,
  Play,
  Plus,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { MAPS } from '../game/maps';
import { sfx } from '../game/sound';
import { SAVE_SLOT_IDS, type SaveSlotId } from '../shared/engine';
import { SPECIES, SPECIES_LIST } from '../shared/species';
import type { PlayerProgress } from '../shared/types';

interface TitleScreenProps {
  slots: Record<SaveSlotId, PlayerProgress | null>;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onRequestPcFullscreen?: () => void;
  onContinueSlot: (slot: SaveSlotId) => void;
  onNewGameSlot: (slot: SaveSlotId) => void;
  onDeleteSlot: (slot: SaveSlotId) => void;
}

function formatPlayTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return `${String(hrs).padStart(2, '0')}:${String(remMins).padStart(2, '0')}`;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  slots,
  soundEnabled,
  onToggleSound,
  onRequestPcFullscreen,
  onContinueSlot,
  onNewGameSlot,
  onDeleteSlot,
}) => {
  const [view, setView] = useState<'main' | 'continue' | 'new_game'>('main');
  const [confirmOverwrite, setConfirmOverwrite] = useState<SaveSlotId | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<SaveSlotId | null>(null);

  const occupiedSlots = SAVE_SLOT_IDS.filter((id) => slots[id] !== null);
  const hasAnySave = occupiedSlots.length > 0;
  const allSlotsFull = occupiedSlots.length === SAVE_SLOT_IDS.length;

  const handleNewGameClick = () => {
    onRequestPcFullscreen?.();
    sfx.confirm();
    setConfirmOverwrite(null);
    setConfirmDelete(null);
    setView('new_game');
  };

  const handleContinueClick = () => {
    onRequestPcFullscreen?.();
    sfx.confirm();
    setConfirmOverwrite(null);
    setConfirmDelete(null);
    setView('continue');
  };

  return (
    <div className="relative min-h-[100dvh] w-full overflow-hidden flex flex-col justify-between select-none bg-[#070d17]">
      {/* Ambient Softly Blurred Dusk Backdrop (fills any extra vertical space seamlessly) */}
      <img
        src="/sprites/title-keyart.jpg?v=hd3"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center blur-2xl scale-110 opacity-50 pointer-events-none"
      />

      {/* Full Uncropped 16:9 Key Art Poster (shows 100% of Blazeling, Finspark, Bramblet, Wayfarer & Solara!) */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none pb-20 sm:pb-16 pt-12 sm:pt-8">
        <img
          src="/sprites/title-keyart.jpg?v=hd3"
          alt="Wildbound — Chronicles of Solara"
          className="w-full h-full object-contain drop-shadow-[0_12px_40px_rgba(0,0,0,0.75)]"
        />
      </div>

      {/* Subtle top & bottom gradient scrims for crisp logo & menu readability without darkening the center art */}
      <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-slate-950/85 via-slate-950/35 to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-slate-950/92 via-slate-950/50 to-transparent pointer-events-none" />

      {/* Top Bar: Sound Toggle */}
      <div className="relative z-10 flex items-center justify-end px-4 sm:px-7 pt-[calc(0.9rem+env(safe-area-inset-top))]">
        <button
          type="button"
          onClick={() => {
            onToggleSound();
          }}
          aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
          className="p-2.5 rounded-full bg-slate-950/60 hover:bg-slate-900/80 border border-white/15 text-slate-100 backdrop-blur-md transition cursor-pointer"
        >
          {soundEnabled ? <Volume2 className="w-4 h-4 text-sky-300" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
        </button>
      </div>

      {/* High-Craft Sculpted Fantasy RPG Title Logo */}
      <div className="relative z-10 flex flex-col items-center text-center px-4 mt-2 sm:mt-6">
        {/* Luminous Aether Prism Crest */}
        <svg
          viewBox="0 0 64 40"
          className="w-12 h-8 sm:w-14 sm:h-9 mb-1 drop-shadow-[0_0_14px_rgba(56,189,248,0.85)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="crestGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
            <linearGradient id="crestGem" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#e0f2fe" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
          </defs>
          <path d="M6 22 L22 14 L22 26 Z" fill="url(#crestGold)" opacity="0.9" />
          <path d="M58 22 L42 14 L42 26 Z" fill="url(#crestGold)" opacity="0.9" />
          <polygon points="32,4 42,20 32,36 22,20" fill="url(#crestGem)" stroke="#fef3c7" strokeWidth="1.8" />
          <polygon points="32,9 37,20 32,31 27,20" fill="#ffffff" opacity="0.35" />
        </svg>

        <h1
          className="font-display font-black text-5xl sm:text-7xl md:text-[5.25rem] leading-none tracking-[0.14em] text-transparent bg-clip-text bg-gradient-to-b from-[#fffbeb] via-[#fcd34d] to-[#d97706]"
          style={{
            filter:
              'drop-shadow(0 3px 0 rgba(45, 22, 4, 0.95)) drop-shadow(0 10px 26px rgba(0, 0, 0, 0.85))',
          }}
        >
          WILDBOUND
        </h1>

        <div className="mt-2.5 flex items-center gap-3 sm:gap-4">
          <span className="h-[1.5px] w-10 sm:w-20 bg-gradient-to-r from-transparent via-amber-300/80 to-sky-300" />
          <p
            className="font-display font-bold text-xs sm:text-base text-sky-100 tracking-[0.34em] uppercase"
            style={{
              textShadow: '0 2px 12px rgba(2, 132, 199, 0.85), 0 2px 6px rgba(0, 0, 0, 0.95)',
            }}
          >
            CHRONICLES OF SOLARA
          </p>
          <span className="h-[1.5px] w-10 sm:w-20 bg-gradient-to-l from-transparent via-amber-300/80 to-sky-300" />
        </div>
      </div>

      {/* Bottom Interactive Menu / 3-Slot Save Selector */}
      <div className="relative z-10 w-full max-w-xl mx-auto px-4 pb-[calc(1.1rem+env(safe-area-inset-bottom))] mt-auto pt-2">
        {view === 'main' ? (
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
            {hasAnySave && (
              <button
                type="button"
                onClick={handleContinueClick}
                className="w-full sm:w-56 py-3 px-6 rounded-xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 hover:from-amber-200 hover:to-orange-400 active:scale-[0.98] text-slate-950 font-display font-extrabold text-sm sm:text-base tracking-[0.16em] shadow-[0_10px_30px_rgba(245,158,11,0.45)] border border-amber-100/80 flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Play className="w-4 h-4 fill-slate-950" /> CONTINUE
              </button>
            )}
            <button
              type="button"
              onClick={handleNewGameClick}
              className={`w-full sm:w-56 py-3 px-6 rounded-xl font-display font-extrabold text-sm sm:text-base tracking-[0.16em] flex items-center justify-center gap-2 active:scale-[0.98] transition cursor-pointer ${
                hasAnySave
                  ? 'bg-slate-950/75 hover:bg-slate-900/90 text-white border border-white/25 backdrop-blur-md shadow-xl'
                  : 'bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 hover:from-amber-200 hover:to-orange-400 text-slate-950 shadow-[0_10px_30px_rgba(245,158,11,0.45)] border border-amber-100/80'
              }`}
            >
              <Plus className="w-5 h-5" /> NEW GAME
            </button>
          </div>
        ) : (
          <div className="rounded-2xl bg-slate-950/82 backdrop-blur-xl border border-white/15 p-4 sm:p-5 shadow-2xl">
            {/* Panel Header */}
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <div>
                <h2 className="font-display font-bold text-base sm:text-lg text-amber-300 tracking-[0.12em]">
                  {view === 'continue' ? 'SELECT SAVE FILE' : 'CHOOSE A SAVE SLOT'}
                </h2>
                {view === 'new_game' && allSlotsFull && (
                  <p className="text-xs text-amber-200/90 mt-1 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    All 3 save slots are full — choose a slot to overwrite.
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  sfx.blip();
                  setConfirmOverwrite(null);
                  setConfirmDelete(null);
                  setView('main');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-600/70 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
            </div>

            {/* 3 Save Slots */}
            <div className="space-y-2.5">
              {SAVE_SLOT_IDS.map((slotId) => {
                const data = slots[slotId];
                const lead = data?.party?.[0];
                const leadSp = lead ? SPECIES[lead.speciesId] : null;
                const mapName = data ? (MAPS[data.mapId]?.name ?? 'Sunmeadow Village') : '';
                const isOverwritePrompt = confirmOverwrite === slotId;
                const isDeletePrompt = confirmDelete === slotId;

                if (!data) {
                  const disabledInContinue = view === 'continue';
                  return (
                    <button
                      key={slotId}
                      type="button"
                      disabled={disabledInContinue}
                      onClick={() => {
                        sfx.confirm();
                        onNewGameSlot(slotId);
                      }}
                      className={`w-full rounded-xl p-3.5 border border-dashed flex items-center justify-between transition text-left ${
                        disabledInContinue
                          ? 'bg-slate-900/40 border-slate-700/60 text-slate-500 cursor-not-allowed'
                          : 'bg-slate-900/65 hover:bg-sky-950/60 border-sky-400/45 hover:border-sky-300 text-slate-100 cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-lg bg-slate-800/80 border border-slate-700 flex items-center justify-center font-display font-bold text-sm text-slate-400">
                          {slotId}
                        </div>
                        <div>
                          <div className="text-sm font-bold">Slot {slotId} · Empty</div>
                          <div className="text-xs text-slate-400">
                            {disabledInContinue ? 'No saved adventure' : 'Tap to begin a new adventure'}
                          </div>
                        </div>
                      </div>
                      {!disabledInContinue && (
                        <span className="px-3 py-1.5 rounded-lg bg-sky-500/20 border border-sky-400/50 text-sky-200 text-xs font-bold">
                          Start
                        </span>
                      )}
                    </button>
                  );
                }

                return (
                  <div
                    key={slotId}
                    className={`rounded-xl border p-3 transition ${
                      isOverwritePrompt || isDeletePrompt
                        ? 'bg-rose-950/55 border-rose-400/70'
                        : 'bg-slate-900/85 hover:bg-slate-800/95 border-slate-700/90 hover:border-amber-400/60'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {/* Clickable Main Row */}
                      <button
                        type="button"
                        onClick={() => {
                          if (view === 'continue') {
                            sfx.confirm();
                            onContinueSlot(slotId);
                          } else {
                            sfx.blip();
                            setConfirmDelete(null);
                            setConfirmOverwrite(slotId);
                          }
                        }}
                        className="flex-1 flex items-center gap-3 text-left min-w-0 cursor-pointer"
                      >
                        <div className="w-12 h-12 rounded-xl bg-slate-950/85 border border-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
                          <img
                            src={leadSp ? `/sprites/${leadSp.spriteKey}.png` : '/sprites/aether-prism.png'}
                            alt={leadSp ? leadSp.name : 'Aether Prism'}
                            className="w-10 h-10 object-contain drop-shadow"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-amber-400/20 border border-amber-400/40 text-amber-300 font-display font-bold text-[10px] tracking-wider">
                              SLOT {slotId}
                            </span>
                            <span className="font-bold text-sm text-white truncate">{mapName}</span>
                          </div>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-300 mt-1 font-mono-num">
                            <span className="inline-flex items-center gap-1">
                              <Award className="w-3 h-3 text-amber-300" /> {data.sigils.length}/9
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <BookOpen className="w-3 h-3 text-sky-300" /> {data.caughtSpecies.length}/{SPECIES_LIST.length}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3 text-slate-400" /> {formatPlayTime(data.playTimeSeconds)}
                            </span>
                            {lead && (
                              <span className="text-emerald-300 font-sans font-semibold">
                                {leadSp?.name} Lv.{lead.level}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>

                      {/* Delete Slot Icon */}
                      {view === 'continue' && !isDeletePrompt && (
                        <button
                          type="button"
                          title={`Delete Slot ${slotId}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            sfx.blip();
                            setConfirmOverwrite(null);
                            setConfirmDelete(slotId);
                          }}
                          className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/60 transition cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    {/* Inline Overwrite Confirmation */}
                    {isOverwritePrompt && (
                      <div className="mt-2.5 pt-2.5 border-t border-rose-400/30 flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs text-rose-200 font-semibold">
                          Overwrite Slot {slotId}? Previous save will be erased.
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmOverwrite(null)}
                            className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              sfx.confirm();
                              setConfirmOverwrite(null);
                              onNewGameSlot(slotId);
                            }}
                            className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
                          >
                            Overwrite & Start
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Inline Delete Confirmation */}
                    {isDeletePrompt && (
                      <div className="mt-2.5 pt-2.5 border-t border-rose-400/30 flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs text-rose-200 font-semibold">
                          Permanently delete Slot {slotId}?
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(null)}
                            className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              sfx.blip();
                              setConfirmDelete(null);
                              onDeleteSlot(slotId);
                            }}
                            className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
                          >
                            Delete Save
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

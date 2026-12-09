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
    sfx.confirm();
    setConfirmOverwrite(null);
    setConfirmDelete(null);
    setView('new_game');
  };

  const handleContinueClick = () => {
    sfx.confirm();
    setConfirmOverwrite(null);
    setConfirmDelete(null);
    setView('continue');
  };

  return (
    <div className="relative min-h-[100dvh] w-full overflow-hidden flex flex-col justify-between select-none bg-[#070d17]">
      {/* Full-Bleed Painted Key Art Poster */}
      <img
        src="/sprites/title-keyart.jpg"
        alt="Wildbound — Chronicles of Solara"
        className="absolute inset-0 w-full h-full object-cover object-center scale-[1.03]"
      />

      {/* Cinematic Atmospheric Vignettes for crisp logo & menu readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/65 via-slate-950/20 to-slate-950/85 pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_35%,rgba(5,10,18,0.72)_100%)] pointer-events-none" />

      {/* Top Bar: Sound Toggle & Edition Tag */}
      <div className="relative z-10 flex items-center justify-between px-4 sm:px-7 pt-[calc(0.9rem+env(safe-area-inset-top))]">
        <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-sky-200/80 drop-shadow">
          SOLARA EDITION
        </span>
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

      {/* Hero Title Emblem */}
      <div className="relative z-10 flex flex-col items-center text-center px-4 mt-4 sm:mt-8">
        <h1 className="font-pixel text-3xl sm:text-5xl md:text-6xl tracking-wider text-transparent bg-clip-text bg-gradient-to-b from-amber-100 via-amber-300 to-orange-500 drop-shadow-[0_6px_18px_rgba(0,0,0,0.85)]">
          WILDBOUND
        </h1>
        <div className="mt-3 flex items-center gap-3">
          <span className="h-[1px] w-8 sm:w-14 bg-gradient-to-r from-transparent to-sky-300/80" />
          <p className="font-pixel text-[10px] sm:text-xs text-sky-200 tracking-[0.28em] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
            CHRONICLES OF SOLARA
          </p>
          <span className="h-[1px] w-8 sm:w-14 bg-gradient-to-l from-transparent to-sky-300/80" />
        </div>
      </div>

      {/* Bottom Interactive Menu / 3-Slot Save Selector */}
      <div className="relative z-10 w-full max-w-xl mx-auto px-4 pb-[calc(1.75rem+env(safe-area-inset-bottom))] mt-auto pt-6">
        {view === 'main' ? (
          <div className="flex flex-col items-center gap-3">
            {hasAnySave && (
              <button
                type="button"
                onClick={handleContinueClick}
                className="w-full max-w-xs py-4 px-6 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 hover:from-amber-300 hover:to-orange-400 active:scale-[0.98] text-slate-950 font-pixel text-xs sm:text-sm tracking-wider shadow-[0_10px_30px_rgba(245,158,11,0.45)] border border-amber-200/70 flex items-center justify-center gap-2.5 transition cursor-pointer"
              >
                <Play className="w-4 h-4 fill-slate-950" /> CONTINUE
              </button>
            )}
            <button
              type="button"
              onClick={handleNewGameClick}
              className={`w-full max-w-xs py-3.5 px-6 rounded-xl font-pixel text-xs sm:text-sm tracking-wider flex items-center justify-center gap-2.5 active:scale-[0.98] transition cursor-pointer ${
                hasAnySave
                  ? 'bg-slate-950/75 hover:bg-slate-900/90 text-white border border-white/25 backdrop-blur-md shadow-xl'
                  : 'bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 shadow-[0_10px_30px_rgba(245,158,11,0.45)] border border-amber-200/70'
              }`}
            >
              <Plus className="w-4 h-4" /> NEW GAME
            </button>
          </div>
        ) : (
          <div className="rounded-2xl bg-slate-950/82 backdrop-blur-xl border border-white/15 p-4 sm:p-5 shadow-2xl">
            {/* Panel Header */}
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <div>
                <h2 className="font-pixel text-xs sm:text-sm text-amber-300 tracking-wide">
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
                        <div className="w-11 h-11 rounded-lg bg-slate-800/80 border border-slate-700 flex items-center justify-center font-pixel text-[11px] text-slate-400">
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
                            <span className="px-1.5 py-0.5 rounded bg-amber-400/20 border border-amber-400/40 text-amber-300 font-pixel text-[9px]">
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

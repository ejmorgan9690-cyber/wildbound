import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, Sparkles } from 'lucide-react';
import {
  getHeroSpriteUrl,
  HERO_PRESETS,
  type HeroPreset,
} from '../shared/characterCreator';
import { sfx } from '../game/sound';
import type { SaveSlotId } from '../shared/engine';
import type { PlayerAppearance } from '../shared/types';

interface CharacterCreatorModalProps {
  slot: SaveSlotId;
  onCancel: () => void;
  onConfirm: (playerName: string, appearance: PlayerAppearance) => void;
}

export const CharacterCreatorModal: React.FC<CharacterCreatorModalProps> = ({
  slot,
  onCancel,
  onConfirm,
}) => {
  const [name, setName] = useState('Wayfarer');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [selectedPreset, setSelectedPreset] = useState<HeroPreset>(HERO_PRESETS[0]);
  const [previewDir, setPreviewDir] = useState<'down' | 'left' | 'right' | 'up'>('down');
  const [bobPhase, setBobPhase] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setBobPhase((p) => (p + 1) % 4), 300);
    return () => window.clearInterval(id);
  }, []);

  const genderPresets = HERO_PRESETS.filter((p) => p.gender === gender);

  const handleGenderSwitch = (nextGender: 'male' | 'female') => {
    sfx.blip();
    setGender(nextGender);
    const first = HERO_PRESETS.find((p) => p.gender === nextGender);
    if (first) setSelectedPreset(first);
  };

  const handleBegin = () => {
    sfx.confirm();
    const appearance: PlayerAppearance = {
      gender: selectedPreset.gender,
      skinId: String(selectedPreset.sheetIndex),
      hairStyleId: selectedPreset.id,
      hairColorId: 'default',
      featureId: 'none',
      shirtId: 'default',
      pantsId: 'default',
      shoesId: 'default',
    };
    onConfirm(name.trim() || 'Wayfarer', appearance);
  };

  const bobTransform =
    bobPhase === 1
      ? 'translateY(-3px) rotate(-1.5deg)'
      : bobPhase === 3
        ? 'translateY(-3px) rotate(1.5deg)'
        : 'translateY(0px) rotate(0deg)';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex flex-col overflow-y-auto">
      <div className="max-w-4xl w-full mx-auto p-3 sm:p-6 flex-1 flex flex-col justify-center">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                sfx.blip();
                onCancel();
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-slate-200 flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </button>
            <div>
              <h1 className="font-display font-extrabold text-lg sm:text-2xl text-amber-200 tracking-wide">
                CHOOSE YOUR WAYFARER
              </h1>
              <p className="text-[11px] text-slate-400">
                Save Slot {slot} · Pick your hero & name before entering Sunmeadow Village
              </p>
            </div>
          </div>
        </div>

        {/* Main 2-Column Selector */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Left: Crisp Live 4-Direction Turntable Preview */}
          <div className="md:col-span-5 rounded-2xl bg-gradient-to-b from-slate-900 via-[#102438] to-emerald-950/80 border-2 border-amber-400/35 p-4 flex flex-col items-center justify-between gap-3 shadow-2xl">
            <div className="w-full">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Wayfarer Name
              </label>
              <input
                type="text"
                maxLength={14}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Wayfarer"
                className="w-full px-3 py-2 rounded-xl bg-slate-950/90 border border-slate-700 focus:border-amber-400 focus:outline-none text-sm font-bold text-white"
              />
            </div>

            {/* Live Untouched Painted Hero Turntable */}
            <div className="flex flex-col items-center justify-center py-2">
              <div className="relative w-44 h-48 rounded-full bg-emerald-400/10 border border-emerald-300/25 flex items-center justify-center shadow-inner">
                <div className="absolute bottom-4 w-24 h-5 rounded-full bg-slate-950/55 blur-[2px]" />
                <img
                  src={getHeroSpriteUrl(selectedPreset.gender, selectedPreset.sheetIndex, previewDir)}
                  alt={selectedPreset.name}
                  style={{ transform: bobTransform, transition: 'transform 180ms ease' }}
                  className="w-32 h-44 object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.5)] select-none"
                />
              </div>
              <div className="mt-2.5 flex items-center gap-1.5">
                {(['down', 'left', 'right', 'up'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      sfx.blip();
                      setPreviewDir(d);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase border cursor-pointer transition ${
                      previewDir === d
                        ? 'bg-amber-400 text-slate-950 border-amber-200'
                        : 'bg-slate-900/80 text-slate-300 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    {d === 'down' ? 'Front' : d === 'up' ? 'Back' : d}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleBegin}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 hover:from-amber-200 hover:to-orange-400 text-slate-950 font-display font-extrabold text-sm tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer"
            >
              <Sparkles className="w-4 h-4" /> BEGIN ADVENTURE
            </button>
          </div>

          {/* Right: Male / Female Tabs + 3 Complete Hand-Painted Characters */}
          <div className="md:col-span-7 rounded-2xl bg-slate-900/95 border border-slate-700/90 p-4 flex flex-col gap-4">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Select Gender
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {(['male', 'female'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => handleGenderSwitch(g)}
                    className={`py-2.5 px-4 rounded-xl font-display font-bold text-sm border-2 transition cursor-pointer ${
                      gender === g
                        ? 'bg-sky-600/30 border-sky-400 text-white shadow'
                        : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    {g === 'male' ? '♂ Male Heroes (3)' : '♀ Female Heroes (3)'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Choose Your Character
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {genderPresets.map((preset) => {
                  const isSelected = selectedPreset.id === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        sfx.blip();
                        setSelectedPreset(preset);
                      }}
                      className={`relative rounded-2xl p-3 border-2 flex flex-col items-center text-center gap-2 transition cursor-pointer ${
                        isSelected
                          ? 'bg-amber-400/15 border-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.22)] scale-[1.02]'
                          : 'bg-slate-950/75 border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      {isSelected && (
                        <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                      )}
                      <img
                        src={getHeroSpriteUrl(preset.gender, preset.sheetIndex, 'down')}
                        alt={preset.name}
                        className="w-24 h-32 object-contain drop-shadow-[0_6px_8px_rgba(0,0,0,0.45)]"
                      />
                      <div>
                        <div className="font-display font-extrabold text-sm text-white">
                          {preset.name}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                          {preset.outfitSummary}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

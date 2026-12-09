import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Shuffle, Sparkles } from 'lucide-react';
import {
  createDefaultAppearance,
  drawHdCharacterFrame,
  FEMALE_FEATURES,
  FEMALE_HAIRSTYLES,
  HAIR_COLOR_OPTIONS,
  MALE_FEATURES,
  MALE_HAIRSTYLES,
  PANTS_COLOR_OPTIONS,
  PANTS_STYLE_OPTIONS,
  SHIRT_COLOR_OPTIONS,
  SHIRT_STYLE_OPTIONS,
  SHOES_COLOR_OPTIONS,
  SHOES_STYLE_OPTIONS,
  SKIN_OPTIONS,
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
  const [appearance, setAppearance] = useState<PlayerAppearance>(() => createDefaultAppearance('male'));
  const [previewDir, setPreviewDir] = useState<'down' | 'left' | 'right' | 'up'>('down');
  const [walkStep, setWalkStep] = useState<0 | 1 | 2>(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const seq: Array<0 | 1 | 2> = [0, 1, 0, 2];
    let idx = 0;
    const id = window.setInterval(() => {
      idx = (idx + 1) % seq.length;
      setWalkStep(seq[idx]);
    }, 280);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(16, 8);
    drawHdCharacterFrame(ctx, appearance, previewDir, walkStep);
    ctx.restore();
  }, [appearance, previewDir, walkStep]);

  const hairStyles = appearance.gender === 'male' ? MALE_HAIRSTYLES : FEMALE_HAIRSTYLES;
  const features = appearance.gender === 'male' ? MALE_FEATURES : FEMALE_FEATURES;

  const setGender = (gender: 'male' | 'female') => {
    sfx.blip();
    const nextStyles = gender === 'male' ? MALE_HAIRSTYLES : FEMALE_HAIRSTYLES;
    const nextFeats = gender === 'male' ? MALE_FEATURES : FEMALE_FEATURES;
    setAppearance((prev) => ({
      ...prev,
      gender,
      hairStyleId: nextStyles[0].id,
      featureId: gender === 'female' ? 'lashes_blush' : nextFeats[0].id,
    }));
  };

  const handleRandomize = () => {
    sfx.blip();
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    const gender: 'male' | 'female' = Math.random() < 0.5 ? 'male' : 'female';
    const styles = gender === 'male' ? MALE_HAIRSTYLES : FEMALE_HAIRSTYLES;
    const feats = gender === 'male' ? MALE_FEATURES : FEMALE_FEATURES;
    setAppearance({
      gender,
      skinId: pick(SKIN_OPTIONS).id,
      hairStyleId: pick(styles).id,
      hairColorId: pick(HAIR_COLOR_OPTIONS).id,
      featureId: pick(feats).id,
      shirtId: pick(SHIRT_STYLE_OPTIONS).id,
      shirtColorId: pick(SHIRT_COLOR_OPTIONS).id,
      pantsId: pick(PANTS_STYLE_OPTIONS).id,
      pantsColorId: pick(PANTS_COLOR_OPTIONS).id,
      shoesId: pick(SHOES_STYLE_OPTIONS).id,
      shoesColorId: pick(SHOES_COLOR_OPTIONS).id,
    });
  };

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
                CREATE YOUR WAYFARER
              </h1>
              <p className="text-[11px] text-slate-400">
                Save Slot {slot} · Customize style & colors before entering Sunmeadow Village
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRandomize}
            className="px-3 py-1.5 rounded-lg bg-indigo-600/90 hover:bg-indigo-500 border border-indigo-400/50 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" /> Randomize
          </button>
        </div>

        {/* Main 2-Column Creator */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Left: Live Animated Character Preview */}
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

            {/* Live HD Canvas Preview */}
            <div className="relative flex flex-col items-center justify-center py-1">
              <div className="w-44 h-44 rounded-full bg-emerald-400/10 border border-emerald-300/25 flex items-center justify-center shadow-inner">
                <canvas
                  ref={canvasRef}
                  width={160}
                  height={208}
                  className="w-40 h-52 object-contain"
                />
              </div>
              <div className="mt-2 flex items-center gap-1.5">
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
              onClick={() => {
                sfx.confirm();
                onConfirm(name.trim() || 'Wayfarer', appearance);
              }}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 hover:from-amber-200 hover:to-orange-400 text-slate-950 font-display font-extrabold text-sm tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer"
            >
              <Sparkles className="w-4 h-4" /> BEGIN ADVENTURE
            </button>
          </div>

          {/* Right: Customization Options */}
          <div className="md:col-span-7 rounded-2xl bg-slate-900/95 border border-slate-700/90 p-4 space-y-4 max-h-[68vh] overflow-y-auto">
            {/* Gender */}
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Gender
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(['male', 'female'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`py-2 px-3 rounded-xl font-bold text-xs border-2 transition cursor-pointer ${
                      appearance.gender === g
                        ? 'bg-sky-600/30 border-sky-400 text-white'
                        : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    {g === 'male' ? '♂ Male' : '♀ Female'}
                  </button>
                ))}
              </div>
            </div>

            {/* Skin Tone */}
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Skin Tone
              </div>
              <div className="grid grid-cols-5 gap-2">
                {SKIN_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      sfx.blip();
                      setAppearance((p) => ({ ...p, skinId: opt.id }));
                    }}
                    className={`p-1.5 rounded-xl border-2 flex flex-col items-center gap-1 cursor-pointer transition ${
                      appearance.skinId === opt.id
                        ? 'border-amber-300 bg-amber-400/10'
                        : 'border-slate-800 bg-slate-950/70 hover:border-slate-600'
                    }`}
                  >
                    <span
                      className="w-6 h-6 rounded-full border border-black/40 flex items-center justify-center"
                      style={{ backgroundColor: opt.color }}
                    >
                      {appearance.skinId === opt.id && <Check className="w-3.5 h-3.5 text-slate-950" />}
                    </span>
                    <span className="text-[9px] text-slate-300 truncate max-w-full">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Hairstyle + Hair Color */}
            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Hairstyle & Color
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                {hairStyles.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      sfx.blip();
                      setAppearance((p) => ({ ...p, hairStyleId: opt.id }));
                    }}
                    className={`py-2 px-2 rounded-xl text-[11px] font-bold border-2 transition cursor-pointer ${
                      appearance.hairStyleId === opt.id
                        ? 'bg-amber-400/20 border-amber-300 text-amber-200'
                        : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-5 gap-2">
                {HAIR_COLOR_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      sfx.blip();
                      setAppearance((p) => ({ ...p, hairColorId: opt.id }));
                    }}
                    className={`p-1.5 rounded-xl border-2 flex items-center justify-center gap-1.5 cursor-pointer transition ${
                      appearance.hairColorId === opt.id
                        ? 'border-amber-300 bg-amber-400/10'
                        : 'border-slate-800 bg-slate-950/70 hover:border-slate-600'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-white/25 shrink-0"
                      style={{ backgroundColor: opt.color }}
                    />
                    <span className="text-[9px] text-slate-300 truncate hidden sm:inline">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Facial Hair / Female Features */}
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                {appearance.gender === 'male' ? 'Facial Hair' : 'Features & Accessories'}
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                {features.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      sfx.blip();
                      setAppearance((p) => ({ ...p, featureId: opt.id }));
                    }}
                    className={`py-2 px-2 rounded-xl text-[11px] font-bold border-2 transition cursor-pointer ${
                      appearance.featureId === opt.id
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                        : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Shirt Style (5) + Shirt Color (5) */}
            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Shirt / Top Style & Color
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                {SHIRT_STYLE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      sfx.blip();
                      setAppearance((p) => ({ ...p, shirtId: opt.id }));
                    }}
                    className={`py-1.5 px-2 rounded-xl text-[10px] font-bold border-2 transition cursor-pointer ${
                      appearance.shirtId === opt.id
                        ? 'bg-amber-400/20 border-amber-300 text-amber-200'
                        : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-5 gap-2">
                {SHIRT_COLOR_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      sfx.blip();
                      setAppearance((p) => ({ ...p, shirtColorId: opt.id }));
                    }}
                    className={`p-1.5 rounded-xl border-2 flex items-center justify-center gap-1.5 cursor-pointer transition ${
                      (appearance.shirtColorId ?? 'teal') === opt.id
                        ? 'border-amber-300 bg-amber-400/10'
                        : 'border-slate-800 bg-slate-950/70 hover:border-slate-600'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-md border border-white/25 shrink-0"
                      style={{ backgroundColor: opt.color }}
                    />
                    <span className="text-[9px] text-slate-300 truncate hidden sm:inline">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Pants Style (5) + Pants Color (5) */}
            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Pants / Bottoms Style & Color
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                {PANTS_STYLE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      sfx.blip();
                      setAppearance((p) => ({ ...p, pantsId: opt.id }));
                    }}
                    className={`py-1.5 px-2 rounded-xl text-[10px] font-bold border-2 transition cursor-pointer ${
                      appearance.pantsId === opt.id
                        ? 'bg-amber-400/20 border-amber-300 text-amber-200'
                        : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-5 gap-2">
                {PANTS_COLOR_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      sfx.blip();
                      setAppearance((p) => ({ ...p, pantsColorId: opt.id }));
                    }}
                    className={`p-1.5 rounded-xl border-2 flex items-center justify-center gap-1.5 cursor-pointer transition ${
                      (appearance.pantsColorId ?? 'slate') === opt.id
                        ? 'border-amber-300 bg-amber-400/10'
                        : 'border-slate-800 bg-slate-950/70 hover:border-slate-600'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-md border border-white/25 shrink-0"
                      style={{ backgroundColor: opt.color }}
                    />
                    <span className="text-[9px] text-slate-300 truncate hidden sm:inline">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Shoes Style (5) + Shoes Color (5) */}
            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Shoes Style & Color
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                {SHOES_STYLE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      sfx.blip();
                      setAppearance((p) => ({ ...p, shoesId: opt.id }));
                    }}
                    className={`py-1.5 px-2 rounded-xl text-[10px] font-bold border-2 transition cursor-pointer ${
                      appearance.shoesId === opt.id
                        ? 'bg-amber-400/20 border-amber-300 text-amber-200'
                        : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-5 gap-2">
                {SHOES_COLOR_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      sfx.blip();
                      setAppearance((p) => ({ ...p, shoesColorId: opt.id }));
                    }}
                    className={`p-1.5 rounded-xl border-2 flex items-center justify-center gap-1.5 cursor-pointer transition ${
                      (appearance.shoesColorId ?? 'brown') === opt.id
                        ? 'border-amber-300 bg-amber-400/10'
                        : 'border-slate-800 bg-slate-950/70 hover:border-slate-600'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-md border border-white/25 shrink-0"
                      style={{ backgroundColor: opt.color }}
                    />
                    <span className="text-[9px] text-slate-300 truncate hidden sm:inline">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { FastForward, Sparkles } from 'lucide-react';
import type { CutsceneBgKey, PortraitKey, PortraitMood, StoryCutscene } from '../shared/story';
import type { PlayerAppearance } from '../shared/types';
import { getHeroPortraitUrl, resolveHeroPreset } from '../shared/characterCreator';
import { SPECIES } from '../shared/species';
import { music } from '../game/music';
import { sfx } from '../game/sound';
import { voice } from '../game/voice';

interface StoryCutsceneOverlayProps {
  cutscene: StoryCutscene;
  appearance?: PlayerAppearance;
  onComplete: () => void;
}

const PORTRAIT_SRC: Partial<Record<PortraitKey, string>> = {
  aldric: '/sprites/portrait-aldric.png?v=hd3',
  kael: '/sprites/portrait-kael.png?v=hd2',
  vex: '/sprites/portrait-vex.png',
  vance: '/sprites/portrait-vance.png?v=hd2',
  lyra: '/sprites/portrait-lyra.png?v=hd2',
  maeve: '/sprites/portrait-maeve.png?v=hd1',
  clara: '/sprites/portrait-clara.png?v=hd1',
  soren: '/sprites/portrait-soren.png?v=hd1',
  wren: '/sprites/portrait-wren.png?v=hd1',
};

const BACKDROP_SRC: Record<CutsceneBgKey, string> = {
  sunmeadow_peaceful: '/sprites/cutscene-sunmeadow_peaceful.jpg?v=hd2',
  sunmeadow_dawn: '/sprites/cutscene-sunmeadow_dawn.jpg?v=hd2',
  wayfarer_lab: '/sprites/cutscene-wayfarer_lab.jpg?v=hd2',
  rift_clearing: '/sprites/cutscene-rift_clearing.jpg?v=hd2',
  sanctum_hall: '/sprites/cutscene-sanctum_hall.jpg?v=hd2',
};

export const StoryCutsceneOverlay: React.FC<StoryCutsceneOverlayProps> = ({
  cutscene,
  appearance,
  onComplete,
}) => {
  const [beatIdx, setBeatIdx] = useState(0);
  const [shownChars, setShownChars] = useState(0);
  const [shaking, setShaking] = useState(false);
  const [flashing, setFlashing] = useState(false);
  const [blackout, setBlackout] = useState(false);

  const beat = cutscene.beats[beatIdx];
  const fullText = beat.text;
  const isTyping = shownChars < fullText.length;
  const backdropKey = beat.backdrop ?? cutscene.defaultBackdrop;

  // Trigger dramatic cues, studio voice acting & dynamic music shifts when a beat starts
  useEffect(() => {
    setShownChars(0);
    if (beat.musicCue) music.play(beat.musicCue);
    if (beat.sfxCue) sfx[beat.sfxCue]();
    const clipId = beat.voiceClipId !== undefined ? beat.voiceClipId : `${cutscene.id}_${beatIdx}`;
    if (clipId) {
      voice.play(clipId);
    } else {
      voice.stop();
    }
    if (beat.shake) {
      setShaking(true);
      const t = setTimeout(() => setShaking(false), 480);
      return () => clearTimeout(t);
    }
  }, [cutscene.id, beatIdx, beat]);

  useEffect(() => {
    return () => {
      voice.stop();
    };
  }, []);

  useEffect(() => {
    if (!beat.blackout && !beat.flash) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    if (beat.blackout) {
      setBlackout(true);
      timers.push(
        setTimeout(() => {
          setBlackout(false);
          if (beat.flash) {
            setFlashing(true);
            timers.push(setTimeout(() => setFlashing(false), 320));
          }
        }, 210),
      );
    } else if (beat.flash) {
      setFlashing(true);
      timers.push(setTimeout(() => setFlashing(false), 320));
    }
    return () => {
      timers.forEach(clearTimeout);
    };
  }, [beatIdx, beat.blackout, beat.flash]);

  // Smooth typewriter text reveal
  useEffect(() => {
    if (shownChars >= fullText.length) return;
    const t = setTimeout(() => setShownChars((c) => Math.min(fullText.length, c + 2)), 18);
    return () => clearTimeout(t);
  }, [shownChars, fullText]);

  const handleAdvance = () => {
    if (isTyping) {
      setShownChars(fullText.length);
      return;
    }
    sfx.blip();
    if (beatIdx + 1 < cutscene.beats.length) {
      setBeatIdx((i) => i + 1);
    } else {
      voice.stop();
      onComplete();
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter' || e.key.toLowerCase() === 'e') {
        e.preventDefault();
        handleAdvance();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        voice.stop();
        onComplete();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const resolvePortrait = (key?: PortraitKey, mood?: PortraitMood): string | undefined => {
    if (!key || key === 'none') return undefined;
    if (key === 'hero') {
      if (mood === 'shocked' || mood === 'serious') {
        const preset = resolveHeroPreset(appearance);
        if (preset.id === 'male_1') return '/sprites/portrait-hero-male-1-shocked.png?v=hd1';
        if (preset.id === 'female_1') return '/sprites/portrait-hero-female-1-shocked.png?v=hd1';
      }
      return getHeroPortraitUrl(appearance);
    }
    if (key === 'aldric') {
      if (mood === 'shocked') return '/sprites/portrait-aldric-shocked.png?v=hd1';
      if (mood === 'serious') return '/sprites/portrait-aldric-serious.png?v=hd1';
      if (mood === 'thinking') return '/sprites/portrait-aldric-thinking.png?v=hd1';
    }
    if (key === 'kael' && (mood === 'shocked' || mood === 'serious')) {
      return '/sprites/portrait-kael-shocked.png?v=hd1';
    }
    return PORTRAIT_SRC[key];
  };

  const leftSrc = resolvePortrait(beat.leftPortrait, beat.leftMood);
  const rightSrc = resolvePortrait(beat.rightPortrait, beat.rightMood);

  return (
    <div
      onClick={handleAdvance}
      className={`fixed inset-0 z-50 bg-slate-950 flex flex-col justify-between overflow-hidden select-none cursor-pointer ${
        shaking ? 'anim-hit' : ''
      }`}
    >
      {/* Full-bleed edge-to-edge cutscene backdrop with smart focal framing on portrait phones */}
      <img
        src={BACKDROP_SRC[backdropKey]}
        alt={cutscene.title}
        className={`absolute inset-0 w-full h-full object-cover opacity-100 transition-all duration-1000 ease-out sm:object-center ${
          backdropKey === 'sunmeadow_peaceful'
            ? 'object-[36%_45%]'
            : backdropKey === 'sunmeadow_dawn'
              ? beatIdx <= 1
                ? 'object-[62%_25%]'
                : 'object-[42%_38%]'
              : 'object-center'
        }`}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/60 via-transparent to-slate-950/90 pointer-events-none" />

      {/* Dramatic Blackout & Flash Overlays */}
      {blackout && <div className="absolute inset-0 bg-slate-950 z-40 pointer-events-none" />}
      {flashing && (
        <div className="absolute inset-0 bg-gradient-to-b from-fuchsia-200/85 via-white/85 to-purple-300/75 z-40 pointer-events-none transition-opacity" />
      )}

      {/* Top Cinematic Letterbox Header */}
      <div className="relative z-20 flex items-center justify-between px-4 sm:px-8 pt-3 sm:pt-5">
        <div className="flex items-center gap-2.5">
          <span className="px-2.5 py-1 rounded bg-amber-400 text-slate-950 font-pixel text-[9px] sm:text-[10px] shadow">
            {cutscene.chapterLabel}
          </span>
          <span className="font-pixel text-[10px] sm:text-xs text-slate-100 tracking-wider drop-shadow">
            {cutscene.title}
          </span>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            sfx.blip();
            voice.stop();
            onComplete();
          }}
          className="px-3 py-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-600/80 text-xs font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer"
        >
          <FastForward className="w-3.5 h-3.5 text-amber-300" /> Skip
        </button>
      </div>

      {/* Stage Area: Centered & Cleanly Framed Left/Right Character Portraits + Center Showcase */}
      <div className="relative z-10 flex-1 flex items-end justify-center overflow-hidden pointer-events-none pt-3 sm:pt-5">
        <div className="relative w-full max-w-4xl mx-auto h-full flex items-end justify-between px-2 sm:px-8 md:px-12 -mb-2 sm:-mb-4">
          {/* Left Character */}
          <div className="relative w-[46%] sm:w-[310px] md:w-[360px] lg:w-[400px] flex justify-center sm:justify-start items-end">
            {leftSrc && (
              <div
                className={`relative inline-block w-fit max-w-full transition-all duration-300 ${
                  beat.activeSide === 'left'
                    ? 'scale-105 brightness-105 translate-y-0'
                    : 'scale-95 brightness-[0.68] translate-y-3 opacity-85'
                }`}
              >
                <img
                  src={leftSrc}
                  alt={beat.speaker}
                  className="block w-auto max-w-full max-h-[42vh] sm:max-h-[48vh] lg:max-h-[54vh] object-contain object-bottom drop-shadow-[0_16px_28px_rgba(0,0,0,0.8)]"
                />
                {/* Live pulsing azure glow aura locked dead-center on the Solara Heartshard (only in crystal-thinking pose!) */}
                {beat.leftPortrait === 'aldric' && beat.leftMood === 'thinking' && (
                    <div
                      aria-hidden="true"
                      style={{ left: '89.2%', top: '39.2%' }}
                      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-16 h-16 sm:w-24 sm:h-24 flex items-center justify-center"
                    >
                      <span className="absolute inset-0 rounded-full bg-cyan-400/40 blur-xl animate-pulse" />
                      <span className="absolute w-10 h-10 sm:w-14 sm:h-14 rounded-full bg-sky-200/45 blur-md animate-ping" />
                      <span className="absolute -top-1 left-2 w-1.5 h-1.5 rounded-full bg-cyan-100 shadow-[0_0_8px_#67e8f9] animate-bounce" />
                      <span
                        className="absolute bottom-1 right-2 w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_#38bdf8] animate-bounce"
                        style={{ animationDelay: '0.35s' }}
                      />
                    </div>
                  )}
              </div>
            )}
          </div>

          {/* Center Showcase (e.g. Floating Aether Prisms + 3 Starter Wildkins!) */}
          {beat.showcaseSprites && beat.showcaseSprites.length > 0 && (
            <div className="absolute inset-x-0 bottom-10 sm:bottom-14 flex items-center justify-center gap-3 sm:gap-7 z-20">
              {beat.showcaseSprites.map((spId, idx) => (
                <div
                  key={spId}
                  className="flex flex-col items-center bg-slate-950/75 backdrop-blur-md border border-sky-400/50 rounded-2xl p-2 sm:p-3 shadow-2xl anim-bob"
                  style={{ animationDelay: `${idx * 0.25}s` }}
                >
                  <img
                    src={`/sprites/${spId}.png`}
                    alt={SPECIES[spId]?.name ?? spId}
                    className="w-16 h-16 sm:w-24 sm:h-24 object-contain drop-shadow"
                  />
                  <span className="font-bold text-[10px] sm:text-xs text-amber-200 mt-1">
                    {SPECIES[spId]?.name}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Right Character */}
          <div className="w-[46%] sm:w-[310px] md:w-[360px] lg:w-[400px] flex justify-center sm:justify-end items-end">
            {rightSrc && (
              <div className={beat.rightPortrait === 'hero' ? 'w-full flex justify-end -scale-x-100' : 'w-full flex justify-end'}>
                <img
                  src={rightSrc}
                  alt={beat.speaker}
                  className={`w-auto max-w-full max-h-[42vh] sm:max-h-[48vh] lg:max-h-[54vh] object-contain object-bottom transition-all duration-300 drop-shadow-[0_16px_28px_rgba(0,0,0,0.8)] ${
                    beat.activeSide === 'right'
                      ? 'scale-105 brightness-105 translate-y-0'
                      : 'scale-95 brightness-[0.68] translate-y-3 opacity-85'
                  }`}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Cinematic JRPG Dialogue Box */}
      <div className="relative z-30 px-3 sm:px-8 pb-4 sm:pb-6 pt-2">
        <div className="max-w-3xl mx-auto rounded-2xl bg-slate-950/92 backdrop-blur-md border-2 border-slate-600/80 shadow-[0_16px_44px_rgba(0,0,0,0.85)] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="font-pixel text-[10px] sm:text-xs px-2.5 py-1 rounded-md bg-slate-900 border"
                style={{
                  color: beat.accentColor ?? '#fde047',
                  borderColor: beat.accentColor ?? '#fbbf24',
                }}
              >
                {beat.speaker}
              </span>
              {beat.speakerTitle && (
                <span className="text-[11px] text-slate-400 font-medium">{beat.speakerTitle}</span>
              )}
            </div>
            <span className="text-[10px] font-mono-num text-slate-500">
              {beatIdx + 1} / {cutscene.beats.length}
            </span>
          </div>

          <p className="text-sm sm:text-base text-slate-100 leading-relaxed min-h-[3.2rem]">
            {fullText.slice(0, shownChars)}
            {isTyping && <span className="inline-block w-1.5 h-4 bg-amber-300 ml-1 animate-pulse align-middle" />}
          </p>

          <div className="flex items-center justify-between mt-3 text-[11px] text-slate-400">
            <span className="flex items-center gap-1 text-sky-300/90">
              <Sparkles className="w-3.5 h-3.5" /> Story Mode
            </span>
            <span className="font-bold text-amber-300 animate-pulse">
              {isTyping ? 'Tap to reveal' : beatIdx + 1 < cutscene.beats.length ? 'Tap or Press SPACE ▼' : 'Continue Adventure ▶'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

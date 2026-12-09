import React, { useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Hand, Zap } from 'lucide-react';

type Dir = 'up' | 'down' | 'left' | 'right' | null;

interface MobileControlsProps {
  visible: boolean;
  sprinting: boolean;
  onDirectionChange: (dir: Dir) => void;
  onInteract: () => void;
  onToggleSprint: () => void;
}

/**
 * Ergonomic Phone / Tablet Virtual Thumbpad + Action Buttons.
 * Supports smooth continuous thumb dragging AND directional taps with touch-action: none.
 */
export const MobileControls: React.FC<MobileControlsProps> = ({
  visible,
  sprinting,
  onDirectionChange,
  onInteract,
  onToggleSprint,
}) => {
  const padRef = useRef<HTMLDivElement>(null);
  const [activeDir, setActiveDir] = useState<Dir>(null);

  if (!visible) return null;

  const resolveDirFromPoint = (clientX: number, clientY: number): Dir => {
    const el = padRef.current;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const dx = clientX - (r.left + r.width / 2);
    const dy = clientY - (r.top + r.height / 2);
    if (Math.hypot(dx, dy) < 12) return null;
    if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'right' : 'left';
    return dy > 0 ? 'down' : 'up';
  };

  const updateDir = (next: Dir) => {
    setActiveDir(next);
    onDirectionChange(next);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    updateDir(resolveDirFromPoint(e.clientX, e.clientY));
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons === 0 && e.pointerType === 'mouse') return;
    updateDir(resolveDirFromPoint(e.clientX, e.clientY));
  };

  const handlePointerUp = () => {
    updateDir(null);
  };

  const btnStyle = (d: Dir) =>
    `flex items-center justify-center rounded-xl border transition ${
      activeDir === d
        ? 'bg-sky-500/80 border-sky-200 text-slate-950 scale-95'
        : 'bg-slate-950/70 border-slate-500/60 text-slate-100'
    }`;

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex items-end justify-between px-3 sm:px-5 pb-[env(safe-area-inset-bottom)]">
      {/* Virtual Thumbpad (Left) */}
      <div
        ref={padRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ touchAction: 'none' }}
        className="pointer-events-auto grid grid-cols-3 grid-rows-3 gap-1 w-36 h-36 sm:w-40 sm:h-40 p-1.5 rounded-full bg-slate-950/45 backdrop-blur-sm border border-slate-600/50 shadow-2xl"
      >
        <div />
        <div className={btnStyle('up')}><ChevronUp className="w-6 h-6" /></div>
        <div />
        <div className={btnStyle('left')}><ChevronLeft className="w-6 h-6" /></div>
        <div className="rounded-full bg-slate-800/70 border border-slate-600/50 m-1.5" />
        <div className={btnStyle('right')}><ChevronRight className="w-6 h-6" /></div>
        <div />
        <div className={btnStyle('down')}><ChevronDown className="w-6 h-6" /></div>
        <div />
      </div>

      {/* Action Buttons (Right): Sprint Toggle + Big Interact/Talk Button */}
      <div className="pointer-events-auto flex items-end gap-3 mb-2">
        <button
          type="button"
          onClick={onToggleSprint}
          aria-label="Toggle Sprint"
          className={`w-13 h-13 rounded-full border-2 flex flex-col items-center justify-center shadow-xl active:scale-95 transition cursor-pointer ${
            sprinting
              ? 'bg-amber-400 border-white text-slate-950'
              : 'bg-slate-950/75 border-slate-500/70 text-slate-200'
          }`}
        >
          <Zap className="w-4 h-4" />
          <span className="text-[9px] font-bold">RUN</span>
        </button>

        <button
          type="button"
          onClick={onInteract}
          aria-label="Interact or Talk"
          className="w-18 h-18 rounded-full bg-emerald-500/90 active:bg-emerald-400 border-2 border-emerald-200 text-slate-950 flex flex-col items-center justify-center shadow-[0_8px_24px_rgba(16,185,129,0.45)] active:scale-95 transition cursor-pointer"
        >
          <Hand className="w-6 h-6" />
          <span className="font-pixel text-[8px] mt-0.5">TALK</span>
        </button>
      </div>
    </div>
  );
};

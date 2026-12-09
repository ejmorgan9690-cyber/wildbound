import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

interface RpgDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  allowLightDismiss?: boolean;
  children: React.ReactNode;
}

/**
 * Native <dialog> modal wrapper following modern web standards:
 * - Uses showModal() for top-layer rendering, inert page, focus return, and Esc handling.
 * - Uses closedby="any" with a pointer-bounds fallback when unsupported.
 * - Omits redundant role="dialog" and aria-modal.
 */
export const RpgDialog: React.FC<RpgDialogProps> = ({
  open,
  onClose,
  title,
  subtitle,
  allowLightDismiss = true,
  children,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Fallback light-dismiss only where native closedBy is unsupported
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !allowLightDismiss || 'closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, [allowLightDismiss]);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) dialog.returnValue = '';
    if (open) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="rpg-dialog"
      aria-labelledby={titleId}
      {...(allowLightDismiss ? ({ closedby: 'any' } as Record<string, string>) : {})}
      onClose={handleClose}
    >
      <div className="rpg-panel rounded-xl overflow-hidden flex flex-col w-[min(92vw,820px)] max-h-[86vh]">
        <header className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-700/80 bg-slate-900/70">
          <div>
            <h1 id={titleId} className="font-pixel text-sm text-amber-300 tracking-wide">
              {title}
            </h1>
            {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
          </div>
          <form method="dialog">
            <button
              type="submit"
              aria-label={`Close ${title}`}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-600/70 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </form>
        </header>
        <div className="p-4 sm:p-5 overflow-y-auto flex-1">{children}</div>
      </div>
    </dialog>
  );
};

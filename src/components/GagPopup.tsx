import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import type { Language } from '../types/journey';
import { gagImageUrl } from './visuals/useOptionalImage';

/**
 * Full-screen comic-relief pop-up for the AI-generated reference images.
 * These images are for humour only, never shown as clinical images.
 */
export const GagPopup: React.FC<{
  file: string;
  title: string;
  caption?: string;
  lang: Language;
  warning?: string;
  onClose: () => void;
}> = ({ file, title, caption, lang, warning, onClose }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 cursor-pointer"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <figure
        className="keep-dark relative w-full max-w-3xl rounded-2xl overflow-hidden border border-slate-700 bg-slate-950 shadow-2xl pop-in cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-2 right-2 z-10 rounded-full bg-black/60 hover:bg-black/80 p-1.5 text-white cursor-pointer"
          aria-label={lang === 'nl' ? 'Sluiten' : 'Close'}
        >
          <X className="w-4 h-4" />
        </button>
        {warning && (
          <div className="px-4 py-1.5 bg-rose-600 text-white text-[11px] font-bold tracking-wide">⚠ {warning}</div>
        )}
        <img src={gagImageUrl(file)} alt={title} className="w-full h-auto block" />
        <figcaption className="px-4 py-3 space-y-0.5">
          <div className="text-sm font-extrabold text-white">{title}</div>
          {caption && <div className="text-xs text-slate-300">{caption}</div>}
          <div className="text-[10px] text-slate-500">
            {lang === 'nl'
              ? 'AI-illustratie · comic relief · geen echt medisch beeld'
              : 'AI illustration · comic relief · not a real medical image'}
          </div>
        </figcaption>
      </figure>
    </div>,
    document.body
  );
};

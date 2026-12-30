import React, { useEffect } from 'react';
import { X, Bookmark, Stamp, Trash2 } from 'lucide-react';
import { BookSpread } from '../types/book';

interface OverviewModalProps {
  open: boolean;
  spreads: BookSpread[];
  currentIndex: number;
  bookmarkIndex: number | null;
  stampedSpreads: string[];
  onClose: () => void;
  onJump: (index: number) => void;
  onDeleteCustom: (spreadId: string) => void;
}

export const OverviewModal: React.FC<OverviewModalProps> = ({
  open,
  spreads,
  currentIndex,
  bookmarkIndex,
  stampedSpreads,
  onClose,
  onJump,
  onDeleteCustom,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/76 backdrop-blur-md p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label="画册全书一览"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[86vh] flex flex-col rounded-xl bg-[#1c1916] border border-white/10 text-[#efe8dc] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div>
            <h2
              className="text-lg tracking-[0.18em]"
              style={{ fontFamily: 'var(--font-serif-display)' }}
            >
              全书一览
            </h2>
            <p className="text-xs text-[#a8a095] mt-0.5 tabular-nums">
              共 {spreads.length} 个跨页 · 点击任意缩略图即可翻至该页
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭一览"
            className="w-9 h-9 rounded-md border border-white/12 flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {spreads.map((sp, idx) => {
            const active = idx === currentIndex;
            const isBookmarked = idx === bookmarkIndex;
            const isStamped = stampedSpreads.includes(sp.id);

            return (
              <div
                key={sp.id}
                className={`group relative flex flex-col rounded-lg overflow-hidden border transition-all text-left cursor-pointer ${
                  active
                    ? 'border-[#d4b67d] bg-[#26221d]'
                    : 'border-white/10 bg-[#211e1a] hover:border-white/30'
                }`}
                onClick={() => {
                  onJump(idx);
                  onClose();
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onJump(idx);
                    onClose();
                  }
                }}
              >
                {/* Spread preview visual */}
                <div className="relative aspect-[16/10] w-full bg-[#151310] overflow-hidden">
                  {sp.primaryPhoto ? (
                    sp.secondaryPhotos && sp.secondaryPhotos.length > 0 ? (
                      <div className="grid grid-cols-2 w-full h-full gap-0.5 bg-[#0f0d0b]">
                        <img
                          src={sp.primaryPhoto.src}
                          alt={sp.primaryPhoto.alt}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover opacity-95 group-hover:scale-[1.03] transition-transform duration-500"
                        />
                        <img
                          src={sp.secondaryPhotos[0].src}
                          alt={sp.secondaryPhotos[0].alt}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover opacity-95 group-hover:scale-[1.03] transition-transform duration-500"
                        />
                      </div>
                    ) : (
                      <img
                        src={sp.primaryPhoto.src}
                        alt={sp.primaryPhoto.alt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover opacity-95 group-hover:scale-[1.03] transition-transform duration-500"
                      />
                    )
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center paper-surface text-[#2b2621] p-4 text-center">
                      <span
                        className="text-base tracking-[0.2em]"
                        style={{ fontFamily: 'var(--font-serif-display)' }}
                      >
                        {sp.title}
                      </span>
                      <span className="text-[10px] text-[#7b7367] mt-1">
                        {sp.chapterLabel}
                      </span>
                    </div>
                  )}

                  {/* Scrim overlay */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

                  <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[10px] text-[#efe8dc]/90">
                    <span
                      className="tabular-nums tracking-wider"
                      style={{ fontFamily: 'var(--font-mono-exif)' }}
                    >
                      {String(idx + 1).padStart(2, '0')} · {sp.chapterLabel}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {isBookmarked && (
                        <Bookmark className="w-3.5 h-3.5 fill-[#b63b2d] text-[#b63b2d]" />
                      )}
                      {isStamped && (
                        <Stamp className="w-3.5 h-3.5 text-[#d4b67d]" />
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-3.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div
                      className="text-sm font-medium truncate text-[#f2ebe0]"
                      style={{ fontFamily: 'var(--font-serif-display)' }}
                    >
                      {sp.title}
                    </div>
                    <div className="text-[11px] text-[#9e968b] truncate mt-0.5">
                      {sp.location} · {sp.date}
                    </div>
                  </div>

                  {sp.isCustom && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteCustom(sp.id);
                      }}
                      title="移除此自定义跨页"
                      className="p-1.5 rounded text-[#a99e90] hover:text-[#e16d5f] hover:bg-white/8 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

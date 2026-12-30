import React from 'react';
import { X, Bookmark, Stamp, PenLine, ArrowUpRight } from 'lucide-react';
import { BookSpread, MarginaliaEntry } from '../types/book';

interface NotesDrawerProps {
  open: boolean;
  spreads: BookSpread[];
  bookmarkIndex: number | null;
  stampedSpreads: string[];
  marginalia: Record<string, MarginaliaEntry>;
  onClose: () => void;
  onJump: (index: number) => void;
}

export const NotesDrawer: React.FC<NotesDrawerProps> = ({
  open,
  spreads,
  bookmarkIndex,
  stampedSpreads,
  marginalia,
  onClose,
  onJump,
}) => {
  if (!open) return null;

  const noteList = Object.values(marginalia).filter((n) => n.text.trim().length > 0);
  const bookmarkSpread =
    bookmarkIndex !== null ? spreads[bookmarkIndex] : undefined;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="书签与手账批注"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm h-full bg-[#1a1714] border-l border-white/10 text-[#efe8dc] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <h2
            className="text-lg tracking-[0.16em]"
            style={{ fontFamily: 'var(--font-serif-display)' }}
          >
            书签与批注
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭"
            className="w-8 h-8 rounded-md border border-white/12 flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Silk ribbon bookmark section */}
          <section>
            <div className="flex items-center gap-1.5 text-xs text-[#b5aca0] mb-2.5">
              <Bookmark className="w-3.5 h-3.5 text-[#b63b2d]" />
              <span>丝带书签</span>
            </div>
            {bookmarkSpread && bookmarkIndex !== null ? (
              <button
                type="button"
                onClick={() => {
                  onJump(bookmarkIndex);
                  onClose();
                }}
                className="w-full flex items-center justify-between p-3 rounded-lg bg-white/[0.05] border border-white/10 hover:border-[#d4b67d]/50 transition-colors text-left cursor-pointer"
              >
                <div className="min-w-0">
                  <div
                    className="text-sm text-[#f2ebe0] truncate"
                    style={{ fontFamily: 'var(--font-serif-display)' }}
                  >
                    {bookmarkSpread.title}
                  </div>
                  <div className="text-[11px] text-[#9e968b] mt-0.5">
                    第 {bookmarkIndex + 1} 跨页 · {bookmarkSpread.date}
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#d4b67d] shrink-0" />
              </button>
            ) : (
              <p className="text-xs text-[#7f776c]">
                尚未夹入书签，阅览时点击工具栏的书签按钮或书脊红丝带即可标记。
              </p>
            )}
          </section>

          {/* Stamped favorites */}
          <section>
            <div className="flex items-center gap-1.5 text-xs text-[#b5aca0] mb-2.5">
              <Stamp className="w-3.5 h-3.5 text-[#d4b67d]" />
              <span>朱砂印记（{stampedSpreads.length}）</span>
            </div>
            {stampedSpreads.length > 0 ? (
              <div className="space-y-2">
                {stampedSpreads.map((id) => {
                  const idx = spreads.findIndex((s) => s.id === id);
                  if (idx === -1) return null;
                  const sp = spreads[idx];
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        onJump(idx);
                        onClose();
                      }}
                      className="w-full flex items-center justify-between px-3 py-2.5 rounded-md bg-white/[0.04] hover:bg-white/[0.08] transition-colors text-left cursor-pointer"
                    >
                      <span
                        className="text-xs text-[#e8e0d4] truncate"
                        style={{ fontFamily: 'var(--font-serif-display)' }}
                      >
                        {sp.title}
                      </span>
                      <span className="text-[10px] text-[#b63b2d] border border-[#b63b2d]/70 px-1.5 py-0.5 rounded-[2px] shrink-0">
                        {sp.stampLabel ?? '珍藏'}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-[#7f776c]">
                在任意故事页点击右下角「盖章」，留下一枚朱砂珍藏印。
              </p>
            )}
          </section>

          {/* Marginalia notes */}
          <section>
            <div className="flex items-center gap-1.5 text-xs text-[#b5aca0] mb-2.5">
              <PenLine className="w-3.5 h-3.5 text-[#d4b67d]" />
              <span>手账批注（{noteList.length}）</span>
            </div>
            {noteList.length > 0 ? (
              <div className="space-y-2.5">
                {noteList.map((entry) => {
                  const idx = spreads.findIndex((s) => s.id === entry.spreadId);
                  if (idx === -1) return null;
                  const sp = spreads[idx];
                  return (
                    <button
                      key={entry.spreadId}
                      type="button"
                      onClick={() => {
                        onJump(idx);
                        onClose();
                      }}
                      className="w-full p-3 rounded-lg bg-white/[0.04] border border-white/8 hover:border-[#d4b67d]/45 transition-colors text-left cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-[11px] text-[#d4b67d]/90 mb-1">
                        <span style={{ fontFamily: 'var(--font-serif-display)' }}>
                          {sp.title}
                        </span>
                        <span
                          className="text-[10px] opacity-70"
                          style={{ fontFamily: 'var(--font-mono-exif)' }}
                        >
                          {entry.updatedAt}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-[#d7cfc3]">
                        「{entry.text}」
                      </p>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-[#7f776c]">
                点击任意跨页底部的「在留白处写下批注...」，即可留下随想。
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

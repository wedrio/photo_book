import React, { useEffect } from 'react';
import { X, Printer } from 'lucide-react';
import { BookSpread, CoverConfig, MarginaliaEntry } from '../types/book';
import { PaperSpreadPage } from './PaperSpreadPage';

interface PrintViewModalProps {
  open: boolean;
  spreads: BookSpread[];
  coverConfig: CoverConfig;
  stampedSpreads: string[];
  marginalia: Record<string, MarginaliaEntry>;
  onClose: () => void;
}

export const PrintViewModal: React.FC<PrintViewModalProps> = ({
  open,
  spreads,
  coverConfig,
  stampedSpreads,
  marginalia,
  onClose,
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

  const noop = () => {};

  return (
    <div
      className="fixed inset-0 z-50 bg-[#141210]/96 overflow-y-auto flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="打印排版预览"
    >
      {/* Top toolbar (hidden during actual window.print()) */}
      <div className="print-hide sticky top-0 z-20 flex items-center justify-between px-6 h-14 bg-[#1a1714]/95 border-b border-white/10 text-[#f2ebe0] backdrop-blur-md">
        <div>
          <span
            className="text-base tracking-[0.16em]"
            style={{ fontFamily: 'var(--font-serif-display)' }}
          >
            打印成册预览
          </span>
          <span className="ml-3 text-xs text-[#9e968b] hidden sm:inline">
            横版 A4 / 画册导出 PDF · 共 {spreads.length} 页
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-md bg-[#d4b67d] text-[#1a1714] hover:bg-[#e5cb96] transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            打印 / 导出 PDF
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭预览"
            className="w-9 h-9 rounded-md border border-white/15 flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Rendered flat spreads ready for paper printing */}
      <div className="flex-1 flex flex-col items-center gap-10 py-10 px-4">
        {spreads.map((sp, idx) => {
          const isCover = sp.template === 'cover';
          const isBack = sp.template === 'backcover';

          return (
            <div
              key={sp.id}
              className="print-sheet flex flex-col items-center gap-2"
            >
              <span className="print-hide text-[11px] text-[#9e968b] tracking-widest">
                {isCover
                  ? '封面'
                  : isBack
                    ? '封底'
                    : `第 ${String(idx).padStart(2, '0')} 跨页 · ${sp.title}`}
              </span>

              {isCover ? (
                <div className="w-[420px] sm:w-[470px] h-[590px] shadow-2xl overflow-hidden bg-white">
                  <PaperSpreadPage
                    spread={sp}
                    side="right"
                    spreadIndex={idx}
                    allSpreads={spreads}
                    coverConfig={coverConfig}
                    isStamped={false}
                    isBookmarked={false}
                    loupeEnabled={false}
                    onOpenLightbox={noop}
                    onJumpToSpread={noop}
                    onToggleStamp={noop}
                    onSaveMarginalia={noop}
                    onOpenAddMemory={noop}
                  />
                </div>
              ) : isBack ? (
                <div className="w-[420px] sm:w-[470px] h-[590px] shadow-2xl overflow-hidden bg-white">
                  <PaperSpreadPage
                    spread={sp}
                    side="left"
                    spreadIndex={idx}
                    allSpreads={spreads}
                    coverConfig={coverConfig}
                    isStamped={false}
                    isBookmarked={false}
                    loupeEnabled={false}
                    onOpenLightbox={noop}
                    onJumpToSpread={noop}
                    onToggleStamp={noop}
                    onSaveMarginalia={noop}
                    onOpenAddMemory={noop}
                  />
                </div>
              ) : (
                <div className="flex w-[940px] max-w-[96vw] h-[590px] shadow-2xl overflow-hidden bg-[#f6f3ec]">
                  <div className="w-1/2 h-full">
                    <PaperSpreadPage
                      spread={sp}
                      side="left"
                      spreadIndex={idx}
                      allSpreads={spreads}
                      coverConfig={coverConfig}
                      pageNumber={idx * 2}
                      isStamped={stampedSpreads.includes(sp.id)}
                      isBookmarked={false}
                      marginalia={marginalia[sp.id]}
                      loupeEnabled={false}
                      onOpenLightbox={noop}
                      onJumpToSpread={noop}
                      onToggleStamp={noop}
                      onSaveMarginalia={noop}
                      onOpenAddMemory={noop}
                    />
                  </div>
                  <div className="w-1/2 h-full border-l border-black/8">
                    <PaperSpreadPage
                      spread={sp}
                      side="right"
                      spreadIndex={idx}
                      allSpreads={spreads}
                      coverConfig={coverConfig}
                      pageNumber={idx * 2 + 1}
                      isStamped={stampedSpreads.includes(sp.id)}
                      isBookmarked={false}
                      marginalia={marginalia[sp.id]}
                      loupeEnabled={false}
                      onOpenLightbox={noop}
                      onJumpToSpread={noop}
                      onToggleStamp={noop}
                      onSaveMarginalia={noop}
                      onOpenAddMemory={noop}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

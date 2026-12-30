import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Film,
  Search,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Bookmark,
  SunMedium,
  Grid2x2,
  NotebookPen,
  Pencil,
  Printer,
} from 'lucide-react';
import { BookPreferences, BookSpread, DeskTheme } from '../types/book';

interface BookControlsDockProps {
  spreads: BookSpread[];
  currentIndex: number;
  maxIndex: number;
  isBookmarked: boolean;
  isAutoPlay: boolean;
  preferences: BookPreferences;
  onPrev: () => void;
  onNext: () => void;
  onJump: (index: number) => void;
  onToggleBookmark: () => void;
  onToggleAutoPlay: () => void;
  onTogglePref: (
    key: 'soundEnabled' | 'dustEnabled' | 'grainEnabled' | 'lightLeakEnabled' | 'loupeEnabled'
  ) => void;
  onSetDeskTheme: (theme: DeskTheme) => void;
  onOpenOverview: () => void;
  onOpenNotes: () => void;
  onOpenCoverEditor: () => void;
  onOpenPrint: () => void;
}

const THEME_LABELS: { key: DeskTheme; label: string }[] = [
  { key: 'walnut', label: '胡桃木' },
  { key: 'darkroom', label: '暗房' },
  { key: 'linen', label: '晨光' },
];

export const BookControlsDock: React.FC<BookControlsDockProps> = ({
  spreads,
  currentIndex,
  maxIndex,
  isBookmarked,
  isAutoPlay,
  preferences,
  onPrev,
  onNext,
  onJump,
  onToggleBookmark,
  onToggleAutoPlay,
  onTogglePref,
  onSetDeskTheme,
  onOpenOverview,
  onOpenNotes,
  onOpenCoverEditor,
  onOpenPrint,
}) => {
  const isLight = preferences.deskTheme === 'linen';

  const surfaceClass = isLight
    ? 'bg-[#f4f0e8]/85 border-[#1e1b18]/12 text-[#2b2621] shadow-[0_8px_30px_rgba(30,24,16,0.08)]'
    : 'bg-[#1a1714]/78 border-white/10 text-[#e8e1d5] shadow-[0_12px_36px_rgba(0,0,0,0.45)]';

  const iconBtn = (active: boolean) =>
    `inline-flex items-center justify-center gap-1 h-8 px-2.5 rounded-md text-xs transition-all cursor-pointer whitespace-nowrap shrink-0 ${
      active
        ? isLight
          ? 'bg-[#1e1b18] text-[#f6f3ec]'
          : 'bg-[#d4b67d]/22 text-[#ebd19b] ring-1 ring-[#d4b67d]/40'
        : isLight
          ? 'text-[#5b5349] hover:bg-[#1e1b18]/8 hover:text-[#1e1b18]'
          : 'text-[#afa79c] hover:bg-white/8 hover:text-[#f2ebe0]'
    }`;

  return (
    <div className="print-hide relative z-30 flex flex-col items-center gap-2.5 px-4 pb-3 pt-1">
      {/* Main single floating control bar */}
      <div
        className={`flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5 px-3 py-2 rounded-xl border backdrop-blur-md max-w-[96vw] transition-colors ${surfaceClass}`}
      >
        {/* Page turn arrows + counter */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onPrev}
            disabled={currentIndex === 0}
            aria-label="上一页"
            className={`inline-flex items-center justify-center w-8 h-8 rounded-md transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
              isLight ? 'hover:bg-[#1e1b18]/10' : 'hover:bg-white/10'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span
            className="px-2 text-xs tracking-wider tabular-nums min-w-[54px] text-center opacity-85"
            style={{ fontFamily: 'var(--font-mono-exif)' }}
          >
            {String(currentIndex + 1).padStart(2, '0')} /{' '}
            {String(maxIndex + 1).padStart(2, '0')}
          </span>

          <button
            type="button"
            onClick={onNext}
            disabled={currentIndex === maxIndex}
            aria-label="下一页"
            className={`inline-flex items-center justify-center w-8 h-8 rounded-md transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
              isLight ? 'hover:bg-[#1e1b18]/10' : 'hover:bg-white/10'
            }`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Thin divider */}
        <span
          className={`hidden md:block w-px h-5 ${
            isLight ? 'bg-[#1e1b18]/12' : 'bg-white/12'
          }`}
          aria-hidden="true"
        />

        {/* Spread dot scrubber */}
        <div
          className="hidden lg:flex items-center gap-1.5 px-1.5"
          role="tablist"
          aria-label="章节进度"
        >
          {spreads.map((sp, idx) => {
            const active = idx === currentIndex;
            return (
              <button
                key={sp.id}
                type="button"
                role="tab"
                aria-selected={active}
                title={sp.title}
                onClick={() => onJump(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  active
                    ? isLight
                      ? 'w-5 bg-[#1e1b18]'
                      : 'w-5 bg-[#d4b67d]'
                    : isLight
                      ? 'w-1.5 bg-[#1e1b18]/22 hover:bg-[#1e1b18]/50'
                      : 'w-1.5 bg-white/25 hover:bg-white/55'
                }`}
              />
            );
          })}
        </div>

        <span
          className={`hidden lg:block w-px h-5 ${
            isLight ? 'bg-[#1e1b18]/12' : 'bg-white/12'
          }`}
          aria-hidden="true"
        />

        {/* Interactive effect toggles */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onTogglePref('dustEnabled')}
            title="流光与浮尘特效"
            className={iconBtn(preferences.dustEnabled)}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">流光</span>
          </button>

          <button
            type="button"
            onClick={() => onTogglePref('grainEnabled')}
            title="胶片颗粒与漏光"
            className={iconBtn(preferences.grainEnabled)}
          >
            <Film className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">胶片</span>
          </button>

          <button
            type="button"
            onClick={() => onTogglePref('loupeEnabled')}
            title="光学放大镜检查细节"
            className={iconBtn(preferences.loupeEnabled)}
          >
            <Search className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">放大镜</span>
          </button>

          <button
            type="button"
            onClick={onToggleBookmark}
            title={isBookmarked ? '移除当前页书签' : '夹入丝带书签'}
            className={iconBtn(isBookmarked)}
          >
            <Bookmark
              className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-[#b63b2d] text-[#b63b2d]' : ''}`}
            />
            <span className="hidden md:inline">书签</span>
          </button>

          <button
            type="button"
            onClick={onToggleAutoPlay}
            title={isAutoPlay ? '暂停自动翻阅' : '开启自动翻阅'}
            className={iconBtn(isAutoPlay)}
          >
            {isAutoPlay ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onTogglePref('soundEnabled')}
            title={preferences.soundEnabled ? '关闭翻页音效' : '开启翻页音效'}
            className={iconBtn(preferences.soundEnabled)}
          >
            {preferences.soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCoverEditor}
            title="定制封面标题与照片"
            className={iconBtn(false)}
          >
            <Pencil className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">封面</span>
          </button>

          <button
            type="button"
            onClick={onOpenPrint}
            title="打印排版 / 导出 PDF"
            className={iconBtn(false)}
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">打印</span>
          </button>
        </div>

        <span
          className={`hidden md:block w-px h-5 ${
            isLight ? 'bg-[#1e1b18]/12' : 'bg-white/12'
          }`}
          aria-hidden="true"
        />

        {/* Desk lighting switcher */}
        <div className="hidden md:flex items-center gap-0.5 p-0.5 rounded-lg bg-black/15">
          <SunMedium className="w-3.5 h-3.5 mx-1.5 opacity-60 shrink-0" />
          {THEME_LABELS.map((t) => {
            const active = preferences.deskTheme === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => onSetDeskTheme(t.key)}
                className={`px-2 py-1 text-[11px] rounded-md transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? isLight
                      ? 'bg-[#1e1b18] text-[#f6f3ec]'
                      : 'bg-white/18 text-[#f6f0e6]'
                    : isLight
                      ? 'text-[#5b5349] hover:text-[#1e1b18]'
                      : 'text-[#aba398] hover:text-[#f2ebe0]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Mobile quick links to overview & notes */}
        <div className="flex sm:hidden items-center gap-1">
          <button
            type="button"
            onClick={onOpenOverview}
            aria-label="一览"
            className={iconBtn(false)}
          >
            <Grid2x2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onOpenNotes}
            aria-label="批注"
            className={iconBtn(false)}
          >
            <NotebookPen className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Subtle contextual keyboard hint */}
      <p
        className={`text-[11px] tracking-wider opacity-55 hidden sm:block ${
          isLight ? 'text-[#3c362f]' : 'text-[#c9c1b5]'
        }`}
      >
        拖动书页边缘或点击左右翻页 · 方向键 ← → 切换 · 点击照片放大赏阅
      </p>
    </div>
  );
};

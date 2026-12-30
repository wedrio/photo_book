import React from 'react';
import { Plus } from 'lucide-react';
import { DeskTheme } from '../types/book';

interface TopBarProps {
  deskTheme: DeskTheme;
  activeView: 'book' | 'index' | 'overview' | 'notes';
  onGoHome: () => void;
  onJumpIndex: () => void;
  onOpenOverview: () => void;
  onOpenNotes: () => void;
  onOpenAddMemory: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  deskTheme,
  activeView,
  onGoHome,
  onJumpIndex,
  onOpenOverview,
  onOpenNotes,
  onOpenAddMemory,
}) => {
  const isLight = deskTheme === 'linen';

  const linkClass = (active: boolean) =>
    `relative py-1 text-sm tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
      active
        ? isLight
          ? 'text-[#1e1b18] font-medium'
          : 'text-[#f3ece0] font-medium'
        : isLight
          ? 'text-[#61594f] hover:text-[#1e1b18]'
          : 'text-[#b7afa4] hover:text-[#f3ece0]'
    }`;

  const underlineClass = `absolute left-0 right-0 -bottom-0.5 h-[1px] ${
    isLight ? 'bg-[#1e1b18]' : 'bg-[#d4b67d]'
  }`;

  return (
    <header
      className={`print-hide relative z-30 flex items-center justify-between gap-8 px-5 sm:px-8 lg:px-12 h-14 sm:h-16 border-b transition-colors duration-300 ${
        isLight
          ? 'border-[#1e1b18]/10 bg-[#dfd8ca]/60 backdrop-blur-md'
          : 'border-white/8 bg-black/20 backdrop-blur-md'
      }`}
    >
      {/* Zone 1: Single-line Wordmark */}
      <button
        type="button"
        onClick={onGoHome}
        className={`text-lg sm:text-xl tracking-[0.22em] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-opacity hover:opacity-80 ${
          isLight ? 'text-[#1e1b18]' : 'text-[#f4eee3]'
        }`}
        style={{ fontFamily: 'var(--font-serif-display)' }}
      >
        拾光志
      </button>

      {/* Zone 2: 4 clean single-line text nav links */}
      <nav
        className="hidden sm:flex items-center gap-7 lg:gap-9"
        aria-label="画册导航"
      >
        <button
          type="button"
          onClick={onGoHome}
          className={linkClass(activeView === 'book')}
        >
          阅览
          {activeView === 'book' && <span className={underlineClass} />}
        </button>
        <button
          type="button"
          onClick={onJumpIndex}
          className={linkClass(activeView === 'index')}
        >
          目录
          {activeView === 'index' && <span className={underlineClass} />}
        </button>
        <button
          type="button"
          onClick={onOpenOverview}
          className={linkClass(activeView === 'overview')}
        >
          一览
          {activeView === 'overview' && <span className={underlineClass} />}
        </button>
        <button
          type="button"
          onClick={onOpenNotes}
          className={linkClass(activeView === 'notes')}
        >
          批注
          {activeView === 'notes' && <span className={underlineClass} />}
        </button>
      </nav>

      {/* Zone 3: 1 primary action */}
      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onOpenAddMemory}
          className={`inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-xs sm:text-[13px] font-medium tracking-wide rounded-md transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            isLight
              ? 'bg-[#1e1b18] text-[#f6f3ec] hover:bg-[#322d28]'
              : 'bg-[#d4b67d] text-[#1a1714] hover:bg-[#e3c994]'
          }`}
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={2.2} />
          收录记忆
        </button>
      </div>
    </header>
  );
};

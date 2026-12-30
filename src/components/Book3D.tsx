import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Bookmark } from 'lucide-react';
import { BookSpread, CoverConfig, MarginaliaEntry, PhotoMeta } from '../types/book';
import { PaperSpreadPage } from './PaperSpreadPage';

interface Book3DProps {
  spreads: BookSpread[];
  currentIndex: number;
  bookmarkIndex: number | null;
  stampedSpreads: string[];
  marginalia: Record<string, MarginaliaEntry>;
  coverConfig: CoverConfig;
  loupeEnabled: boolean;
  onChangeIndex: (nextIndex: number, silent?: boolean) => void;
  onToggleBookmark: () => void;
  onToggleStamp: (spreadId: string) => void;
  onSaveMarginalia: (spreadId: string, text: string) => void;
  onOpenLightbox: (photo: PhotoMeta, spreadTitle: string) => void;
  onOpenAddMemory: () => void;
  onOpenCoverEditor: () => void;
  onOpenPrint: () => void;
}

interface DragState {
  sheetIndex: number;
  direction: 'next' | 'prev';
  startX: number;
  currentAngle: number; // 0 (right/flat) to -180 (left/flipped)
  moved: boolean;
}

export const Book3D: React.FC<Book3DProps> = ({
  spreads,
  currentIndex,
  bookmarkIndex,
  stampedSpreads,
  marginalia,
  coverConfig,
  loupeEnabled,
  onChangeIndex,
  onToggleBookmark,
  onToggleStamp,
  onSaveMarginalia,
  onOpenLightbox,
  onOpenAddMemory,
  onOpenCoverEditor,
  onOpenPrint,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);
  const [isMobile, setIsMobile] = useState(false);
  const [tilt, setTilt] = useState({ rx: 2.5, ry: 0 });
  const [drag, setDrag] = useState<DragState | null>(null);
  const [animatingSheet, setAnimatingSheet] = useState<number | null>(null);
  const prevIndexRef = useRef(currentIndex);

  const totalSpreads = spreads.length;
  const sheetCount = Math.max(0, totalSpreads - 1);
  const PAGE_W = 470;
  const PAGE_H = 590;

  // Responsive scale calculation so the full two-page hardcover sits comfortably inside the viewport
  useEffect(() => {
    const updateSize = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const mobile = vw < 768;
      setIsMobile(mobile);

      if (mobile) {
        const s = Math.min((vw - 32) / PAGE_W, (vh - 200) / PAGE_H, 0.92);
        setScale(Math.max(0.55, s));
      } else {
        const availableW = vw - 120;
        const availableH = vh - 196;
        const s = Math.min(availableW / (PAGE_W * 2), availableH / PAGE_H, 1.06);
        setScale(Math.max(0.52, s));
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Track which sheet is actively flipping for smooth z-index elevation
  useEffect(() => {
    const prev = prevIndexRef.current;
    if (prev !== currentIndex) {
      const flipping = currentIndex > prev ? prev : currentIndex;
      setAnimatingSheet(flipping);
      prevIndexRef.current = currentIndex;
      const t = window.setTimeout(() => {
        setAnimatingSheet((cur) => (cur === flipping ? null : cur));
      }, 780);
      return () => window.clearTimeout(t);
    }
  }, [currentIndex]);

  // Subtle interactive 3D tilt following cursor over the desk
  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (drag || isMobile || !stageRef.current) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const rect = stageRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: 2.5 - ny * 4.5,
      ry: nx * 5.2,
    });
  };

  const handleStageMouseLeave = () => {
    setTilt({ rx: 2.5, ry: 0 });
  };

  // Drag / click-edge page flipping physics
  const isInteractiveTarget = (target: EventTarget | null) => {
    if (!(target instanceof HTMLElement)) return false;
    return Boolean(
      target.closest(
        'button, a, input, textarea, select, [data-interactive="true"]'
      )
    );
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMobile) return;
    if (e.button !== 0 || isInteractiveTarget(e.target)) return;
    if (!stageRef.current) return;

    const rect = stageRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const clickedRight = e.clientX >= centerX;

    if (clickedRight && currentIndex < totalSpreads - 1) {
      setDrag({
        sheetIndex: currentIndex,
        direction: 'next',
        startX: e.clientX,
        currentAngle: 0,
        moved: false,
      });
      e.currentTarget.setPointerCapture(e.pointerId);
    } else if (!clickedRight && currentIndex > 0) {
      setDrag({
        sheetIndex: currentIndex - 1,
        direction: 'prev',
        startX: e.clientX,
        currentAngle: -180,
        moved: false,
      });
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag) return;
    const dx = e.clientX - drag.startX;
    const dragWidth = PAGE_W * scale * 0.95;
    const moved = drag.moved || Math.abs(dx) > 10;

    if (drag.direction === 'next') {
      const progress = Math.max(0, Math.min(1, -dx / dragWidth));
      setDrag({
        ...drag,
        currentAngle: -progress * 180,
        moved,
      });
    } else {
      const progress = Math.max(0, Math.min(1, dx / dragWidth));
      setDrag({
        ...drag,
        currentAngle: -180 + progress * 180,
        moved,
      });
    }
  };

  const handlePointerUp = () => {
    if (!drag) return;
    if (!drag.moved) {
      // Crisp single click turns the page naturally
      if (drag.direction === 'next') {
        onChangeIndex(Math.min(totalSpreads - 1, currentIndex + 1));
      } else {
        onChangeIndex(Math.max(0, currentIndex - 1));
      }
    } else if (drag.direction === 'next') {
      if (drag.currentAngle < -68) {
        onChangeIndex(Math.min(totalSpreads - 1, currentIndex + 1));
      }
    } else {
      if (drag.currentAngle > -112) {
        onChangeIndex(Math.max(0, currentIndex - 1));
      }
    }
    setDrag(null);
  };

  // Compute physical stack thickness on left & right edges
  const leftThickness = Math.max(2, currentIndex * 3.2);
  const rightThickness = Math.max(2, (totalSpreads - 1 - currentIndex) * 3.2);

  // Center closed cover & closed back cover horizontally inside stage
  const centerShiftX =
    currentIndex === 0
      ? -PAGE_W * 0.5
      : currentIndex === totalSpreads - 1
        ? PAGE_W * 0.5
        : 0;

  // Dynamic ribbon visibility when bookmark is on current spread or inside open book
  const isCurrentBookmarked = bookmarkIndex === currentIndex;

  // --- MOBILE SINGLE-PAGE FALLBACK ---
  if (isMobile) {
    const spread = spreads[currentIndex];
    const showRight =
      spread.template === 'cover' ||
      (spread.template !== 'backcover' && currentIndex > 0);
    return (
      <div className="relative flex-1 flex items-center justify-center w-full px-3 py-2 overflow-hidden">
        <div
          className="relative rounded-r-[4px] shadow-[0_24px_50px_rgba(0,0,0,0.45)] overflow-hidden transition-transform duration-300"
          style={{
            width: `${PAGE_W}px`,
            height: `${PAGE_H}px`,
            transform: `scale(${scale})`,
            transformOrigin: 'center center',
          }}
        >
          <PaperSpreadPage
            spread={spread}
            side={showRight ? 'right' : 'left'}
            spreadIndex={currentIndex}
            allSpreads={spreads}
            coverConfig={coverConfig}
            pageNumber={currentIndex * 2}
            isStamped={stampedSpreads.includes(spread.id)}
            isBookmarked={isCurrentBookmarked}
            marginalia={marginalia[spread.id]}
            loupeEnabled={loupeEnabled}
            onOpenLightbox={onOpenLightbox}
            onJumpToSpread={(idx) => onChangeIndex(idx)}
            onToggleStamp={onToggleStamp}
            onSaveMarginalia={onSaveMarginalia}
            onOpenAddMemory={onOpenAddMemory}
            onOpenCoverEditor={onOpenCoverEditor}
            onOpenPrint={onOpenPrint}
          />
        </div>

        {/* Left/Right edge mobile turn controls */}
        <button
          type="button"
          onClick={() => onChangeIndex(Math.max(0, currentIndex - 1))}
          disabled={currentIndex === 0}
          aria-label="上一页"
          className="absolute left-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/45 text-white/90 flex items-center justify-center disabled:opacity-20 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => onChangeIndex(Math.min(totalSpreads - 1, currentIndex + 1))}
          disabled={currentIndex === totalSpreads - 1}
          aria-label="下一页"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/45 text-white/90 flex items-center justify-center disabled:opacity-20 cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    );
  }

  // --- DESKTOP REALISTIC 3D DOUBLE-SIDED BOOK ---
  return (
    <div
      ref={stageRef}
      onMouseMove={handleStageMouseMove}
      onMouseLeave={handleStageMouseLeave}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="book-stage relative flex-1 flex items-center justify-center w-full select-none overflow-hidden touch-none cursor-grab active:cursor-grabbing"
    >
      {/* Side floating quick page turn arrows */}
      <button
        type="button"
        data-interactive="true"
        onClick={(e) => {
          e.stopPropagation();
          onChangeIndex(Math.max(0, currentIndex - 1));
        }}
        disabled={currentIndex === 0}
        aria-label="上一页"
        className="hidden md:flex absolute left-4 lg:left-7 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full items-center justify-center bg-black/28 border border-white/12 text-[#efe8dc] backdrop-blur-sm hover:bg-black/50 hover:scale-105 transition-all disabled:opacity-15 disabled:cursor-not-allowed cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        type="button"
        data-interactive="true"
        onClick={(e) => {
          e.stopPropagation();
          onChangeIndex(Math.min(totalSpreads - 1, currentIndex + 1));
        }}
        disabled={currentIndex === totalSpreads - 1}
        aria-label="下一页"
        className="hidden md:flex absolute right-4 lg:right-7 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full items-center justify-center bg-black/28 border border-white/12 text-[#efe8dc] backdrop-blur-sm hover:bg-black/50 hover:scale-105 transition-all disabled:opacity-15 disabled:cursor-not-allowed cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Scaled 3D Book Rig */}
      <div
        className="book-rig relative"
        style={{
          width: `${PAGE_W * 2}px`,
          height: `${PAGE_H}px`,
          transform: `scale(${scale}) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateX(${centerShiftX}px)`,
          transition: drag
            ? 'none'
            : 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* Ground contact cast shadow underneath the hardcover */}
        <div
          className="pointer-events-none absolute -bottom-7 h-16 rounded-full transition-all duration-700"
          style={{
            left: currentIndex === 0 ? `${PAGE_W - 14}px` : '-18px',
            right: currentIndex === totalSpreads - 1 ? `${PAGE_W - 14}px` : '-18px',
            background:
              'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.58) 0%, rgba(0,0,0,0.22) 52%, transparent 78%)',
            filter: 'blur(12px)',
          }}
        />

        {/* Hardcover backing board matching pure white printed photobook */}
        <div
          className="pointer-events-none absolute -top-2 -bottom-2 rounded-[4px] bg-[#f4f2ec] border border-black/10 shadow-[0_18px_42px_rgba(0,0,0,0.48)] transition-all duration-700"
          style={{
            left: currentIndex === 0 ? `${PAGE_W - 4}px` : '-8px',
            right: currentIndex === totalSpreads - 1 ? `${PAGE_W - 4}px` : '-8px',
          }}
        />

        {/* Left visible layered paper stack edge */}
        {currentIndex > 0 && (
          <div
            className="pointer-events-none absolute top-0 bottom-0 page-stack-left border-l border-[#a89f90]/50 shadow-[inset_0_0_8px_rgba(0,0,0,0.18)] transition-all duration-500"
            style={{
              width: `${leftThickness}px`,
              left: `${-leftThickness}px`,
            }}
          />
        )}

        {/* Right visible layered paper stack edge */}
        {currentIndex < totalSpreads - 1 && (
          <div
            className="pointer-events-none absolute top-0 bottom-0 page-stack-right border-r border-[#a89f90]/50 shadow-[inset_0_0_8px_rgba(0,0,0,0.18)] transition-all duration-500"
            style={{
              width: `${rightThickness}px`,
              right: `${-rightThickness}px`,
            }}
          />
        )}

        {/* Center spine recessed groove */}
        {currentIndex > 0 && currentIndex < totalSpreads - 1 && (
          <div
            className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-5 z-[40]"
            style={{
              background:
                'linear-gradient(to right, transparent 0%, rgba(20,15,10,0.18) 38%, rgba(12,9,6,0.34) 50%, rgba(20,15,10,0.18) 62%, transparent 100%)',
            }}
          />
        )}

        {/* Interactive Silk Bookmark Ribbon tucked into the spine */}
        {currentIndex > 0 && currentIndex < totalSpreads - 1 && (
          <button
            type="button"
            data-interactive="true"
            onClick={(e) => {
              e.stopPropagation();
              onToggleBookmark();
            }}
            title={isCurrentBookmarked ? '移除丝带书签' : '在此页夹入丝带书签'}
            className={`animate-ribbon absolute -top-3 left-1/2 -translate-x-1/2 z-[65] w-4 transition-all duration-300 cursor-pointer flex flex-col items-center ${
              isCurrentBookmarked ? 'h-16 opacity-100' : 'h-8 opacity-45 hover:opacity-85 hover:h-11'
            }`}
          >
            <div
              className="w-full flex-1 bg-gradient-to-b from-[#9c2f23] via-[#b63b2d] to-[#8d271c] shadow-[0_3px_8px_rgba(0,0,0,0.38)]"
              style={{
                clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)',
              }}
            />
            {isCurrentBookmarked && (
              <Bookmark className="sr-only" />
            )}
          </button>
        )}

        {/* Double-sided 3D flipping sheets */}
        {Array.from({ length: sheetCount }).map((_, i) => {
          const isFlipped = i < currentIndex;
          const isDraggingThis = drag?.sheetIndex === i;
          const isAnimatingThis = animatingSheet === i;

          const angle = isDraggingThis
            ? drag.currentAngle
            : isFlipped
              ? -180
              : 0;

          // Z-index layering ensures unflipped sheets stack top-to-bottom on right,
          // flipped sheets stack bottom-to-top on left, and active flipping sheet stays above all
          const zIndex = isDraggingThis || isAnimatingThis
            ? 80
            : isFlipped
              ? 10 + i
              : 10 + (sheetCount - i);

          // Dynamic curl sheen intensity peaks at 90 degrees mid-turn
          const turnRad = (Math.abs(angle) / 180) * Math.PI;
          const midCurlShadow = Math.sin(turnRad);

          const frontSpread = spreads[i];
          const backSpread = spreads[i + 1];

          return (
            <div
              key={`sheet-${frontSpread.id}-${backSpread.id}`}
              className="book-sheet absolute top-0 left-1/2"
              style={{
                width: `${PAGE_W}px`,
                height: `${PAGE_H}px`,
                zIndex,
                transform: `rotateY(${angle}deg)`,
                transition: isDraggingThis
                  ? 'none'
                  : 'transform 0.78s cubic-bezier(0.24, 0.92, 0.34, 1)',
              }}
            >
              {/* FRONT FACE (visible on the RIGHT before flip) */}
              <div
                className={`book-face absolute inset-0 overflow-hidden shadow-[inset_1px_0_0_rgba(0,0,0,0.06)] ${
                  i === 0 ? 'rounded-r-[5px]' : 'rounded-r-[2px]'
                }`}
              >
                <PaperSpreadPage
                  spread={frontSpread}
                  side="right"
                  spreadIndex={i}
                  allSpreads={spreads}
                  coverConfig={coverConfig}
                  pageNumber={i > 0 ? i * 2 + 1 : undefined}
                  isStamped={stampedSpreads.includes(frontSpread.id)}
                  isBookmarked={bookmarkIndex === i}
                  marginalia={marginalia[frontSpread.id]}
                  loupeEnabled={loupeEnabled}
                  onOpenLightbox={onOpenLightbox}
                  onJumpToSpread={(idx) => onChangeIndex(idx)}
                  onToggleStamp={onToggleStamp}
                  onSaveMarginalia={onSaveMarginalia}
                  onOpenAddMemory={onOpenAddMemory}
                  onOpenCoverEditor={onOpenCoverEditor}
                  onOpenPrint={onOpenPrint}
                />
                {/* Moving shadow/sheen overlay while curling */}
                {(isDraggingThis || isAnimatingThis) && (
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background: `linear-gradient(to left, rgba(20,16,12,${midCurlShadow * 0.28}) 0%, rgba(255,248,236,${midCurlShadow * 0.14}) 38%, rgba(0,0,0,${midCurlShadow * 0.12}) 100%)`,
                    }}
                  />
                )}
              </div>

              {/* BACK FACE (visible on the LEFT after flip) */}
              <div
                className={`book-face book-face-back absolute inset-0 overflow-hidden shadow-[inset_-1px_0_0_rgba(0,0,0,0.06)] ${
                  i === sheetCount - 1 ? 'rounded-l-[5px]' : 'rounded-l-[2px]'
                }`}
              >
                <PaperSpreadPage
                  spread={backSpread}
                  side="left"
                  spreadIndex={i + 1}
                  allSpreads={spreads}
                  coverConfig={coverConfig}
                  pageNumber={
                    i + 1 < totalSpreads - 1 ? (i + 1) * 2 : undefined
                  }
                  isStamped={stampedSpreads.includes(backSpread.id)}
                  isBookmarked={bookmarkIndex === i + 1}
                  marginalia={marginalia[backSpread.id]}
                  loupeEnabled={loupeEnabled}
                  onOpenLightbox={onOpenLightbox}
                  onJumpToSpread={(idx) => onChangeIndex(idx)}
                  onToggleStamp={onToggleStamp}
                  onSaveMarginalia={onSaveMarginalia}
                  onOpenAddMemory={onOpenAddMemory}
                  onOpenCoverEditor={onOpenCoverEditor}
                  onOpenPrint={onOpenPrint}
                />
                {/* Moving curl lighting while rotating back */}
                {(isDraggingThis || isAnimatingThis) && (
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background: `linear-gradient(to right, rgba(20,16,12,${midCurlShadow * 0.28}) 0%, rgba(255,248,236,${midCurlShadow * 0.14}) 40%, rgba(0,0,0,${midCurlShadow * 0.12}) 100%)`,
                    }}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

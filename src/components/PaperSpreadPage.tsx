import React, { useState } from 'react';
import {
  Camera,
  Maximize2,
  Bookmark,
  PenLine,
  Stamp,
  RotateCcw,
  Plus,
  Pencil,
  Printer,
} from 'lucide-react';
import { BookSpread, CoverConfig, MarginaliaEntry, PhotoMeta } from '../types/book';

interface PaperSpreadPageProps {
  spread: BookSpread;
  side: 'left' | 'right';
  spreadIndex: number;
  allSpreads: BookSpread[];
  coverConfig?: CoverConfig;
  pageNumber?: number;
  isStamped: boolean;
  isBookmarked: boolean;
  marginalia?: MarginaliaEntry;
  loupeEnabled: boolean;
  onOpenLightbox: (photo: PhotoMeta, spreadTitle: string) => void;
  onJumpToSpread: (index: number) => void;
  onToggleStamp: (spreadId: string) => void;
  onSaveMarginalia: (spreadId: string, text: string) => void;
  onOpenAddMemory: () => void;
  onOpenCoverEditor?: () => void;
  onOpenPrint?: () => void;
}

/** Resilient photo frame with zero-broken-image fallback & optional optical loupe */
const PhotoFrame: React.FC<{
  photo: PhotoMeta;
  spreadTitle: string;
  className?: string;
  imgClassName?: string;
  loupeEnabled: boolean;
  onOpenLightbox: (photo: PhotoMeta, spreadTitle: string) => void;
}> = ({
  photo,
  spreadTitle,
  className = '',
  imgClassName = '',
  loupeEnabled,
  onOpenLightbox,
}) => {
  const [failed, setFailed] = useState(false);
  const [loupe, setLoupe] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!loupeEnabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setLoupe({ x, y, active: true });
  };

  return (
    <div
      className={`group relative overflow-hidden bg-[#eae5dc] select-none ${className}`}
      data-interactive="true"
      onClick={(e) => {
        e.stopPropagation();
        if (!failed) onOpenLightbox(photo, spreadTitle);
      }}
      onMouseMove={handleMove}
      onMouseLeave={() => setLoupe((s) => ({ ...s, active: false }))}
      role="button"
      tabIndex={0}
      aria-label={`放大赏阅：${photo.alt}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (!failed) onOpenLightbox(photo, spreadTitle);
        }
      }}
      style={{ cursor: loupeEnabled ? 'crosshair' : 'zoom-in' }}
    >
      {!failed ? (
        <img
          src={photo.src}
          alt={photo.alt}
          referrerPolicy="no-referrer"
          draggable={false}
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.018] ${imgClassName}`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center bg-gradient-to-br from-[#35302a] to-[#1f1c18] text-[#dfd6c8]">
          <Camera className="w-5 h-5 opacity-60 mb-1" />
          <span className="text-[10px] tracking-wide">{photo.alt}</span>
        </div>
      )}

      {/* Subtle glass sheen hover */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background:
            'linear-gradient(125deg, rgba(255,250,238,0.16) 0%, transparent 45%, rgba(0,0,0,0.08) 100%)',
        }}
      />

      {!loupeEnabled && !failed && (
        <span className="pointer-events-none absolute top-2 right-2 inline-flex items-center justify-center w-6 h-6 rounded-full bg-black/42 text-white/90 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <Maximize2 className="w-3 h-3" />
        </span>
      )}

      {/* Optical Loupe Magnifier lens */}
      {loupeEnabled && loupe.active && !failed && (
        <div
          className="pointer-events-none absolute w-28 h-28 rounded-full border-2 border-[#e9dec8]/90 shadow-[0_10px_28px_rgba(0,0,0,0.45),inset_0_0_16px_rgba(0,0,0,0.2)] overflow-hidden z-20"
          style={{
            left: `${loupe.x}%`,
            top: `${loupe.y}%`,
            transform: 'translate(-50%, -50%)',
            backgroundImage: `url("${photo.src}")`,
            backgroundRepeat: 'no-repeat',
            backgroundSize: '260%',
            backgroundPosition: `${loupe.x}% ${loupe.y}%`,
          }}
        />
      )}
    </div>
  );
};

const photoAspectClass = (photo?: PhotoMeta) => {
  if (photo?.aspect === '3/4') return 'aspect-[3/4]';
  if (photo?.aspect === '4/3') return 'aspect-[3/2]';
  if (photo?.aspect === '1/1') return 'aspect-square';
  return 'aspect-[16/9]';
};

/** Compact interactive cinnabar seal stamp */
const CinnabarStamp: React.FC<{
  label?: string;
  isStamped: boolean;
  onToggle: () => void;
}> = ({ label = '珍藏', isStamped, onToggle }) => (
  <button
    type="button"
    data-interactive="true"
    onClick={(e) => {
      e.stopPropagation();
      onToggle();
    }}
    title={isStamped ? '取消珍藏印章' : '加盖朱砂印章'}
    className={`group inline-flex items-center transition-all cursor-pointer shrink-0 ${
      isStamped ? 'text-[#b63b2d]' : 'text-[#8c8478] hover:text-[#b63b2d]'
    }`}
  >
    {isStamped ? (
      <span
        className="animate-stamp inline-flex items-center justify-center w-8 h-8 rounded-[2px] border-[1.75px] border-[#b63b2d] text-[#b63b2d] text-[10.5px] font-semibold leading-none tracking-widest bg-[#b63b2d]/[0.05]"
        style={{ fontFamily: 'var(--font-serif-display)' }}
      >
        <span className="writing-vertical text-center leading-[1.06]">{label}</span>
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 text-[10px] border border-dashed border-[#8c8478]/45 rounded px-1.5 py-0.5 group-hover:border-[#b63b2d]/60 transition-colors">
        <Stamp className="w-2.5 h-2.5" />
        印
      </span>
    )}
  </button>
);

/** Inline SVG vintage train ticket stub */
const VintageTicketStub: React.FC<{
  ticket: NonNullable<BookSpread['ticketStub']>;
  date: string;
}> = ({ ticket, date }) => (
  <div className="relative bg-[#efe7d6] border border-[#b7aa92]/60 px-3 py-2 shadow-[0_3px_10px_rgba(30,22,12,0.1)] rotate-[-1.8deg] hover:rotate-0 transition-transform duration-300 w-full max-w-[210px] shrink-0">
    <div className="washi-tape absolute -top-2 left-1/2 -translate-x-1/2 w-12 h-3 rotate-[2deg]" />
    <div className="flex items-center justify-between text-[9px] tracking-widest text-[#776c5d] border-b border-dashed border-[#b7aa92]/70 pb-1">
      <span>{ticket.line}</span>
      <span style={{ fontFamily: 'var(--font-mono-exif)' }}>{ticket.serial}</span>
    </div>
    <div className="flex items-center justify-between py-1 text-[#2a241e]">
      <span
        className="text-xs font-medium tracking-wider"
        style={{ fontFamily: 'var(--font-serif-display)' }}
      >
        {ticket.from}
      </span>
      <svg width="34" height="8" viewBox="0 0 34 8" className="text-[#8a7f6d] shrink-0">
        <line x1="1" y1="4" x2="29" y2="4" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
        <path d="M26 1.5 L32 4 L26 6.5" fill="none" stroke="currentColor" strokeWidth="1" />
      </svg>
      <span
        className="text-xs font-medium tracking-wider"
        style={{ fontFamily: 'var(--font-serif-display)' }}
      >
        {ticket.to}
      </span>
    </div>
    <div
      className="flex items-center justify-between text-[9px] text-[#776c5d] tabular-nums"
      style={{ fontFamily: 'var(--font-mono-exif)' }}
    >
      <span>{ticket.seat}</span>
      <span>{date}</span>
    </div>
  </div>
);

/** Ultra-compact inline marginalia trigger */
const MarginaliaLine: React.FC<{
  spreadId: string;
  entry?: MarginaliaEntry;
  onSave: (spreadId: string, text: string) => void;
}> = ({ spreadId, entry, onSave }) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(entry?.text ?? '');

  const commit = () => {
    onSave(spreadId, draft.trim());
    setEditing(false);
  };

  if (editing) {
    return (
      <div
        data-interactive="true"
        onClick={(e) => e.stopPropagation()}
        className="flex-1 min-w-0"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              commit();
            }
          }}
          autoFocus
          placeholder="留一句批注..."
          className="w-full text-[11px] bg-[#ece6da]/80 text-[#2b2621] px-2 py-1 rounded border border-[#1e1b18]/20 focus:outline-none focus:border-[#b63b2d]/60"
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      data-interactive="true"
      onClick={(e) => {
        e.stopPropagation();
        setDraft(entry?.text ?? '');
        setEditing(true);
      }}
      className="flex-1 min-w-0 text-left group cursor-pointer truncate"
    >
      {entry?.text ? (
        <span className="inline-flex items-center gap-1 text-[10.5px] text-[#5e564c] italic truncate max-w-full">
          <PenLine className="w-2.5 h-2.5 shrink-0 text-[#b63b2d]/70" />
          <span className="truncate">「{entry.text}」</span>
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 text-[10px] text-[#928a7e] group-hover:text-[#5b5349] transition-colors">
          <PenLine className="w-2.5 h-2.5" />
          写一句批注...
        </span>
      )}
    </button>
  );
};

export const PaperSpreadPage: React.FC<PaperSpreadPageProps> = ({
  spread,
  side,
  spreadIndex,
  allSpreads,
  coverConfig,
  pageNumber,
  isStamped,
  isBookmarked,
  marginalia,
  loupeEnabled,
  onOpenLightbox,
  onJumpToSpread,
  onToggleStamp,
  onSaveMarginalia,
  onOpenAddMemory,
  onOpenCoverEditor,
  onOpenPrint,
}) => {
  const activeCover: CoverConfig = coverConfig ?? {
    title: '拾光志',
    year: '2026',
    subtitle: '第一次出游 · 冬日徒步',
    photoSrc:
      spread.primaryPhoto?.src ?? '/photos/2026/trip-24.jpg',
    photoAlt: spread.primaryPhoto?.alt ?? spread.title,
    photoPositionY: 50,
  };

  const bottomParagraph =
    activeCover.subtitle && activeCover.subtitle.trim().length > 0
      ? activeCover.subtitle
      : '把散落在旅途里的日常与光线，\n安静地装订进这一册。';

  // 1. PRINTABLE MINIMALIST FRONT COVER (Full-bleed top 54% photo · Airy white lower band)
  if (spread.template === 'cover' && side === 'right') {
    return (
      <div className="group relative w-full h-full print-cover-white flex flex-col select-none overflow-hidden">
        {/* Seamless edge-to-edge top cover photograph (~1.85:1 matching 16:9 hero photo cleanly) */}
        <div className="relative h-[54%] w-full overflow-hidden bg-[#eae5dc] shrink-0">
          <img
            src={activeCover.photoSrc}
            alt={activeCover.photoAlt}
            referrerPolicy="no-referrer"
            draggable={false}
            className="w-full h-full object-cover"
            style={{ objectPosition: `50% ${activeCover.photoPositionY}%` }}
          />
          {onOpenCoverEditor && (
            <button
              type="button"
              data-interactive="true"
              onClick={(e) => {
                e.stopPropagation();
                onOpenCoverEditor();
              }}
              className="print-hide absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] rounded-md bg-black/48 text-[#faf8f4] border border-white/20 backdrop-blur-sm opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-black/70 transition-all cursor-pointer"
            >
              <Pencil className="w-3 h-3" />
              定制封面
            </button>
          )}
        </div>

        {/* Lower ~46% airy pure white surface: small middle title + short bottom paragraph */}
        <div className="relative flex-1 flex flex-col items-center justify-between px-10 py-8 text-center text-[#2b2621]">
          <div className="flex-1 flex flex-col items-center justify-center">
            <h1
              className="text-[19px] sm:text-[21px] tracking-[0.28em] pl-[0.28em] font-normal text-[#26221e]"
              style={{ fontFamily: 'var(--font-serif-display)' }}
            >
              {activeCover.title}
            </h1>
            <p
              className="mt-2 text-[10.5px] tracking-[0.26em] pl-[0.26em] text-[#8d8579] tabular-nums"
              style={{ fontFamily: 'var(--font-mono-exif)' }}
            >
              {activeCover.year}
            </p>
          </div>

          {/* Short minimalist bottom paragraph */}
          <div className="pb-4">
            <p className="text-[11px] leading-[1.9] tracking-[0.12em] text-[#756d62] whitespace-pre-line max-w-[240px] mx-auto">
              {bottomParagraph}
            </p>
          </div>

          <span className="print-hide absolute bottom-2.5 text-[9.5px] tracking-[0.2em] text-[#a39b90] opacity-75 group-hover:opacity-100 transition-opacity">
            点击或向左拖动翻开画册 →
          </span>
        </div>

        {/* Realistic subtle diagonal afternoon sunlight across the printed cover */}
        <div className="pointer-events-none absolute inset-0 cover-sunlight-beam print-hide" />

        {/* Subtle physical hardcover hinge groove on left spine edge */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-6"
          style={{
            background:
              'linear-gradient(to right, rgba(0,0,0,0.22) 0%, rgba(255,255,255,0.26) 30%, rgba(0,0,0,0.08) 50%, transparent 100%)',
          }}
        />
      </div>
    );
  }

  // 2. MATCHING PURE WHITE PRINTABLE HARDCOVER BACK COVER
  if (spread.template === 'backcover' && side === 'left') {
    return (
      <div className="relative w-full h-full print-cover-white flex flex-col justify-between px-9 py-10 select-none overflow-hidden text-[#2a2520]">
        {/* Spine hinge groove on right edge */}
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-6"
          style={{
            background:
              'linear-gradient(to left, rgba(0,0,0,0.22) 0%, rgba(255,255,255,0.26) 30%, rgba(0,0,0,0.08) 50%, transparent 100%)',
          }}
        />

        <div className="relative z-10 text-center text-[10px] tracking-[0.26em] text-[#8f877b]">
          PRINT EDITION · {activeCover.year}
        </div>

        <div className="relative z-10 flex flex-col items-center text-center gap-4 px-4 my-auto">
          <span
            className="text-3xl tracking-[0.18em] pl-[0.18em] text-[#24201c]"
            style={{ fontFamily: 'var(--font-handwriting)' }}
          >
            {activeCover.title}
          </span>
          <p className="text-xs leading-relaxed text-[#6c645a] max-w-[230px]">
            {spread.essay}
          </p>

          <div className="print-hide flex flex-wrap items-center justify-center gap-2 pt-3">
            <button
              type="button"
              data-interactive="true"
              onClick={(e) => {
                e.stopPropagation();
                onJumpToSpread(0);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] tracking-wider rounded border border-[#1e1b18]/20 text-[#3c362f] hover:bg-[#1e1b18]/6 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              重翻封面
            </button>
            <button
              type="button"
              data-interactive="true"
              onClick={(e) => {
                e.stopPropagation();
                onOpenAddMemory();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] tracking-wider rounded bg-[#1e1b18] text-[#faf9f6] hover:bg-[#35302a] transition-colors cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              收录新页
            </button>
            {onOpenPrint && (
              <button
                type="button"
                data-interactive="true"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenPrint();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] tracking-wider rounded border border-[#1e1b18]/20 text-[#3c362f] hover:bg-[#1e1b18]/6 transition-colors cursor-pointer"
              >
                <Printer className="w-3 h-3" />
                打印成册
              </button>
            )}
          </div>
        </div>

        {/* Minimal printed monograph barcode SVG */}
        <div className="relative z-10 flex flex-col items-center gap-1.5 opacity-65">
          <svg width="104" height="18" viewBox="0 0 110 20" aria-hidden="true">
            {[2, 6, 8, 13, 18, 21, 25, 31, 34, 40, 44, 49, 53, 57, 62, 68, 71, 77, 81, 86, 92, 96, 102, 106].map(
              (x, idx) => (
                <rect
                  key={x}
                  x={x}
                  y={0}
                  width={idx % 3 === 0 ? 2.2 : 1.1}
                  height={20}
                  fill="#3a352f"
                />
              )
            )}
          </svg>
          <span
            className="text-[9px] tracking-[0.22em] text-[#756d62]"
            style={{ fontFamily: 'var(--font-mono-exif)' }}
          >
            ARCHIVE · {activeCover.year}
          </span>
        </div>
      </div>
    );
  }

  // Minimal hairline page chrome
  const PageChromeTop = () => (
    <div className="flex items-center justify-between text-[9.5px] tracking-[0.16em] text-[#8a8277] pb-1.5 shrink-0">
      <span className="truncate">{side === 'left' ? spread.chapterLabel : spread.title}</span>
      <span className="flex items-center gap-1.5 shrink-0" style={{ fontFamily: 'var(--font-mono-exif)' }}>
        {isBookmarked && side === 'right' && (
          <Bookmark className="w-2.5 h-2.5 fill-[#b63b2d] text-[#b63b2d]" />
        )}
        {spread.date}
      </span>
    </div>
  );

  const PageChromeBottom = ({ extra }: { extra?: React.ReactNode }) => (
    <div className="pt-1.5 flex items-center justify-between gap-2 text-[9.5px] tracking-[0.16em] text-[#8d8579] shrink-0 tabular-nums">
      <div className="min-w-0 flex-1 flex items-center gap-2">
        {extra ?? <span className="truncate">{spread.location}</span>}
      </div>
      <span className="shrink-0" style={{ fontFamily: 'var(--font-serif-num)' }}>
        {pageNumber !== undefined ? String(pageNumber).padStart(2, '0') : ''}
      </span>
    </div>
  );

  // 3. PREFACE & VISUAL THUMBNAIL CONTACT SHEET INDEX
  if (spread.template === 'preface') {
    const contentChapters = allSpreads
      .map((s, idx) => ({ spread: s, idx }))
      .filter(
        (item) =>
          item.spread.template !== 'cover' &&
          item.spread.template !== 'preface' &&
          item.spread.template !== 'backcover'
      );

    if (side === 'left') {
      return (
        <div className="relative w-full h-full paper-surface flex flex-col px-6 py-5 overflow-hidden">
          <div className="pointer-events-none absolute inset-0 gutter-left" />
          <PageChromeTop />

          <div className="flex-1 flex flex-col justify-center gap-4 min-h-0 py-2">
            {spread.primaryPhoto && (
              <PhotoFrame
                photo={spread.primaryPhoto}
                spreadTitle={spread.title}
                loupeEnabled={loupeEnabled}
                onOpenLightbox={onOpenLightbox}
                className={`w-full ${photoAspectClass(spread.primaryPhoto)} shadow-[0_10px_28px_rgba(25,18,12,0.12)]`}
              />
            )}

            <div className="px-1 space-y-1.5 text-center">
              <p
                className="text-[15px] tracking-[0.16em] text-[#211d19]"
                style={{ fontFamily: 'var(--font-serif-display)' }}
              >
                {spread.pullQuote ?? spread.title}
              </p>
              <p className="text-[11px] leading-relaxed text-[#71695e] max-w-[300px] mx-auto">
                {spread.essay}
              </p>
            </div>
          </div>

          <PageChromeBottom />
        </div>
      );
    }

    // Right page: VISUAL thumbnail index (click any photo tile to jump!)
    return (
      <div className="relative w-full h-full paper-surface flex flex-col px-6 py-5 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 gutter-right" />
        <PageChromeTop />

        <div className="mt-2 mb-2.5 flex items-baseline justify-between shrink-0">
          <h2
            className="text-lg tracking-[0.22em] text-[#1e1b18]"
            style={{ fontFamily: 'var(--font-serif-display)' }}
          >
            视觉索引
          </h2>
          <span
            className="text-[9.5px] tracking-[0.2em] text-[#847c72]"
            style={{ fontFamily: 'var(--font-mono-exif)' }}
          >
            INDEX · {contentChapters.length} SPREADS
          </span>
        </div>

        <div className="flex-1 grid grid-cols-3 gap-x-2.5 gap-y-4 content-center py-1 min-h-0">
          {contentChapters.map(({ spread: item, idx }, order) => (
            <button
              key={item.id}
              type="button"
              data-interactive="true"
              onClick={(e) => {
                e.stopPropagation();
                onJumpToSpread(idx);
              }}
              className="group text-left flex flex-col gap-1.5 cursor-pointer"
            >
              <div className="relative w-full aspect-[4/3] overflow-hidden bg-[#e4ddd2] shadow-[0_3px_10px_rgba(24,18,12,0.1)]">
                {item.primaryPhoto ? (
                  <img
                    src={item.primaryPhoto.src}
                    alt={item.primaryPhoto.alt}
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[10px] text-[#7a7266]">
                    {item.title}
                  </div>
                )}
              </div>
              <div className="flex items-baseline justify-between gap-1 px-0.5">
                <span
                  className="text-[10px] font-medium text-[#27221d] group-hover:text-[#b63b2d] transition-colors truncate"
                  style={{ fontFamily: 'var(--font-serif-display)' }}
                >
                  {String(order + 1).padStart(2, '0')} · {item.chapterLabel.replace(/^\d+\s*·\s*/, '')}
                </span>
                <span
                  className="text-[8.5px] text-[#8d8579] tabular-nums shrink-0"
                  style={{ fontFamily: 'var(--font-serif-num)' }}
                >
                  {String(idx * 2).padStart(2, '0')}
                </span>
              </div>
            </button>
          ))}
        </div>

        <PageChromeBottom extra={<span>点击任意缩略图即可翻阅该跨页</span>} />
      </div>
    );
  }

  // 4. LEFT PAGES OF PHOTO SPREADS (80%+ pure photography, zero prose clutter!)
  const sec1 = spread.secondaryPhotos?.[0];
  const sec2 = spread.secondaryPhotos?.[1];

  if (side === 'left') {
    // Scrapbook left: balanced dual stacked polaroids with washi tape — zero overlap over captions!
    if (spread.template === 'scrapbook') {
      return (
        <div className="relative w-full h-full paper-surface flex flex-col px-5 py-4 overflow-hidden">
          <div className="pointer-events-none absolute inset-0 gutter-left" />
          <PageChromeTop />

          <div className="relative flex-1 flex flex-col items-center justify-center gap-2.5 min-h-0 py-0.5">
            {spread.primaryPhoto && (
              <div className="relative w-[88%] bg-[#fcfbf8] p-1.5 pb-3 shadow-[0_10px_26px_rgba(28,20,12,0.14)] rotate-[-1.4deg] hover:rotate-0 transition-transform duration-500 self-start ml-0.5">
                <div className="washi-tape absolute -top-2 left-7 w-14 h-3.5 rotate-[-5deg] z-10" />
                <div className="washi-tape absolute -top-1.5 right-7 w-12 h-3 rotate-[6deg] z-10" />
                <PhotoFrame
                  photo={spread.primaryPhoto}
                  spreadTitle={spread.title}
                  loupeEnabled={loupeEnabled}
                  onOpenLightbox={onOpenLightbox}
                  className={`w-full ${photoAspectClass(spread.primaryPhoto)}`}
                />
                <p
                  className="mt-1.5 text-[10px] text-center text-[#5c5449] tracking-wide truncate"
                  style={{ fontFamily: 'var(--font-serif-display)' }}
                >
                  {spread.primaryPhoto.caption}
                </p>
              </div>
            )}

            {sec2 && (
              <div className="relative w-[74%] bg-[#fcfbf8] p-1.5 pb-2.5 shadow-[0_10px_22px_rgba(22,16,10,0.16)] rotate-[1.8deg] hover:rotate-0 transition-transform duration-500 self-end mr-1">
                <div className="washi-tape absolute -top-2 left-1/2 -translate-x-1/2 w-12 h-3 rotate-[-3deg] z-10" />
                <PhotoFrame
                  photo={sec2}
                  spreadTitle={spread.title}
                  loupeEnabled={loupeEnabled}
                  onOpenLightbox={onOpenLightbox}
                  className={`w-full ${photoAspectClass(sec2)}`}
                />
                <p className="mt-1 text-[9.5px] text-center text-[#6c6459] truncate">
                  {sec2.caption}
                </p>
              </div>
            )}
          </div>

          <PageChromeBottom />
        </div>
      );
    }

    // Portrait left: classic fine-art vertical cotton-matted photograph
    if (spread.template === 'portrait') {
      return (
        <div className="relative w-full h-full paper-surface flex flex-col px-6 py-4 overflow-hidden">
          <div className="pointer-events-none absolute inset-0 gutter-left" />
          <PageChromeTop />

          <div className="flex-1 flex flex-col items-center justify-center min-h-0 py-2">
            {spread.primaryPhoto && (
              <div className="w-[88%] p-2 bg-[#fdfcf9] shadow-[0_12px_28px_rgba(26,20,14,0.12)] border border-[#1e1b18]/6">
                <PhotoFrame
                  photo={spread.primaryPhoto}
                  spreadTitle={spread.title}
                  loupeEnabled={loupeEnabled}
                  onOpenLightbox={onOpenLightbox}
                  className={`w-full ${photoAspectClass(spread.primaryPhoto)} max-h-[410px]`}
                />
              </div>
            )}
            {spread.primaryPhoto?.caption && (
              <p className="mt-2.5 text-[10px] text-[#726a5f] text-center truncate max-w-[90%]">
                {spread.primaryPhoto.caption}
              </p>
            )}
          </div>

          <PageChromeBottom />
        </div>
      );
    }

    // Documentary / Panorama / Epilogue left: museum-grade aspect-matched horizontal plate with balanced whitespace
    return (
      <div className="relative w-full h-full paper-surface flex flex-col px-5 py-4 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 gutter-left" />
        <PageChromeTop />

        <div className="flex-1 flex flex-col justify-center min-h-0 py-2">
          {spread.primaryPhoto && (
            <div className="w-full space-y-3">
              <div className="flex items-center justify-between text-[9px] tracking-[0.22em] text-[#9b9387] px-0.5">
                <span style={{ fontFamily: 'var(--font-mono-exif)' }}>
                  PLATE {String(spreadIndex).padStart(2, '0')}A
                </span>
                <span>{spread.weather ?? spread.location}</span>
              </div>
              <PhotoFrame
                photo={spread.primaryPhoto}
                spreadTitle={spread.title}
                loupeEnabled={loupeEnabled}
                onOpenLightbox={onOpenLightbox}
                className={`w-full ${photoAspectClass(spread.primaryPhoto)} shadow-[0_14px_32px_rgba(22,16,10,0.16)]`}
              />
              <div className="pt-1 flex flex-col gap-1.5 px-0.5">
                <div className="w-7 h-px bg-[#b63b2d]/45" />
                <p
                  className="text-[11.5px] leading-relaxed text-[#433d35]"
                  style={{ fontFamily: 'var(--font-serif-display)' }}
                >
                  {spread.primaryPhoto.caption}
                </p>
                {spread.subtitle && (
                  <p className="text-[9.5px] tracking-[0.14em] text-[#8d8579]">
                    {spread.subtitle}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <PageChromeBottom />
      </div>
    );
  }

  // 5. RIGHT PAGES OF PHOTO SPREADS — ALWAYS PHOTO-FIRST (multi-photo grids, diptychs, collages, sparse poetic captions!)
  const exif = spread.primaryPhoto;
  const exifSummary = [exif?.camera, exif?.lens, exif?.aperture, exif?.shutter]
    .filter(Boolean)
    .join(' · ');

  // Layout A: Right side with 2 stacked companion photos (e.g. Spread 3: Morning coffee spread, or custom spreads with 3 photos)
  if (spread.template === 'portrait' && sec1) {
    return (
      <div className="relative w-full h-full paper-surface flex flex-col px-5 py-4 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 gutter-right" />
        <PageChromeTop />

        <div className="flex-1 flex flex-col justify-between gap-2.5 min-h-0 py-1.5">
          {/* Two-photo asymmetric editorial grid */}
          <div className="flex-1 grid grid-rows-[1.08fr_1fr] gap-2.5 min-h-0">
            <div className="relative min-h-0 flex gap-2.5 items-stretch">
              <PhotoFrame
                photo={sec1}
                spreadTitle={spread.title}
                loupeEnabled={loupeEnabled}
                onOpenLightbox={onOpenLightbox}
                className="flex-1 min-h-0 shadow-[0_8px_20px_rgba(24,18,12,0.1)]"
              />
              {/* Narrow vertical title ribbon next to square photo */}
              <div className="w-[78px] flex flex-col justify-between py-1 shrink-0 text-[#2e2923]">
                <h2
                  className="text-lg font-medium tracking-[0.2em] leading-tight writing-vertical self-center"
                  style={{ fontFamily: 'var(--font-serif-display)' }}
                >
                  {spread.title}
                </h2>
                <div className="flex justify-center">
                  <CinnabarStamp
                    label={spread.stampLabel ?? '拾光'}
                    isStamped={isStamped}
                    onToggle={() => onToggleStamp(spread.id)}
                  />
                </div>
              </div>
            </div>

            {sec2 ? (
              <PhotoFrame
                photo={sec2}
                spreadTitle={spread.title}
                loupeEnabled={loupeEnabled}
                onOpenLightbox={onOpenLightbox}
                className="w-full h-full min-h-0 shadow-[0_8px_20px_rgba(24,18,12,0.1)]"
              />
            ) : null}
          </div>

          {/* Minimal caption strip + marginalia */}
          <div className="space-y-1 pt-1 border-t border-[#1e1b18]/10 shrink-0">
            <p
              className="text-[11px] text-[#463f37] truncate"
              style={{ fontFamily: 'var(--font-serif-display)' }}
            >
              {spread.essay}
            </p>
            <div className="flex items-center justify-between gap-2">
              <MarginaliaLine
                spreadId={spread.id}
                entry={marginalia}
                onSave={onSaveMarginalia}
              />
              {exifSummary && (
                <span
                  className="text-[9px] text-[#8d8579] shrink-0 hidden sm:inline"
                  style={{ fontFamily: 'var(--font-mono-exif)' }}
                >
                  {exifSummary}
                </span>
              )}
            </div>
          </div>
        </div>

        <PageChromeBottom />
      </div>
    );
  }

  // Layout B: Panorama right — ocean photo dominating top + taped train ticket stub & tiny caption
  if (spread.template === 'panorama' && sec1) {
    return (
      <div className="relative w-full h-full paper-surface flex flex-col px-5 py-4 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 gutter-right" />
        <PageChromeTop />

        <div className="flex-1 flex flex-col justify-between gap-3 min-h-0 py-1.5">
          {/* Upper aspect-matched panorama plate */}
          <div className="flex-1 min-h-0 flex flex-col justify-center gap-2">
            <PhotoFrame
              photo={sec1}
              spreadTitle={spread.title}
              loupeEnabled={loupeEnabled}
              onOpenLightbox={onOpenLightbox}
              className={`w-full ${photoAspectClass(sec1)} shadow-[0_12px_28px_rgba(24,18,12,0.15)]`}
            />
            <div className="flex items-center justify-between text-[9.5px] text-[#7b7367] shrink-0 px-0.5">
              <span className="truncate">{sec1.caption}</span>
              <span className="shrink-0" style={{ fontFamily: 'var(--font-mono-exif)' }}>
                PLATE {String(spreadIndex).padStart(2, '0')}B
              </span>
            </div>
          </div>

          {/* Lower balanced scrapbook row: Ticket stub + concise caption + seal */}
          <div className="flex items-end justify-between gap-3 shrink-0 pt-2 border-t border-[#1e1b18]/8">
            {spread.ticketStub && (
              <VintageTicketStub ticket={spread.ticketStub} date={spread.date} />
            )}
            <div className="flex-1 min-w-0 flex flex-col items-end text-right gap-1.5 pb-0.5">
              <h2
                className="text-base font-medium tracking-[0.14em] text-[#1e1b18]"
                style={{ fontFamily: 'var(--font-serif-display)' }}
              >
                {spread.title}
              </h2>
              <p className="text-[10.5px] leading-snug text-[#5a5248] line-clamp-2">
                {spread.essay}
              </p>
              <CinnabarStamp
                label={spread.stampLabel ?? '远行'}
                isStamped={isStamped}
                onToggle={() => onToggleStamp(spread.id)}
              />
            </div>
          </div>

          <div className="pt-1 border-t border-[#1e1b18]/10 flex items-center justify-between gap-2 shrink-0">
            <MarginaliaLine
              spreadId={spread.id}
              entry={marginalia}
              onSave={onSaveMarginalia}
            />
            {exifSummary && (
              <span
                className="text-[9px] text-[#8d8579] shrink-0 hidden sm:inline"
                style={{ fontFamily: 'var(--font-mono-exif)' }}
              >
                {exifSummary}
              </span>
            )}
          </div>
        </div>

        <PageChromeBottom />
      </div>
    );
  }

  // Layout C: Epilogue right — tall twilight pine moon + tiny inset alpine dawn strip + quiet closing note
  if (spread.template === 'epilogue' && sec1) {
    return (
      <div className="relative w-full h-full paper-surface flex flex-col px-5 py-4 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 gutter-right" />
        <PageChromeTop />

        <div className="flex-1 flex flex-col justify-between gap-2.5 min-h-0 py-1.5">
          <div className="flex-1 grid grid-cols-[1.24fr_0.76fr] gap-3 min-h-0 items-center">
            {/* Tall vertical 2:3 closing photo matched to real portrait ratio */}
            <PhotoFrame
              photo={sec1}
              spreadTitle={spread.title}
              loupeEnabled={loupeEnabled}
              onOpenLightbox={onOpenLightbox}
              className="w-full aspect-[2/3] max-h-full shadow-[0_12px_28px_rgba(18,16,24,0.16)]"
            />

            {/* Right companion column: landscape inset polaroid + minimal typography + seal */}
            <div className="h-full flex flex-col justify-between min-h-0 gap-3 py-1">
              {sec2 && (
                <div className="bg-[#fcfbf8] p-1 pb-2.5 shadow-[0_8px_18px_rgba(20,16,12,0.13)] rotate-[1.4deg]">
                  <PhotoFrame
                    photo={sec2}
                    spreadTitle={spread.title}
                    loupeEnabled={loupeEnabled}
                    onOpenLightbox={onOpenLightbox}
                    className={`w-full ${photoAspectClass(sec2)}`}
                  />
                  <div className="text-[8.5px] text-center text-[#756d62] mt-1.5 truncate">
                    {sec2.caption}
                  </div>
                </div>
              )}

              <div className="mt-auto space-y-2 text-right px-0.5">
                <h2
                  className="text-lg font-medium tracking-[0.18em] text-[#1e1b18]"
                  style={{ fontFamily: 'var(--font-serif-display)' }}
                >
                  {spread.title}
                </h2>
                <p className="text-[10.5px] leading-relaxed text-[#5e564c]">
                  {spread.essay}
                </p>
                <div className="flex justify-end">
                  <CinnabarStamp
                    label={spread.stampLabel ?? '安澜'}
                    isStamped={isStamped}
                    onToggle={() => onToggleStamp(spread.id)}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-1 border-t border-[#1e1b18]/10 flex items-center justify-between gap-2 shrink-0">
            <MarginaliaLine
              spreadId={spread.id}
              entry={marginalia}
              onSave={onSaveMarginalia}
            />
            {spread.coordinates && (
              <span
                className="text-[8.5px] text-[#8d8579] shrink-0 hidden sm:inline tabular-nums"
                style={{ fontFamily: 'var(--font-mono-exif)' }}
              >
                {spread.coordinates}
              </span>
            )}
          </div>
        </div>

        <PageChromeBottom />
      </div>
    );
  }

  // Layout D: Documentary & Scrapbook right — Dominant 2nd vertical photo + tiny poetic footnote & stamp!
  if (sec1) {
    return (
      <div className="relative w-full h-full paper-surface flex flex-col px-6 py-4 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 gutter-right" />
        <PageChromeTop />

        <div className="flex-1 flex flex-col justify-between gap-2.5 min-h-0 py-1.5">
          {/* Clean aspect-matched archival plate */}
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center py-2">
            <div className={`relative w-[94%] p-2 bg-[#fdfcf9] shadow-[0_12px_28px_rgba(24,18,12,0.13)] border border-[#1e1b18]/6 ${spread.template === 'scrapbook' ? 'pb-4 rotate-[0.8deg]' : 'pb-3.5'}`}>
              {spread.template === 'scrapbook' && (
                <div className="washi-tape absolute -top-2 left-1/2 -translate-x-1/2 w-14 h-3.5 rotate-[2deg] z-10" />
              )}
              <PhotoFrame
                photo={sec1}
                spreadTitle={spread.title}
                loupeEnabled={loupeEnabled}
                onOpenLightbox={onOpenLightbox}
                className={`w-full ${photoAspectClass(sec1)}`}
              />
              {sec1.caption && (
                <p className="mt-2 text-[9.5px] text-center text-[#6e665b] truncate px-1">
                  {sec1.caption}
                </p>
              )}
            </div>
          </div>

          {/* Ultra-lean editorial caption row */}
          <div className="space-y-1.5 shrink-0 pt-1">
            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-baseline gap-2">
                  <h2
                    className="text-base sm:text-lg font-medium tracking-[0.14em] text-[#1e1b18] truncate"
                    style={{ fontFamily: 'var(--font-serif-display)' }}
                  >
                    {spread.title}
                  </h2>
                  <span
                    className="text-[9.5px] text-[#8b8378] shrink-0"
                    style={{ fontFamily: 'var(--font-mono-exif)' }}
                  >
                    {spread.location}
                  </span>
                </div>
                <p className="text-[11px] text-[#564e45] line-clamp-1">
                  {spread.essay}
                </p>
              </div>
              <CinnabarStamp
                label={spread.stampLabel ?? '珍藏'}
                isStamped={isStamped}
                onToggle={() => onToggleStamp(spread.id)}
              />
            </div>

            <div className="pt-1 border-t border-[#1e1b18]/10 flex items-center justify-between gap-2">
              <MarginaliaLine
                spreadId={spread.id}
                entry={marginalia}
                onSave={onSaveMarginalia}
              />
              {exifSummary && (
                <span
                  className="text-[9px] text-[#8d8579] shrink-0 hidden sm:inline"
                  style={{ fontFamily: 'var(--font-mono-exif)' }}
                >
                  {exifSummary}
                </span>
              )}
            </div>
          </div>
        </div>

        <PageChromeBottom />
      </div>
    );
  }

  // Fallback for single-photo custom spreads: clean airy archival caption page (still light & minimal!)
  return (
    <div className="relative w-full h-full paper-surface flex flex-col px-8 py-6 overflow-hidden">
      <div className="pointer-events-none absolute inset-0 gutter-right" />
      <PageChromeTop />

      <div className="flex-1 flex flex-col justify-center items-center text-center gap-4 px-2">
        <span className="text-[10px] tracking-[0.26em] text-[#8d8579]">
          {spread.location} · {spread.date}
        </span>
        <h2
          className="text-2xl font-medium tracking-[0.18em] text-[#1e1b18]"
          style={{ fontFamily: 'var(--font-serif-display)', textWrap: 'balance' }}
        >
          {spread.title}
        </h2>
        <div className="w-8 h-px bg-[#b63b2d]/45" />
        <p className="text-xs leading-[1.9] text-[#4c453c] max-w-[280px]">
          {spread.essay}
        </p>
        <div className="pt-2">
          <CinnabarStamp
            label={spread.stampLabel ?? '手记'}
            isStamped={isStamped}
            onToggle={() => onToggleStamp(spread.id)}
          />
        </div>
      </div>

      <div className="pt-2 border-t border-[#1e1b18]/10 flex items-center justify-between gap-2 shrink-0">
        <MarginaliaLine
          spreadId={spread.id}
          entry={marginalia}
          onSave={onSaveMarginalia}
        />
        {exifSummary && (
          <span
            className="text-[9px] text-[#8d8579] shrink-0"
            style={{ fontFamily: 'var(--font-mono-exif)' }}
          >
            {exifSummary}
          </span>
        )}
      </div>

      <PageChromeBottom />
    </div>
  );
};

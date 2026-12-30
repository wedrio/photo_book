import React, { useEffect, useState } from 'react';
import {
  X,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Camera,
} from 'lucide-react';
import { PhotoMeta } from '../types/book';

export interface LightboxItem {
  photo: PhotoMeta;
  spreadTitle: string;
}

interface LightboxModalProps {
  items: LightboxItem[];
  activeIndex: number | null;
  onClose: () => void;
  onSelect: (index: number) => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  items,
  activeIndex,
  onClose,
  onSelect,
}) => {
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [origin, setOrigin] = useState({ x: 0, y: 0 });

  useEffect(() => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }, [activeIndex]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onSelect((activeIndex + 1) % items.length);
      if (e.key === 'ArrowLeft')
        onSelect((activeIndex - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, items.length, onClose, onSelect]);

  if (activeIndex === null || !items[activeIndex]) return null;
  const current = items[activeIndex];
  const { photo, spreadTitle } = current;

  const toggleZoom = () => {
    if (zoom > 1) {
      setZoom(1);
      setOffset({ x: 0, y: 0 });
    } else {
      setZoom(1.85);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#0b0a09]/94 backdrop-blur-md text-[#f2ebe0]"
      role="dialog"
      aria-modal="true"
      aria-label={`照片放大赏阅：${photo.alt}`}
      onClick={onClose}
    >
      {/* Top toolbar */}
      <div
        className="flex items-center justify-between gap-4 px-5 sm:px-8 h-14 border-b border-white/10 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <div
            className="text-sm font-medium tracking-wider truncate"
            style={{ fontFamily: 'var(--font-serif-display)' }}
          >
            {spreadTitle}
          </div>
          <div
            className="text-[11px] text-[#aca499] tabular-nums"
            style={{ fontFamily: 'var(--font-mono-exif)' }}
          >
            {String(activeIndex + 1).padStart(2, '0')} /{' '}
            {String(items.length).padStart(2, '0')}
            {photo.filmStock ? ` · ${photo.filmStock}` : ''}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleZoom}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md border border-white/15 hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
          >
            {zoom > 1 ? (
              <>
                <ZoomOut className="w-3.5 h-3.5" />
                还原比例
              </>
            ) : (
              <>
                <ZoomIn className="w-3.5 h-3.5" />
                细节放大
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭灯箱"
            className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-white/15 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main media viewport */}
      <div
        className="relative flex-1 flex items-center justify-center overflow-hidden p-4 sm:p-10"
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => {
          if (zoom <= 1) return;
          setDragging(true);
          setOrigin({ x: e.clientX - offset.x, y: e.clientY - offset.y });
        }}
        onPointerMove={(e) => {
          if (!dragging || zoom <= 1) return;
          setOffset({ x: e.clientX - origin.x, y: e.clientY - origin.y });
        }}
        onPointerUp={() => setDragging(false)}
        onPointerLeave={() => setDragging(false)}
      >
        {items.length > 1 && (
          <button
            type="button"
            onClick={() =>
              onSelect((activeIndex - 1 + items.length) % items.length)
            }
            aria-label="上一张"
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/50 border border-white/15 text-white flex items-center justify-center hover:bg-black/80 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <img
          src={photo.src}
          alt={photo.alt}
          referrerPolicy="no-referrer"
          draggable={false}
          onDoubleClick={toggleZoom}
          className="max-w-full max-h-full object-contain rounded-[2px] shadow-[0_24px_80px_rgba(0,0,0,0.75)] select-none"
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${zoom})`,
            transition: dragging
              ? 'none'
              : 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
            cursor: zoom > 1 ? (dragging ? 'grabbing' : 'grab') : 'zoom-in',
          }}
        />

        {items.length > 1 && (
          <button
            type="button"
            onClick={() => onSelect((activeIndex + 1) % items.length)}
            aria-label="下一张"
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/50 border border-white/15 text-white flex items-center justify-center hover:bg-black/80 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Caption & EXIF footer */}
      <div
        className="px-6 sm:px-10 py-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-xs sm:text-[13px] text-[#ded6ca] leading-relaxed max-w-2xl">
          {photo.caption}
        </p>

        <div
          className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#a79f93] tabular-nums shrink-0"
          style={{ fontFamily: 'var(--font-mono-exif)' }}
        >
          {photo.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {photo.location}
            </span>
          )}
          {photo.camera && (
            <span className="inline-flex items-center gap-1">
              <Camera className="w-3 h-3" />
              {photo.camera}
            </span>
          )}
          {photo.lens && <span>{photo.lens}</span>}
          {photo.aperture && <span>{photo.aperture}</span>}
          {photo.shutter && <span>{photo.shutter}</span>}
          {photo.iso && <span>ISO {photo.iso}</span>}
        </div>
      </div>
    </div>
  );
};

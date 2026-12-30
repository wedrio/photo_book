import React, { useRef, useState } from 'react';
import { X, Upload, RotateCcw } from 'lucide-react';
import { BookSpread, CoverConfig } from '../types/book';
import { compressImageFile, DEFAULT_COVER_CONFIG } from '../utils/storage';
import { playShutterSound } from '../utils/audio';

interface CoverEditorModalProps {
  open: boolean;
  coverConfig: CoverConfig;
  spreads: BookSpread[];
  soundEnabled: boolean;
  onClose: () => void;
  onSave: (config: CoverConfig) => void;
}

export const CoverEditorModal: React.FC<CoverEditorModalProps> = ({
  open,
  coverConfig,
  spreads,
  soundEnabled,
  onClose,
  onSave,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [draft, setDraft] = useState<CoverConfig>(coverConfig);
  const [uploading, setUploading] = useState(false);

  React.useEffect(() => {
    if (open) setDraft(coverConfig);
  }, [open, coverConfig]);

  if (!open) return null;

  // Gather candidate book photos for one-click cover switching
  const bookPhotos = spreads
    .flatMap((s) => [s.primaryPhoto, ...(s.secondaryPhotos ?? [])])
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .reduce<{ src: string; alt: string }[]>((acc, p) => {
      if (!acc.some((item) => item.src === p.src)) {
        acc.push({ src: p.src, alt: p.alt });
      }
      return acc;
    }, [])
    .slice(0, 12);

  const handleUpload = async (file?: File) => {
    if (!file || !file.type.startsWith('image/')) return;
    setUploading(true);
    try {
      const dataUrl = await compressImageFile(file, 1600, 0.86);
      setDraft((d) => ({ ...d, photoSrc: dataUrl, photoAlt: file.name }));
      if (soundEnabled) playShutterSound();
    } finally {
      setUploading(false);
    }
  };

  const inputClass =
    'w-full px-3 py-2 text-sm rounded-md bg-white/[0.06] border border-white/12 text-[#f2ebe0] placeholder:text-[#7f776c] focus:outline-none focus:border-[#d4b67d] transition-colors';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 print-hide"
      role="dialog"
      aria-modal="true"
      aria-label="定制打印封面"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-xl bg-[#1b1815] border border-white/10 text-[#efe8dc] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 shrink-0">
          <div>
            <h2
              className="text-lg tracking-[0.16em]"
              style={{ fontFamily: 'var(--font-serif-display)' }}
            >
              定制打印封面
            </h2>
            <p className="text-xs text-[#9e968b] mt-0.5">
              满版照片 + 纯白哑光书腰 · 修改后自动保存在本地
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭"
            className="w-8 h-8 rounded-md border border-white/12 flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-[260px_1fr] gap-6 items-start">
          {/* Live print-cover preview */}
          <div className="mx-auto w-full max-w-[260px] aspect-[47/59] rounded-r-[4px] overflow-hidden shadow-[0_18px_40px_rgba(0,0,0,0.55)] print-cover-white flex flex-col relative">
            <div className="relative h-[54%] w-full overflow-hidden bg-[#d9d3c9] shrink-0">
              <img
                src={draft.photoSrc}
                alt={draft.photoAlt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                style={{ objectPosition: `50% ${draft.photoPositionY}%` }}
              />
            </div>
            <div className="flex-1 flex flex-col items-center justify-between px-5 py-4 text-center text-[#2b2621]">
              <div className="flex-1 flex flex-col items-center justify-center">
                <div
                  className="text-[12px] tracking-[0.26em] pl-[0.26em] text-[#26221e]"
                  style={{ fontFamily: 'var(--font-serif-display)' }}
                >
                  {draft.title || '我们的十年'}
                </div>
                <div
                  className="mt-1 text-[7.5px] tracking-[0.24em] pl-[0.24em] text-[#8d8579] tabular-nums"
                  style={{ fontFamily: 'var(--font-mono-exif)' }}
                >
                  {draft.year || '2016 — 2026'}
                </div>
              </div>
              <div className="text-[7.5px] leading-[1.85] tracking-[0.1em] text-[#756d62] whitespace-pre-line max-w-[175px]">
                {draft.subtitle && draft.subtitle.trim().length > 0
                  ? draft.subtitle
                  : '把散落在十年里的日常与光线，\n安静地装订进这一册。'}
              </div>
            </div>
            <div className="pointer-events-none absolute inset-0 cover-sunlight-beam" />
            <div
              className="pointer-events-none absolute inset-y-0 left-0 w-4"
              style={{
                background:
                  'linear-gradient(to right, rgba(0,0,0,0.18), rgba(255,255,255,0.2) 32%, rgba(0,0,0,0.06) 52%, transparent)',
              }}
            />
          </div>

          {/* Customization controls */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#b9b0a4] mb-1">
                  中间小字（标题）
                </label>
                <input
                  type="text"
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  placeholder="例如：我们的十年"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs text-[#b9b0a4] mb-1">
                  年份标注
                </label>
                <input
                  type="text"
                  value={draft.year}
                  onChange={(e) => setDraft({ ...draft, year: e.target.value })}
                  placeholder="例如：2016 — 2026"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#b9b0a4] mb-1">
                下方短句（可换行，建议 1–2 行）
              </label>
              <textarea
                rows={2}
                value={draft.subtitle ?? ''}
                onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
                placeholder="例如：把散落在十年里的日常与光线，&#10;安静地装订进这一册。"
                className={`${inputClass} resize-none`}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs text-[#b9b0a4]">
                  照片上下构图
                </label>
                <span
                  className="text-[11px] text-[#9e968b] tabular-nums"
                  style={{ fontFamily: 'var(--font-mono-exif)' }}
                >
                  {draft.photoPositionY}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={draft.photoPositionY}
                onChange={(e) =>
                  setDraft({ ...draft, photoPositionY: Number(e.target.value) })
                }
                className="w-full accent-[#d4b67d] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs text-[#b9b0a4]">封面照片</label>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => void handleUpload(e.target.files?.[0])}
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md border border-[#d4b67d]/45 text-[#ebd19b] hover:bg-[#d4b67d]/15 transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {uploading ? '处理中...' : '上传你的合照/照片'}
                </button>
              </div>

              <div className="grid grid-cols-6 gap-1.5">
                {bookPhotos.map((p) => {
                  const selected = draft.photoSrc === p.src;
                  return (
                    <button
                      key={p.src}
                      type="button"
                      onClick={() =>
                        setDraft({ ...draft, photoSrc: p.src, photoAlt: p.alt })
                      }
                      className={`relative aspect-square rounded overflow-hidden border transition-all cursor-pointer ${
                        selected
                          ? 'border-[#d4b67d] ring-2 ring-[#d4b67d]/40'
                          : 'border-white/10 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={p.src}
                        alt={p.alt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between px-6 py-4 border-t border-white/10 shrink-0">
          <button
            type="button"
            onClick={() => setDraft(DEFAULT_COVER_CONFIG)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs text-[#aba398] hover:text-[#f2ebe0] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            恢复默认
          </button>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs rounded-md border border-white/15 text-[#c9c1b5] hover:bg-white/8 transition-colors cursor-pointer"
            >
              取消
            </button>
            <button
              type="button"
              onClick={() => {
                onSave(draft);
                onClose();
              }}
              className="px-5 py-2 text-xs font-medium rounded-md bg-[#d4b67d] text-[#1a1714] hover:bg-[#e5cb96] transition-colors cursor-pointer"
            >
              应用封面
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useRef, useState } from 'react';
import { X, Upload, ImagePlus } from 'lucide-react';
import { BookSpread, SpreadTemplate } from '../types/book';
import { compressImageFile } from '../utils/storage';
import { playShutterSound } from '../utils/audio';

interface AddMemoryDrawerProps {
  open: boolean;
  nextChapterNumber: number;
  soundEnabled: boolean;
  onClose: () => void;
  onAddSpread: (spread: BookSpread) => void;
}

const TEMPLATES: { key: SpreadTemplate; label: string; desc: string }[] = [
  { key: 'documentary', label: '纪实画幅', desc: '经典横幅留白与叙事' },
  { key: 'scrapbook', label: '手账拍立得', desc: '和纸胶带倾斜贴纸感' },
  { key: 'portrait', label: '人文肖像', desc: '竖构图画框与边注' },
];

export const AddMemoryDrawer: React.FC<AddMemoryDrawerProps> = ({
  open,
  nextChapterNumber,
  soundEnabled,
  onClose,
  onAddSpread,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
  });
  const [camera, setCamera] = useState('');
  const [caption, setCaption] = useState('');
  const [essay, setEssay] = useState('');
  const [template, setTemplate] = useState<SpreadTemplate>('documentary');
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  if (!open) return null;

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList).filter((f) =>
      f.type.startsWith('image/')
    );
    if (files.length === 0) {
      setError('请选择 JPG、PNG 或 WebP 格式的照片文件。');
      return;
    }
    const remaining = Math.max(0, 3 - images.length);
    if (remaining === 0) {
      setError('每个跨页最多支持上传 3 张照片。');
      return;
    }
    setError('');
    setUploading(true);
    try {
      const compressed = await Promise.all(
        files.slice(0, remaining).map((f) => compressImageFile(f))
      );
      setImages((prev) => [...prev, ...compressed].slice(0, 3));
      if (soundEnabled) playShutterSound();
    } catch {
      setError('读取照片失败，请重试。');
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const resetForm = () => {
    setImages([]);
    setTitle('');
    setLocation('');
    setCamera('');
    setCaption('');
    setEssay('');
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (images.length === 0) {
      setError('请至少上传一张照片。');
      return;
    }
    if (!title.trim()) {
      setError('请填写此章节的标题。');
      return;
    }

    const ts = Date.now();
    const id = `spread-custom-${ts}`;
    const newSpread: BookSpread = {
      id,
      chapterLabel: `补录 ${String(nextChapterNumber).padStart(2, '0')}`,
      title: title.trim(),
      date: date.trim() || '2026',
      location: location.trim() || '旅途随记',
      template: images.length >= 3 ? 'portrait' : template,
      isCustom: true,
      primaryPhoto: {
        id: `photo-${ts}-0`,
        src: images[0],
        alt: title.trim(),
        caption: caption.trim() || `${location.trim() || '随记'} · ${date}`,
        camera: camera.trim() || undefined,
        location: location.trim() || undefined,
        date: date.trim() || undefined,
        aspect: template === 'portrait' ? '3/4' : '4/3',
      },
      secondaryPhotos: images.slice(1).map((src, idx) => ({
        id: `photo-${ts}-${idx + 1}`,
        src,
        alt: `${title.trim()} ${idx + 2}`,
        caption: `${title.trim()} · 0${idx + 2}`,
        location: location.trim() || undefined,
        date: date.trim() || undefined,
        aspect: '4/3' as const,
      })),
      essay:
        essay.trim() ||
        '这一页由你亲手收录进《拾光志》。',
      stampLabel: '手记',
    };

    onAddSpread(newSpread);
    resetForm();
    onClose();
  };

  const inputClass =
    'w-full px-3 py-2 text-sm rounded-md bg-white/[0.06] border border-white/12 text-[#f2ebe0] placeholder:text-[#7f776c] focus:outline-none focus:border-[#d4b67d] transition-colors';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/62 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="收录新记忆"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full bg-[#1a1714] border-l border-white/10 text-[#efe8dc] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div>
            <h2
              className="text-lg tracking-[0.16em]"
              style={{ fontFamily: 'var(--font-serif-display)' }}
            >
              收录新记忆
            </h2>
            <p className="text-xs text-[#9e968b] mt-0.5">
              装订一页新的图文跨页到本书末尾（本地持久保存）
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

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-6 py-5 space-y-4"
        >
          {/* Multi-image upload zone (1-3 photos) */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs text-[#b9b0a4]">
                照片影像 *（最多 3 张，自动排成多图跨页）
              </label>
              <span className="text-[11px] text-[#8f877b] tabular-nums">
                {images.length} / 3
              </span>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                void handleFiles(e.target.files);
                e.target.value = '';
              }}
            />

            {images.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mb-2">
                {images.map((src, idx) => (
                  <div
                    key={`upload-${idx}`}
                    className="relative aspect-[4/3] rounded-md overflow-hidden border border-[#d4b67d]/35 bg-black/30"
                  >
                    <img
                      src={src}
                      alt={`已选照片 ${idx + 1}`}
                      className="w-full h-full object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      aria-label={`移除照片 ${idx + 1}`}
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-[#b63b2d] transition-colors cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    <span className="absolute bottom-1 left-1.5 text-[9px] text-white/90 drop-shadow tabular-nums">
                      0{idx + 1}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {images.length < 3 && (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  void handleFiles(e.dataTransfer.files);
                }}
                className={`w-full rounded-lg border border-dashed flex items-center justify-center gap-2 transition-colors cursor-pointer border-white/20 bg-white/[0.03] hover:border-[#d4b67d]/60 hover:bg-white/[0.05] ${
                  images.length === 0 ? 'py-10 flex-col' : 'py-3'
                }`}
              >
                {images.length === 0 ? (
                  <>
                    <ImagePlus className="w-6 h-6 text-[#d4b67d]/80" />
                    <span className="text-xs text-[#a59d92]">
                      {uploading
                        ? '正在显影处理...'
                        : '点击多选或拖入 1–3 张照片'}
                    </span>
                  </>
                ) : (
                  <>
                    <Upload className="w-3.5 h-3.5 text-[#d4b67d]" />
                    <span className="text-xs text-[#d6cec2]">
                      {uploading ? '处理中...' : '继续添加照片'}
                    </span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Template selector */}
          <div>
            <label className="block text-xs text-[#b9b0a4] mb-1.5">
              跨页版式
            </label>
            <div className="grid grid-cols-3 gap-2">
              {TEMPLATES.map((tpl) => {
                const active = template === tpl.key;
                return (
                  <button
                    key={tpl.key}
                    type="button"
                    onClick={() => setTemplate(tpl.key)}
                    className={`p-2 rounded-md border text-left transition-all cursor-pointer ${
                      active
                        ? 'border-[#d4b67d] bg-[#d4b67d]/14 text-[#f6eedf]'
                        : 'border-white/10 bg-white/[0.03] text-[#a69e92] hover:border-white/25'
                    }`}
                  >
                    <div className="text-xs font-medium">{tpl.label}</div>
                    <div className="text-[10px] opacity-70 mt-0.5 leading-tight">
                      {tpl.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs text-[#b9b0a4] mb-1">标题 *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例如：秋风梧桐"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#b9b0a4] mb-1">地点</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="例如：苏州 · 平江路"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs text-[#b9b0a4] mb-1">日期</label>
              <input
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#b9b0a4] mb-1">
              相机 / 胶片（可选）
            </label>
            <input
              type="text"
              value={camera}
              onChange={(e) => setCamera(e.target.value)}
              placeholder="如 Ricoh GR III · Kodak Gold 200"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs text-[#b9b0a4] mb-1">
              主图短注（可选）
            </label>
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="一句话标明时间或光影"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs text-[#b9b0a4] mb-1">
              一句话手记（可选）
            </label>
            <input
              type="text"
              value={essay}
              onChange={(e) => setEssay(e.target.value)}
              placeholder="简洁的一句诗意题记"
              className={inputClass}
            />
          </div>

          {error && (
            <p className="text-xs text-[#ee8678]">{error}</p>
          )}

          <div className="pt-2 flex items-center gap-2.5">
            <button
              type="submit"
              className="flex-1 py-2.5 text-sm font-medium rounded-md bg-[#d4b67d] text-[#1a1714] hover:bg-[#e5cb96] transition-colors cursor-pointer"
            >
              装订进画册
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm rounded-md border border-white/15 text-[#c9c1b5] hover:bg-white/8 transition-colors cursor-pointer"
            >
              取消
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

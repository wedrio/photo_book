import { BookPreferences, BookStatePersist, CoverConfig } from '../types/book';

const STORAGE_KEY = 'shiguangzhi_photobook_2026_v2';
const LEGACY_STORAGE_KEY = 'shiguangzhi_photobook_2026_v1';

export const DEFAULT_COVER_CONFIG: CoverConfig = {
  title: '拾光志',
  year: '2026',
  subtitle: '2026 · 山路 · 湖风 · 雪线',
  photoSrc: '/photos/2026/trip-24.jpg',
  photoAlt: '蓝天下的山脊与远山',
  photoPositionY: 50,
};

export const DEFAULT_PREFERENCES: BookPreferences = {
  deskTheme: 'walnut',
  soundEnabled: true,
  dustEnabled: true,
  grainEnabled: true,
  lightLeakEnabled: true,
  loupeEnabled: false,
};

export const DEFAULT_PERSIST_STATE: BookStatePersist = {
  customSpreads: [],
  marginalia: {
    'spread-departure': {
      spreadId: 'spread-departure',
      text: '车窗外的树影一晃而过，今天从这里开始。',
      updatedAt: '2026-01-17',
    },
  },
  stampedSpreads: ['spread-departure', 'spread-ridge'],
  bookmarkSpreadIndex: 2,
  preferences: DEFAULT_PREFERENCES,
  coverConfig: DEFAULT_COVER_CONFIG,
};

export function loadBookState(): BookStatePersist {
  if (typeof window === 'undefined') return DEFAULT_PERSIST_STATE;
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return DEFAULT_PERSIST_STATE;
    const parsed = JSON.parse(raw) as Partial<BookStatePersist>;
    const coverConfig = {
      ...DEFAULT_COVER_CONFIG,
      ...(parsed.coverConfig ?? {}),
    };
    if (coverConfig.subtitle === '第一次出游 · 冬日徒步') {
      coverConfig.subtitle = DEFAULT_COVER_CONFIG.subtitle;
    }
    return {
      customSpreads: Array.isArray(parsed.customSpreads)
        ? parsed.customSpreads
        : [],
      marginalia:
        parsed.marginalia && typeof parsed.marginalia === 'object'
          ? parsed.marginalia
          : DEFAULT_PERSIST_STATE.marginalia,
      stampedSpreads: Array.isArray(parsed.stampedSpreads)
        ? parsed.stampedSpreads
        : [],
      bookmarkSpreadIndex:
        typeof parsed.bookmarkSpreadIndex === 'number'
          ? parsed.bookmarkSpreadIndex
          : DEFAULT_PERSIST_STATE.bookmarkSpreadIndex,
      preferences: {
        ...DEFAULT_PREFERENCES,
        ...(parsed.preferences ?? {}),
      },
      coverConfig,
    };
  } catch {
    return DEFAULT_PERSIST_STATE;
  }
}

export function saveBookState(state: BookStatePersist): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Handle storage quota gracefully when user uploads very large photos
  }
}

export function compressImageFile(
  file: File,
  maxWidth = 1400,
  quality = 0.82
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('无法读取图片文件'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('图片格式不支持'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / Math.max(img.width, img.height));
        const targetW = Math.round(img.width * scale);
        const targetH = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

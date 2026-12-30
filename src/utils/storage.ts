import { BookPreferences, BookStatePersist, CoverConfig } from '../types/book';

const STORAGE_KEY = 'shiguangzhi_photobook_v1';

export const DEFAULT_COVER_CONFIG: CoverConfig = {
  title: '我们的十年',
  year: '2016 — 2026',
  subtitle: '把散落在十年里的日常与光线，\n安静地装订进这一册。',
  photoSrc: '/src/assets/images/plate_cafe_morning_1798610259573.jpg',
  photoAlt: '阳光洒满窗边的温暖晨光纪念封面',
  photoPositionY: 42,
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
    'spread-kyoto-rain': {
      spreadId: 'spread-kyoto-rain',
      text: '伞面滴落的雨水敲打青石板，巷口的灯笼暖得像一盏刚温好的清酒。',
      updatedAt: '2026-10-14',
    },
  },
  stampedSpreads: ['spread-kyoto-rain', 'spread-coastal-train'],
  bookmarkSpreadIndex: 2,
  preferences: DEFAULT_PREFERENCES,
  coverConfig: DEFAULT_COVER_CONFIG,
};

export function loadBookState(): BookStatePersist {
  if (typeof window === 'undefined') return DEFAULT_PERSIST_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSIST_STATE;
    const parsed = JSON.parse(raw) as Partial<BookStatePersist>;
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
      coverConfig: {
        ...DEFAULT_COVER_CONFIG,
        ...(parsed.coverConfig ?? {}),
      },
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

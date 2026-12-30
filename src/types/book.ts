export type DeskTheme = 'walnut' | 'darkroom' | 'linen';

export type SpreadTemplate =
  | 'cover'
  | 'preface'
  | 'documentary'
  | 'portrait'
  | 'panorama'
  | 'scrapbook'
  | 'epilogue'
  | 'backcover';

export interface PhotoMeta {
  id: string;
  src: string;
  alt: string;
  caption: string;
  camera?: string;
  lens?: string;
  aperture?: string;
  shutter?: string;
  iso?: string;
  filmStock?: string;
  location?: string;
  date?: string;
  aspect?: '3/4' | '4/3' | '16/9' | '1/1';
}

export interface BookSpread {
  id: string;
  index?: number;
  chapterLabel: string;
  title: string;
  subtitle?: string;
  date: string;
  location: string;
  weather?: string;
  coordinates?: string;
  template: SpreadTemplate;
  primaryPhoto?: PhotoMeta;
  secondaryPhotos?: PhotoMeta[];
  essay: string;
  pullQuote?: string;
  fieldNotes?: { label: string; value: string }[];
  stampLabel?: string;
  isCustom?: boolean;
  ticketStub?: {
    line: string;
    from: string;
    to: string;
    seat: string;
    serial: string;
  };
}

export interface MarginaliaEntry {
  spreadId: string;
  text: string;
  updatedAt: string;
}

export interface BookPreferences {
  deskTheme: DeskTheme;
  soundEnabled: boolean;
  dustEnabled: boolean;
  grainEnabled: boolean;
  lightLeakEnabled: boolean;
  loupeEnabled: boolean;
}

export interface CoverConfig {
  title: string;
  year: string;
  subtitle?: string;
  photoSrc: string;
  photoAlt: string;
  photoPositionY: number; // 0 to 100 percentage for vertical framing
}

export interface BookStatePersist {
  customSpreads: BookSpread[];
  marginalia: Record<string, MarginaliaEntry>;
  stampedSpreads: string[];
  bookmarkSpreadIndex: number | null;
  preferences: BookPreferences;
  coverConfig?: CoverConfig;
}

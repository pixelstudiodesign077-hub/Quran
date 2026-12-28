import type {
  AppSettings,
  BookmarkItem,
  CityLocation,
  KhatmahState,
  LastReadState,
} from '../types/quran';
import {CITIES} from '../data/cities';

const KEYS = {
  settings: 'alquran_settings_v1',
  lastRead: 'alquran_last_read_v1',
  bookmarks: 'alquran_bookmarks_v1',
  khatmah: 'alquran_khatmah_v1',
  tasbih: 'alquran_tasbih_v1',
  adhkarProgress: 'alquran_adhkar_progress_v1',
  city: 'alquran_city_v1',
  splashSeen: 'alquran_splash_seen_v1',
};

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  fontSize: 28,
  reciterId: 'ar.alafasy',
  readerMode: 'mushaf',
  prayerNotifications: {
    fajr: true,
    dhuhr: true,
    asr: true,
    maghrib: true,
    isha: true,
  },
  hapticsEnabled: true,
  showSplashOnLaunch: true,
};

export const DEFAULT_KHATMAH: KhatmahState = {
  completedSurahs: [],
  completedJuz: [],
  dailyGoalPages: 20,
  startedAt: Date.now(),
  streakDays: 0,
  lastActivityDate: '',
};

export interface TasbihStorageState {
  currentCount: number;
  totalCount: number;
  selectedPresetId: string;
  customLabel: string;
  target: number;
}

export const DEFAULT_TASBIH: TasbihStorageState = {
  currentCount: 0,
  totalCount: 0,
  selectedPresetId: 'subhanallah',
  customLabel: '',
  target: 33,
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors gracefully
  }
}

export const storage = {
  getSettings: (): AppSettings => ({
    ...DEFAULT_SETTINGS,
    ...readJson<Partial<AppSettings>>(KEYS.settings, {}),
  }),
  saveSettings: (value: AppSettings) => writeJson(KEYS.settings, value),

  getLastRead: (): LastReadState | null => readJson<LastReadState | null>(KEYS.lastRead, null),
  saveLastRead: (value: LastReadState) => writeJson(KEYS.lastRead, value),

  getBookmarks: (): BookmarkItem[] => readJson<BookmarkItem[]>(KEYS.bookmarks, []),
  saveBookmarks: (value: BookmarkItem[]) => writeJson(KEYS.bookmarks, value),

  getKhatmah: (): KhatmahState => ({
    ...DEFAULT_KHATMAH,
    ...readJson<Partial<KhatmahState>>(KEYS.khatmah, {}),
  }),
  saveKhatmah: (value: KhatmahState) => writeJson(KEYS.khatmah, value),

  getTasbih: (): TasbihStorageState => ({
    ...DEFAULT_TASBIH,
    ...readJson<Partial<TasbihStorageState>>(KEYS.tasbih, {}),
  }),
  saveTasbih: (value: TasbihStorageState) => writeJson(KEYS.tasbih, value),

  getAdhkarProgress: (): Record<string, number> => {
    const today = new Date().toISOString().slice(0, 10);
    const saved = readJson<{date: string; counts: Record<string, number>}>(KEYS.adhkarProgress, {
      date: today,
      counts: {},
    });
    if (saved.date !== today) return {};
    return saved.counts || {};
  },
  saveAdhkarProgress: (counts: Record<string, number>) => {
    const today = new Date().toISOString().slice(0, 10);
    writeJson(KEYS.adhkarProgress, {date: today, counts});
  },

  getCity: (): CityLocation => {
    const saved = readJson<CityLocation | null>(KEYS.city, null);
    if (saved && typeof saved.lat === 'number' && typeof saved.lng === 'number') {
      return saved;
    }
    return CITIES[0];
  },
  saveCity: (city: CityLocation) => writeJson(KEYS.city, city),
};

export function triggerHaptic(enabled: boolean, duration = 12): void {
  if (!enabled) return;
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(duration);
    }
  } catch {
    // ignore unsupported vibration API
  }
}

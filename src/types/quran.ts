export type AppScreen =
  | 'splash'
  | 'home'
  | 'quran'
  | 'reader'
  | 'adhkar'
  | 'tasbih'
  | 'prayer'
  | 'qibla'
  | 'khatmah'
  | 'settings';

export interface AyahData {
  /** Number in surah (1-based) */
  n: number;
  /** Global ayah number in Quran (1..6236) */
  g: number;
  /** Verbatim Uthmani Arabic text */
  t: string;
  /** Juz number (1..30) */
  j: number;
  /** Mushaf page (1..604) */
  p: number;
  /** Hizb quarter (1..240) */
  h: number;
}

export interface SurahData {
  n: number;
  name: string;
  en: string;
  /** 'M' = Meccan, 'D' = Medinan */
  type: 'M' | 'D';
  ayahs: AyahData[];
}

export interface SurahIndexItem {
  n: number;
  name: string;
  en: string;
  type: 'M' | 'D';
  count: number;
  juzStart: number;
  pageStart: number;
}

export interface QuranDataset {
  edition: string;
  surahs: SurahData[];
}

export interface LastReadState {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  globalAyah: number;
  page: number;
  juz: number;
  updatedAt: number;
}

export interface BookmarkItem {
  id: string;
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  globalAyah: number;
  preview: string;
  createdAt: number;
}

export type AdhkarCategory = 'morning' | 'evening' | 'sleep' | 'after_prayer' | 'wakeup';

export interface DhikrItem {
  id: string;
  category: AdhkarCategory;
  title: string;
  text: string;
  count: number;
  virtue?: string;
}

export interface TasbihPreset {
  id: string;
  label: string;
  meaning: string;
  defaultTarget: number;
}

export interface CityLocation {
  id: string;
  nameAr: string;
  countryAr: string;
  lat: number;
  lng: number;
  method: CalculationMethodId;
}

export type CalculationMethodId =
  | 'UmmAlQura'
  | 'MuslimWorldLeague'
  | 'Egyptian'
  | 'Karachi';

export interface ReciterInfo {
  id: string;
  nameAr: string;
  styleAr: string;
  bitrate: string;
}

export interface KhatmahState {
  completedSurahs: number[];
  completedJuz: number[];
  dailyGoalPages: number;
  startedAt: number;
  streakDays: number;
  lastActivityDate: string;
}

export interface AppSettings {
  theme: 'dark' | 'light';
  fontSize: number; // 22..44 px
  reciterId: string;
  readerMode: 'mushaf' | 'list';
  prayerNotifications: {
    fajr: boolean;
    dhuhr: boolean;
    asr: boolean;
    maghrib: boolean;
    isha: boolean;
  };
  hapticsEnabled: boolean;
  showSplashOnLaunch: boolean;
}

import type {QuranDataset, SurahData, SurahIndexItem} from '../types/quran';

const IDB_NAME = 'alquran_offline_db';
const IDB_STORE = 'datasets';
const IDB_KEY = 'quran_uthmani_v1';

let memoryIndex: SurahIndexItem[] | null = null;
let memoryQuran: QuranDataset | null = null;
let pendingLoad: Promise<QuranDataset> | null = null;

function openDB(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readFromIDB(): Promise<QuranDataset | null> {
  const db = await openDB();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_KEY);
      req.onsuccess = () => {
        const val = req.result as QuranDataset | undefined;
        resolve(val && Array.isArray(val.surahs) && val.surahs.length === 114 ? val : null);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function writeToIDB(dataset: QuranDataset): Promise<boolean> {
  const db = await openDB();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      const req = store.put(dataset, IDB_KEY);
      req.onsuccess = () => resolve(true);
      req.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export async function isQuranCachedOffline(): Promise<boolean> {
  if (memoryQuran) return true;
  const cached = await readFromIDB();
  return !!cached;
}

export async function loadSurahsIndex(): Promise<SurahIndexItem[]> {
  if (memoryIndex) return memoryIndex;
  try {
    const res = await fetch('/data/surahs-index.json');
    if (res.ok) {
      const data = (await res.json()) as SurahIndexItem[];
      if (Array.isArray(data) && data.length === 114) {
        memoryIndex = data;
        return data;
      }
    }
  } catch {
    // fall through to full dataset
  }
  const full = await loadFullQuran();
  memoryIndex = full.surahs.map((s) => ({
    n: s.n,
    name: s.name,
    en: s.en,
    type: s.type,
    count: s.ayahs.length,
    juzStart: s.ayahs[0]?.j ?? 1,
    pageStart: s.ayahs[0]?.p ?? 1,
  }));
  return memoryIndex;
}

export async function loadFullQuran(forceRefresh = false): Promise<QuranDataset> {
  if (memoryQuran && !forceRefresh) return memoryQuran;
  if (pendingLoad && !forceRefresh) return pendingLoad;

  pendingLoad = (async () => {
    if (!forceRefresh) {
      const cached = await readFromIDB();
      if (cached) {
        memoryQuran = cached;
        return cached;
      }
    }

    // Primary: authentic bundled Uthmani edition saved locally in /public/data/quran-uthmani.json
    const localRes = await fetch('/data/quran-uthmani.json');
    if (localRes.ok) {
      const dataset = (await localRes.json()) as QuranDataset;
      if (dataset && Array.isArray(dataset.surahs) && dataset.surahs.length === 114) {
        memoryQuran = dataset;
        await writeToIDB(dataset);
        return dataset;
      }
    }

    // Fallback: authentic Al-Quran Cloud API (quran-uthmani edition)
    const apiRes = await fetch('https://api.alquran.cloud/v1/quran/quran-uthmani');
    if (!apiRes.ok) {
      throw new Error('تعذر تحميل نص القرآن الكريم الموثوق.');
    }
    const raw = (await apiRes.json()) as {
      code: number;
      data: {
        edition: {identifier: string};
        surahs: Array<{
          number: number;
          name: string;
          englishName: string;
          revelationType: string;
          ayahs: Array<{
            numberInSurah: number;
            number: number;
            text: string;
            juz: number;
            page: number;
            hizbQuarter: number;
          }>;
        }>;
      };
    };

    if (raw.code !== 200 || !raw.data?.surahs || raw.data.surahs.length !== 114) {
      throw new Error('بيانات القرآن الكريم غير مكتملة.');
    }

    const dataset: QuranDataset = {
      edition: raw.data.edition.identifier,
      surahs: raw.data.surahs.map((s) => ({
        n: s.number,
        name: s.name,
        en: s.englishName,
        type: s.revelationType === 'Meccan' ? 'M' : 'D',
        ayahs: s.ayahs.map((a) => ({
          n: a.numberInSurah,
          g: a.number,
          t: a.text.replace(/^\uFEFF/, ''),
          j: a.juz,
          p: a.page,
          h: a.hizbQuarter,
        })),
      })),
    };

    memoryQuran = dataset;
    await writeToIDB(dataset);
    return dataset;
  })();

  try {
    return await pendingLoad;
  } finally {
    pendingLoad = null;
  }
}

export async function getSurahByNumber(surahNumber: number): Promise<SurahData | null> {
  const dataset = await loadFullQuran();
  return dataset.surahs.find((s) => s.n === surahNumber) ?? null;
}

/** Canonical Uthmani Basmala header text verbatim from Surah Al-Fatihah Ayah 1 */
export const BASMALA_TEXT = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';

/**
 * In Tanzil/Al-Quran Cloud's quran-uthmani edition, Surahs 2..114 (excluding Surah 9 At-Tawbah)
 * prepend the Basmala to Ayah 1 (with shaddah assimilation on Surahs 95 & 97).
 * We separate the first 4 whitespace-separated tokens ONLY for visual display when rendering
 * the centered Basmala banner above the Surah so it isn't duplicated twice.
 * The underlying dataset remains 100% verbatim.
 */
export function getDisplayAyahText(surahNumber: number, ayahNumber: number, rawText: string): string {
  const clean = rawText.replace(/^\uFEFF/, '');
  if (surahNumber === 1 || surahNumber === 9 || ayahNumber !== 1) {
    return clean;
  }
  const basmalaAlt = 'بِّسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
  if (clean.startsWith(BASMALA_TEXT + ' ')) {
    return clean.slice(BASMALA_TEXT.length + 1);
  }
  if (clean.startsWith(basmalaAlt + ' ')) {
    return clean.slice(basmalaAlt.length + 1);
  }
  return clean;
}

export function normalizeArabicSearch(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/ٱ/g, 'ا')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/^سوره\s+/i, '')
    .replace(/^سورة\s+/i, '');
}

export function toArabicDigits(num: number | string): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num).replace(/\d/g, (d) => digits[Number(d)]);
}

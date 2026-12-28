import React, {useMemo, useState} from 'react';
import {Search, Bookmark, Minus, Plus, ChevronLeft, X} from 'lucide-react';
import type {BookmarkItem, LastReadState, SurahIndexItem} from '../types/quran';
import {normalizeArabicSearch, toArabicDigits} from '../utils/quranLoader';
import {SurahNumberMedallion} from './IslamicDecor';

interface QuranIndexScreenProps {
  surahs: SurahIndexItem[];
  lastRead: LastReadState | null;
  bookmarks: BookmarkItem[];
  completedSurahs: number[];
  fontSize: number;
  onChangeFontSize: (next: number) => void;
  onOpenSurah: (surahNumber: number, ayahNumber?: number) => void;
  isOfflineReady: boolean;
}

export const QuranIndexScreen: React.FC<QuranIndexScreenProps> = ({
  surahs,
  lastRead,
  bookmarks,
  completedSurahs,
  fontSize,
  onChangeFontSize,
  onOpenSurah,
  isOfflineReady,
}) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'M' | 'D' | 'bookmarks'>('all');

  const filteredSurahs = useMemo(() => {
    const q = normalizeArabicSearch(query);
    return surahs.filter((s) => {
      if (filter === 'M' && s.type !== 'M') return false;
      if (filter === 'D' && s.type !== 'D') return false;
      if (!q) return true;
      return (
        normalizeArabicSearch(s.name).includes(q) ||
        s.en.toLowerCase().includes(q) ||
        String(s.n) === q ||
        toArabicDigits(s.n) === q
      );
    });
  }, [surahs, query, filter]);

  return (
    <div className="space-y-5 pb-8">
      {/* Header & Font Quick Controls */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">القرآن الكريم</h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            ١١٤ سورة كاملة · الرسم العثماني الموثوق
            {isOfflineReady ? ' · محفوظ دون إنترنت' : ''}
          </p>
        </div>

        {/* Font Zoom Shortcut */}
        <div className="flex items-center gap-1 rounded-xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-1">
          <button
            type="button"
            aria-label="تصغير خط المصحف"
            onClick={() => onChangeFontSize(Math.max(20, fontSize - 2))}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[var(--text-primary)] hover:bg-[var(--surface-elevated)]"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="min-w-[48px] text-center text-xs font-bold tabular-nums text-[#7200D8] dark:text-[#FFD700]">
            {toArabicDigits(fontSize)}
          </span>
          <button
            type="button"
            aria-label="تكبير خط المصحف"
            onClick={() => onChangeFontSize(Math.min(44, fontSize + 2))}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[var(--text-primary)] hover:bg-[var(--surface-elevated)]"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Last Read Quick Resume */}
      {lastRead && (
        <button
          type="button"
          onClick={() => onOpenSurah(lastRead.surahNumber, lastRead.ayahNumber)}
          className="w-full rounded-2xl bg-gradient-to-l from-[#7200D8]/25 via-[#240044]/60 to-[#1d0036] dark:from-[#7200D8]/45 dark:to-[#1d0036] border border-[#FFD700]/35 p-4 flex items-center justify-between gap-4 text-right transition-transform active:scale-[0.99]"
        >
          <div className="space-y-0.5">
            <p className="text-xs font-medium text-[#7200D8] dark:text-[#FFD700]">آخر موضع قراءة</p>
            <p className="font-quran text-xl text-[var(--text-primary)] leading-snug">
              {lastRead.surahName}
            </p>
            <p className="text-xs text-[var(--text-muted)] tabular-nums">
              الآية {toArabicDigits(lastRead.ayahNumber)} · الجزء {toArabicDigits(lastRead.juz)} · صفحة{' '}
              {toArabicDigits(lastRead.page)}
            </p>
          </div>
          <span className="flex items-center gap-1 text-sm font-bold text-[#7200D8] dark:text-[#FFD700] whitespace-nowrap shrink-0">
            متابعة <ChevronLeft className="h-4 w-4" />
          </span>
        </button>
      )}

      {/* Search + Segmented Filter */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن سورة بالاسم أو الرقم..."
            className="w-full min-h-[46px] rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] pr-10 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#FFD700] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              aria-label="مسح البحث"
              onClick={() => setQuery('')}
              className="absolute left-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-4 gap-1 rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-1 shrink-0">
          {[
            {id: 'all', label: 'الكل'},
            {id: 'M', label: 'مكية'},
            {id: 'D', label: 'مدنية'},
            {id: 'bookmarks', label: 'العلامات'},
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as typeof filter)}
              className={`min-h-[38px] px-3 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                filter === tab.id
                  ? 'bg-[#7200D8] text-[#FFD700]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bookmarks view */}
      {filter === 'bookmarks' ? (
        <div className="space-y-3">
          {bookmarks.length === 0 ? (
            <div className="rounded-3xl border border-[var(--surface-border)] bg-[var(--surface-card)] py-14 px-6 text-center space-y-2">
              <Bookmark className="h-8 w-8 mx-auto text-[#7200D8] dark:text-[#FFD700]/70" />
              <p className="text-base font-bold text-[var(--text-primary)]">لا توجد علامات مرجعية بعد</p>
              <p className="text-sm text-[var(--text-muted)]">
                اضغط على أي آية أثناء القراءة لحفظها كعلامة مرجعية والعودة إليها سريعًا.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {bookmarks.map((bm) => (
                <button
                  key={bm.id}
                  type="button"
                  onClick={() => onOpenSurah(bm.surahNumber, bm.ayahNumber)}
                  className="text-right rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-4 hover:border-[#FFD700]/60 transition-colors space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#7200D8] dark:text-[#FFD700] font-bold">
                    <span>{bm.surahName}</span>
                    <span className="tabular-nums">آية {toArabicDigits(bm.ayahNumber)}</span>
                  </div>
                  <p className="font-quran text-lg text-[var(--text-primary)] line-clamp-2 leading-loose">
                    {bm.preview}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* 114 Surah Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {filteredSurahs.map((surah) => {
            const isCompleted = completedSurahs.includes(surah.n);
            return (
              <button
                key={surah.n}
                type="button"
                onClick={() => onOpenSurah(surah.n)}
                className="group text-right rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-3.5 sm:p-4 flex items-center justify-between gap-3 transition-colors hover:border-[#FFD700]/65 hover:bg-[var(--surface-elevated)] active:scale-[0.99] min-h-[72px]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <SurahNumberMedallion number={surah.n} />
                  <div className="min-w-0 space-y-0.5">
                    <h3 className="font-quran text-xl text-[var(--text-primary)] leading-snug truncate">
                      {surah.name}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] truncate tabular-nums">
                      {surah.type === 'M' ? 'مكية' : 'مدنية'} · {toArabicDigits(surah.count)} آية · جزء{' '}
                      {toArabicDigits(surah.juzStart)}
                      {isCompleted ? ' · مقروءة' : ''}
                    </p>
                  </div>
                </div>
                <span className="text-xs text-[var(--text-muted)] font-medium shrink-0 hidden sm:inline">
                  {surah.en}
                </span>
              </button>
            );
          })}
          {filteredSurahs.length === 0 && (
            <div className="col-span-full py-12 text-center text-sm text-[var(--text-muted)]">
              لم يتم العثور على سورة مطابقة للبحث.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

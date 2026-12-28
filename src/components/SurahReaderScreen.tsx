import React, {useEffect, useRef, useState} from 'react';
import {
  ArrowRight,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Minus,
  Pause,
  Play,
  Plus,
  Repeat,
  Share2,
  X,
  AlignRight,
  BookOpen,
  Square,
} from 'lucide-react';
import type {AyahData, BookmarkItem, SurahData} from '../types/quran';
import {
  BASMALA_TEXT,
  getDisplayAyahText,
  toArabicDigits,
} from '../utils/quranLoader';
import {getAyahAudioUrl, RECITERS} from '../data/reciters';
import {AyahEndMarker, GoldOrnamentDivider} from './IslamicDecor';

interface SurahReaderScreenProps {
  surah: SurahData;
  initialAyahNumber?: number;
  fontSize: number;
  readerMode: 'mushaf' | 'list';
  reciterId: string;
  bookmarks: BookmarkItem[];
  isSurahCompleted: boolean;
  onBack: () => void;
  onChangeFontSize: (next: number) => void;
  onChangeReaderMode: (mode: 'mushaf' | 'list') => void;
  onSaveLastRead: (ayah: AyahData) => void;
  onToggleBookmark: (ayah: AyahData) => void;
  onToggleSurahCompleted: (surahNumber: number) => void;
  onOpenSurah: (surahNumber: number) => void;
  onNotify: (msg: string) => void;
}

export const SurahReaderScreen: React.FC<SurahReaderScreenProps> = ({
  surah,
  initialAyahNumber,
  fontSize,
  readerMode,
  reciterId,
  bookmarks,
  isSurahCompleted,
  onBack,
  onChangeFontSize,
  onChangeReaderMode,
  onSaveLastRead,
  onToggleBookmark,
  onToggleSurahCompleted,
  onOpenSurah,
  onNotify,
}) => {
  const [selectedAyah, setSelectedAyah] = useState<AyahData | null>(null);
  const [playingAyahNumber, setPlayingAyahNumber] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [repeatAyah, setRepeatAyah] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const reciterName = RECITERS.find((r) => r.id === reciterId)?.nameAr ?? 'مشاري راشد العفاسي';

  // Reset playback and scroll when surah changes
  useEffect(() => {
    stopAudio();
    setSelectedAyah(null);
    if (initialAyahNumber && initialAyahNumber > 1) {
      const target = document.getElementById(`ayah-${surah.n}-${initialAyahNumber}`);
      if (target) {
        target.scrollIntoView({behavior: 'smooth', block: 'center'});
        const match = surah.ayahs.find((a) => a.n === initialAyahNumber);
        if (match) setSelectedAyah(match);
      } else {
        window.scrollTo({top: 0, behavior: 'auto'});
      }
    } else {
      window.scrollTo({top: 0, behavior: 'auto'});
    }
    return () => {
      stopAudio();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [surah.n, initialAyahNumber]);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current = null;
    }
    setPlayingAyahNumber(null);
    setIsPaused(false);
    setAudioLoading(false);
  };

  const playAyah = (ayah: AyahData) => {
    if (playingAyahNumber === ayah.n && audioRef.current) {
      if (audioRef.current.paused) {
        audioRef.current.play().catch(() => {
          onNotify('تعذر تشغيل التلاوة حاليًا — تأكد من الاتصال بالإنترنت.');
        });
        setIsPaused(false);
      } else {
        audioRef.current.pause();
        setIsPaused(true);
      }
      return;
    }

    stopAudio();
    setPlayingAyahNumber(ayah.n);
    setAudioLoading(true);
    setIsPaused(false);
    onSaveLastRead(ayah);

    const url = getAyahAudioUrl(reciterId, ayah.g);
    const audio = new Audio(url);
    audioRef.current = audio;

    audio.oncanplay = () => setAudioLoading(false);
    audio.onerror = () => {
      setAudioLoading(false);
      setPlayingAyahNumber(null);
      onNotify('تعذر تحميل الصوت — التلاوة تتطلب اتصالًا بالإنترنت أول مرة.');
    };
    audio.onended = () => {
      if (repeatAyah) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
        return;
      }
      const next = surah.ayahs.find((a) => a.n === ayah.n + 1);
      if (next) {
        const el = document.getElementById(`ayah-${surah.n}-${next.n}`);
        el?.scrollIntoView({behavior: 'smooth', block: 'center'});
        playAyah(next);
      } else {
        stopAudio();
      }
    };

    audio.play().catch(() => {
      setAudioLoading(false);
      setPlayingAyahNumber(null);
      onNotify('اضغط زر التشغيل لبدء التلاوة الصوتية.');
    });
  };

  // Sync repeat flag dynamically for currently playing audio
  useEffect(() => {
    if (!audioRef.current || playingAyahNumber === null) return;
    const current = surah.ayahs.find((a) => a.n === playingAyahNumber);
    if (!current) return;
    audioRef.current.onended = () => {
      if (repeatAyah && audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
        return;
      }
      const next = surah.ayahs.find((a) => a.n === current.n + 1);
      if (next) {
        const el = document.getElementById(`ayah-${surah.n}-${next.n}`);
        el?.scrollIntoView({behavior: 'smooth', block: 'center'});
        playAyah(next);
      } else {
        stopAudio();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repeatAyah, playingAyahNumber, surah.n]);

  const isBookmarked = (ayahNumber: number) =>
    bookmarks.some((b) => b.surahNumber === surah.n && b.ayahNumber === ayahNumber);

  const handleCopy = async (ayah: AyahData) => {
    const cleanText = getDisplayAyahText(surah.n, ayah.n, ayah.t);
    const payload = `${cleanText} ﴿${toArabicDigits(ayah.n)}﴾ — ${surah.name}`;
    try {
      await navigator.clipboard.writeText(payload);
      onNotify('تم نسخ الآية بنجاح.');
    } catch {
      onNotify('تعذر نسخ الآية تلقائيًا.');
    }
  };

  const handleShare = async (ayah: AyahData) => {
    const cleanText = getDisplayAyahText(surah.n, ayah.n, ayah.t);
    const payload = `${cleanText} ﴿${toArabicDigits(ayah.n)}﴾ — ${surah.name}`;
    if (navigator.share) {
      try {
        await navigator.share({title: surah.name, text: payload});
        return;
      } catch {
        // user canceled share
      }
    }
    await handleCopy(ayah);
  };

  return (
    <div className="space-y-5 pb-28">
      {/* Top Reader Toolbar */}
      <div className="sticky top-0 z-20 -mx-4 px-4 sm:mx-0 sm:px-0 py-3 bg-[var(--surface-canvas)]/92 backdrop-blur-md border-b border-[var(--surface-border)] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--surface-border)] bg-[var(--surface-card)] text-[var(--text-primary)] hover:border-[#FFD700]/60"
            aria-label="العودة إلى قائمة السور"
          >
            <ArrowRight className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h2 className="font-quran text-xl text-[var(--text-primary)] leading-tight truncate">
              {surah.name}
            </h2>
            <p className="text-[11px] text-[var(--text-muted)] tabular-nums truncate">
              {surah.type === 'M' ? 'مكية' : 'مدنية'} · {toArabicDigits(surah.ayahs.length)} آية · جزء{' '}
              {toArabicDigits(surah.ayahs[0]?.j ?? 1)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Mode Switch */}
          <div className="flex items-center rounded-xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-0.5">
            <button
              type="button"
              onClick={() => onChangeReaderMode('mushaf')}
              aria-label="عرض مصحف متواصل"
              className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                readerMode === 'mushaf'
                  ? 'bg-[#7200D8] text-[#FFD700]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <BookOpen className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onChangeReaderMode('list')}
              aria-label="عرض آية تلو الأخرى"
              className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                readerMode === 'list'
                  ? 'bg-[#7200D8] text-[#FFD700]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <AlignRight className="h-4 w-4" />
            </button>
          </div>

          {/* Font size */}
          <div className="flex items-center rounded-xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-0.5">
            <button
              type="button"
              aria-label="تصغير الخط"
              onClick={() => onChangeFontSize(Math.max(20, fontSize - 2))}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-primary)] hover:bg-[var(--surface-elevated)]"
            >
              <Minus className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="تكبير الخط"
              onClick={() => onChangeFontSize(Math.min(44, fontSize + 2))}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-primary)] hover:bg-[var(--surface-elevated)]"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Ornate Golden Quran Frame */}
      <article className="rounded-[28px] border-2 border-[#FFD700]/45 bg-[var(--surface-card)] p-2 sm:p-3 shadow-2xl">
        <div className="rounded-[22px] border border-[#7200D8]/35 dark:border-[#FFD700]/22 bg-[#fcfaff] dark:bg-[#140024] px-4 py-6 sm:px-8 sm:py-9">
          {/* Surah Ornamental Banner */}
          <div className="mb-6 text-center space-y-2">
            <div className="mx-auto max-w-lg rounded-2xl border border-[#FFD700]/45 bg-gradient-to-l from-[#7200D8]/15 via-[#7200D8]/28 to-[#7200D8]/15 dark:from-[#240044] dark:via-[#49008a] dark:to-[#240044] py-3.5 px-6">
              <h3 className="font-quran text-3xl sm:text-4xl text-[#240044] dark:text-[#FFD700] leading-normal">
                {surah.name}
              </h3>
            </div>
            <p className="text-xs text-[var(--text-muted)] tabular-nums">
              ترتيب السورة: {toArabicDigits(surah.n)} · {surah.type === 'M' ? 'مكية' : 'مدنية'} ·{' '}
              {toArabicDigits(surah.ayahs.length)} آية
            </p>
          </div>

          {/* Centered Basmala for every surah except Surah 1 (where it is Ayah 1) and Surah 9 (At-Tawbah) */}
          {surah.n !== 1 && surah.n !== 9 && (
            <div className="mb-7 text-center">
              <GoldOrnamentDivider className="mb-3 max-w-md mx-auto" />
              <p
                className="font-quran text-[#240044] dark:text-[#FFD700] leading-[2]"
                style={{fontSize: `${Math.min(fontSize + 4, 42)}px`}}
              >
                {BASMALA_TEXT}
              </p>
              <GoldOrnamentDivider className="mt-3 max-w-md mx-auto" />
            </div>
          )}

          {/* Verses: Mushaf continuous flow or verse-by-verse list */}
          {readerMode === 'mushaf' ? (
            <div
              className="font-quran text-justify text-[var(--text-primary)] leading-[2.45] sm:leading-[2.6]"
              style={{fontSize: `${fontSize}px`, textAlignLast: 'center'}}
            >
              {surah.ayahs.map((ayah) => {
                const display = getDisplayAyahText(surah.n, ayah.n, ayah.t);
                const isSelected = selectedAyah?.n === ayah.n;
                const isPlaying = playingAyahNumber === ayah.n;
                const bookmarked = isBookmarked(ayah.n);
                return (
                  <span
                    key={ayah.g}
                    id={`ayah-${surah.n}-${ayah.n}`}
                    onClick={() => {
                      setSelectedAyah(isSelected ? null : ayah);
                      onSaveLastRead(ayah);
                    }}
                    className={`cursor-pointer rounded-xl px-1 py-0.5 transition-colors duration-150 ${
                      isPlaying
                        ? 'bg-[#C000FF]/22 dark:bg-[#7200D8]/55 ring-1 ring-[#C000FF]/60'
                        : isSelected
                          ? 'bg-[#FFD700]/16 ring-1 ring-[#FFD700]/45'
                          : 'hover:bg-[#7200D8]/10'
                    }`}
                  >
                    {display}
                    <AyahEndMarker
                      number={ayah.n}
                      isBookmarked={bookmarked}
                      isPlaying={isPlaying}
                    />
                  </span>
                );
              })}
            </div>
          ) : (
            <div className="divide-y divide-[var(--surface-border)]">
              {surah.ayahs.map((ayah) => {
                const display = getDisplayAyahText(surah.n, ayah.n, ayah.t);
                const isPlaying = playingAyahNumber === ayah.n;
                const bookmarked = isBookmarked(ayah.n);
                return (
                  <div
                    key={ayah.g}
                    id={`ayah-${surah.n}-${ayah.n}`}
                    className={`py-5 px-2 sm:px-3 rounded-2xl transition-colors ${
                      isPlaying ? 'bg-[#7200D8]/15 dark:bg-[#7200D8]/30' : ''
                    }`}
                  >
                    <p
                      className="font-quran text-right text-[var(--text-primary)] leading-[2.35]"
                      style={{fontSize: `${fontSize}px`}}
                    >
                      {display}
                      <AyahEndMarker
                        number={ayah.n}
                        isBookmarked={bookmarked}
                        isPlaying={isPlaying}
                      />
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => playAyah(ayah)}
                        className="flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl border border-[var(--surface-border)] text-xs font-medium text-[#7200D8] dark:text-[#FFD700] hover:bg-[var(--surface-elevated)]"
                      >
                        {isPlaying && !isPaused ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                        <span>{isPlaying && !isPaused ? 'إيقاف' : 'تلاوة'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(ayah)}
                        className={`flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl border text-xs font-medium transition-colors ${
                          bookmarked
                            ? 'border-[#FFD700] bg-[#FFD700]/15 text-[#7200D8] dark:text-[#FFD700]'
                            : 'border-[var(--surface-border)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <Bookmark className="h-3.5 w-3.5" />
                        <span>{bookmarked ? 'محفوظة' : 'علامة'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onSaveLastRead(ayah);
                          onNotify(`تم حفظ آخر موضع قراءة عند الآية ${toArabicDigits(ayah.n)}.`);
                        }}
                        className="flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl border border-[var(--surface-border)] text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>حفظ الموضع</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy(ayah)}
                        className="flex h-[38px] w-[38px] items-center justify-center rounded-xl border border-[var(--surface-border)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        aria-label="نسخ الآية"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleShare(ayah)}
                        className="flex h-[38px] w-[38px] items-center justify-center rounded-xl border border-[var(--surface-border)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        aria-label="مشاركة الآية"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Footer: Complete Surah + Previous/Next */}
          <GoldOrnamentDivider className="my-8" />
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onToggleSurahCompleted(surah.n)}
              className={`w-full sm:w-auto min-h-[46px] px-5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
                isSurahCompleted
                  ? 'bg-[#FFD700] text-[#100019]'
                  : 'border border-[#FFD700]/55 text-[#7200D8] dark:text-[#FFD700] hover:bg-[#7200D8]/15'
              }`}
            >
              <Check className="h-4 w-4" />
              <span>{isSurahCompleted ? 'تم إتمام قراءة السورة' : 'تحديد السورة كمقروءة في الختمة'}</span>
            </button>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
              {surah.n > 1 && (
                <button
                  type="button"
                  onClick={() => onOpenSurah(surah.n - 1)}
                  className="min-h-[44px] px-4 rounded-xl border border-[var(--surface-border)] bg-[var(--surface-card)] text-sm font-medium text-[var(--text-primary)] flex items-center gap-1 hover:border-[#FFD700]/60"
                >
                  <ChevronRight className="h-4 w-4" />
                  <span>السورة السابقة</span>
                </button>
              )}
              {surah.n < 114 && (
                <button
                  type="button"
                  onClick={() => onOpenSurah(surah.n + 1)}
                  className="min-h-[44px] px-4 rounded-xl bg-[#7200D8] text-[#FFD700] text-sm font-bold flex items-center gap-1 hover:bg-[#8400f5]"
                >
                  <span>السورة التالية</span>
                  <ChevronLeft className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </article>

      {/* Selected Ayah Action Bar (Mushaf mode) */}
      {readerMode === 'mushaf' && selectedAyah && (
        <div className="fixed bottom-[76px] lg:bottom-6 left-4 right-4 z-30 mx-auto max-w-2xl rounded-2xl border border-[#FFD700]/55 bg-[#240044]/95 backdrop-blur-lg p-3 text-white shadow-2xl">
          <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[#FFD700]/20">
            <span className="text-xs font-bold text-[#FFD700] tabular-nums">
              {surah.name} · الآية {toArabicDigits(selectedAyah.n)} · صفحة {toArabicDigits(selectedAyah.p)}
            </span>
            <button
              type="button"
              aria-label="إغلاق شريط الآية"
              onClick={() => setSelectedAyah(null)}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#E7D4FF] hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            <button
              type="button"
              onClick={() => playAyah(selectedAyah)}
              className="flex flex-col items-center justify-center gap-1 min-h-[48px] rounded-xl bg-[#7200D8] hover:bg-[#8a12fa] text-[#FFD700] text-[11px] font-medium"
            >
              {playingAyahNumber === selectedAyah.n && !isPaused ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4" />
              )}
              <span>تلاوة</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRepeatAyah((r) => !r);
                onNotify(!repeatAyah ? 'تم تفعيل تكرار الآية.' : 'تم إيقاف تكرار الآية.');
              }}
              className={`flex flex-col items-center justify-center gap-1 min-h-[48px] rounded-xl text-[11px] font-medium ${
                repeatAyah ? 'bg-[#FFD700] text-[#100019]' : 'bg-white/10 text-white hover:bg-white/15'
              }`}
            >
              <Repeat className="h-4 w-4" />
              <span>تكرار</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleBookmark(selectedAyah)}
              className={`flex flex-col items-center justify-center gap-1 min-h-[48px] rounded-xl text-[11px] font-medium ${
                isBookmarked(selectedAyah.n)
                  ? 'bg-[#FFD700] text-[#100019]'
                  : 'bg-white/10 text-white hover:bg-white/15'
              }`}
            >
              <Bookmark className="h-4 w-4" />
              <span>علامة</span>
            </button>
            <button
              type="button"
              onClick={() => handleCopy(selectedAyah)}
              className="flex flex-col items-center justify-center gap-1 min-h-[48px] rounded-xl bg-white/10 text-white hover:bg-white/15 text-[11px] font-medium"
            >
              <Copy className="h-4 w-4" />
              <span>نسخ</span>
            </button>
            <button
              type="button"
              onClick={() => handleShare(selectedAyah)}
              className="flex flex-col items-center justify-center gap-1 min-h-[48px] rounded-xl bg-white/10 text-white hover:bg-white/15 text-[11px] font-medium"
            >
              <Share2 className="h-4 w-4" />
              <span>مشاركة</span>
            </button>
          </div>
        </div>
      )}

      {/* Active Recitation Mini Player Bar */}
      {playingAyahNumber !== null && !selectedAyah && (
        <div className="fixed bottom-[76px] lg:bottom-6 left-4 right-4 z-30 mx-auto max-w-xl rounded-2xl border border-[#FFD700]/50 bg-[#240044]/95 backdrop-blur-lg px-4 py-3 text-white shadow-2xl flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#FFD700] truncate">
              {reciterName} · آية {toArabicDigits(playingAyahNumber)}
            </p>
            <p className="text-[11px] text-[#E7D4FF] truncate">
              {audioLoading ? 'جاري تحميل التلاوة...' : isPaused ? 'متوقف مؤقتًا' : 'جاري التلاوة الآن'}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setRepeatAyah((r) => !r)}
              aria-label="تكرار الآية"
              className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                repeatAyah ? 'bg-[#FFD700] text-[#100019]' : 'bg-white/10 text-white'
              }`}
            >
              <Repeat className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                const current = surah.ayahs.find((a) => a.n === playingAyahNumber);
                if (current) playAyah(current);
              }}
              aria-label={isPaused ? 'استئناف' : 'إيقاف مؤقت'}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7200D8] text-[#FFD700]"
            >
              {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={stopAudio}
              aria-label="إيقاف التلاوة"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white"
            >
              <Square className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

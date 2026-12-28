import React, {useMemo, useState} from 'react';
import {
  BookOpen,
  Clock,
  Compass,
  Fingerprint,
  Heart,
  Layers,
  ChevronLeft,
  Bookmark,
} from 'lucide-react';
import type {AppScreen, CityLocation, KhatmahState, LastReadState, QuranDataset} from '../types/quran';
import {getTodayVerseRef} from '../data/dailyVerses';
import {computePrayerSchedule, getHijriDateFormatted} from '../utils/prayer';
import {getDisplayAyahText, toArabicDigits} from '../utils/quranLoader';
import {CrescentMark, GoldOrnamentDivider} from './IslamicDecor';

interface HomeScreenProps {
  quran: QuranDataset | null;
  lastRead: LastReadState | null;
  city: CityLocation;
  khatmah: KhatmahState;
  onNavigate: (screen: AppScreen) => void;
  onOpenSurah: (surahNumber: number, ayahNumber?: number) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  quran,
  lastRead,
  city,
  khatmah,
  onNavigate,
  onOpenSurah,
}) => {
  const [bannerFailed, setBannerFailed] = useState(false);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'صباح النور والبركة';
    if (hour < 17) return 'طاب يومك بذكر الله';
    return 'مساء السكينة والطمأنينة';
  }, []);

  const hijriDate = useMemo(() => getHijriDateFormatted(new Date()), []);

  const dailyVerse = useMemo(() => {
    const ref = getTodayVerseRef();
    const surah = quran?.surahs.find((s) => s.n === ref.surah);
    const ayah = surah?.ayahs.find((a) => a.n === ref.ayah);
    if (!surah || !ayah) return null;
    return {
      surahNumber: surah.n,
      surahName: surah.name,
      ayahNumber: ayah.n,
      text: getDisplayAyahText(surah.n, ayah.n, ayah.t),
    };
  }, [quran]);

  const prayerInfo = useMemo(() => {
    return computePrayerSchedule(city.lat, city.lng, city.method, new Date());
  }, [city]);

  const khatmahPct = Math.round((khatmah.completedJuz.length / 30) * 100);

  const quickActions: {
    screen: AppScreen;
    title: string;
    subtitle: string;
    icon: React.FC<{className?: string}>;
  }[] = [
    {screen: 'quran', title: 'القرآن الكريم', subtitle: '١١٤ سورة بالرسم العثماني', icon: BookOpen},
    {screen: 'adhkar', title: 'الأذكار', subtitle: 'الصباح · المساء · النوم', icon: Heart},
    {screen: 'tasbih', title: 'التسبيح', subtitle: 'سبحة إلكترونية ذكية', icon: Fingerprint},
    {screen: 'prayer', title: 'مواقيت الصلاة', subtitle: city.nameAr, icon: Clock},
    {screen: 'qibla', title: 'اتجاه القبلة', subtitle: 'بوصلة الكعبة المشرفة', icon: Compass},
    {screen: 'khatmah', title: 'ختمة القرآن', subtitle: `الإنجاز ${toArabicDigits(khatmahPct)}%`, icon: Layers},
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Hero Banner with Mosque artwork */}
      <section className="relative overflow-hidden rounded-3xl gold-frame-border bg-[#1d0036] text-white min-h-[210px] sm:min-h-[240px] flex flex-col justify-between p-5 sm:p-7">
        {!bannerFailed ? (
          <img
            src="/src/assets/images/home_mosque_banner_1798488006595.jpg"
            alt="مسجد مضيء باللون البنفسجي الملكي والذهبي"
            referrerPolicy="no-referrer"
            onError={() => setBannerFailed(true)}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        ) : (
          <div
            className="absolute inset-0"
            style={{background: 'linear-gradient(135deg, #240044 0%, #7200D8 60%, #100019 100%)'}}
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(16,0,25,0.68) 0%, rgba(16,0,25,0.45) 45%, rgba(16,0,25,0.88) 100%)',
          }}
        />

        <div className="relative z-10 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs sm:text-sm text-[#FFD700] font-medium">{hijriDate}</p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              السلام عليكم ورحمة الله
            </h2>
            <p className="text-sm text-[#E7D4FF]">{greeting}</p>
          </div>
          <div className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#FFD700]/40 bg-[#240044]/70 text-[#FFD700]">
            <CrescentMark className="h-6 w-6" />
          </div>
        </div>

        {/* Next prayer quick line */}
        {prayerInfo.nextPrayer && (
          <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#FFD700]/20">
            <div className="flex items-center gap-2.5 text-sm text-[#E7D4FF]">
              <span>الصلاة القادمة:</span>
              <strong className="text-[#FFD700] font-bold">{prayerInfo.nextPrayer.labelAr}</strong>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums font-medium text-white">
                {prayerInfo.nextPrayer.timeFormatted}
              </span>
              <span aria-hidden="true">·</span>
              <span>{city.nameAr}</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('prayer')}
              className="text-xs font-medium text-[#FFD700] hover:underline whitespace-nowrap shrink-0 flex items-center gap-1 min-h-[40px]"
            >
              <span>عرض المواقيت</span>
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
        )}
      </section>

      {/* Main 2-column grid on desktop: Daily Verse + Continue Reading */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Daily Verse */}
        <section className="lg:col-span-8 rounded-3xl gold-frame-border bg-[var(--surface-card)] p-5 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-3">
              <h3 className="text-base font-bold text-[#7200D8] dark:text-[#FFD700]">
                آية اليوم
              </h3>
              {dailyVerse && (
                <span className="text-xs text-[var(--text-muted)] tabular-nums">
                  {dailyVerse.surahName} · آية {toArabicDigits(dailyVerse.ayahNumber)}
                </span>
              )}
            </div>
            <GoldOrnamentDivider className="mb-5" />
            {dailyVerse ? (
              <p className="font-quran text-center text-2xl sm:text-[28px] leading-[2.25] text-[var(--text-primary)]">
                {dailyVerse.text}
              </p>
            ) : (
              <div className="py-8 text-center text-sm text-[var(--text-muted)]">
                جاري تحميل الآية المباركة من المصحف العثماني الموثوق...
              </div>
            )}
          </div>

          {dailyVerse && (
            <div className="mt-6 pt-4 border-t border-[var(--surface-border)] flex items-center justify-between">
              <span className="text-xs text-[var(--text-muted)]">
                مصحف المدينة المنورة · رسم عثماني
              </span>
              <button
                type="button"
                onClick={() => onOpenSurah(dailyVerse.surahNumber, dailyVerse.ayahNumber)}
                className="text-sm font-medium text-[#7200D8] dark:text-[#FFD700] hover:underline flex items-center gap-1 whitespace-nowrap min-h-[40px]"
              >
                <span>قراءة السورة</span>
                <ChevronLeft className="h-4 w-4" />
              </button>
            </div>
          )}
        </section>

        {/* Continue Reading card */}
        <section className="lg:col-span-4 rounded-3xl bg-gradient-to-br from-[#7200D8] via-[#4a008c] to-[#240044] border border-[#FFD700]/35 p-5 sm:p-6 text-white flex flex-col justify-between shadow-lg">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#FFD700]">متابعة القراءة</span>
              <Bookmark className="h-5 w-5 text-[#FFD700]" />
            </div>
            {lastRead ? (
              <div className="space-y-1.5 pt-2">
                <p className="font-quran text-3xl text-white leading-normal">{lastRead.surahName}</p>
                <p className="text-sm text-[#E7D4FF] tabular-nums">
                  الآية {toArabicDigits(lastRead.ayahNumber)} · الجزء {toArabicDigits(lastRead.juz)} · صفحة{' '}
                  {toArabicDigits(lastRead.page)}
                </p>
              </div>
            ) : (
              <div className="space-y-1.5 pt-2">
                <p className="font-quran text-3xl text-white leading-normal">سُورَةُ ٱلْفَاتِحَةِ</p>
                <p className="text-sm text-[#E7D4FF]">ابدأ تلاوتك اليومية من فاتحة الكتاب</p>
              </div>
            )}
          </div>

          <div className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#E7D4FF]">
                <span>تقدم الختمة</span>
                <span className="tabular-nums font-bold text-[#FFD700]">
                  {toArabicDigits(khatmah.completedJuz.length)} / ٣٠ جزء
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#100019]/60 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-[#FFD700] to-[#C000FF] transition-all duration-300"
                  style={{width: `${Math.max(khatmahPct, lastRead ? 3 : 0)}%`}}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                lastRead ? onOpenSurah(lastRead.surahNumber, lastRead.ayahNumber) : onOpenSurah(1, 1)
              }
              className="w-full min-h-[48px] rounded-2xl bg-[#FFD700] text-[#100019] font-bold text-sm hover:bg-[#ffe14a] active:scale-[0.98] transition-transform flex items-center justify-center gap-2"
            >
              <span>متابعة القراءة</span>
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
        </section>
      </div>

      {/* Main Feature Navigation Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-[var(--text-primary)]">أقسام التطبيق</h3>
          <span className="text-xs text-[var(--text-muted)]">وصول سريع لجميع العبادات</span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {quickActions.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.screen}
                type="button"
                onClick={() => onNavigate(item.screen)}
                className="group text-right rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-4 sm:p-5 transition-all duration-150 hover:border-[#FFD700]/60 hover:bg-[var(--surface-elevated)] active:scale-[0.98] flex flex-col justify-between min-h-[124px] focus-visible:outline-2 focus-visible:outline-[#FFD700]"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#7200D8]/15 dark:bg-[#7200D8]/35 text-[#7200D8] dark:text-[#FFD700] transition-colors group-hover:bg-[#7200D8] group-hover:text-[#FFD700]">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="mt-4 space-y-0.5">
                  <h4 className="text-base font-bold text-[var(--text-primary)] whitespace-nowrap truncate">
                    {item.title}
                  </h4>
                  <p className="text-xs text-[var(--text-muted)] truncate">{item.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
